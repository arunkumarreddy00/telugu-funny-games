"""Compare the offline content to the site after a release build."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile

site = Path(__file__).resolve().parents[1] / "docs"
apk = site / "downloads" / "TeluguFunnyGames.apk"
prefix = "assets/flutter_assets/docs/"
paths = [site / "index.html"]
for folder in ("css", "js", "art", "fonts"):
    paths.extend(file for file in (site / folder).rglob("*") if file.is_file())

with ZipFile(apk) as archive:
    if archive.testzip() is not None:
        raise SystemExit("Broken APK archive")
    for file in paths:
        name = prefix + file.relative_to(site).as_posix()
        if archive.read(name) != file.read_bytes():
            raise SystemExit(f"Rebuild required for {name}")
    if any(name.startswith(prefix + "downloads/") for name in archive.namelist()):
        raise SystemExit("An APK download was included in the asset bundle")
print(f"Verified {len(paths)} web assets")
with apk.open("rb") as handle:
    digest = sha256()
    for block in iter(lambda: handle.read(1024 * 1024), b""):
        digest.update(block)
print(f"SHA-256 {digest.hexdigest().upper()}")
