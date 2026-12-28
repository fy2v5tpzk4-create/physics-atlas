"""Optional online due diligence. Reads public npm metadata, downloads no binaries."""
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
from time import sleep
from urllib.parse import quote
from urllib.request import urlopen

def verify(item):
    path, info = item
    name = path.split("node_modules/")[-1]
    version = info["version"]
    endpoint = "https://registry.npmjs.org/" + quote(name, safe="@") + "/" + quote(version)
    for attempt in range(3):
        try:
            with urlopen(endpoint, timeout=12) as response:
                data = json.load(response)
            break
        except (OSError, ValueError) as error:
            if attempt == 2:
                return f"{name} {version} metadata unavailable ({type(error).__name__})"
            sleep(1 + attempt)
    if (data.get("name") != name or data.get("version") != version or
        data.get("license") != info.get("license") or
        data.get("dist", {}).get("integrity") != info.get("integrity")):
        return f"{name} {version} metadata mismatch"
    return None

if __name__ == "__main__":
    deps = json.loads(Path("package-lock.json").read_text())["packages"]
    del deps[""]
    with ThreadPoolExecutor(max_workers=4) as pool:
        failures = list(filter(None, pool.map(verify, deps.items())))
    print(f"npm registry metadata matched for {len(deps)-len(failures)}/{len(deps)} package entries (name, version, license, integrity)")
    for issue in failures:
        print(issue)
    raise SystemExit(bool(failures))
