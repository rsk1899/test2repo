"""Fetch eateries for Indian cities from OpenStreetMap (data (c) OSM contributors, ODbL)."""
import json, pathlib, sys, time, urllib.parse, urllib.request

CITIES = """Mumbai,Delhi,Bengaluru,Hyderabad,Ahmedabad,Chennai,Kolkata,Surat,Pune,Jaipur,Lucknow,Kanpur,Nagpur,Indore,Thane,Bhopal,Visakhapatnam,Pimpri-Chinchwad,Patna,Vadodara,Ghaziabad,Ludhiana,Agra,Nashik,Faridabad,Meerut,Rajkot,Varanasi,Srinagar,Aurangabad,Dhanbad,Amritsar,Navi Mumbai,Prayagraj,Ranchi,Howrah,Coimbatore,Jabalpur,Gwalior,Vijayawada,Jodhpur,Madurai,Raipur,Kota,Guwahati,Chandigarh,Solapur,Hubli,Tiruchirappalli,Bareilly,Mysuru,Tiruppur,Gurugram,Aligarh,Jalandhar,Bhubaneswar,Salem,Warangal,Guntur,Saharanpur,Gorakhpur,Bikaner,Amravati,Noida,Jamshedpur,Bhilai,Cuttack,Kochi,Nellore,Bhavnagar,Dehradun,Durgapur,Asansol,Rourkela,Nanded,Kolhapur,Ajmer,Akola,Gulbarga,Jamnagar,Ujjain,Siliguri,Jhansi,Jammu,Mangaluru,Erode,Belagavi,Tirunelveli,Gaya,Jalgaon,Udaipur,Thiruvananthapuram,Kozhikode,Thrissur,Puducherry,Shimla,Manali,Rishikesh,Haridwar,Panaji,Margao,Darjeeling,Gangtok,Shillong,Ooty,Pushkar,Jaisalmer,Hampi,Alappuzha,Ratnagiri,Satara,Sangli""".split(",")
TYPES = {"restaurant": "Restaurant", "cafe": "Cafe", "fast_food": "Fast food", "ice_cream": "Dessert", "bakery": "Bakery"}
AGENT = {"User-Agent": "Localy/0.1 (https://github.com/localy)"}
OUT = pathlib.Path("osm.js")
PREFIX = "const OSM_PLACES = "

def get(url, data=None):
    req = urllib.request.Request(url, data=data, headers=AGENT)
    with urllib.request.urlopen(req, timeout=90) as r:
        return json.load(r)

def parse(city, elements, limit=40):
    found = {}
    for e in elements:
        t = e.get("tags", {})
        name = t.get("name:en") or t.get("name")
        kind = TYPES.get(t.get("amenity")) or TYPES.get(t.get("shop"))
        if not name or not kind or "brand" in t:  # skip chains
            continue
        found[name.lower()] = {"city": city, "name": name, "category": kind,
            "area": t.get("addr:suburb") or t.get("addr:street") or "",
            "speciality": t.get("cuisine", "").replace("_", " ").replace(";", ", "),
            "source": f"https://www.openstreetmap.org/{e['type']}/{e['id']}", "status": "unverified"}
    # places with more detail first
    return sorted(found.values(), key=lambda p: -bool(p["area"]) - bool(p["speciality"]))[:limit]

def fetch(city):
    q = urllib.parse.urlencode({"q": city + ", India", "format": "json", "limit": 1})
    hit = get("https://nominatim.openstreetmap.org/search?" + q)[0]
    around = f"(around:8000,{hit['lat']},{hit['lon']})"
    query = f'[out:json][timeout:60];(nwr{around}[amenity~"^(restaurant|cafe|fast_food|ice_cream)$"][name];nwr{around}[shop=bakery][name];);out tags 1500;'
    res = get("https://overpass-api.de/api/interpreter", urllib.parse.urlencode({"data": query}).encode())
    return parse(city, res["elements"])

def main():
    old = json.loads(OUT.read_text(encoding="utf-8")[len(PREFIX):].rstrip(";\n")) if OUT.exists() else []
    places, failed = [], []
    for city in CITIES:
        try:
            rows = fetch(city)
        except Exception as err:
            print(city, "failed:", err)
            rows, _ = [p for p in old if p["city"] == city], failed.append(city)
        print(city, len(rows))
        places += rows
        time.sleep(5)  # be polite to free public servers
    if not places:
        sys.exit("No data fetched")
    OUT.write_text(PREFIX + json.dumps(places, ensure_ascii=False) + ";\n", encoding="utf-8")
    print(len(places), "places; failed cities:", failed)

if __name__ == "__main__":
    main()
