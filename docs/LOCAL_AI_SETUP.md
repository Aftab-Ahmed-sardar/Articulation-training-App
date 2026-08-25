# Local AI Setup

All AI for Interview Coach runs on your machine. Nothing is required for basic typed practice — install these for full voice coaching.

## Quick check

```bash
chmod +x scripts/setup-local-ai.sh
./scripts/setup-local-ai.sh
```

Or from the API (server must be running):

```bash
curl -s http://127.0.0.1:3000/api/v1/health/ai | python3 -m json.tool
```

| Key | Meaning |
|-----|---------|
| `llm` | Ollama reachable |
| `stt` | Whisper CLI available |
| `tts` | Piper binary + voice model available |

## 1. Ollama (LLM coach)

```bash
brew install ollama   # or install from https://ollama.com
ollama serve
ollama pull llama3.1
# optional alternative:
# ollama pull qwen2.5
```

In `backend/.env`:

```env
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=llama3.1
```

Without Ollama, the API uses a built-in fallback interviewer / articulation scorer.

## 2. Whisper (Speech-to-Text)

```bash
pip3 install -U openai-whisper
# verify
whisper --help
```

In `backend/.env`:

```env
WHISPER_BIN=whisper
WHISPER_MODEL=base
WHISPER_LANGUAGE=en
```

First transcription downloads the model weights. Without Whisper, use **typed answers** in the app.

## 3. Piper (Text-to-Speech)

1. Download a Piper binary for your OS from [Piper releases](https://github.com/rhasspy/piper/releases).
2. Put `piper` on your `PATH`.
3. Download an English voice, e.g. `en_US-lessac-medium.onnx` (+ matching `.json`).
4. Place voices under `backend/voices/` (recommended) or `/usr/local/share/piper/`.

```env
PIPER_BIN=piper
PIPER_VOICE_MODEL=/absolute/path/to/en_US-lessac-medium.onnx
```

Without Piper, the coach still shows text; Play buttons simply no-op.

## 4. Verify end-to-end

```bash
cd backend && npm run dev
curl -s http://127.0.0.1:3000/api/v1/health/ai
```

Home screen in the mobile app also shows Live / Offline chips for LLM, STT, and TTS.

## Mobile rebuild note

After installing `react-native-audio-recorder-player`:

```bash
cd mobile/ios && bundle exec pod install && cd ..
npx react-native run-ios
```
