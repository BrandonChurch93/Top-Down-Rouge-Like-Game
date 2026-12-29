"""Build the private Mac play ZIP. Requires the checkout's Node dependencies, not a system zip utility."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
from shutil import copyfileobj
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile, ZipInfo


def entry(name: str, mode: int = 0o644, compression: int = ZIP_DEFLATED) -> ZipInfo:
    # Fixed timestamp, regular files and Unix modes independent of the host's umask.
    info = ZipInfo("Dusk Knight/" + name)
    info.create_system = 3
    info.external_attr = (0o100000 | mode) << 16
    info.compress_type = compression
    return info


def add_images(root: Path, archive: ZipFile, images: list) -> None:
    # One Git process, one image in memory. Never stage a second copy of the art.
    with subprocess.Popen(["git", "cat-file", "--batch"], cwd=root,
                          stdin=subprocess.PIPE, stdout=subprocess.PIPE) as git:
        for name, image in images:
            oid, size = image["oid"], image["bytes"]
            git.stdin.write((oid + "\n").encode())
            git.stdin.flush()
            if git.stdout.readline() != f"{oid} blob {size}\n".encode():
                raise ValueError(f"Missing image: {name}")
            data = git.stdout.read(size)
            if len(data) != size or git.stdout.read(1) != b"\n":
                raise ValueError(f"Incomplete image: {name}")
            if "sha256" in image and sha256(data).hexdigest() != image["sha256"]:
                raise ValueError(f"Image does not match its pack: {name}")
            archive.writestr(entry("Game/" + name, compression=ZIP_STORED), data)
        git.stdin.close()
        if git.wait() != 0:
            raise RuntimeError("Could not read committed images")


def add_player(root: Path, archive: ZipFile) -> list:
    # Release the temporary player before streaming the much larger art pack.
    with TemporaryDirectory() as temp:
        folder = Path(temp) / "Dusk Knight"
        subprocess.run(["node", "tools/local-play/build.mjs", str(folder), "--stream-images"], cwd=root, check=True)
        manifest = folder / ".images.json"
        images = json.loads(manifest.read_text())
        for file in sorted(folder.rglob("*")):
            if file.is_symlink():
                raise ValueError(f"Unexpected link in play folder: {file.name}")
            if file == manifest or file.is_dir():
                continue
            info = entry(file.relative_to(folder).as_posix(), 0o755 if file.suffix == ".command" else 0o644)
            with file.open("rb") as source, archive.open(info, "w") as dest:
                copyfileobj(source, dest)
        return images


def package(output: Path) -> None:
    root = Path(__file__).resolve().parents[2]
    output = output.parent.resolve(strict=True) / output.name
    if root in output.parents or output.suffix.lower() != ".zip":
        raise SystemExit("Choose a new .zip file outside the checkout.")
    if output.exists() or output.is_symlink():
        raise SystemExit(f"Already exists: {output}")

    with TemporaryDirectory(dir=output.parent) as staging:
        # Only expose the output once the final image has been checked and written.
        staged = Path(staging) / "play.zip"
        with ZipFile(staged, "x") as archive:
            images = add_player(root, archive)
            add_images(root, archive, images)
        output.hardlink_to(staged)
    print(f"Ready: {output} ({output.stat().st_size:,} bytes)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="New ZIP filename outside the checkout")
    package(parser.parse_args().output)
