# Voice Agent — what it does today

A real-time, browser-based voice assistant for the SunFresh Juice Co. factory floor. You click a button in the browser, talk, and the agent talks back in character as "Factory Memory."

## Setup

```bash
# 1. Install uv (one-time)
curl -LsSf https://astral.sh/uv/install.sh | sh

# 2. Install Python deps from pyproject.toml + uv.lock
uv sync

# 3. Provide API keys
cp .env.example .env
# then edit .env and fill in the two keys
```

You need:

- **`ELEVENLABS_API_KEY`** — used for both Realtime STT and TTS. <https://elevenlabs.io/app/settings/api-keys>
- **`GEMINI_API_KEY`** — Google AI Studio. <https://aistudio.google.com/app/apikey>

## Run it

```bash
uv run python agent.py
```

Open <http://localhost:7860>, click **Connect**, grant mic, speak.

The page shows finalized transcripts in a gray box; the server log streams progress events for each turn.

## End-to-end flow

```
[Browser]
  mic → PCM 16kHz → protobuf-wrapped AudioRawFrame
        ↓ WebSocket /ws
[FastAPI server: agent.py]
  transport.input()
    → VADProcessor (Silero)        ── detects start/end of each utterance
    → ElevenLabs Realtime STT      ── streams audio → text (interim + final)
    → TranscriptPrinter            ── logs final transcripts; mirrors text frames back to browser
    → user aggregator              ── appends user turn to LLMContext
    → Gemini 2.5 Flash             ── reasons over the full context, streams text reply
    → Progress                     ── logs LLM / TTS lifecycle + latencies
    → ElevenLabs TTS               ── streams text → PCM 24kHz audio
  transport.output()
    → assistant aggregator         ── appends assistant turn to LLMContext
        ↓ WebSocket /ws
[Browser]
  protobuf decode → Web Audio plays PCM through speaker
                  → finalized transcripts rendered in the page
```

The whole exchange streams: STT, LLM, and TTS each emit incremental output so the user starts hearing a reply within roughly a second of finishing their sentence.

## Pieces

| Piece                  | Role                                                                        |
| ---------------------- | --------------------------------------------------------------------------- |
| `index.html`           | Mic capture (AudioWorklet), PCM ↔ protobuf, plays return audio, shows transcripts |
| `agent.py`             | FastAPI server, Pipecat pipeline definition, the persona system prompt     |
| `Progress`             | Custom processor: timestamps each pipeline stage, logs them with elapsed ms |
| `TranscriptPrinter`    | Custom processor: logs STT finals + side-channels them to the browser      |
| `pyproject.toml` / `uv.lock` | Pinned Python deps, managed by uv                                    |
| `context/voice_agent.md` | Original build spec (full plan including the unwired retrieval features) |

## Persona

The agent is "Factory Memory" — keeps replies short for a noisy factory floor, names machines in plain language, and asks one follow-up when a worker shares experience. Full prompt is in `SYSTEM_PROMPT` in [agent.py](agent.py). To change the personality, edit that constant and restart the server.

## Voice

The TTS voice ID is hard-coded as `TTS_VOICE_ID` near the top of [agent.py](agent.py) (currently "Adam"). Swap with any voice ID from your ElevenLabs voice library.

## What's NOT happening yet (deliberately)

- **No knowledge retrieval.** Answers come purely from Gemini's general knowledge plus the persona prompt. A vector store + `search_knowledge` tool is planned but not in this branch.
- **No knowledge logging.** No `log_knowledge` tool either. If a worker shares a tip, the agent acknowledges in conversation but doesn't persist it.
- **No UI sidecar events.** No second WebSocket emitting machine-highlight events.

These were planned (see [context/voice_agent.md](context/voice_agent.md)) but skipped while we got the voice round-trip working.

## What the server log shows per turn

```
⬇  STT final: 'the juice looks darker than usual'
🧠 LLM start (+85ms after STT)
💬 LLM first token (+412ms ttft): 'Sounds '
🧠 LLM end (1240ms total)
🔊 TTS start (+1255ms after LLM start)
🔊 TTS first audio chunk (+98ms after TTS start) (4096 bytes)
🔊 TTS end (1820ms, 14 chunks)
```

If a stage stops appearing mid-conversation, that's where the pipeline stalled — start debugging from the last emoji you saw.

## Troubleshooting

- **Mic icon never lights up.** Browser blocks `getUserMedia` outside `https://` or `http://localhost`. Use `localhost`, not the codespace IP.
- **No audio plays back, but logs show TTS chunks arriving.** Open DevTools → Console. The page logs the first chunk's sample rate. If the AudioContext is suspended (browsers block autoplay until a user gesture), the Connect button click should resume it — try clicking again.
- **Audio plays but cuts off after a second.** Hard-reload the page (Cmd-Shift-R / Ctrl-Shift-R). The fix lives in [index.html](index.html) and a stale cached copy will misbehave.
- **`Missing module: google.genai`** on startup. Run `uv sync` again — the `[google]` Pipecat extra wasn't installed.
- **STT prints transcripts but the LLM never starts.** Check the Gemini API key isn't quota-throttled. The Progress processor will log `🧠 LLM start` only after Gemini emits its first response frame.

## Stack

- **Pipecat 1.1.0** — pipeline framework
- **ElevenLabs Realtime STT (`scribe_v2_realtime`)** — audio → text over WebSocket
- **Gemini 2.5 Flash** — reasoning
- **ElevenLabs TTS (`eleven_turbo_v2_5`, voice "Adam")** — text → audio
- **Silero VAD** — turn-taking
- **FastAPI + uvicorn** — WebSocket transport
- **protobuf.js** (browser, CDN) — decodes the Pipecat frame protocol on the client
- **uv** — package management

## Env vars (`.env`)

See `.env.example` for the up-to-date list. Currently:

```
ELEVENLABS_API_KEY=…   # STT + TTS
GEMINI_API_KEY=…       # reasoning
```

`.env` is gitignored. Never commit real keys.
