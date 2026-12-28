"""Build the private Mac play ZIP. Requires the checkout's Node dependencies, not a system zip utility."""

import argparse
from pathlib import Path
from shutil import copyfileobj
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile, ZipInfo


def package(output: Path) -> None:
    root = Path(__file__).resolve().parents[2]
    output = output.parent.resolve(strict=True) / output.name
    if root in output.parents or output.suffix.lower() != ".zip":
        raise SystemExit("Choose a new .zip file outside the checkout.")
    if output.exists() or output.is_symlink():
        raise SystemExit(f"Already exists: {output}")

    with TemporaryDirectory(dir=output.parent) as temp:
        folder = Path(temp) / "Dusk Knight"
        subprocess.run(["node", "tools/local-play/build.mjs", str(folder)], cwd=root, check=True)
        # ZipInfo's fixed timestamp and explicit Unix modes keep the archive
        # independent of the build machine's clock and umask.
        with ZipFile(output, "x") as archive:
            for file in sorted(folder.rglob("*")):
                if file.is_symlink():
                    raise ValueError(f"Unexpected link in play folder: {file.name}")
                if file.is_dir():
                    continue
                entry = ZipInfo(file.relative_to(temp).as_posix())
                entry.create_system = 3
                entry.external_attr = (0o100755 if file.suffix == ".command" else 0o100644) << 16
                entry.compress_type = ZIP_STORED if file.suffix in {".webp", ".png"} else ZIP_DEFLATED
                with file.open("rb") as source, archive.open(entry, "w") as dest:
                    copyfileobj(source, dest)
    print(f"Ready: {output} ({output.stat().st_size:,} bytes)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="New ZIP filename outside the checkout")
    package(parser.parse_args().output)
