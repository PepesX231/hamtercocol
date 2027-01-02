"""What the owner corrected on the map, laid over the team sheet's snapshot (map_app.py calls it; can be run alone, as often as wanted): python3 dev/builds/map_own.py
- 3 ม.ค.: "ของฟาร์ๆ 200000อะ": Apocalypis Building is ฟาร์'s. The sheet gave it to another student, whose name and photo therefore go.
- 3 ม.ค.: "ไอดินอยู่เหนือ": ReVoice, which won NSC 2025, stands in เชียงใหม่ (the ย.ว. on his school shirt = ยุพราชวิทยาลัย)."""
import json, os
B = "/hamtercocol/map-app/"


def own(d):
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == "student-micky" and "nickname" in o:
                o.update(id="student-far", displayName="ฟาร์", nickname="ฟาร์", fullName=" ", avatarUrl=B + "demo/avatars/avatar-20.png")
            for k, v in o.items():
                if v == "student-micky":
                    o[k] = "student-far"
                else:
                    walk(v)
            if "student-micky" in o:
                o["student-far"] = o.pop("student-micky")
        elif isinstance(o, list):
            for i, v in enumerate(o):
                if v == "student-micky":
                    o[i] = "student-far"
                else:
                    walk(v)
    walk(d)
    if any(k["id"] == "student-idin" for k in d["kids"]):
        return d
    work = {"id": "project-revoice", "title": "ReVoice", "thumbnailUrl": B + "projects/revoice/poster.jpg", "shortDescription": "แอปฝึกพูดแบบเล่นเกม สำหรับคนที่มีปัญหาด้านการพูด ทำด้วย Unity ใน 4 เดือน", "url": "https://www.facebook.com/100000550526763/videos/oa.1528925231792269/1754855858728388", "createdAt": "2025-12-01T00:00:00.000Z"}
    kid = {"id": "student-idin", "displayName": "นายไอดิน ศรีสง่า", "nickname": "ไอดิน", "fullName": "นายไอดิน ศรีสง่า", "avatarUrl": B + "portraits/idin.png", "province": "TH-50", "showOnMap": True, "profileUrl": "https://www.hamsterhub.co/", "projects": [work], "featuredProjectId": work["id"], "featuredProject": work}
    d["kids"].insert(next(i for i, k in enumerate(d["kids"]) if k["province"] == "TH-50"), kid)
    g = next(g for g in d["groups"] if g["id"] == "TH-50")
    g["leadKidId"] = kid["id"]
    g["awards"].insert(0, {"id": "competition-nsc-2025", "title": "ชนะเลิศ NSC 2025", "style": "trophy", "recipients": [kid]})
    g["featuredAwardIds"] = {kid["id"]: "competition-nsc-2025", **g["featuredAwardIds"]}
    g["competitionEntries"].insert(0, {"kidId": kid["id"], "awardId": "competition-nsc-2025", "featured": True, "priority": 0, "projectId": work["id"], "slides": [{"url": work["thumbnailUrl"], "alt": "ReVoice", "type": "image"}]})
    return d


if __name__ == "__main__":
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../map-app/hall-of-fame.json")
    raw = open(f, encoding="utf-8").read()
    open(f, "w", encoding="utf-8").write(json.dumps(own(json.loads(raw)), ensure_ascii=False, separators=(",", ":") if '":"' in raw[:400] else None))
