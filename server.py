#!/usr/bin/env python3
"""Zero-clone proxy: local HTML/CSS, proxy everything else to why.zero.university.
   Also rewrites common Draco/Basis paths that Three.js uses to /vendor/ equivalents.
"""
import http.server, subprocess, os
from urllib.parse import unquote

REMOTE = "https://why.zero.university"
LOCAL_DIR = os.path.dirname(os.path.abspath(__file__))

# Path rewrites (client asks for /libs/draco/X → proxy fetches /vendor/draco/X from REMOTE)
PATH_REWRITES = [
    ('/libs/draco/', '/vendor/draco/'),
    ('/libs/basis/', '/vendor/basis/'),
]

def resolve_remote_path(path):
    """Given incoming path, return what to fetch from REMOTE."""
    for old, new in PATH_REWRITES:
        if path.startswith(old):
            return new + path[len(old):]
    return path

def is_local(path):
    """Serve any file that exists under LOCAL_DIR; proxy only what we don't have."""
    rel = unquote(path).lstrip('/')
    full = os.path.normpath(os.path.join(LOCAL_DIR, rel or 'index.html'))
    return full.startswith(LOCAL_DIR + os.sep) and os.path.isfile(full)

class H(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split('?')[0]
        if is_local(path):
            super().do_GET()
            return
        remote_path = resolve_remote_path(path)
        remote_url = REMOTE + remote_path
        try:
            r = subprocess.run(
                ['curl','-sk','-L','--max-time','20',
                 '-H','User-Agent: Mozilla/5.0',
                 remote_url],
                capture_output=True, timeout=25
            )
            if r.returncode == 0 and r.stdout:
                self.send_response(200)
                self.send_header('Content-Type', self._ctype(path))
                self.send_header('Content-Length', str(len(r.stdout)))
                self.send_header('Cache-Control', 'public, max-age=3600')
                self.end_headers()
                self.wfile.write(r.stdout)
            else:
                self.send_error(502, f"curl rc={r.returncode}")
        except Exception as e:
            self.send_error(502, str(e))

    def _ctype(self, p):
        p = p.lower()
        if p.endswith('.glb'): return 'model/gltf-binary'
        if p.endswith('.webp'): return 'image/webp'
        if p.endswith('.ktx2'): return 'image/ktx2'
        if p.endswith('.svg'): return 'image/svg+xml'
        if p.endswith('.jpg') or p.endswith('.jpeg'): return 'image/jpeg'
        if p.endswith('.png'): return 'image/png'
        if p.endswith('.css'): return 'text/css'
        if p.endswith('.js'): return 'application/javascript'
        if p.endswith('.wasm'): return 'application/wasm'
        if p.endswith('.mp3'): return 'audio/mpeg'
        if p.endswith('.mp4'): return 'video/mp4'
        if p.endswith('.webm'): return 'video/webm'
        if p.endswith('.otf'): return 'font/otf'
        if p.endswith('.ttf'): return 'font/ttf'
        if p.endswith('.json'): return 'application/json'
        if p.endswith('.woff2'): return 'font/woff2'
        return 'application/octet-stream'

    def log_message(self, f, *a):
        print(f"  {a[0]} → {resolve_remote_path(a[0].split(' ')[0])}", flush=True)

if __name__ == '__main__':
    os.chdir(LOCAL_DIR)
    port = 8777
    http.server.ThreadingHTTPServer(('', port), H).serve_forever()
