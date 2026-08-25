#!/usr/bin/env bash
# Local AI setup helper for AI Interview Coach (macOS / Linux).
# Safe to re-run. Does not force installs without confirmation.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BACKEND_ENV="${ROOT}/backend/.env"

BLUE='\033[0;34m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

info() { echo -e "${BLUE}→${NC} $*"; }
ok() { echo -e "${GREEN}✓${NC} $*"; }
warn() { echo -e "${YELLOW}!${NC} $*"; }
fail() { echo -e "${RED}✗${NC} $*"; }

have() { command -v "$1" >/dev/null 2>&1; }

echo ""
echo "============================================"
echo "  AI Interview Coach — Local AI Setup"
echo "============================================"
echo ""

# ---------- Ollama ----------
info "Checking Ollama (local LLM)…"
if have ollama; then
  ok "Ollama is installed: $(command -v ollama)"
  if curl -sf http://127.0.0.1:11434/api/tags >/dev/null 2>&1; then
    ok "Ollama server is running"
  else
    warn "Ollama is installed but not running. Start with: ollama serve"
  fi

  MODEL="${OLLAMA_MODEL:-llama3.1}"
  if ollama list 2>/dev/null | grep -qi "${MODEL%%:*}"; then
    ok "Model present: ${MODEL}"
  else
    warn "Model '${MODEL}' not found locally."
    read -r -p "Pull ${MODEL} now? [y/N] " ans
    if [[ "${ans:-}" =~ ^[Yy]$ ]]; then
      ollama pull "$MODEL"
      ok "Pulled ${MODEL}"
    fi
  fi
else
  fail "Ollama not found"
  echo "  Install: https://ollama.com  OR  brew install ollama"
  echo "  Then: ollama serve && ollama pull llama3.1"
fi

echo ""

# ---------- Whisper ----------
info "Checking Whisper (speech-to-text)…"
WHISPER_BIN="${WHISPER_BIN:-whisper}"
if have "$WHISPER_BIN"; then
  ok "Whisper CLI found: $(command -v "$WHISPER_BIN")"
elif have whisper; then
  ok "Whisper CLI found: $(command -v whisper)"
else
  fail "Whisper CLI not found on PATH"
  echo "  Option A (openai-whisper):"
  echo "    pip3 install -U openai-whisper"
  echo "  Option B (whisper.cpp): build and set WHISPER_BIN in backend/.env"
  if have pip3; then
    read -r -p "Install openai-whisper with pip3 now? [y/N] " ans
    if [[ "${ans:-}" =~ ^[Yy]$ ]]; then
      pip3 install -U openai-whisper
      ok "openai-whisper installed"
    fi
  fi
fi

echo ""

# ---------- Piper ----------
info "Checking Piper (text-to-speech)…"
PIPER_BIN="${PIPER_BIN:-piper}"
if have "$PIPER_BIN"; then
  ok "Piper found: $(command -v "$PIPER_BIN")"
else
  fail "Piper not found on PATH"
  echo "  Download: https://github.com/rhasspy/piper/releases"
  echo "  Place binary on PATH as 'piper', then download an English voice .onnx"
  echo "  Example voice: en_US-lessac-medium.onnx"
fi

VOICE_DEFAULT="/usr/local/share/piper/en_US-lessac-medium.onnx"
VOICE_CANDIDATES=(
  "${PIPER_VOICE_MODEL:-}"
  "$VOICE_DEFAULT"
  "$HOME/.local/share/piper/en_US-lessac-medium.onnx"
  "$ROOT/backend/voices/en_US-lessac-medium.onnx"
)

FOUND_VOICE=""
for v in "${VOICE_CANDIDATES[@]}"; do
  [[ -z "$v" ]] && continue
  if [[ -f "$v" ]]; then
    FOUND_VOICE="$v"
    break
  fi
done

if [[ -n "$FOUND_VOICE" ]]; then
  ok "Piper voice model: $FOUND_VOICE"
else
  warn "No Piper voice model found"
  echo "  Download en_US-lessac-medium.onnx (+ .json) from Piper voices"
  echo "  Suggested path: $ROOT/backend/voices/"
  mkdir -p "$ROOT/backend/voices"
fi

echo ""

# ---------- Sync .env hints ----------
if [[ -f "$BACKEND_ENV" ]]; then
  info "backend/.env present"
  if [[ -n "$FOUND_VOICE" ]] && ! grep -q "PIPER_VOICE_MODEL=$FOUND_VOICE" "$BACKEND_ENV" 2>/dev/null; then
    warn "Consider setting PIPER_VOICE_MODEL=$FOUND_VOICE in backend/.env"
  fi
else
  warn "backend/.env missing — copy from backend/.env.example"
fi

echo ""
info "Probing API health (if server is running)…"
if curl -sf http://127.0.0.1:3000/api/v1/health >/dev/null 2>&1; then
  curl -s http://127.0.0.1:3000/api/v1/health | python3 -m json.tool 2>/dev/null || curl -s http://127.0.0.1:3000/api/v1/health
  echo ""
  if curl -sf http://127.0.0.1:3000/api/v1/health/ai >/dev/null 2>&1; then
    ok "AI probe:"
    curl -s http://127.0.0.1:3000/api/v1/health/ai | python3 -m json.tool 2>/dev/null || true
  fi
else
  warn "API not reachable on :3000 — start with: cd backend && npm run dev"
fi

echo ""
ok "Setup check finished"
echo "  App still works with text answers if Whisper/Piper/Ollama are offline."
echo "  Full guide: docs/LOCAL_AI_SETUP.md"
echo ""
