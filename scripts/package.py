"""Package a clean, already tested checkout. Never rebuild or publish here."""
from hashlib import sha256
from json import loads
from pathlib import Path
from subprocess import check_output, check_call
import sys
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent.parent


def git(*args):
    return check_output(["git", *args], cwd=root, text=True).strip()


def checksum(path):
    return sha256(path.read_bytes()).hexdigest()


def package():
    if git("status", "--porcelain"):
        raise SystemExit("Commit or set aside changes before packaging.")
    revision = git("rev-parse", "HEAD")
    version = loads((root / "package.json").read_text())["version"]
    lock = loads((root / "package-lock.json").read_text())
    if any(v != version for v in (lock["version"], lock["packages"][""]["version"])):
        raise SystemExit("Dependency lock and source version disagree.")
    for doc in ["START.txt", "release.md", "content.md", "inventory.md", "device-checklist.md", "licenses.md", "third-party.md"]:
        if version not in (root / "docs" / doc).read_text(encoding="utf-8")[:300]:
            raise SystemExit(f"Version missing from {doc}")
    prefix = root / f"physics-atlas-{version}"
    static = Path(str(prefix) + "-offline.zip")
    source = Path(str(prefix) + "-source.zip")
    if static.exists() or source.exists():
        raise SystemExit("An archive already exists for this version.")
    dist = root / "dist"
    for path in ["sw.js", "index.html", "manifest.webmanifest", "NOTICE.txt"]:
        if not (dist / path).is_file():
            raise SystemExit("Missing " + path)
    check_call([sys.executable, "scripts/preflight.py", "--dist"], cwd=root)
    if (dist / "LICENSE.txt").read_bytes() != (root / "LICENSE").read_bytes():
        raise SystemExit("Stale MIT license")
    if (dist / "NOTICE.txt").read_bytes() != (root / "public/NOTICE.txt").read_bytes():
        raise SystemExit("Stale license notices")
    if not any(version.encode() in p.read_bytes() for p in (dist / "assets").glob("*.js")):
        raise SystemExit("Check app version or rebuild dist")
    assets = sorted(p for p in dist.rglob("*") if p.is_file())
    inventory = "\n".join(f"{checksum(p)}  {p.relative_to(dist).as_posix()}" for p in assets)
    with ZipFile(static, "x", ZIP_DEFLATED) as archive:
        for path in assets:
            archive.write(path, path.relative_to(dist))
        archive.write(root / "docs/START.txt", "START.txt")
        for name in ("LICENSE", "THIRD_PARTY", "SECURITY.md", "KNOWN_ISSUES.md", "CHANGELOG.md"):
            archive.write(root / name, name)
        for name in git("ls-files", "docs").splitlines():
            if name.endswith((".md", ".txt")):
                archive.write(root / name, name)
        archive.writestr("BUILD.txt", f"Physics Atlas {version}\n{revision}\n\nSHA-256\n{inventory}\n")
    git("archive", "--format=zip", "--prefix=physics-atlas/", "--output", str(source), revision)
    for path in (static, source):
        with ZipFile(path) as archive:
            if archive.testzip() is not None:
                raise SystemExit("Archive check failed")
            if path == static:
                for asset in assets:
                    assert archive.read(asset.relative_to(dist).as_posix()) == asset.read_bytes()
            else:
                if archive.comment.decode() != revision:
                    raise SystemExit("Unexpected source revision")
                for name in git("ls-files").splitlines():
                    if archive.read("physics-atlas/" + name) != (root / name).read_bytes():
                        raise SystemExit("Source archive mismatch: " + name)
        print(checksum(path), path.name)
    check_call([sys.executable, "scripts/preflight.py", "--zip", str(static), str(source)], cwd=root)


if __name__ == "__main__":
    package()
