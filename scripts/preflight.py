"""Offline, read-only hygiene and local-link checks for the release tree.

Never prints matched values. A heuristic check is only one layer of review.
Run from the project root. Use --history only with a complete Git checkout.
"""
import argparse
import json
from pathlib import Path, PurePosixPath
import posixpath
import re
import struct
import subprocess
from urllib.parse import urlsplit, unquote
from zipfile import ZipFile

BAD_NAMES = re.compile(
    r'(^|/)(?:\.git|node_modules|artifacts|test-results|playwright-report|coverage|dist|'
    r'__pycache__|\.DS_Store|Thumbs\.db|\.npmrc|\.env(?:\..*)?|id_rsa|credentials)(/|$)'
    r'|\.(?:map|log|har|pem|key|pfx|p12|zip|bak|swp|sqlite|pyc)$', re.I)
RULES = {
    "embedded token": r'\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[\w]{40,}|npm_[\w]{30,}|sk-(?:proj-)?[\w-]{24,}|AKIA[A-Z0-9]{16}|AIza[\w-]{35}|xox[bpars]-[\w-]{16,})',
    "private key": r'-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----',
    "credential URL": r'https?://[^/\s<>]+:[^/\s<>]+@',
    "secret assignment": r'''(?i)\b(?:api[_-]?key|client[_-]?secret|password|access[_-]?token|auth[_-]?token)\b["']?\s*[:=]\s*["'][^"'\r\n]{6,}''',
    "private path": r'(?i)(?:/(?:workspace|home|Users)/[\w.-]+|[a-z]:[\\/]+Users[\\/]+[\w.-]+)',
    "mail address": r'[\w.%+-]+@[\w.-]+\.[a-zA-Z]{2,}\b',
    "private host": r'(?i)https?://(?:10\.\d+\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.|[\w.-]+\.(?:internal|corp|local)\b)',
}
RULES = {k: re.compile(v) for k, v in RULES.items()}
LINK = re.compile(r'!?\[[^\]\n]*\]\(([^)\s]+)\)')
issues = set()

def check(path, data, paths=None):
    if BAD_NAMES.search(path) or path.startswith("/") or ".." in PurePosixPath(path).parts or "\\" in path:
        issues.add((path, "unexpected path"))
    if path.endswith(".png"):
        assert data.startswith(b'\x89PNG\r\n\x1a\n'), path
        i = 8
        while i < len(data):
            n, tag = struct.unpack(">I4s", data[i:i+8])
            if tag in (b"tEXt", b"zTXt", b"iTXt", b"eXIf"):
                issues.add((path, "review PNG metadata"))
            i += n+12
        return
    if path.endswith(".woff2") and data.startswith(b"wOF2"):
        return
    try:
        text = data.decode("utf-8")
    except UnicodeError:
        issues.add((path, "unexpected binary file"))
        return
    for name, regex in RULES.items():
        if regex.search(text):
            issues.add((path, name))
    if paths is not None and path.endswith(".md"):
        for dest in LINK.findall(text):
            u = urlsplit(dest)
            if u.scheme in ("http", "https") or not u.path:
                continue
            target = posixpath.normpath(posixpath.join(posixpath.dirname(path), unquote(u.path)))
            if target not in paths and not any(p.startswith(target+"/") for p in paths):
                issues.add((path, "unresolved relative link " + target))
    if path.endswith("package-lock.json"):
        deps=json.loads(text)["packages"]
        for k, meta in deps.items():
            if k and (not meta.get("resolved","").startswith("https://registry.npmjs.org/")
                      or not meta.get("integrity","").startswith("sha512-")):
                issues.add((path, "review package source or integrity for "+k))

def git(*args):
    return subprocess.check_output(["git", *args])

def history():
    if git("rev-parse", "--is-shallow-repository").strip() != b"false":
        raise SystemExit("Full history required")
    objects = git("rev-list", "--objects", "--all").decode().splitlines()
    paths = dict(line.split(" ",1) for line in objects if " " in line)
    batch = subprocess.run(["git","cat-file","--batch"],input=("\n".join(paths)+"\n").encode(),
                           stdout=subprocess.PIPE,check=True).stdout
    i = n = 0
    while i < len(batch):
        j = batch.index(b"\n",i)
        oid, kind, size = batch[i:j].decode().split()
        i = j+1
        if kind=="blob":
            check(paths[oid], batch[i:i+int(size)])
            n += 1
        i += int(size)+1
    check("commit-messages",git("log","--all","--format=%B"))
    print("Git history:", n, "unique blobs plus commit messages. Review author identities separately.")

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--history",action="store_true")
    ap.add_argument("--zip",nargs="+",type=Path,default=[])
    ap.add_argument("--dist",action="store_true")
    args=ap.parse_args()
    if args.history:
        history()
    if not args.zip:
        if Path(".git").exists():
            names=git("ls-files","--cached","--others","--exclude-standard","-z").decode().strip("\0").split("\0")
        else:
            names=[p.as_posix() for p in Path(".").rglob("*") if p.is_file() and p.parts[0] not in ("node_modules","dist","test-results","artifacts","playwright-report")]
        for path in names:
            if Path(path).is_symlink():
                issues.add((path, "symbolic link"))
            else:
                check(path,Path(path).read_bytes(),names)
        print(len(names),"source files checked including Markdown targets")
    if args.dist:
        files=[p for p in Path("dist").rglob("*") if p.is_file()]
        assert Path("dist/sw.js").is_file()
        for p in files:
            if p.is_symlink() or p.suffix not in (".js",".css",".webmanifest",".woff2",".svg",".txt",".html"):
                issues.add((p.name,"unexpected production asset"))
            check(p.relative_to("dist").as_posix(), p.read_bytes())
        print(len(files),"production files checked")
    for path in args.zip:
        with ZipFile(path) as z:
            assert len(set(z.namelist()))==len(z.namelist()) and z.testzip() is None
            for member in z.infolist():
                if member.external_attr >> 28 == 10:
                    issues.add((member.filename,"archived symlink"))
                if not member.is_dir():
                    check(member.filename,z.read(member))
            print(path.name, "archive integrity and hygiene checked")
    if issues:
        for issue in sorted(issues):
            print(*issue)
        raise SystemExit("Review findings before packaging.")
    print("No findings under the configured heuristics.")

if __name__ == "__main__":
    main()
