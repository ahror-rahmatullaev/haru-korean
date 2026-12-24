#!/bin/zsh
cd "${0:A:h}" || exit 1
if [[ -x voice/.venv/bin/python && -d voice/super/onnx ]]; then
  exec voice/.venv/bin/python voice/haru_service.py --open
else
  open index.html
fi
