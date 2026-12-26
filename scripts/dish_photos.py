"""Fetch one freely licensed Wikimedia Commons photo per dish into dishes/ and write dishes.js."""
import html, json, os, re, time, urllib.parse, urllib.request

# [file name, pattern matched against speciality and name, Commons search]; specific dishes first
DISHES = [
    ["misal", r"misal", "misal pav"], ["vada-pav", r"vada ?pav", "vada pav"],
    ["sabudana", r"sabudana", "sabudana vada"], ["pav-bhaji", r"pav bhaji", "pav bhaji"],
    ["poha", r"poha|pohe", "poha dish"], ["biryani", r"bir[iy]?yani", "chicken biryani"],
    ["fish-thali", r"surmai|pomfret|fish|seafood|prawn", "fish thali"],
    ["mutton", r"mutton|rassa", "mutton thali"], ["thali", r"thali", "maharashtrian thali"],
    ["kachori", r"kachori", "kachori"], ["samosa", r"samosa", "samosa"],
    ["jalebi", r"jalebi", "jalebi"], ["bhel", r"bhel", "bhel puri"],
    ["dosa", r"dosa", "masala dosa"], ["lassi", r"lassi", "lassi glass"],
    ["ice-cream", r"ice ?cream|sundae|mastani", "ice cream sundae"],
    ["coffee", r"coffee", "coffee cup cafe"], ["chai", r"chai\b|\btea\b", "masala chai"],
    ["sweets", r"sweet|mithai|pedh|ladoo|barfi|katli", "indian sweets mithai"],
]
AGENT = {"User-Agent": "Hungrito-photos (github.com/rsk1899)"}

def get(url):
    for attempt in range(5):
        time.sleep(5)
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=60) as res:
                return res.read()
        except OSError as err:
            if attempt == 4 or getattr(err, "code", 0) == 404:
                raise
            print("retrying after", err)
            time.sleep(30 * (attempt + 1))  # Wikimedia limits busy addresses

def plain(t):
    return html.unescape(re.sub(r"<[^>]+>", "", t or "")).strip()

def find(search):
    hits = []
    data = json.loads(get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({
        "action": "query", "format": "json", "generator": "search", "gsrnamespace": 6,
        "gsrsearch": search + " filetype:bitmap", "gsrlimit": 20, "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata", "iiurlwidth": 960})))
    for page in sorted(data.get("query", {}).get("pages", {}).values(), key=lambda p: p["index"]):
        i = page["imageinfo"][0]
        meta = {k: plain(str(v.get("value", ""))) for k, v in i["extmetadata"].items()}
        licence = meta.get("LicenseShortName", "")
        if (i["mime"] == "image/jpeg" and i["width"] >= i["height"] and i["width"] >= 900
                and re.match(r"(CC0|CC BY(-SA)? |Public domain)", licence)):
            hits.append((i, meta, licence))
            if len(hits) == 3:
                break
    return hits

os.makedirs("dishes", exist_ok=True)
result = []
for name, pattern, search in DISHES:
    try:
        hits = find(search)
    except OSError as err:
        print("ERROR", name, err)
        continue
    if not hits:
        print("NOT FOUND", name)
    for n, (info, meta, licence) in enumerate(hits, 1):
        path = f"dishes/{name}-{n}.jpg"
        try:
            data = get(info["thumburl"])
        except OSError as err:
            print("ERROR", path, err)
            continue
        with open(path, "wb") as f:
            f.write(data)
        result.append({"match": pattern, "photo": path,
                       "credit": f'{meta.get("Artist") or "Unknown"}, {licence}',
                       "link": info["descriptionurl"]})
        print("OK", path, info["descriptionurl"])

print(f"{len(result)} photos downloaded")
if result:
    with open("dishes.js", "w", encoding="utf-8") as f:
        f.write("const DISH_PHOTOS = " + json.dumps(result, ensure_ascii=False, indent=1) + ";\n")
