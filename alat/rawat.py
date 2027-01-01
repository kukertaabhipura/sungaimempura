#!/usr/bin/env python3
"""Perawatan otomatis WebGIS Sungai Mempura. Hanya memakai pustaka bawaan Python.

  python3 alat/rawat.py perbarui   ambil data baru dari OpenStreetMap, periksa berkas, tulis status.json
  python3 alat/rawat.py terbit     minta GitHub menerbitkan situs, periksa link publik, buat/tutup laporan masalah

Aturan aman: fasilitas.json (data buatan tim) tidak pernah diubah. Kalau sumber data gagal
atau hasilnya janggal, data lama dipertahankan.
"""
import datetime, difflib, json, math, os, re, shutil, subprocess, sys, time, urllib.parse, urllib.request

sys.dont_write_bytecode = True
import luring  # mode tanpa internet dan pemulihan berkas (alat/luring.py)

AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.environ.get("GITHUB_REPOSITORY", "kukertaabhipura/sungaimempura")
SITUS = os.environ.get("SITUS", "https://kukertaabhipura.github.io/sungaimempura/")
SERVER = ["https://overpass-api.de/api/interpreter",
          "https://overpass.kumi.systems/api/interpreter",
          "https://overpass.private.coffee/api/interpreter"]
if os.environ.get("OVERPASS_URL"):          # dipakai untuk uji coba
    SERVER = [os.environ["OVERPASS_URL"]]
WAJIB = ["index.html", "fasilitas.json", "lahan.json", "jalan.json", "batas.json", "sungai.json",
         "otomatis.json", "citra.jpg", "citra_detail.jpg", "aset/leaflet.js", "aset/leaflet.css",
         "aset/animasi.js", "aset/logo.png", "aset/favicon.png", "aset/ikon.png", "aset/instagram.svg",
         "aset/poppins-400.woff2", "aset/poppins-500.woff2", "aset/poppins-600.woff2", "aset/poppins-700.woff2"]
KEPING = ["sayap1", "sayap2", "sayap3", "jambul", "badan", "ekor1", "ekor2"]      # keping animasi logo
WAJIB += ["aset/logo/%s.webp" % n for n in KEPING]
WAJIB += ["aset/dasar.webp", "aset/lantai.png", "aset/tebal.png", "sw.js"]
MAKS_BARU = 15      # lebih dari ini dalam sekali jalan dianggap janggal
MAKS_TOTAL = 60
JUDUL_LAPORAN = "Situs perlu diperiksa"


def jalur(nama):
    return os.path.join(AKAR, nama)


def baca(nama, cadangan=None):
    try:
        with open(jalur(nama), encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return cadangan


def tulis(nama, isi):
    sementara = jalur(nama) + ".tmp"
    with open(sementara, "w", encoding="utf-8") as f:
        json.dump(isi, f, ensure_ascii=False, indent=1)
        f.write("\n")
    os.replace(sementara, jalur(nama))


# ---------------------------------------------------------------- data OpenStreetMap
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
    nama = " ".join(str(nama).split())
    if not 3 <= len(nama) <= 60 or re.search(r"https?:|www\.|@|<|>|\d{6,}", nama, re.I):
        return None
    return nama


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


# ---------------------------------------------------------------- pemeriksaan berkas
def periksa_berkas():
    masalah = []
    for nama in WAJIB:
        if not os.path.isfile(jalur(nama)) or os.path.getsize(jalur(nama)) == 0:
            masalah.append("Berkas hilang atau kosong: " + nama)
    for nama in ("fasilitas.json", "lahan.json", "jalan.json", "batas.json", "sungai.json", "otomatis.json"):
        if os.path.isfile(jalur(nama)) and baca(nama) is None:
            masalah.append("Berkas data rusak: " + nama)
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
    try:
        with open(jalur("index.html"), encoding="utf-8") as h:
            html = h.read()
        for luar in re.findall(r'<(?:script[^>]+src|link[^>]+rel="stylesheet"[^>]+href)="(https?:[^"]+)"', html):
            masalah.append("Halaman kembali bergantung pada server luar: " + luar)
        for lokal in re.findall(r'(?:src|href)="((?:aset/|p_)[^"$]+)"', html):
            if not os.path.isfile(jalur(lokal)):
                masalah.append("Berkas yang dipanggil halaman tidak ada: " + lokal)
    except OSError:
        pass
    return masalah


def perbarui():
    dipulihkan, gagal = luring.pulihkan()
    titik, catatan, perlu_dilihat = perbarui_data()
    if dipulihkan:
        catatan.append("Berkas rusak atau hilang sudah dipulihkan: " + ", ".join(dipulihkan))
    luring.buat()
    masalah = periksa_berkas() + ["Tidak bisa dipulihkan otomatis: " + n for n in gagal]
    if perlu_dilihat:
        masalah, catatan = masalah + catatan, []
    tulis("status.json", {
        "diperiksa": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "baik": not masalah,
        "titik_otomatis": len(titik),
        "catatan": catatan,
        "masalah": masalah,
    })
    for baris in catatan + masalah:
        print("-", baris)
    print("Titik tambahan otomatis:", len(titik))


# ---------------------------------------------------------------- GitHub
def github(cara, alamat, isi=None):
    minta = urllib.request.Request(
        "https://api.github.com/repos/%s/%s" % (REPO, alamat), method=cara,
        data=None if isi is None else json.dumps(isi).encode(),
        headers={"Authorization": "Bearer " + os.environ["GH_TOKEN"],
                 "Accept": "application/vnd.github+json", "User-Agent": "rawat-webgis"})
    with urllib.request.urlopen(minta, timeout=60) as r:
        teks = r.read()
        return json.loads(teks) if teks else None


def periksa_publik():
    masalah = []
    for nama in WAJIB:
        for coba in range(4):
            try:
                alamat = SITUS + ("" if nama == "index.html" else nama)
                with urllib.request.urlopen(urllib.request.Request(alamat, headers={"User-Agent": "rawat-webgis"}), timeout=60) as r:
                    if not r.read(64):
                        raise ValueError("kosong")
                break
            except Exception as e:
                if coba == 3:
                    masalah.append("Link publik gagal dibuka: %s (%s)" % (nama, e))
                else:
                    time.sleep(30)
        if len(masalah) >= 3:
            break
    return masalah


def uji_browser():
    """Buka situs publik dengan Chrome sungguhan: peta harus tampil dan animasi pembuka harus selesai.
    Ini yang menangkap kerusakan akibat perubahan browser di tahun-tahun mendatang."""
    chrome = os.environ.get("CHROME") or next(filter(None, map(shutil.which, (
        "google-chrome", "google-chrome-stable", "chromium", "chromium-browser"))), None)
    if not chrome:
        print("Chrome tidak tersedia; uji browser dilewati.")
        return []
    hasil = ""
    for coba in range(3):
        try:
            hasil = subprocess.run([chrome, "--headless=new", "--no-sandbox", "--disable-gpu",
                                    "--virtual-time-budget=30000", "--dump-dom", SITUS],
                                   capture_output=True, text=True, timeout=150).stdout
        except (OSError, subprocess.TimeoutExpired) as e:
            print("Uji browser belum berhasil:", e)
        peta = re.search(r'data-peta="(\d+)"', hasil)
        intro = 'data-intro="selesai"' in hasil
        if peta and int(peta.group(1)) >= 10 and intro:
            print("Uji browser lolos: %s penanda di peta, animasi selesai." % peta.group(1))
            return []
        time.sleep(30)
    return ["Uji browser gagal: penanda di peta %s, animasi pembuka %s." % (
        peta.group(1) if peta else "tidak muncul", "selesai" if intro else "tidak selesai")]


def terbit():
    try:
        github("POST", "pages/builds")
        print("Penerbitan diminta.")
        time.sleep(90)
    except Exception as e:
        print("Permintaan penerbitan tidak diterima:", e)
    status = baca("status.json", {}) or {}
    masalah = status.get("masalah", []) + periksa_publik() + uji_browser()
    terbuka = [i for i in github("GET", "issues?state=open&per_page=50") if i["title"] == JUDUL_LAPORAN]
    if masalah:
        isi = "Pemeriksaan otomatis menemukan:\n\n" + "\n".join("- " + m for m in masalah) + \
              "\n\nCara menangani ada di PERAWATAN.md."
        if terbuka:
            github("PATCH", "issues/%d" % terbuka[0]["number"], {"body": isi})
        else:
            github("POST", "issues", {"title": JUDUL_LAPORAN, "body": isi})
        print("\n".join(masalah))
        sys.exit(1)
    for i in terbuka:
        github("PATCH", "issues/%d" % i["number"], {"state": "closed"})
    print("Situs publik sehat.")


if __name__ == "__main__":
    {"perbarui": perbarui, "terbit": terbit}[sys.argv[1]]()
