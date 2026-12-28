"""Pack LA6's separate Forge Wardens after dread_pack.py: python3 -B pipeline/art/forge_pack.py"""
import forge_twins
from boss_open_pack import pack_poses


ENEMY = "enemy_la6_twin_forge_wardens"


if __name__ == "__main__":
    poses = {}
    for role in ("hammer", "cannon"):
        for pose in ("base", "tell", "strike", "open", "fall"):
            name = f"{ENEMY}_{role}" + ("" if pose == "base" else f"_{pose}")
            poses[name] = (ENEMY, role, pose)
    pack_poses("la6", forge_twins, "forge", poses)
