"""Titik fasilitas tambahan dari OpenStreetMap untuk situs peta. Dipanggil oleh rawat.py.

fasilitas.json (data buatan tim) tidak pernah diubah. Kalau sumber data gagal atau hasilnya janggal,
data lama dipertahankan.
"""
import difflib, json, math, os, re, sys, urllib.parse, urllib.request

sys.dont_write_bytecode = True
import luring, penjaga

jalur = luring.jalur
SITUS = luring.ATUR["situs"]
SERVER = ["https://overpass-api.de/api/interpreter",
          "https://overpass.kumi.systems/api/interpreter",
          "https://overpass.private.coffee/api/interpreter"]
if os.environ.get("OVERPASS_URL"):          # dipakai untuk uji coba
    SERVER = [os.environ["OVERPASS_URL"]]
MAKS_BARU = 15      # lebih dari ini dalam sekali jalan dianggap janggal
MAKS_TOTAL = 60


def baca(nama, cadangan=None):
    try:
        with open(jalur(nama), encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return cadangan


def tulis(nama, isi):
    luring.tulis(nama, json.dumps(isi, ensure_ascii=False, indent=1) + "\n")


def di_dalam(lat, lon, poligon):
    """Apakah titik ada di dalam batas kelurahan (aturan ganjil-genap)."""
    for bagian in poligon:
        dalam = False
        for cincin in bagian:
            for (a1, o1), (a2, o2) in zip(cincin, cincin[1:] + cincin[:1]):
                if (a1 > lat) != (a2 > lat) and lon < (o2 - o1) * (lat - a1) / (a2 - a1) + o1:
                    dalam = not dalam
        if dalam:
            return True
    return False


def meter(a, b):
    return math.hypot((a[0] - b[0]) * 111320, (a[1] - b[1]) * 111320 * math.cos(math.radians(a[0])))


def rapikan(nama):
    """Nama dari peta terbuka bisa ditulis siapa saja: hanya huruf, angka, dan tanda baca biasa yang lolos."""
    nama = str(nama)
    if penjaga.SAMAR.search(nama):
        return None
    nama = " ".join(penjaga.polos(nama).split())
    if not 3 <= len(nama) <= 60 or not re.fullmatch(r"[\w .,()'’&/+-]+", nama) or re.search(r"https?|www\.|\.(com|id|net|org|xyz|top|site|link|ly|gg|apk|exe|zip|js|php|html?)\b|\d{6,}", nama, re.I):
        return None
    return None if penjaga.SPAM.search(nama) else nama


def kunci(nama):
    kata = re.sub(r"[^a-z0-9 ]", " ", nama.lower()).split()
    return " ".join(k for k in kata if k not in ("kantor", "kabupaten", "kab", "siak"))


def kategori(t):
    a, w, h = t.get("amenity"), t.get("tourism"), t.get("historic")
    if a == "place_of_worship":
        return "Masjid" if t.get("religion") == "muslim" else None
    if a in ("school", "kindergarten", "college", "university", "library"):
        return "Pendidikan"
    if a in ("townhall", "police", "courthouse", "fire_station") or t.get("office") == "government":
        return "Pemerintahan"
    if a in ("clinic", "hospital", "doctors", "pharmacy", "bank", "post_office", "fuel", "bus_station", "ferry_terminal"):
        return "Layanan umum"
    if h == "tomb":
        return "Makam bersejarah"
    if h or w in ("attraction", "museum", "viewpoint") or t.get("leisure") in ("park", "stadium", "sports_centre"):
        return "Wisata dan rekreasi"
    if t.get("shop") or t.get("craft") or w in ("hotel", "guest_house", "hostel") or a in ("restaurant", "cafe", "fast_food", "marketplace", "food_court"):
        return "Niaga"
    return None


def ambil_osm(poligon):
    titik = [p for bagian in poligon for cincin in bagian for p in cincin]
    kotak = "%f,%f,%f,%f" % (min(p[0] for p in titik), min(p[1] for p in titik),
                             max(p[0] for p in titik), max(p[1] for p in titik))
    isi = "".join('nwr["name"]["%s"](%s);' % (k, kotak)
                  for k in ("amenity", "tourism", "shop", "office", "historic", "craft", "leisure"))
    tanya = urllib.parse.urlencode({"data": "[out:json][timeout:90];(%s);out center tags;" % isi}).encode()
    gagal = []
    for alamat in SERVER:
        try:
            minta = urllib.request.Request(alamat, data=None if alamat.startswith("file:") else tanya,
                                           headers={"User-Agent": "webgis-sungaimempura (+%s)" % SITUS})
            with urllib.request.urlopen(minta, timeout=120) as r:
                hasil = json.load(r)
            if hasil.get("remark"):
                raise ValueError("jawaban tidak lengkap")
            if len(hasil["elements"]) < 10:
                raise ValueError("hanya %d data, janggal" % len(hasil["elements"]))
            return hasil["elements"]
        except Exception as e:  # server mana pun boleh gagal; coba berikutnya
            gagal.append("%s: %s" % (urllib.parse.urlparse(alamat).netloc or "berkas", e))
    raise RuntimeError("; ".join(gagal))


def saring(elemen, poligon, utama, abaikan):
    hasil = []
    for e in elemen:
        t = e.get("tags") or {}
        pusat = e.get("center") or e
        nama, jenis = rapikan(t.get("name", "")), kategori(t)
        lat, lon = pusat.get("lat"), pusat.get("lon")
        if not nama or not jenis or lat is None or lon is None or nama.lower() in abaikan:
            continue
        if not di_dalam(lat, lon, poligon):
            continue
        sama = False
        for f in utama + hasil:
            jarak = meter((lat, lon), (f["lat"], f["lon"]))
            a, b = kunci(nama), kunci(f["n"])
            mirip = difflib.SequenceMatcher(None, a, b).ratio()
            if a == b or (jarak < 40 and f["k"] == jenis) or (jarak < 400 and (mirip > 0.72 or (a and b and (a in b or b in a)))):
                sama = True
                break
        if not sama:
            hasil.append({"n": nama, "k": jenis, "lat": round(lat, 6), "lon": round(lon, 6)})
    return sorted(hasil, key=lambda x: (x["n"].lower(), x["lat"]))[:MAKS_TOTAL]


def perbarui_data():
    catatan = []
    lama = baca("otomatis.json", [])
    utama = baca("fasilitas.json", [])
    batas = baca("batas.json", [])
    try:
        poligon = next(b for b in batas if b.get("utama"))["poly"]
        with open(jalur("alat/abaikan.txt"), encoding="utf-8") as f:
            abaikan = {b.strip().lower() for b in f if b.strip() and not b.startswith("#")}
        baru = saring(ambil_osm(poligon), poligon, utama, abaikan)
    except Exception as e:
        catatan.append("Data OpenStreetMap tidak diperbarui kali ini (%s). Data lama dipakai." % str(e)[:200])
        return lama, catatan, False
    tambah = {x["n"] for x in baru} - {x["n"] for x in lama}
    if len(tambah) > MAKS_BARU:
        catatan.append("%d titik baru muncul sekaligus di OpenStreetMap. Ditahan sampai diperiksa pengelola." % len(tambah))
        return lama, catatan, True
    if baru != lama:
        tulis("otomatis.json", baru)
    return baru, catatan, False


def periksa():
    """Data buatan tim harus lengkap dan letaknya masuk akal."""
    masalah = []
    for nama in ("fasilitas.json", "lahan.json", "jalan.json", "batas.json", "sungai.json", "otomatis.json"):
        if baca(nama) is None:
            masalah.append("Berkas data hilang atau rusak: " + nama)
    utama = baca("fasilitas.json", []) or []
    if len(utama) < 10:
        masalah.append("Daftar fasilitas tinggal %d titik." % len(utama))
    for f in utama:
        try:
            if not (0.6 < f["lat"] < 0.95 and 101.9 < f["lon"] < 102.2):
                masalah.append("Koordinat di luar Mempura: " + f["n"])
            if f.get("f") and not os.path.isfile(jalur(f["f"])):
                masalah.append("Foto hilang: " + f["f"])
        except (KeyError, TypeError):
            masalah.append("Ada titik fasilitas yang isiannya tidak lengkap.")
    return masalah
