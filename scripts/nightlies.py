"""Index the retained alpha assets. Cache only verified plist fields, never IPAs."""
import hashlib
import json
import plistlib
import re
import subprocess
import sys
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
    number = asset["number"]
    if fields["buildVersion"] != number:
        raise ValueError(f"Wrong build number for {asset['name']}")
    return dict(**fields, platform="iOS", isBeta=True, date=asset["updated_at"],
                downloadURL=asset["browser_download_url"], size=asset["size"],
                localizedDescription=f"iCube nightly #{number} · unsigned iOS build")


def select(releases):
    rolling, snapshots = {}, {}
    for release in releases:
        if release["draft"]:
            continue
        tag = release["tag_name"]
        snapshot = re.fullmatch(r"alpha-([0-9]+)", tag)
        for asset in release["assets"]:
            if asset["state"] != "uploaded" or not asset["size"]:
                continue
            numbered = PATTERN.fullmatch(asset["name"])
            date = asset["updated_at"]
            if tag == "alpha" and numbered:
                number = numbered[1]
                source = rolling
            elif snapshot and asset["name"] == "Non-Jailbroken.ipa":
                number = snapshot[1]
                source = snapshots
                original = re.search(r"Original build: ([0-9-]{10}T[0-9:]{8}Z)", release["body"] or "")
                if original:
                    date = original[1]
            else:
                continue
            source[number] = dict(asset, number=number, updated_at=date)

    # The publisher checks the newest rolling URL before notifying Provenance.
    # Older builds should survive pruning even in a cached copy of this feed.
    builds = []
    for number in sorted(rolling.keys() | snapshots.keys(), key=int, reverse=True)[:100]:
        current, pinned = rolling.get(number), snapshots.get(number)
        if current and pinned:
            if current["digest"] != pinned["digest"]:
                raise ValueError(f"Conflicting IPA checksums for #{number}")
            pinned["updated_at"] = current["updated_at"]
        builds.append((pinned or current) if builds else (current or pinned))
    return builds


if __name__ == "__main__":
    pages = json.loads(subprocess.check_output([
        "gh", "api", "--paginate", "--slurp", "repos/Provenance-Emu/iCube/releases?per_page=100"]))
    assets = select(r for page in pages for r in page)
    if not assets:
        raise SystemExit("No numbered alpha IPAs")
    identity = [(a["browser_download_url"], a["digest"], a["updated_at"], a["size"]) for a in assets]
    if "--stamp" not in sys.argv:
        CACHE.mkdir(exist_ok=True)
        INDEX.parent.mkdir(exist_ok=True)
        versions = []
        with ThreadPoolExecutor(max_workers=3) as pool:
            tasks = [pool.submit(entry, a) for a in assets]
            for asset, task in zip(assets, tasks):
                try:
                    versions.append(task.result())
                except (OSError, ValueError, KeyError, zipfile.BadZipFile, subprocess.CalledProcessError) as error:
                    if not versions:
                        raise  # Never replace the current build with an older one.
                    print(f"::warning::Skipping #{asset['number']}: {error}", file=sys.stderr)
                    identity.append(("missing", asset["number"]))  # Retry on the next schedule.
        INDEX.write_text(json.dumps(versions, indent=2))
    print(hashlib.sha256(json.dumps(identity).encode()).hexdigest())
