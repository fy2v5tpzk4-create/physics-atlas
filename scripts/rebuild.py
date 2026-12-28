"""Rebuild this trusted candidate from the packaged source, outside its checkout."""
from hashlib import sha256
from json import loads
from pathlib import Path
import os
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile

root = Path(__file__).resolve().parent.parent
version = loads((root / "package.json").read_text())["version"]
prefix = root / f"physics-atlas-{version}"
source = Path(str(prefix) + "-source.zip")
runtime = Path(str(prefix) + "-offline.zip")
npm = "npm.cmd" if os.name == "nt" else "npm"

def rebuild(folder):
    with ZipFile(source) as repository, ZipFile(runtime) as app:
        # These are locally built archives. Never run an unknown archive's scripts.
        label, revision, blank, heading, *assets = app.read("BUILD.txt").decode().splitlines()
        if (label != "Physics Atlas " + version or blank or heading != "SHA-256"
                or revision != repository.comment.decode()):
            raise SystemExit("Version or revision mismatch")
        if not all(name.startswith("physics-atlas/") and ".." not in name.split("/")
                   and "\\" not in name for name in repository.namelist()):
            raise SystemExit("Unexpected source path")
        repository.extractall(folder)
        project = folder / "physics-atlas"
        assert not (project / "node_modules").exists()
        args = [npm, "ci", "--no-audit", "--no-fund"]
        if "--offline" in sys.argv:
            args.append("--offline")
        subprocess.run(args, cwd=project, check=True)
        subprocess.run([npm, "run", "build"], cwd=project, check=True)
        dist = project / "dist"
        expected = {key: digest for digest, key in (line.split("  ", 1) for line in assets)}
        actual = {p.relative_to(dist).as_posix() for p in dist.rglob("*") if p.is_file()}
        if set(expected) != actual or len(actual) != len(assets):
            raise SystemExit("Asset list differs from BUILD.txt")
        for name, digest in expected.items():
            data = (dist / name).read_bytes()
            if sha256(data).hexdigest() != digest or app.read(name) != data:
                raise SystemExit("Rebuild differs: " + name)
        print(label, revision, len(expected), "assets matched byte-for-byte")

if __name__ == "__main__":
    with TemporaryDirectory(prefix="atlas-rebuild-") as folder:
        rebuild(Path(folder))
