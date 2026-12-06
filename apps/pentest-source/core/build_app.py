"""Build a static companion from canonical records; runtime binaries are build artifacts."""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
PYODIDE = "314.0.7"
RUNTIME = ("pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json")



PUBLIC_RESOURCE_FIELDS = ("id", "title", "category", "groups", "url", "publisher", "tags", "description")

def public_resources(resources):
    """Export learning references, excluding personal links and private company source URLs."""
    from urllib.parse import urlparse, parse_qs
    result = []
    for item in resources:
        parsed = urlparse(item["url"])
        parts = parsed.path.strip("/").split("/")
        company_source = parsed.hostname in {"github.com", "raw.githubusercontent.com"} and parts[0].casefold() in {"hephzibahbehulah", "hephzibahbehulahhq"}
        sensitive_query = {key.casefold() for key in parse_qs(parsed.query)} & {"token", "access_token", "password", "secret", "session", "api_key"}
        if "Personal" in item.get("groups", []) or company_source or parsed.username or parsed.password or sensitive_query:
            continue
        result.append({key: item[key] for key in PUBLIC_RESOURCE_FIELDS if key in item})
    return result

def build(destination, *, download_runtime=False):
    from tools.case_adapters import ADAPTERS
    from tools.hub import load_tools
    from links.browser import load_links
    from learning.paths import load_paths
    from labs.engine import load_labs
    from quizzes.engine import load_questions
    destination = Path(destination).resolve()
    if destination == ROOT or ROOT in destination.parents and destination.parts[len(ROOT.parts)] not in {"build-app", "dist-app"}:
        raise ValueError("Build outside source, or under the ignored build-app/dist-app directories.")
    if destination.exists() and any(destination.iterdir()) and not (destination / ".app-build").is_file():
        raise ValueError("Refusing to overwrite a non-build directory.")
    destination.mkdir(parents=True, exist_ok=True)
    (destination / ".app-build").write_text("Owned generated companion build\n", encoding="utf-8")
    for source in (ROOT / "app").iterdir():
        if source.is_file() and source.suffix in {".html", ".js", ".css", ".svg", ".webmanifest", ".json"}:
            shutil.copyfile(source, destination / source.name)
    # Earlier local preview builds included this non-web entrypoint. It is generated
    # output only, never the canonical app/desktop.py source.
    if (destination / "desktop.py").is_file():
        (destination / "desktop.py").unlink()
    runtime = destination / "runtime"
    runtime.mkdir(exist_ok=True)
    for name in RUNTIME:
        target = runtime / name
        if not target.exists():
            if not download_runtime:
                raise ValueError("Runtime missing; use --download-runtime for the pinned official distribution.")
            with urllib.request.urlopen(f"https://cdn.jsdelivr.net/pyodide/v{PYODIDE}/full/{name}", timeout=120) as response:
                target.write_bytes(response.read())
    licence = runtime / "LICENSE-pyodide.txt"
    if not licence.exists():
        if not download_runtime:
            raise ValueError("Pyodide licence missing")
        with urllib.request.urlopen(f"https://raw.githubusercontent.com/pyodide/pyodide/{PYODIDE}/LICENSE", timeout=60) as response:
            licence.write_bytes(response.read())
    python_licence = runtime / "LICENSE-python.txt"
    if not python_licence.exists():
        if not download_runtime:
            raise ValueError("Python licence missing")
        with urllib.request.urlopen("https://raw.githubusercontent.com/python/cpython/v3.14.0/LICENSE", timeout=60) as response:
            python_licence.write_bytes(response.read())
    (runtime / "SOURCE.txt").write_text(f"Pyodide {PYODIDE}\nhttps://pyodide.org/en/stable/usage/downloading-and-deploying.html\n"
                                       f"Unmodified Pyodide source: https://github.com/pyodide/pyodide/tree/{PYODIDE}\n"
                                       "CPython source: https://github.com/python/cpython/tree/3.14\n"
                                       "Pinned build downloaded over HTTPS. Hashes in asset-manifest.json describe these bytes; not an independent upstream signature verification.\n", encoding="utf-8")
    shutil.copyfile(ROOT / "learning/scenarios.py", destination / "scenarios.py")
    shutil.copyfile(ROOT / "learning/network_lab.py", destination / "network_lab.py")
    commit = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip()
    dirty = bool(subprocess.run(["git", "status", "--porcelain"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip())
    data = {"build": {"commit": commit, "source_dirty": dirty, "app_version": "cyber-workbench-2", "pyodide": PYODIDE},
            "analysis_adapters": ADAPTERS, "tools": load_tools(), "resources": public_resources(load_links()), "paths": load_paths(), "labs": load_labs(), "questions": load_questions()}
    (destination / "data.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    from PIL import Image, ImageDraw
    for size in (192, 512):
        im = Image.new("RGB", (size, size), "#0a1118")
        draw = ImageDraw.Draw(im)
        points = [(size*x/192, size*y/192) for x, y in [(96,26),(151,49),(151,92),(130,140),(96,168),(62,140),(41,92),(41,49),(96,26)]]
        draw.line(points, fill="#48d8d0", width=max(4,size//24), joint="curve")
        draw.line([(size*x/192,size*y/192) for x,y in [(66,100),(86,120),(128,72)]], fill="#e8bd62", width=max(6,size//18), joint="curve")
        im.save(destination / f"icon-{size}.png")
    files = sorted(p.relative_to(destination).as_posix() for p in destination.rglob("*")
                   if p.is_file() and p.name not in {"sw.js", "asset-manifest.json", ".app-build"})
    hashes = {name: hashlib.sha256((destination / name).read_bytes()).hexdigest() for name in files}
    digest = hashlib.sha256(json.dumps(hashes, sort_keys=True).encode()).hexdigest()[:16]
    sw = (ROOT / "app/sw.js").read_text(encoding="utf-8").replace("__BUILD__", digest).replace("__FILES__", json.dumps(["./" + name for name in files]))
    (destination / "sw.js").write_text(sw, encoding="utf-8", newline="\n")
    hashes["sw.js"] = hashlib.sha256(sw.encode()).hexdigest()
    (destination / "asset-manifest.json").write_text(json.dumps({"digest": digest, "sha256": hashes}, indent=2), encoding="utf-8")
    return {"directory": str(destination), "files": len(hashes), "digest": digest, "build": data["build"]}


if __name__ == "__main__":
    import sys
    sys.path.insert(0, str(ROOT))
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", required=True, type=Path)
    parser.add_argument("--download-runtime", action="store_true")
    args = parser.parse_args()
    print(json.dumps(build(args.out, download_runtime=args.download_runtime)))
