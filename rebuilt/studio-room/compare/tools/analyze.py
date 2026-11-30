"""Compares what compare.cjs measured on both sides.

  python3 analyze.py <compare-out> <dest-compare-dir>

Writes side-by-side pictures (original | rebuilt | difference), a summary JSON and
the raw per-side JSON into <dest-compare-dir>.
"""
import json, os, sys, shutil
import numpy as np
from PIL import Image, ImageDraw

src, dest = sys.argv[1], sys.argv[2]
os.makedirs(dest, exist_ok=True)
sides = ("orig", "rebuilt")
load = lambda side, name: json.load(open(os.path.join(src, side, name)))

def deep_diff(a, b, path="", tol=0.0, out=None):
    out = [] if out is None else out
    if isinstance(a, dict) and isinstance(b, dict):
        for key in sorted(set(a) | set(b)):
            if key not in a: out.append((f"{path}.{key}", "<absent>", b[key]))
            elif key not in b: out.append((f"{path}.{key}", a[key], "<absent>"))
            else: deep_diff(a[key], b[key], f"{path}.{key}", tol, out)
    elif isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b): out.append((f"{path}.length", len(a), len(b)))
        for index, (x, y) in enumerate(zip(a, b)): deep_diff(x, y, f"{path}[{index}]", tol, out)
    elif isinstance(a, (int, float)) and isinstance(b, (int, float)) and not isinstance(a, bool) and not isinstance(b, bool):
        if abs(a - b) > tol: out.append((path, a, b))
    elif a != b: out.append((path, a, b))
    return out

def image_stats(pa, pb):
    a = Image.open(pa).convert("RGB"); b = Image.open(pb).convert("RGB")
    if a.size != b.size:
        return {"sameSize": False, "sizeOrig": a.size, "sizeRebuilt": b.size}, a, b, None
    da = np.asarray(a).astype(np.int16); db = np.asarray(b).astype(np.int16)
    delta = np.abs(da - db).max(axis=2)
    differing = int((delta > 0).sum())
    stats = {
        "sameSize": True, "size": list(a.size), "pixels": int(delta.size),
        "differingPixels": differing, "differingPercent": round(100 * differing / delta.size, 5),
        "differingOver8": int((delta > 8).sum()), "differingOver32": int((delta > 32).sum()),
        "maxChannelDelta": int(delta.max()), "identical": differing == 0,
    }
    if differing:
        ys, xs = np.nonzero(delta)
        stats["differenceBounds"] = {"x": int(xs.min()), "y": int(ys.min()), "width": int(xs.max() - xs.min() + 1), "height": int(ys.max() - ys.min() + 1)}
    heat = np.zeros((*delta.shape, 3), dtype=np.uint8)
    heat[..., 0] = np.clip(delta * 6, 0, 255); heat[..., 1] = np.where(delta > 0, 40, 0); heat[..., 2] = np.where(delta > 0, 40, 0)
    return stats, a, b, Image.fromarray(heat)

def side_by_side(name, a, b, heat, labels, width=900):
    panels = [a, b] + ([heat] if heat is not None else [])
    scaled = []
    for panel in panels:
        ratio = width / panel.size[0]
        scaled.append(panel.resize((width, max(1, round(panel.size[1] * ratio))), Image.LANCZOS))
    height = max(p.size[1] for p in scaled)
    sheet = Image.new("RGB", (width * len(scaled) + 8 * (len(scaled) - 1), height + 26), (24, 24, 24))
    draw = ImageDraw.Draw(sheet)
    for index, panel in enumerate(scaled):
        x = index * (width + 8)
        sheet.paste(panel, (x, 26))
        draw.text((x + 6, 6), labels[index], fill=(235, 235, 235))
    path = os.path.join(dest, f"{name}.jpg")
    sheet.save(path, quality=82, optimize=True)
    return os.path.basename(path)

summary = {"pictures": {}, "sceneFacts": {}, "pagePictures": {}}
names = sorted({f[: -len(".section.png")] for f in os.listdir(os.path.join(src, "orig")) if f.endswith(".section.png")} |
               {f[: -len(".section.png")] for f in os.listdir(os.path.join(src, "rebuilt")) if f.endswith(".section.png")})
for name in names:
    pa, pb = (os.path.join(src, side, f"{name}.section.png") for side in sides)
    if not (os.path.exists(pa) and os.path.exists(pb)):
        summary["pictures"][name] = {"missing": [side for side, p in zip(sides, (pa, pb)) if not os.path.exists(p)]}
        continue
    stats, a, b, heat = image_stats(pa, pb)
    stats["file"] = side_by_side(f"{name}.section", a, b, heat, [f"original · {name}", f"rebuilt · {name}", "difference (x6)"])
    summary["pictures"][name] = stats
    ja, jb = (os.path.join(src, side, f"{name}.json") for side in sides)
    if os.path.exists(ja) and os.path.exists(jb):
        diff = deep_diff(json.load(open(ja)), json.load(open(jb)), tol=0.0015)
        summary["sceneFacts"][name] = [{"path": p, "orig": x, "rebuilt": y} for p, x, y in diff]
for name in sorted({f[: -len(".page.png")] for f in os.listdir(os.path.join(src, "rebuilt")) if f.endswith(".page.png")}):
    pa, pb = (os.path.join(src, side, f"{name}.page.png") for side in sides)
    if os.path.exists(pa) and os.path.exists(pb):
        a = Image.open(pa).convert("RGB"); b = Image.open(pb).convert("RGB")
        summary["pagePictures"][name] = side_by_side(f"{name}.page", a, b, None, [f"original · {name} (whole page)", f"rebuilt · {name} (whole page)"], width=1300)
    elif os.path.exists(pb):
        b = Image.open(pb).convert("RGB")
        summary["pagePictures"][name] = side_by_side(f"{name}.page", b, b, None, [f"rebuilt only · {name}", "(no such step on the original)"], width=1300)

reports = {side: load(side, "report.json") for side in sides}
steps = {side: reports[side]["steps"] for side in sides}
summary["document"] = {side: steps[side]["document"] for side in sides}
summary["errors"] = {side: reports[side]["errors"] for side in sides}
summary["values"] = {}
for key in ("valuesDefaults", "valuesStateA", "valuesStateB", "valuesStateC", "valuesAfterReset", "valuesAfterOwnImport", "interactionValues"):
    summary["values"][key] = [{"target": p.lstrip("."), "orig": x, "rebuilt": y} for p, x, y in deep_diff(steps["orig"][key], steps["rebuilt"][key])]
summary["vectorPadPress"] = {side: steps[side]["vectorPadAt_0_8__0_3"] for side in sides}
summary["settingsExport"] = {side: steps[side]["exportDefaults"] for side in sides}
summary["settingsImportOwn"] = {side: steps[side]["importOwnEdited"] for side in sides}
summary["settingsImportAcross"] = {side: steps[side].get("crossImport") for side in sides}
summary["runtimeOwnedPresence"] = {side: steps[side].get("runtimeOwnedPresence") for side in sides}
summary["reload"] = {side: {"sameFields": steps[side]["canvas"]["reload"]["before"]["fields"] == steps[side]["canvas"]["reload"]["after"]["fields"], "sameValues": steps[side]["canvas"]["reload"]["before"]["values"] == steps[side]["canvas"]["reload"]["after"]["values"], "after": steps[side]["canvas"]["reload"]["after"]["fields"]} for side in sides}
pa, pb = (os.path.join(src, side, "panel-top.png") for side in sides)
if os.path.exists(pa) and os.path.exists(pb):
    a_img = Image.open(pa).convert("RGB"); b_img = Image.open(pb).convert("RGB")
    h = max(a_img.size[1], b_img.size[1]); sheet = Image.new("RGB", (a_img.size[0] + b_img.size[0] + 12, h + 26), (24, 24, 24))
    draw = ImageDraw.Draw(sheet); draw.text((6, 6), "original · panel", fill=(235, 235, 235)); draw.text((a_img.size[0] + 18, 6), "rebuilt · panel", fill=(235, 235, 235))
    sheet.paste(a_img, (0, 26)); sheet.paste(b_img, (a_img.size[0] + 12, 26)); sheet.save(os.path.join(dest, "panel-top.jpg"), quality=88)
    summary["panelPicture"] = "panel-top.jpg"
summary["canvas"] = {}
for key in ("finiteDefault", "infinityOn", "infinityOff", "typedWidth1600", "typedHeight1200"):
    summary["canvas"][key] = {side: {"fields": steps[side]["canvas"][key]["fields"], "section": steps[side]["canvas"][key]["scene"]["section"]["rect"],
                                    "mode": steps[side]["canvas"][key]["scene"]["canvasMode"], "world": steps[side]["canvas"][key]["scene"]["world"],
                                    "productScene": steps[side]["canvas"][key]["scene"]["productScene"], "viewport": steps[side]["canvas"][key]["scene"]["viewport"]} for side in sides}
summary["canvas"]["pan"] = {side: {**steps[side]["canvas"]["pan"], "focusBeforeSpace": steps[side]["canvas"].get("focusBeforeSpace"), "afterCenter": steps[side]["canvas"].get("afterCenter")} for side in sides}
summary["canvas"]["workspace"] = {side: {"present": steps[side]["canvas"]["workspacePresent"], "options": steps[side]["canvas"].get("workspaceOptions")} for side in sides}
summary["canvas"]["persistedKeys"] = {side: steps[side]["canvas"]["persisted"] for side in sides}
summary["interaction"] = {}
for side in sides:
    it = steps[side]["interaction"]
    summary["interaction"][side] = {
        "restWall": {"transform": it["rest"]["backWall"]["transform"], "rect": it["rest"]["backWall"]["rect"]},
        "pointerWall": {"transform": it["pointer"]["backWall"]["transform"], "rect": it["pointer"]["backWall"]["rect"]},
        "pointerSettled": it["pointerSettled"],
        "tileImageTransforms": [slot["imageTransform"] for slot in it["pointer"]["tiles"]["slots"]],
        "tileSlotTransforms": [slot["transform"] for slot in it["pointer"]["tiles"]["slots"]],
        "link": it["link"],
    }
summary["interaction"]["difference"] = [{"path": p, "orig": x, "rebuilt": y} for p, x, y in deep_diff(summary["interaction"]["orig"], summary["interaction"]["rebuilt"], tol=0.02)]

# panel as rendered
def flat(panel):
    rows = {}
    for section in panel["sections"]:
        for control in section["controls"]:
            rows[control["target"]] = {"section": section["id"], "sectionTitle": section["title"], **{k: v for k, v in control.items() if k != "target"}}
    return rows
panels = {side: steps[side]["panelDefaults"] for side in sides}
summary["panelAsRendered"] = {
    "sections": {side: [{"id": s["id"], "title": s["title"], "collapsible": s["collapsible"], "resettable": s["resettable"], "controls": [c["target"] for c in s["controls"]]} for s in panels[side]["sections"]] for side in sides},
    "controlDifferences": [{"path": p.lstrip("."), "orig": x, "rebuilt": y} for p, x, y in deep_diff(flat(panels["orig"]), flat(panels["rebuilt"]))],
    "exportButtons": {side: panels[side]["exportButtons"] for side in sides},
    "toolbarButtons": {side: panels[side]["toolbarButtons"] for side in sides},
    "panelHeaderButtons": {side: panels[side]["panelHeaderButtons"] for side in sides},
    "motionOffDifferences": [{"path": p.lstrip("."), "orig": x, "rebuilt": y} for p, x, y in deep_diff(flat(steps["orig"]["panelMotionOff"]), flat(steps["rebuilt"]["panelMotionOff"]))],
    "motionOffVisibleTargets": {side: [c["target"] for s in steps[side]["panelMotionOff"]["sections"] for c in s["controls"]] for side in sides},
}
json.dump(summary, open(os.path.join(dest, "summary.json"), "w"), indent=2)
for side in sides:
    os.makedirs(os.path.join(dest, side), exist_ok=True)
    for name in ("report.json", "panel-defaults.json", "settings-defaults.json", "settings-edited.json"):
        shutil.copy(os.path.join(src, side, name), os.path.join(dest, side, name))

print("PICTURES")
for name, stats in summary["pictures"].items():
    print(f"  {name}: " + (f"identical={stats['identical']} differing={stats['differingPixels']} ({stats['differingPercent']}%) max={stats['maxChannelDelta']} over8={stats['differingOver8']} bounds={stats.get('differenceBounds')}" if stats.get("sameSize") else json.dumps(stats)))
print("SCENE FACT DIFFERENCES")
for name, diff in summary["sceneFacts"].items():
    print(f"  {name}: {len(diff)}")
    for d in diff[:14]: print("     ", d["path"], "|", json.dumps(d["orig"])[:110], "|", json.dumps(d["rebuilt"])[:110])
print("VALUES"); [print("  ", k, v) for k, v in summary["values"].items()]
print("total bytes", sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fs in os.walk(dest) for f in fs))
