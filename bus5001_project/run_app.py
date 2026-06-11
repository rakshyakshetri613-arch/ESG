"""Run the BUS5001 ESG analytics prototype locally.

This file intentionally uses Python's built-in HTTP server so the app can be
opened by markers without installing Flask or other packages.
"""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import webbrowser

PORT = 8000
ROOT = Path(__file__).resolve().parent

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        print("[BUS5001 app]", format % args)

if __name__ == "__main__":
    address = ("", PORT)
    server = ThreadingHTTPServer(address, QuietHandler)
    url = f"http://localhost:{PORT}/web/index.html"
    print(f"BUS5001 ESG prototype running at {url}")
    print("Press Ctrl+C to stop.")
    try:
        webbrowser.open(url)
        server.serve_forever()
    except KeyboardInterrupt:
        print("Stopping BUS5001 ESG prototype.")
        server.server_close()
