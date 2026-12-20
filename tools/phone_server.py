#!/usr/bin/env python3
"""Serve the delivered videos (~/Desktop/Work/Vids) to a phone on the same Wi-Fi.

    npm run phone            -> prints http://<mac-ip>:8765 ; open it on the phone

One page lists every video, newest first: player, Save button, and copy buttons for the
title / description / Instagram caption / pinned comment from upload.txt.
Only the mp4, thumbnail.jpg and upload.txt of each video are served (never extras/).
Stdlib only. Supports HTTP Range requests (iPhone Safari needs them to play video).
"""
import html, os, re, socket, sys, urllib.parse
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from pathlib import Path

ROOT = Path.home() / "Desktop/Work/Vids"
PORT = int(os.environ.get("PORT", "8765"))
ALLOWED = re.compile(r"^\d{4}-\d{2}/[\w.-]+/([\w.-]+\.mp4|thumbnail\.jpg|upload\.txt)$")
TYPES = {".mp4": "video/mp4", ".jpg": "image/jpeg", ".txt": "text/plain; charset=utf-8"}


def videos():
    out = []
    for d in sorted(ROOT.glob("*/*/"), reverse=True):
        mp4 = d / f"{d.name}.mp4"
        if not mp4.exists():
            continue
        rel = f"{d.parent.name}/{d.name}"
        up = (d / "upload.txt").read_text("utf-8") if (d / "upload.txt").exists() else ""
        out.append((rel, d.name, mp4, up))
    return out


def fields(up):
    """Pull the labelled blocks out of upload.txt (**Label:** text, possibly multi-line)."""
    parts = re.split(r"^\*\*(.+?):\*\*[ \t]*", up, flags=re.M)
    got = {}
    for i in range(1, len(parts) - 1, 2):
        got[parts[i].strip()] = parts[i + 1].strip()
    return got


def page():
    cards = []
    for rel, name, mp4, up in videos():
        f = fields(up)
        q = urllib.parse.quote
        mb = mp4.stat().st_size / 1e6
        btns = []
        for label in f:
            val = f[label]
            if not val:
                continue
            btns.append(
                f'<details><summary>{html.escape(label)}</summary><pre>{html.escape(val)}</pre>'
                f'<button onclick="cp(this)">Copy</button></details>')
        thumb = ""
        if (mp4.parent / "thumbnail.jpg").exists():
            t = f"/f/{q(rel)}/thumbnail.jpg"
            thumb = (f'<details><summary>Thumbnail</summary><img class=thumb src="{t}" loading=lazy>'
                     f'<a class="save alt" href="{t}?dl=1" download="{html.escape(name)}_thumbnail.jpg">⬇ Save thumbnail</a></details>')
        cards.append(f"""
<section>
  <h2>{html.escape(f.get('Title', name))}</h2>
  <p class=meta>{html.escape(name)} · {mb:.0f} MB</p>
  <video controls playsinline preload="none" poster="/f/{q(rel)}/thumbnail.jpg" src="/f/{q(rel)}/{q(name)}.mp4"></video>
  <a class=save href="/f/{q(rel)}/{q(name)}.mp4?dl=1" download="{html.escape(name)}.mp4">⬇ Save video</a>
  {thumb}
  {''.join(btns)}
</section>""")
    return f"""<!doctype html><html><head><meta charset=utf-8>
<meta name=viewport content="width=device-width,initial-scale=1"><title>toonout vids</title>
<style>
body{{font:16px -apple-system,system-ui,sans-serif;margin:0;padding:12px;background:#111;color:#eee}}
h1{{font-size:20px}} h2{{font-size:17px;margin:0 0 4px}} .meta{{color:#999;margin:0 0 8px;font-size:13px}}
section{{background:#1d1d1d;border-radius:14px;padding:12px;margin:0 0 16px}}
video{{width:100%;max-height:70vh;border-radius:10px;background:#000}}
.save{{display:block;text-align:center;background:#ffcc00;color:#111;font-weight:700;padding:12px;border-radius:10px;margin:8px 0;text-decoration:none}}
.alt{{background:#2e2e2e;color:#fff}} .thumb{{width:100%;border-radius:10px;margin-top:8px}}
details{{border-top:1px solid #333;padding:8px 0}} summary{{font-weight:600}}
pre{{white-space:pre-wrap;font:14px -apple-system,system-ui,sans-serif;background:#000;padding:8px;border-radius:8px}}
button{{background:#3a7bff;color:#fff;border:0;border-radius:8px;padding:8px 16px;font-size:15px}}
</style></head><body><h1>📦 toonout.shorts</h1>{''.join(cards) or '<p>No videos yet.</p>'}
<script>
function cp(b){{const t=b.previousElementSibling.innerText;
 const done=()=>{{b.textContent='Copied ✓';setTimeout(()=>b.textContent='Copy',1500)}};
 if(navigator.clipboard&&window.isSecureContext){{navigator.clipboard.writeText(t).then(done);return}}
 const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();
 document.execCommand('copy');a.remove();done()}}
</script></body></html>"""


class H(BaseHTTPRequestHandler):
    def log_message(self, fmt, *a):
        pass

    def do_GET(self):
        url = urllib.parse.urlparse(self.path)
        if url.path == "/":
            body = page().encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        rel = urllib.parse.unquote(url.path[3:]) if url.path.startswith("/f/") else ""
        if not ALLOWED.match(rel) or ".." in rel:
            self.send_error(404)
            return
        p = ROOT / rel
        if not p.is_file():
            self.send_error(404)
            return
        size = p.stat().st_size
        start, end = 0, size - 1
        m = re.match(r"bytes=(\d*)-(\d*)", self.headers.get("Range", ""))
        if m and (m[1] or m[2]):
            if m[1]:
                start = int(m[1])
                end = min(int(m[2]), size - 1) if m[2] else size - 1
            else:
                start = max(0, size - int(m[2]))
            self.send_response(206)
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        else:
            self.send_response(200)
        self.send_header("Content-Type", TYPES.get(p.suffix, "application/octet-stream"))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(end - start + 1))
        if "dl=1" in url.query:
            fn = p.name if p.suffix != ".jpg" else f"{p.parent.name}_thumbnail.jpg"
            self.send_header("Content-Disposition", f'attachment; filename="{fn}"')
        self.end_headers()
        with open(p, "rb") as fh:
            fh.seek(start)
            left = end - start + 1
            try:
                while left > 0:
                    chunk = fh.read(min(1 << 20, left))
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    left -= len(chunk)
            except (BrokenPipeError, ConnectionResetError):
                pass


def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))
        return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()


if __name__ == "__main__":
    srv = ThreadingHTTPServer(("0.0.0.0", PORT), H)
    print(f"Open on your phone (same Wi-Fi):  http://{lan_ip()}:{PORT}")
    print("Ctrl+C to stop.")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        sys.exit(0)
