"""Build the private Mac play ZIP. Requires the checkout's Node dependencies, not a system zip utility."""

import argparse
from contextlib import ExitStack
from hashlib import sha1, sha256
import json
from pathlib import Path
from shutil import copyfileobj
import subprocess
from tempfile import TemporaryDirectory
from zipfile import BadZipFile, ZIP_DEFLATED, ZIP_STORED, ZipFile, ZipInfo


def entry(name: str, mode: int = 0o644, compression: int = ZIP_DEFLATED) -> ZipInfo:
    # Fixed timestamp, regular files and Unix modes independent of the host's umask.
    info = ZipInfo("Dusk Knight/" + name)
    info.create_system = 3
    info.external_attr = (0o100000 | mode) << 16
    info.compress_type = compression
    return info


def reused_image(previous: ZipFile, name: str, image: dict):
    # The private packager stores images verbatim. Never extract or copy old metadata.
    try:
        member = previous.getinfo(name)
        if (member.compress_type != ZIP_STORED or member.compress_size != member.file_size
                or member.flag_bits & 1 or image.get("bytes", member.file_size) != member.file_size):
            return None
        data = previous.read(member)
    except (KeyError, BadZipFile, OSError, EOFError, NotImplementedError, ValueError):
        return None
    oid = image["oid"]
    digest = sha1() if len(oid) == 40 else sha256()
    digest.update(f"blob {len(data)}\0".encode())
    digest.update(data)
    return data if digest.hexdigest() == oid else None


def add_images(root: Path, archive: ZipFile, images: list, reuse=None) -> None:
    with ExitStack() as stack:
        previous = git = None
        if reuse is not None:
            try:
                previous = stack.enter_context(ZipFile(reuse, "r"))
            except (OSError, BadZipFile, ValueError, NotImplementedError):
                print("Previous ZIP unreadable; using Git.")
        for name, image in images:
            info = entry("Game/" + name, compression=ZIP_STORED)
            data = reused_image(previous, info.filename, image) if previous else None
            if data is None:
                if git is None:
                    git = stack.enter_context(subprocess.Popen(["git", "cat-file", "--batch"], cwd=root,
                                                               stdin=subprocess.PIPE, stdout=subprocess.PIPE))
                oid = image["oid"]
                git.stdin.write((oid + "\n").encode())
                git.stdin.flush()
                header = git.stdout.readline().split()
                if len(header) != 3 or header[:2] != [oid.encode(), b"blob"]:
                    raise ValueError(f"Missing image: {name}")
                size = int(header[2])
                data = git.stdout.read(size)
                if len(data) != size or git.stdout.read(1) != b"\n":
                    raise ValueError(f"Incomplete image: {name}")
            if "bytes" in image and len(data) != image["bytes"]:
                raise ValueError(f"Wrong image size: {name}")
            if "sha256" in image and sha256(data).hexdigest() != image["sha256"]:
                raise ValueError(f"Image does not match its pack: {name}")
            archive.writestr(info, data)
            del data
        if git is not None:
            git.stdin.close()
            if git.wait() != 0:
                raise RuntimeError("Could not read committed images")


def add_player(root: Path, archive: ZipFile, reuse=False) -> list:
    # Release the temporary player before streaming the much larger art pack.
    with TemporaryDirectory() as temp:
        folder = Path(temp) / "Dusk Knight"
        args = ["node", "tools/local-play/build.mjs", str(folder), "--stream-images"]
        if reuse:
            args.append("--reuse-images")
        subprocess.run(args, cwd=root, check=True)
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


def package(output: Path, reuse=None) -> None:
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
            images = add_player(root, archive, reuse is not None)
            add_images(root, archive, images, reuse)
        output.hardlink_to(staged)
    print(f"Ready: {output} ({output.stat().st_size:,} bytes)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="New ZIP filename outside the checkout")
    parser.add_argument("--reuse", type=Path, help="Read unchanged images from a previous private play ZIP")
    args = parser.parse_args()
    package(args.output, args.reuse)
