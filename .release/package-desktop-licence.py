"""Add the repository notice to verified desktop ZIPs before signing their release entry."""

import hashlib
import json
import shutil
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


def main(candidate: Path, output: Path) -> None:
    notice = Path(__file__).resolve().parents[1] / "LICENSE.md"
    notice_bytes = notice.read_bytes()
    entry = json.loads((candidate / "entry.json").read_text(encoding="utf-8"))
    files = entry["files"]
    desktop_kinds = files.keys() - {"cloudflare", "node", "vercel"}
    if not desktop_kinds or not desktop_kinds <= {"mac", "mac-intel", "windows"}:
        raise SystemExit("Expected desktop release entries for mac, mac-intel or windows")

    archives = output / "apps"
    archives.mkdir(parents=True)
    for kind in sorted(desktop_kinds):
        name = f"Second-Brain-{kind}.zip"
        archive = archives / name
        shutil.copyfile(candidate / "apps" / f"v{entry['version']}" / name, archive)
        with ZipFile(archive) as package:
            copies = package.namelist().count(notice.name)
            if copies and (copies != 1 or package.read(notice.name) != notice_bytes):
                raise SystemExit(f"{name} already contains a different or duplicate {notice.name}")
        if not copies:
            with ZipFile(archive, "a", compression=ZIP_DEFLATED) as package:
                package.writestr(notice.name, notice_bytes)
        with archive.open("rb") as packaged:
            files[kind]["sha256"] = hashlib.file_digest(packaged, "sha256").hexdigest()
        files[kind]["size"] = archive.stat().st_size

    (output / "entry.json").write_text(json.dumps(entry) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
