#!/usr/bin/env python3
"""Markdown (#/##/###, '- ' bullets, **bold**, *italic*) -> HTML for Google Docs import."""
import base64, hashlib, html, pathlib, re, sys

LOGO = pathlib.Path(__file__).resolve().parent.parent / "assets" / "sustainable-scholars-logo.png"
BASE = "font-family:'Times New Roman';text-align:justify;line-height:1.3;"
SIZE = {"h1": 18, "h2": 14, "h3": 12, "p": 12, "li": 12}

def block(tag, text):
    t = html.escape(text, quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)
    t = re.sub(r"(?<!\*)\*(?!\*)(.+?)\*", r"<i>\1</i>", t)
    style = f"{BASE}font-size:{SIZE[tag]}pt;margin-bottom:6pt"
    return f'<{tag} style="{style}"><span style="font-family:\'Times New Roman\'">{t}</span></{tag}>'

def build(md):
    data = base64.b64encode(LOGO.read_bytes()).decode()
    out = ['<html><head><meta charset="utf-8"></head><body>',
           f'<p style="text-align:center"><img src="data:image/png;base64,{data}" width="130"></p>']
    in_list = False
    for line in md.splitlines():
        line = line.strip()
        if line.startswith("- "):
            if not in_list:
                out.append("<ul>")
                in_list = True
            out.append(block("li", line[2:]))
            continue
        if in_list:
            out.append("</ul>")
            in_list = False
        if not line or line == "---":
            continue
        m = re.match(r"(#{1,3}) (.*)", line)
        out.append(block(f"h{len(m[1])}", m[2]) if m else block("p", line))
    if in_list:
        out.append("</ul>")
    return "\n".join(out + ["</body></html>"])

if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]
    result = build(pathlib.Path(src).read_text(encoding="utf-8")).encode("utf-8")
    pathlib.Path(dst).write_bytes(result)
    print(hashlib.sha256(result).hexdigest())
