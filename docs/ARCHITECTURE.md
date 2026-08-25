# Architecture

## Modules

1. **AI Job Interview** — setup → live turns → memory → corrections → report  
2. **Articulation Practice** — phonemes + technical words → score → mouth tips → retry  

## Local AI

| Provider | Adapter | Fallback |
|----------|---------|----------|
| Ollama | `ai/adapters/ollama.llm.ts` | Deterministic interview / articulation coach |
| Whisper | `ai/adapters/whisper.stt.ts` | Typed answers in the app |
| Piper | `ai/adapters/piper.tts.ts` | Text-only coach replies |

Setup: [LOCAL_AI_SETUP.md](./LOCAL_AI_SETUP.md) · `./scripts/setup-local-ai.sh`  
Probe: `GET /api/v1/health/ai`

## Defaults locked

| Decision | Choice |
|----------|--------|
| Auth | Email / password + JWT |
| LLM | Ollama `llama3.1` |
| STT | Whisper CLI |
| TTS | Piper CLI |
| Interview audio | Multipart upload, then coach pipeline |
