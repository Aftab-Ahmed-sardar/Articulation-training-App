# AI Interview Coach

Local AI-powered English speaking & job interview practice.

## Stack

| Layer | Tech |
|-------|------|
| Mobile | React Native CLI, TypeScript, Redux Toolkit, React Navigation |
| API | Node.js, Express, Sequelize, MySQL, JWT, Socket.IO |
| AI | Ollama (Llama 3.1 / Qwen), Whisper STT, Piper TTS |

All AI runs **locally** — no cloud API fees.

## Repository layout

```
myAiapp/
├── backend/     # Express API
├── mobile/      # React Native app
├── scripts/     # Local AI setup helper
├── docs/        # Architecture + AI setup
└── docker-compose.yml
```

## Prerequisites

- Node.js 20+
- MySQL 8
- Xcode / Android Studio for the mobile app
- Optional for full voice AI: Ollama, Whisper, Piper — see [docs/LOCAL_AI_SETUP.md](docs/LOCAL_AI_SETUP.md)

## Quick start — Backend

```bash
cd backend
cp .env.example .env
# Set DB_PASSWORD (e.g. admin1234)
npm install
npm run dev
```

Health: [http://127.0.0.1:3000/api/v1/health](http://127.0.0.1:3000/api/v1/health)  
AI probe: [http://127.0.0.1:3000/api/v1/health/ai](http://127.0.0.1:3000/api/v1/health/ai)

## Quick start — Mobile

```bash
cd mobile
npm install
# Install Ruby gems for CocoaPods (from mobile/, NOT ios/)
bundle install
# Install native iOS pods
cd ios && bundle exec pod install && cd ..
npx react-native run-ios
```

Always open **`ios/mobile.xcworkspace`** (not `.xcodeproj`) after pods are installed.

Pull down on Home to refresh **LLM / STT / TTS** status chips.

## Local AI setup

```bash
chmod +x scripts/setup-local-ai.sh
./scripts/setup-local-ai.sh
# or
npm run setup:ai
```

Full guide: [docs/LOCAL_AI_SETUP.md](docs/LOCAL_AI_SETUP.md)

### Voice features

- **Hold to speak** → Whisper STT (falls back to typing)
- **Play model pronunciation** → Piper TTS when configured
- Without Ollama, built-in fallback coaches still run both modules

## Auth

| Method | Path | Body |
|--------|------|------|
| POST | `/api/v1/auth/register` | `{ "email", "password", "name" }` |
| POST | `/api/v1/auth/login` | `{ "email", "password" }` |
| GET | `/api/v1/auth/me` | `Authorization: Bearer <token>` |

## Implementation status

- [x] Auth + health
- [x] Module 1 — AI Job Interview
- [x] Module 2 — Articulation Practice
- [x] Mic + TTS playback hooks
- [x] Local AI setup script + in-app AI status

## Defaults

- Auth: email/password JWT
- LLM: `llama3.1` via Ollama
- STT: Whisper CLI · TTS: Piper CLI
- Interview audio: multipart upload + coach reply
