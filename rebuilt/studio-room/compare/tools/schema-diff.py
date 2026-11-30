import json,sys
S=sys.argv[1]
o=json.load(open(f"{S}/schema-orig.json")); r=json.load(open(f"{S}/schema-rebuilt.json"))
def show(k):
    print(f"\n## {k}\n  orig:    {json.dumps(o.get(k),sort_keys=True)}\n  rebuilt: {json.dumps(r.get(k),sort_keys=True)}")
for k in ["identity","canvas","toolbar","persistence","settingsTransfer","panels","export","modulePlan","compositionKeys","compositionFlags"]:
    show(k)
print("\n## assembly.capabilities only orig:",sorted(set(o["assembly"]["capabilities"])-set(r["assembly"]["capabilities"])),"only rebuilt:",sorted(set(r["assembly"]["capabilities"])-set(o["assembly"]["capabilities"])))
print("## assembly.commands only orig:",sorted(set(o["assembly"]["commands"])-set(r["assembly"]["commands"])),"only rebuilt:",sorted(set(r["assembly"]["commands"])-set(o["assembly"]["commands"])))
print("## media default assets:",len(o["mediaDefaultAssets"]),len(r["mediaDefaultAssets"]), "first orig:",json.dumps(o["mediaDefaultAssets"][0]), "first rebuilt:",json.dumps(r["mediaDefaultAssets"][0]))
print("\n## sections orig:",[(s["id"],s.get("title"),len(s["controls"])) for s in o["sections"]])
print("## sections rebuilt:",[(s["id"],s.get("title"),len(s["controls"])) for s in r["sections"]])
def sect_meta(s): return {k:v for k,v in s.items() if k!="controls"}
om={s["id"]:s for s in o["sections"]}; rm={s["id"]:s for s in r["sections"]}
for sid in list(dict.fromkeys(list(om)+list(rm))):
    a=om.get(sid); b=rm.get(sid)
    if a is None or b is None:
        print(f"\n### section {sid}: only in {'rebuilt' if a is None else 'orig'}:", json.dumps(sect_meta(b or a),sort_keys=True))
        for cid,c in (b or a)["controls"].items(): print("     ",cid,json.dumps(c,sort_keys=True)[:700])
        continue
    if sect_meta(a)!=sect_meta(b):
        print(f"\n### section {sid} meta differs:\n   orig {json.dumps(sect_meta(a),sort_keys=True)}\n   rebuilt {json.dumps(sect_meta(b),sort_keys=True)}")
    if list(a["controls"])!=list(b["controls"]): print(f"### section {sid} control order differs", list(a["controls"]), list(b["controls"]))
    for cid in list(dict.fromkeys(list(a["controls"])+list(b["controls"]))):
        ca=a["controls"].get(cid); cb=b["controls"].get(cid)
        if ca==cb: continue
        if ca is None or cb is None:
            print(f"   control {sid}/{cid} only in {'rebuilt' if ca is None else 'orig'}: {json.dumps(cb or ca,sort_keys=True)}"); continue
        keys=sorted(set(ca)|set(cb))
        d={k:(ca.get(k,'<absent>'),cb.get(k,'<absent>')) for k in keys if ca.get(k,'<absent>')!=cb.get(k,'<absent>')}
        print(f"   control {sid}/{cid} differs: {json.dumps(d,sort_keys=True)}")
