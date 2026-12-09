"""Concurrent static server used by candidate browser tests."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path


REPOSITORY_ROOT = Path(__file__).resolve().parents[3]
directory = Path(os.environ.get("LDP_CANDIDATE_DIR", REPOSITORY_ROOT)).resolve()
port = int(os.environ.get("LDP_PORT", "4173"))


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


server = ThreadingHTTPServer(("127.0.0.1", port), partial(QuietHandler, directory=directory))
server.daemon_threads = True
server.serve_forever()
