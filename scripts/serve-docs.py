"""Serve the production docs locally with gzip negotiation and cache validators."""
import gzip
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
import os

os.chdir(Path(__file__).resolve().parents[1] / "apps/docs/dist")


class Docs(SimpleHTTPRequestHandler):
    def send_head(self):
        path = Path(self.translate_path(self.path))
        if path.is_dir():
            path = path / "index.html"
        if (path.suffix not in {".js", ".css", ".json", ".html", ".svg", ".txt"}
                or not path.is_file() or "gzip" not in self.headers.get("Accept-Encoding", "").lower()):
            return super().send_head()
        content = gzip.compress(path.read_bytes(), compresslevel=6)
        self.send_response(200)
        self.send_header("Content-Type", self.guess_type(str(path)))
        self.send_header("Content-Encoding", "gzip")
        self.send_header("Vary", "Accept-Encoding")
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Last-Modified", self.date_time_string(path.stat().st_mtime))
        self.end_headers()
        return BytesIO(content)


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 8080), Docs) as server:
        server.serve_forever()
