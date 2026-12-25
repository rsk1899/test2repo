"""Add lat/lon to places.js entries that lack them, using OpenStreetMap Nominatim."""
import json, time, urllib.parse, urllib.request

def search(query):
    url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(
        {"q": query, "format": "json", "limit": 1, "countrycodes": "in"})
    req = urllib.request.Request(url, headers={"User-Agent": "Hungrito-geocoder (github.com/rsk1899)"})
    time.sleep(1.5)  # their usage policy allows at most 1 request per second
    with urllib.request.urlopen(req, timeout=30) as res:
        return json.load(res)

text = open("places.js", encoding="utf-8").read()
head, body = text.split("const PLACES = ", 1)
places = json.loads(body.strip().rstrip(";"))
missing = []
for p in places:
    if "lat" in p:
        continue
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

open("places.js", "w", encoding="utf-8").write(
    head + "const PLACES = " + json.dumps(places, ensure_ascii=False, indent=1) + ";\n")
print(f"\n{len(missing)} not found:", *missing, sep="\n")
