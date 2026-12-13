"""将 assets/ 下的图片与音频打包为 assets_bundle.js（离线 Base64 资源库）。
修改素材后先运行本脚本，再运行 build_exe.py 重新生成 .exe。"""
import os
import io
import json
import base64
from PIL import Image

PROJECT_DIR = os.path.dirname(os.path.abspath(__file__))
ASSETS_DIR = os.path.join(PROJECT_DIR, "assets")

WEBP_KEYS = [
    "trophy", "krystal", "knight_card", "knight_normal", "knight_stealth",
    "uzi_card", "uzi_normal", "uzi_body", "uzi_arms_cup",
    "bin_card", "bin_back", "bin_box_body", "bin_arm_lead", "bin_arm_rear", "bin_box_full",
    "jkl_card", "jkl_normal", "jkl_body", "jkl_head", "jkl_mic_arm",
    "baby_proj", "leaf_base", "sion_mower", "sion_fireball_0", "sion_fireball_1",
    "sion_fireball_2", "sion_fireball_3", "zombie_head", "zombie_arm",
    "worlds_crest", "worlds_mark",
    "zb_arm_front", "zb_arm_back", "zb_head_upper", "zb_jaw",
    "zb_shoe_front", "zb_shoe_back", "zb_pelvis",
    "zb_back_thigh", "zb_back_calf", "zb_front_thigh", "zb_front_shin", "zb_torso",
    "ig_part_flag_arm", "ig_part_glow_arm", "ig_part_body",
    "mk_mace_arm", "mk_claw_arm", "mk_thigh_back", "mk_thigh_front",
    "mk_boot_back", "mk_boot_front", "mk_torso", "mk_helmet_head",
    "sn_torso", "sn_axe_arm", "sn_fist_arm", "sn_leg_front", "sn_leg_back", "sn_head_gib",
]
JPG_KEYS = ["bg_day_1_1", "bg_day_1_2", "bg_day_full"]
MP3_KEYS = ["sion_ult", "morde_e", "bgm"]


def main():
    bundle = {}
    missing = []
    for k in WEBP_KEYS:
        p = os.path.join(ASSETS_DIR, k + ".png")
        if not os.path.exists(p):
            missing.append(k)
            continue
        bio = io.BytesIO()
        Image.open(p).save(bio, format="WEBP", quality=90)
        bundle[k] = "data:image/webp;base64," + base64.b64encode(bio.getvalue()).decode("ascii")
    for k, ext, mime in [(k, ".jpg", "image/jpeg") for k in JPG_KEYS] + [(k, ".mp3", "audio/mpeg") for k in MP3_KEYS]:
        p = os.path.join(ASSETS_DIR, k + ext)
        if not os.path.exists(p):
            missing.append(k)
            continue
        with open(p, "rb") as f:
            bundle[k] = f"data:{mime};base64," + base64.b64encode(f.read()).decode("ascii")

    out = os.path.join(PROJECT_DIR, "assets_bundle.js")
    with open(out, "w", encoding="utf-8") as f:
        f.write("window.GAME_ASSETS = " + json.dumps(bundle) + ";\n")
    print(f"Bundled {len(bundle)} assets -> {os.path.getsize(out) // 1024} KB | missing: {missing}")


if __name__ == "__main__":
    main()
