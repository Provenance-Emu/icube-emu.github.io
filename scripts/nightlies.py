"""Index the retained alpha assets. Cache only verified plist fields, never IPAs."""
import hashlib
import json
import plistlib
import re
import subprocess
import tempfile
import zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

INDEX = Path("data/nightlies.json")
CACHE = Path(".nightly-cache")
PATTERN = re.compile(r"Non-Jailbroken-([0-9]+)\.ipa")


def metadata(asset):
    digest = asset["digest"]
    if not re.fullmatch(r"sha256:[0-9a-f]{64}", digest):
        raise ValueError("Missing IPA checksum")
    cached = CACHE / digest.split(":")[1]
    if cached.exists():
        return json.loads(cached.read_text())
    with tempfile.TemporaryDirectory() as tmp:
        ipa = Path(tmp) / "app.ipa"
        subprocess.run(["curl", "-fsSL", "--retry", "3", "--max-time", "180",
                        "-o", str(ipa), asset["browser_download_url"]], check=True)
        with ipa.open("rb") as stream:
            if "sha256:" + hashlib.file_digest(stream, "sha256").hexdigest() != digest:
                raise ValueError("Wrong IPA checksum")
        with zipfile.ZipFile(ipa) as archive:
            name, = [p for p in archive.namelist() if re.fullmatch(r"Payload/[^/]+\.app/Info\.plist", p)]
            info = plistlib.loads(archive.read(name))
    if info["CFBundleIdentifier"] != "com.joemattiello.iCube":
        raise ValueError(info["CFBundleIdentifier"])
    fields = dict(version=info["CFBundleShortVersionString"], buildVersion=info["CFBundleVersion"],
                  minOSVersion=info["MinimumOSVersion"])
    cached.write_text(json.dumps(fields))
    return fields


def entry(asset):
    fields = metadata(asset)
    number = PATTERN.fullmatch(asset["name"])[1]
    if fields["buildVersion"] != number:
        raise ValueError(f"Wrong build number for {asset['name']}")
    return dict(**fields, platform="iOS", isBeta=True, date=asset["updated_at"],
                downloadURL=asset["browser_download_url"], size=asset["size"],
                localizedDescription=f"iCube nightly #{number} · unsigned iOS build")


def select(assets):
    valid = [a for a in assets if a["state"] == "uploaded" and a["size"] > 0
             and PATTERN.fullmatch(a["name"])]
    return sorted(valid, key=lambda a: int(PATTERN.fullmatch(a["name"])[1]), reverse=True)[:30]


if __name__ == "__main__":
    release = json.loads(subprocess.check_output(
        ["gh", "api", "repos/Provenance-Emu/iCube/releases/tags/alpha"]))
    assets = select(release["assets"])
    if not assets:
        raise SystemExit("No numbered alpha IPAs")
    CACHE.mkdir(exist_ok=True)
    INDEX.parent.mkdir(exist_ok=True)
    with ThreadPoolExecutor(max_workers=3) as pool:
        INDEX.write_text(json.dumps(list(pool.map(entry, assets)), indent=2))
    print(assets[0]["name"])
