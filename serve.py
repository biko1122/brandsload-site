"""Dev server with clean URLs (about -> about.html). Usage: python serve.py [port]"""
import http.server, os, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "site")


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_GET(self):
        p = self.path.split("?")[0].split("#")[0]
        if not p.endswith("/") and not os.path.splitext(p)[1] and os.path.isfile(os.path.join(ROOT, p.lstrip("/") + ".html")):
            self.path = p + ".html"
        super().do_GET()

    def send_error(self, code, *a, **k):
        page = os.path.join(ROOT, "404.html")
        if code == 404 and os.path.isfile(page):
            body = open(page, "rb").read()
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        else:
            super().send_error(code, *a, **k)


http.server.ThreadingHTTPServer(("127.0.0.1", int(os.environ.get("PORT") or (sys.argv[1] if len(sys.argv) > 1 else 4173))), H).serve_forever()
