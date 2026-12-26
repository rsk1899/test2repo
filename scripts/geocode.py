"""Merge scripts/new_places.json into places.js, then add missing lat/lon using OpenStreetMap Nominatim."""
import json, os, re, time, urllib.parse, urllib.request

def search(query):
    url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(
        {"q": query, "format": "json", "limit": 1, "countrycodes": "in"})
    req = urllib.request.Request(url, headers={"User-Agent": "Hungrito-geocoder (github.com/rsk1899)"})
    time.sleep(1.5)  # their usage policy allows at most 1 request per second
    with urllib.request.urlopen(req, timeout=30) as res:
        return json.load(res)

def key(p):
    return re.sub(r"[^a-z0-9|]", "", (p["city"] + "|" + p["name"]).lower())

text = open("places.js", encoding="utf-8").read()
head, body = text.split("const PLACES = ", 1)
places = json.loads(body.strip().rstrip(";"))

def save():
    open("places.js", "w", encoding="utf-8").write(
        head + "const PLACES = " + json.dumps(places, ensure_ascii=False, indent=1) + ";\n")

if os.path.exists("scripts/new_places.json"):
    have = {key(p) for p in places}
    with open("scripts/new_places.json", encoding="utf-8") as f:
        added = [p for p in json.load(f) if key(p) not in have]
    places += added
    save()
    print(f"Added {len(added)} new places")

missing = []
for p in places:
    if "lat" in p:
        continue
    try:
        for parts in ([p["name"], p["area"], p["city"]], [p["name"], p["city"]]):
            hit = search(", ".join(x for x in parts if x))
            if hit:
                p["lat"], p["lon"] = float(hit[0]["lat"]), float(hit[0]["lon"])
                print("FOUND", p["name"], "->", hit[0]["display_name"])
                break
        else:
            # fall back to the locality, marked as approximate
            hit = p["area"] and search(f'{p["area"]}, {p["city"]}')
            if hit:
                p["lat"], p["lon"], p["approx"] = float(hit[0]["lat"]), float(hit[0]["lon"]), True
                print("APPROX", p["name"], "->", hit[0]["display_name"])
            else:
                missing.append(f'{p["name"]} ({p["city"]})')
    except OSError as err:  # one failed lookup must not lose the whole run
        print("ERROR", p["name"], err)
        missing.append(f'{p["name"]} ({p["city"]})')

save()
print(f"\n{len(missing)} not found:", *missing, sep="\n")
