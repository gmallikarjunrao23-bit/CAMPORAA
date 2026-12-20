"""Run the browser suite against a disposable copy of the deployed Track A API."""
import os
from pathlib import Path
import secrets
import sqlite3
import subprocess
import sys
from tempfile import TemporaryDirectory
from threading import Thread
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial

ROOT = Path(__file__).resolve().parents[2]
API = Path(sys.argv[1]).resolve()


def start(server):
    Thread(target=server.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{server.server_port}"


with TemporaryDirectory() as tmp:
    os.environ.update(DB_PATH=f"{tmp}/campora.db", UPLOAD_DIR=f"{tmp}/uploads",
                      DEMO_PASSWORD=secrets.token_urlsafe(), SECRET_KEY=secrets.token_urlsafe())
    for key in ("AI_API_KEY", "GROQ_API_KEY", "CAMPORA_AI_CHECK"):
        os.environ.pop(key, None)
    subprocess.run([sys.executable, API / "database/init_db.py"], check=True)
    sys.path.insert(0, str(API / "backend"))
    from app import app
    from werkzeug.serving import make_server
    env = {**os.environ, "E2E_PASSWORD": os.environ["DEMO_PASSWORD"]}
    with sqlite3.connect(env["DB_PATH"]) as db:
        for role, email in db.execute("select role, email from users"):
            env[f"E2E_{role.upper()}_EMAIL"] = email
    env["E2E_API_BASE"] = start(make_server("127.0.0.1", 0, app, threaded=True))
    env["E2E_URL"] = start(ThreadingHTTPServer(("127.0.0.1", 0),
                           partial(SimpleHTTPRequestHandler, directory=str(ROOT / "frontend"))))
    subprocess.run([sys.executable, ROOT / "tests/e2e/suite.py"], env=env, check=True)
