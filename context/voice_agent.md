# Voice Agent — Build Context

## What to build

A real-time voice agent using Pipecat. User speaks into browser mic, agent thinks, agent speaks back. That's it.

## Stack

- **Pipecat** — voice pipeline framework
- **ElevenLabs** — STT (Scribe) + TTS
- **OpenAI GPT-4o** — LLM with function calling
- **Silero VAD** — voice activity detection / turn-taking
- **FastAPI WebSocket** — browser transport (no Daily, no external WebRTC)
- **ChromaDB** — vector retrieval for knowledge base
- **uv** — package manager

## Install

```bash
uv add "pipecat-ai[openai,elevenlabs,silero,fastapi]"
uv add chromadb python-dotenv
```

## Env

Keys live in [.env](../.env) at the repo root (gitignored). Fill in values before running:

```
OPENAI_API_KEY=
ELEVENLABS_API_KEY=
```

## Architecture

```
Browser (localhost:7860)
  ↕ WebSocket (audio frames)
Pipecat Pipeline:
  → Silero VAD (detect speech end)
  → ElevenLabs STT (audio → text)
  → OpenAI GPT-4o (text → response, with tool calls)
  → ElevenLabs TTS (response → audio)
  ← audio back to browser
```

Single process. Single file. No external services beyond OpenAI and ElevenLabs APIs.

## Build order

### Step 1: Pipecat talks

Minimal voice bot. Speak, get a response. No tools, no knowledge base, no custom prompt.

- FastAPI WebSocket transport on port 7860
- HTML page with mic access served at /
- Silero VAD for turn detection
- ElevenLabs STT transcribes user speech
- GPT-4o generates response
- ElevenLabs TTS speaks it back
- Single file, under 100 lines

Test: open browser, say "hello", hear a response.

### Step 2: Custom system prompt

Add the factory mentor persona. Still no tools.

System prompt:

```
You are Factory Memory, a voice assistant on the factory floor at SunFresh Juice Co., a fruit juice bottling plant.

When a worker asks about a problem, machine, or procedure, answer using practical factory knowledge. Keep answers short — these are heard on a noisy factory floor, not read. One key instruction at a time. Use plain language.

When someone shares knowledge — phrases like "let me tell you about...", "the trick with this is...", "what I always do is..." — acknowledge what they said, extract the key points, and ask one follow-up question to draw out more detail.

Machines on the floor: Fruit Wash Station, Juicing Press, Pasteuriser, Filling Machine, Capping Machine, Labelling Machine. QC Lab has a Brix Refractometer.
```

Test: say "the juice looks brown", agent responds in character.

### Step 3: Add search_knowledge tool

Wire ChromaDB retrieval. Pre-loaded data is in `./data/chromadb`, collection `factory_memory`.

Tool definition:

```json
{
  "name": "search_knowledge",
  "description": "Search the factory knowledge base for expert knowledge about machines, problems, or procedures.",
  "parameters": {
    "type": "object",
    "properties": {
      "query": {
        "type": "string",
        "description": "Search keywords about the machine, symptom, or procedure"
      }
    },
    "required": ["query"]
  }
}
```

Implementation:

```python
import chromadb

def search_knowledge(query: str) -> str:
    client = chromadb.PersistentClient(path="./data/chromadb")
    collection = client.get_collection("factory_memory")
    results = collection.query(query_texts=[query], n_results=3)
    if not results["documents"][0]:
        return "No matching knowledge found."
    output = []
    for doc, meta in zip(results["documents"][0], results["metadatas"][0]):
        output.append(
            f"Expert: {meta['expert_name']} | Machine: {meta['machine']} | "
            f"Component: {meta['component']}\n"
            f"Symptom: {meta['symptom']}\n"
            f"Action: {meta['action']}\n"
            f"Reasoning: {meta['reasoning']}"
        )
    return "\n---\n".join(output)
```

Update system prompt to include:

```
You have access to a knowledge base of expert recordings. When a worker asks about a problem or procedure, ALWAYS use the search_knowledge tool first before answering. Reference the expert by name: "Dave mentioned that..." or "Maria's advice is to..."

If search returns no results, say so honestly and suggest asking a supervisor. Never make up machine-specific advice.
```

Test: say "filler pressure is dropping" → retrieves Maria's entry → speaks her cold water workaround.

### Step 4: Add log_knowledge tool

```json
{
  "name": "log_knowledge",
  "description": "Save new expert knowledge to the factory memory when a senior operator shares their experience.",
  "parameters": {
    "type": "object",
    "properties": {
      "machine": { "type": "string" },
      "component": { "type": "string" },
      "symptom": { "type": "string" },
      "action": { "type": "string" },
      "reasoning": { "type": "string" },
      "transcript": { "type": "string" }
    },
    "required": ["machine", "component", "symptom", "action", "reasoning", "transcript"]
  }
}
```

Implementation:

```python
def log_knowledge(machine, component, symptom, action, reasoning, transcript):
    client = chromadb.PersistentClient(path="./data/chromadb")
    collection = client.get_or_create_collection("factory_memory")
    entry_id = f"k_{len(collection.get()['ids']) + 1:03d}"
    collection.add(
        documents=[transcript],
        ids=[entry_id],
        metadatas=[{
            "expert_name": "Live Recording",
            "machine": machine,
            "machine_id": machine.lower().replace(" ", "_"),
            "component": component,
            "category": "uncategorised",
            "symptom": symptom,
            "action": action,
            "reasoning": reasoning,
            "urgency": "operational",
        }]
    )
    return f"Saved to {machine} as {entry_id}."
```

After logging, the agent should ask one specific follow-up question about what was just shared.

Test: say "the trick with the packing machine is when the shrink wrap wrinkles, drop the heat tunnel to 160" → agent logs it → asks follow-up.

### Step 5: WebSocket events for UI

Optional. After each tool call, emit to `ws://localhost:8765`:

```json
{
  "event": "machine_highlight",
  "machine_id": "pasteuriser_line2",
  "mode": "assist",
  "knowledge_card": {
    "expert_name": "Dave",
    "action": "Reduce temp by 1.5°C in summer"
  }
}
```

Skip silently if WebSocket not connected.

## Test scenarios

| Say this | Expect this |
|----------|-------------|
| "The juice looks darker than usual" | Retrieves Dave's pasteuriser entry, mentions reducing temp by 1.5°C |
| "Filler pressure is dropping" | Retrieves Maria's entry, mentions cold water on valve housing |
| "Juice tastes bitter" | Retrieves Dave's press entry, mentions reducing to 10-11 bar |
| "Labels peeling off" | Retrieves James's entry, mentions glue temp +3°C in winter |
| "Garcia Farms delivery today" | Retrieves James's entry, mentions extra 30s wash cycle |
| "Floor near the press is slippery" | Retrieves Dave's safety entry, mentions squeegee every 45 min |
| "Let me tell you about the packing machine..." | Logs new entry, asks follow-up |
| "The carbonation tank after a weekend shutdown..." | Logs new entry, asks follow-up |

## File structure

```
├── .env
├── agent.py          ← the voice agent (this is what you build)
├── index.html         ← browser client for mic/speaker
├── seed_memory.py     ← loads expert_knowledge.json into ChromaDB
├── expert_knowledge.json
└── data/chromadb/     ← created by seed_memory.py
```