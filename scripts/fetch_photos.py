"""Download freely licensed food photos from Wikimedia Commons. A failed photo falls back to an emoji."""
import json, pathlib, re, urllib.parse, urllib.request
WANT = {"misal": "misal pav", "vadapav": "vada pav", "biryani": "biryani", "cafe": "indian coffee cup",
        "dessert": "lassi", "street": "kachori", "meal": "indian thali"}
AGENT = {"User-Agent": "Hungrito/0.1 (https://github.com/hungrito)"}
get = lambda url: urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=60).read()
pathlib.Path("photos").mkdir(exist_ok=True)
out = {}
for kind, term in WANT.items():
    try:
        q = urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search", "gsrnamespace": 6,
            "gsrsearch": term + " filetype:bitmap", "gsrlimit": 10, "prop": "imageinfo",
            "iiprop": "url|extmetadata", "iiurlwidth": 960})
        pages = json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))["query"]["pages"].values()
        for page in sorted(pages, key=lambda p: p["index"]):
            info = page["imageinfo"][0]
            meta = info["extmetadata"]
            lic = meta.get("LicenseShortName", {}).get("value", "")
            if not re.match(r"(CC0|CC BY|Public domain)", lic) or "NC" in lic or "ND" in lic:
                continue
            path = f"photos/{kind}.jpg"
            pathlib.Path(path).write_bytes(get(info["thumburl"]))
            author = re.sub("<[^>]+>", "", meta.get("Artist", {}).get("value", "Unknown")).strip()
            out[kind] = {"file": path, "author": author[:60], "license": lic, "page": info["descriptionurl"]}
            break
    except Exception as err:
        print(kind, "failed:", err)
pathlib.Path("photos.js").write_text("const PHOTOS = " + json.dumps(out) + ";\n", encoding="utf-8")
print("photos:", list(out))
