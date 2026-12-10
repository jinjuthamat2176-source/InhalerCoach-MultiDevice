#!/bin/bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
APP_DIR="$ROOT/app"
SERVER_PID=""
PORT=""
SERVER_NAME=""

if [[ ! -f "$APP_DIR/index.html" ]]; then
  echo "ไม่พบ app/index.html ในโฟลเดอร์โปรเจกต์"
  exit 1
fi

find_python3() {
  local candidate
  candidate="$(command -v python3 2>/dev/null || true)"
  [[ -n "$candidate" ]] || return 1
  # Avoid Apple's command-line-tools placeholder when developer tools are absent.
  if [[ "$candidate" == "/usr/bin/python3" ]]; then
    if ! /usr/bin/xcode-select -p >/dev/null 2>&1; then return 1; fi
  fi
  "$candidate" -c 'import http.server' >/dev/null 2>&1 || return 1
  printf '%s' "$candidate"
}

find_ruby_webrick() {
  local candidate
  candidate="$(command -v ruby 2>/dev/null || true)"
  [[ -n "$candidate" ]] || return 1
  "$candidate" -rwebrick -e 'exit 0' >/dev/null 2>&1 || return 1
  printf '%s' "$candidate"
}

find_free_port() {
  local candidate
  for candidate in {8000..8010}; do
    if ! command -v lsof >/dev/null 2>&1 || ! lsof -nP -iTCP:"$candidate" -sTCP:LISTEN >/dev/null 2>&1; then
      printf '%s' "$candidate"
      return 0
    fi
  done
  return 1
}

cleanup() {
  if [[ -n "$SERVER_PID" ]] && kill -0 "$SERVER_PID" >/dev/null 2>&1; then
    kill -TERM "$SERVER_PID" >/dev/null 2>&1 || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

PYTHON_BIN="$(find_python3 || true)"
RUBY_BIN=""
if [[ -z "$PYTHON_BIN" ]]; then
  RUBY_BIN="$(find_ruby_webrick || true)"
fi

if [[ -z "$PYTHON_BIN" && -z "$RUBY_BIN" ]]; then
  echo "ไม่พบ Python 3 ที่ใช้งานได้หรือ Ruby WEBrick"
  echo "กำลังเปิด app/index.html โดยตรงแทน (ไม่มี Local Server)"
  open "$APP_DIR/index.html"
  exit 0
fi

PORT="$(find_free_port || true)"
if [[ -z "$PORT" ]]; then
  echo "ไม่พบพอร์ตว่างระหว่าง 8000–8010 กรุณาปิด Local Server อื่นแล้วลองใหม่"
  exit 1
fi

if [[ -n "$PYTHON_BIN" ]]; then
  SERVER_NAME="Python 3"
  "$PYTHON_BIN" -c '
import functools, http.server, sys
port, directory = int(sys.argv[1]), sys.argv[2]
class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()
    def log_message(self, format, *args):
        pass
handler = functools.partial(NoCacheHandler, directory=directory)
http.server.ThreadingHTTPServer(("127.0.0.1", port), handler).serve_forever()
' "$PORT" "$APP_DIR" >/dev/null 2>&1 &
  SERVER_PID=$!
else
  SERVER_NAME="Ruby WEBrick"
  "$RUBY_BIN" -rwebrick -e '
    port = ARGV.shift.to_i
    root = ARGV.shift
    logger = WEBrick::Log.new($stderr, WEBrick::Log::WARN)
    server = WEBrick::HTTPServer.new(
      Port: port,
      BindAddress: "127.0.0.1",
      DocumentRoot: root,
      AccessLog: [],
      Logger: logger,
      RequestCallback: proc { |_req, res|
        res["Cache-Control"] = "no-store, no-cache, must-revalidate"
        res["Pragma"] = "no-cache"
        res["Expires"] = "0"
      }
    )
    trap("INT") { server.shutdown }
    trap("TERM") { server.shutdown }
    server.start
  ' "$PORT" "$APP_DIR" >/dev/null 2>&1 &
  SERVER_PID=$!
fi

URL="http://127.0.0.1:${PORT}/"
READY=0
for _ in {1..30}; do
  if ! kill -0 "$SERVER_PID" >/dev/null 2>&1; then break; fi
  if command -v lsof >/dev/null 2>&1 && lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
    READY=1
    break
  fi
  sleep 0.2
done

if [[ "$READY" != "1" ]]; then
  echo "Local Server ไม่พร้อมใช้งาน โปรดเปิด app/index.html โดยตรง"
  exit 1
fi

echo ""
echo "InhalerCoach Multi-Device — Educational Demo"
echo "Server: $SERVER_NAME"
echo "URL: $URL"
echo "Bind: 127.0.0.1 (เครื่องนี้เท่านั้น)"
echo "Document root: app/ เท่านั้น"
echo "กด Control + C ใน Terminal เพื่อปิด Server"
echo ""
if [[ "${INHALERCOACH_NO_OPEN:-0}" != "1" ]]; then
  open "$URL"
fi
wait "$SERVER_PID"
