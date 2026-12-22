#!/usr/bin/env python3
"""Compile modular studio_src/ files into a standalone single-file studio.html."""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT_HTML = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else HERE.parent / "studio.html"

tpl = (HERE / "index.html").read_text(encoding="utf-8")

# Assemble drawing-code from engine.js + roster.js + lipsync.js
engine = (HERE / "characters/engine.js").read_text(encoding="utf-8")
roster = (HERE / "characters/roster.js").read_text(encoding="utf-8")
lipsync = (HERE / "characters/lipsync.js").read_text(encoding="utf-8")
drawing_code = (
    engine
    .replace("{{CHAR_ROSTER_BLOCK}}", roster.strip())
    .replace("{{CHAR_LIPSYNC_BLOCK}}", lipsync.strip())
)

replacements = {
    "{{STYLE_NORMANDY_PANEL}}": (HERE / "styles/normandy_panel.css").read_text(encoding="utf-8").strip(),
    "{{SCRIPT_NORMANDY_BOOTSTRAP}}": (HERE / "characters/bootstrap.js").read_text(encoding="utf-8").strip(),
    "{{SCRIPT_DRAWING_CODE}}": drawing_code.strip(),
    "{{SCRIPT_CHAR_GRIPS}}": (HERE / "characters/grips.js").read_text(encoding="utf-8").strip(),
    "{{SCRIPT_CODE_EDITOR}}": (HERE / "characters/code_editor.js").read_text(encoding="utf-8").strip(),
    "{{SCRIPT_TABS}}": (HERE / "characters/tabs.js").read_text(encoding="utf-8").strip(),
    "{{SCRIPT_PINOY_BAHAY}}": (HERE / "scene3d/pinoy_bahay.js").read_text(encoding="utf-8").strip(),
    "{{SCRIPT_GIANT_OAK}}": (HERE / "scene3d/giant_oak.js").read_text(encoding="utf-8").strip(),
    "{{SCRIPT_APP_MODULE}}": (HERE / "scene3d/app_module.js").read_text(encoding="utf-8").strip(),
    "{{SCRIPT_HEAD_POSE_QA}}": (HERE / "scene3d/head_pose_qa.js").read_text(encoding="utf-8").strip(),
}

out = tpl
for token, content in replacements.items():
    assert token in out, f"Missing placeholder {token}"
    out = out.replace(token, content, 1)

OUT_HTML.parent.mkdir(parents=True, exist_ok=True)
OUT_HTML.write_text(out, encoding="utf-8")
print(f"Built {OUT_HTML} ({len(out):,} bytes, {out.count(chr(10))+1:,} lines)")
