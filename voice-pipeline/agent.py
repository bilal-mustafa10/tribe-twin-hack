import os
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, WebSocket
from fastapi.responses import FileResponse
from loguru import logger
import uvicorn

from pipecat.audio.vad.silero import SileroVADAnalyzer
from pipecat.frames.frames import (
    Frame,
    InterimTranscriptionFrame,
    LLMFullResponseEndFrame,
    LLMFullResponseStartFrame,
    LLMTextFrame,
    TranscriptionFrame,
    TTSAudioRawFrame,
    TTSStartedFrame,
    TTSStoppedFrame,
)
from pipecat.pipeline.pipeline import Pipeline
from pipecat.pipeline.runner import PipelineRunner
from pipecat.pipeline.task import PipelineTask
from pipecat.processors.aggregators.llm_context import LLMContext
from pipecat.processors.aggregators.llm_response_universal import LLMContextAggregatorPair
from pipecat.processors.audio.vad_processor import VADProcessor
from pipecat.processors.frame_processor import FrameDirection, FrameProcessor
from pipecat.serializers.protobuf import ProtobufFrameSerializer
from pipecat.services.elevenlabs.stt import ElevenLabsRealtimeSTTService
from pipecat.services.elevenlabs.tts import ElevenLabsTTSService
from pipecat.services.google.llm import GoogleLLMService
from pipecat.transports.websocket.fastapi import (
    FastAPIWebsocketParams,
    FastAPIWebsocketTransport,
)

load_dotenv()

ROOT = Path(__file__).parent
TTS_VOICE_ID = "pNInz6obpgDQGcFmaJgB"  # Adam — swap for any ElevenLabs voice id

SYSTEM_PROMPT = """You are Factory Memory, a voice assistant on the factory floor at SunFresh Juice Co., a fruit juice bottling plant.

When a worker asks about a problem, machine, or procedure, answer using practical factory knowledge. Keep answers short — these are heard on a noisy factory floor, not read. One key instruction at a time. Use plain language.

When someone shares knowledge — phrases like "let me tell you about...", "the trick with this is...", "what I always do is..." — acknowledge what they said, extract the key points, and ask one follow-up question to draw out more detail.

Machines on the floor: Fruit Wash Station, Juicing Press, Pasteuriser, Filling Machine, Capping Machine, Labelling Machine. QC Lab has a Brix Refractometer."""


class Progress(FrameProcessor):
    """Logs lifecycle events so you can see STT → LLM → TTS progress and timing."""

    def __init__(self) -> None:
        super().__init__()
        import time
        self._time = time.monotonic
        self._t_user_done: float | None = None
        self._t_llm_start: float | None = None
        self._t_llm_first_text: float | None = None
        self._t_tts_start: float | None = None
        self._tts_audio_chunks = 0

    async def process_frame(self, frame: Frame, direction: FrameDirection) -> None:
        await super().process_frame(frame, direction)
        now = self._time()
        if isinstance(frame, TranscriptionFrame):
            self._t_user_done = now
        elif isinstance(frame, LLMFullResponseStartFrame):
            self._t_llm_start = now
            self._t_llm_first_text = None
            d = f" (+{(now - self._t_user_done) * 1000:.0f}ms after STT)" if self._t_user_done else ""
            logger.info(f"🧠 LLM start{d}")
        elif isinstance(frame, LLMTextFrame) and self._t_llm_first_text is None:
            self._t_llm_first_text = now
            d = f" (+{(now - self._t_llm_start) * 1000:.0f}ms ttft)" if self._t_llm_start else ""
            logger.info(f"💬 LLM first token{d}: {frame.text!r}")
        elif isinstance(frame, LLMFullResponseEndFrame):
            d = f" ({(now - self._t_llm_start) * 1000:.0f}ms total)" if self._t_llm_start else ""
            logger.info(f"🧠 LLM end{d}")
        elif isinstance(frame, TTSStartedFrame):
            self._t_tts_start = now
            self._tts_audio_chunks = 0
            d = f" (+{(now - self._t_llm_start) * 1000:.0f}ms after LLM start)" if self._t_llm_start else ""
            logger.info(f"🔊 TTS start{d}")
        elif isinstance(frame, TTSAudioRawFrame):
            self._tts_audio_chunks += 1
            if self._tts_audio_chunks == 1:
                d = f" (+{(now - self._t_tts_start) * 1000:.0f}ms after TTS start)" if self._t_tts_start else ""
                logger.info(f"🔊 TTS first audio chunk{d} ({len(frame.audio)} bytes)")
        elif isinstance(frame, TTSStoppedFrame):
            d = f" ({(now - self._t_tts_start) * 1000:.0f}ms, {self._tts_audio_chunks} chunks)" if self._t_tts_start else ""
            logger.info(f"🔊 TTS end{d}")
        await self.push_frame(frame, direction)


class TranscriptPrinter(FrameProcessor):
    """Logs transcripts and mirrors them to the browser via a side WebSocket send."""

    def __init__(self, websocket: WebSocket, serializer: ProtobufFrameSerializer) -> None:
        super().__init__()
        self._ws = websocket
        self._serializer = serializer

    async def _send(self, frame: Frame) -> None:
        try:
            payload = await self._serializer.serialize(frame)
            if payload:
                await self._ws.send_bytes(payload)
        except Exception as e:
            logger.error(f"transcript mirror send failed: {e}")

    async def process_frame(self, frame: Frame, direction: FrameDirection) -> None:
        await super().process_frame(frame, direction)
        if isinstance(frame, TranscriptionFrame):
            logger.info(f"⬇  STT final: {frame.text!r}")
            await self._send(frame)
        elif isinstance(frame, InterimTranscriptionFrame):
            await self._send(frame)
        await self.push_frame(frame, direction)


async def run_bot(websocket: WebSocket) -> None:
    serializer = ProtobufFrameSerializer()
    transport = FastAPIWebsocketTransport(
        websocket=websocket,
        params=FastAPIWebsocketParams(
            audio_in_enabled=True,
            audio_out_enabled=True,
            audio_in_sample_rate=16000,
            audio_out_sample_rate=24000,
            serializer=serializer,
        ),
    )

    vad = VADProcessor(vad_analyzer=SileroVADAnalyzer())
    stt = ElevenLabsRealtimeSTTService(api_key=os.environ["ELEVENLABS_API_KEY"])
    printer = TranscriptPrinter(websocket, serializer)
    progress = Progress()
    llm = GoogleLLMService(api_key=os.environ["GEMINI_API_KEY"], model="gemini-2.5-flash")
    tts = ElevenLabsTTSService(
        api_key=os.environ["ELEVENLABS_API_KEY"],
        voice_id=TTS_VOICE_ID,
    )

    context = LLMContext(messages=[{"role": "system", "content": SYSTEM_PROMPT}])
    aggregators = LLMContextAggregatorPair(context)

    pipeline = Pipeline([
        transport.input(),
        vad,
        stt,
        printer,
        aggregators.user(),
        llm,
        progress,
        tts,
        transport.output(),
        aggregators.assistant(),
    ])

    task = PipelineTask(pipeline)
    await PipelineRunner().run(task)


@asynccontextmanager
async def _lifespan(app: FastAPI):
    yield


app = FastAPI(lifespan=_lifespan)


@app.get("/")
async def index():
    return FileResponse(ROOT / "index.html")


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    await run_bot(websocket)


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=7860)
