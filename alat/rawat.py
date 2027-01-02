#!/usr/bin/env python3
"""Perawatan otomatis situs. Hanya memakai pustaka bawaan Python. Pengaturan ada di alat/situs.json.

  python3 alat/rawat.py perbarui   bersihkan sisipan, pulihkan berkas rusak, perbarui data, tulis status.json
  python3 alat/rawat.py terbit     terbitkan, cocokkan situs publik dengan isi repositori, buat laporan masalah

Aturan aman: isi buatan tim tidak pernah diubah kecuali rusak atau disisipi. Kalau sumber luar gagal
atau hasilnya janggal, keadaan lama dipertahankan.
"""
import datetime, hashlib, json, os, re, shutil, socket, subprocess, sys, tempfile, time, urllib.error, urllib.parse, urllib.request

sys.dont_write_bytecode = True
import luring                                # mode tanpa internet dan pemulihan berkas
import penjaga                               # penolak sisipan dan malware
try:
    import data_osm                          # titik fasilitas dari OpenStreetMap, hanya untuk situs peta
except ImportError:
    data_osm = None

AKAR, jalur, ATUR = luring.AKAR, luring.jalur, luring.ATUR
REPO = os.environ.get("GITHUB_REPOSITORY", ATUR["repo"])
SITUS = os.environ.get("SITUS", ATUR["situs"])
AGEN = {"User-Agent": "rawat-situs (+%s)" % SITUS}
LAPOR_MASALAH = "Situs perlu diperiksa"
LAPOR_SUSUP = "Ada perubahan asing yang dibersihkan"
LAPOR_SETUJU = "Skrip situs diubah dan disetujui"
LAPOR_BARU = "Ada tambahan baru yang perlu dipastikan"


def git(*perintah):
    return subprocess.run(["git", "-C", AKAR, *perintah], capture_output=True, text=True).stdout.strip()


def baca(nama, cadangan=None):
    try:
        with open(jalur(nama), encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return cadangan


def tulis(nama, isi):
    luring.tulis(nama, json.dumps(isi, ensure_ascii=False, indent=1) + "\n")


# ---------------------------------------------------------------- persetujuan skrip
def persetujuan():
    """Skrip boleh berubah hanya bila pesan perubahannya memuat [setujui]. Hasil: (disetujui, dibersihkan)."""
    basis = git("log", "-1", "--format=%H", "--author=github-actions")
    if not basis:
        return [], []
    try:
        lama = json.loads(git("show", basis + ":" + penjaga.SAH))
    except ValueError:                       # perawatan sebelumnya belum mengenal daftar ini
        return [], []
    dibersihkan = []
    if "[setujui]" in git("log", "--format=%B", basis + "..HEAD"):
        penjaga.setujui()
    elif penjaga.baca_sah() != lama:
        luring.tulis(penjaga.SAH, json.dumps(lama, indent=0, sort_keys=True) + "\n")
        dibersihkan.append("%s dikembalikan (diubah tanpa persetujuan)" % penjaga.SAH)
    kini = penjaga.baca_sah()
    return sorted(n for n in set(kini) | set(lama) if kini.get(n) != lama.get(n)), dibersihkan


# ---------------------------------------------------------------- tautan keluar
def induk(host):
    return ".".join(host.split(".")[-2:])


def periksa_tautan(lama):
    """Domain yang mati bisa dibeli orang dan diisi judi atau malware. Yang begitu dimatikan dari halaman."""
    catat, mati, catatan = {}, [], []
    for host, cara in ATUR.get("tautan_dicek", {}).items():
        gagal, sebab = lama.get(host, {}).get("gagal", 0), ""
        try:
            with urllib.request.urlopen(urllib.request.Request(cara["alamat"], headers={"User-Agent": "Mozilla/5.0"}), timeout=40) as r:
                tujuan, teks = urllib.parse.urlparse(r.geturl()).hostname or "", r.read(3_000_000).decode("utf-8", "replace")
            spam = penjaga.SPAM.search(penjaga.polos(re.sub(r"<(script|style)\b.*?</\1>|<[^>]+>", " ", teks, flags=re.S | re.I)))
            if induk(tujuan) != induk(host):
                gagal, sebab = 2, "dialihkan ke " + tujuan
            elif spam and cara["harus_ada"].lower() not in teks.lower():
                gagal, sebab = 2, "isinya berubah menjadi " + spam[0]
            else:
                gagal = 0
        except urllib.error.HTTPError:
            pass                             # server masih hidup, hanya menolak robot
        except (urllib.error.URLError, OSError, ValueError) as e:
            if isinstance(getattr(e, "reason", e), socket.gaierror) and jaringan_hidup():
                gagal, sebab = gagal + 1, "nama domain tidak ditemukan"
        catat[host] = {"gagal": gagal}
        if gagal >= 2:
            mati.append(host)
            catatan.append("Tautan ke %s dimatikan dari halaman (%s)." % (host, sebab or "domain mati"))
    return catat, mati, catatan


def jaringan_hidup():
    try:
        return bool(socket.gethostbyname("github.com"))
    except OSError:
        return False


# ---------------------------------------------------------------- perbarui
def periksa_berkas():
    masalah = []
    for nama in ("index.html", "404.html", "sw.js", "berkas.json", "aset/animasi.js", luring.SATU):
        if nama and (not os.path.isfile(jalur(nama)) or not os.path.getsize(jalur(nama))):
            masalah.append("Berkas hilang atau kosong: " + nama)
    html = luring.baca_biner("index.html").decode("utf-8", "replace")
    for lokal in set(re.findall(r'(?:src|href)="((?!https?:|#|mailto:|data:|\./|/)[^"?#$]+)"', html)):
        if not os.path.isfile(jalur(lokal)):
            masalah.append("Berkas yang dipanggil halaman tidak ada: " + lokal)
    return masalah


def perbarui():
    lama = baca("status.json", {}) or {}
    disetujui, dibersihkan = persetujuan()
    d, masalah, catatan = penjaga.jaga()
    dibersihkan += d
    dipulihkan, gagal = luring.pulihkan(penjaga.bersih)
    if dipulihkan:
        catatan.append("Berkas rusak atau hilang sudah dipulihkan: " + ", ".join(dipulihkan))
    masalah += ["Tidak bisa dipulihkan otomatis: " + n for n in gagal]
    status = {}
    if data_osm:
        titik, c, perlu_dilihat = data_osm.perbarui_data()
        (masalah if perlu_dilihat else catatan).extend(c)
        masalah += data_osm.periksa()
        status["titik_otomatis"] = len(titik)
    tautan, mati, c = periksa_tautan(lama.get("tautan", {}))
    catatan += c
    buatan, daftar = {n: luring.baca_biner(n) for n in ("sw.js", luring.SATU) if n}, luring.baca_biner("berkas.json")
    luring.buat()
    if luring.baca_biner("berkas.json") == daftar:      # sumbernya tidak berubah, jadi hasilnya pun harus sama
        dibersihkan += ["%s ditulis ulang (isinya diubah)" % n for n, isi in buatan.items() if luring.baca_biner(n) != isi]
    masalah += periksa_berkas()
    status = {"diperiksa": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
              "baik": not masalah, **status, "catatan": catatan, "masalah": masalah, "dibersihkan": dibersihkan, "disetujui": disetujui,
              "baru": [c for c in catatan if "Pastikan memang ditambahkan tim" in c and c not in lama.get("catatan", [])]}
    if tautan:
        status.update(tautan=tautan, tautan_mati=mati)
    tulis("status.json", status)
    for judul in ("catatan", "masalah", "dibersihkan", "disetujui"):
        for baris in status[judul]:
            print("- %s: %s" % (judul, baris))
    print("Selesai. Versi " + re.search(r'VERSI="([^"]+)"', luring.baca_biner("sw.js").decode()).group(1))


# ---------------------------------------------------------------- GitHub
def github(cara, alamat, isi=None):
    minta = urllib.request.Request(
        "https://api.github.com/repos/%s/%s" % (REPO, alamat), method=cara,
        data=None if isi is None else json.dumps(isi).encode(),
        headers={"Authorization": "Bearer " + os.environ["GH_TOKEN"], "Accept": "application/vnd.github+json", **AGEN})
    with urllib.request.urlopen(minta, timeout=60) as r:
        teks = r.read()
        return json.loads(teks) if teks else None


def ambil_publik(nama):
    alamat = SITUS + urllib.parse.quote(nama) + "?v=%d" % time.time()     # lewati simpanan sementara server
    with urllib.request.urlopen(urllib.request.Request(alamat, headers=AGEN), timeout=60) as r:
        return r.read()


def periksa_publik():
    """Situs publik harus sama persis dengan isi repositori."""
    for coba in range(int(os.environ.get("TUNGGU", 30))):
        try:
            if ambil_publik("berkas.json") == luring.baca_biner("berkas.json"):
                break
        except (OSError, ValueError) as e:
            print("Menunggu situs terbit:", e)
        time.sleep(20)
    else:
        return ["Situs publik belum memuat versi terbaru setelah ditunggu 10 menit."]
    masalah = []
    for nama, harus in [("", luring.sidik("index.html")), ("sw.js", luring.sidik("sw.js")), *baca("berkas.json", {}).items()]:
        for coba in range(3):
            try:
                if hashlib.sha256(ambil_publik(nama)).hexdigest() == harus:
                    break
                keluhan = "isinya berbeda dari repositori"
            except (OSError, ValueError) as e:
                keluhan = str(e)
            time.sleep(10)
        else:
            masalah.append("Berkas publik %s: %s" % (nama or "halaman utama", keluhan))
            if len(masalah) >= 5:
                break
    return masalah


def cari_chrome():
    return os.environ.get("CHROME") or next(filter(None, map(shutil.which, (
        "google-chrome", "google-chrome-stable", "chromium", "chromium-browser"))), None)


def buka(chrome, *opsi):
    """Isi halaman setelah 30 detik waktu browser. Hasil: (isi tampil, animasi pembuka selesai)."""
    hasil = ""
    try:
        hasil = subprocess.run([chrome, "--headless=new", "--no-sandbox", "--disable-gpu", *opsi,
                                "--virtual-time-budget=30000", "--dump-dom", SITUS],
                               capture_output=True, text=True, timeout=150).stdout
    except (OSError, subprocess.TimeoutExpired) as e:
        print("Uji browser belum berhasil:", e)
    return bool(re.search(ATUR["tanda_siap"], hasil)), 'data-intro="selesai"' in hasil


def uji_browser():
    """Buka situs publik dengan Chrome sungguhan: isi halaman harus tampil dan animasi pembuka harus selesai.
    Ini yang menangkap kerusakan akibat perubahan browser di tahun-tahun mendatang."""
    chrome = cari_chrome()
    if not chrome:
        print("Chrome tidak tersedia; uji browser dilewati.")
        return []
    for coba in range(3):
        isi, intro = buka(chrome)
        if isi and intro:
            print("Uji browser lolos.")
            return []
        time.sleep(float(os.environ.get("JEDA", 30)))
    return ["Uji browser gagal: isi halaman %s, animasi pembuka %s." % ("tampil" if isi else "tidak tampil", "selesai" if intro else "tidak selesai")]


def uji_luring():
    """Buka sekali dengan internet, tutup, putuskan jaringan, lalu buka lagi: isi dan animasi harus tetap tampil."""
    chrome = cari_chrome()
    if not chrome:
        return []
    for coba in range(3):
        profil = tempfile.mkdtemp()
        try:
            p = subprocess.Popen([chrome, "--headless=new", "--no-sandbox", "--disable-gpu", "--user-data-dir=" + profil,
                                  "--remote-debugging-port=0", SITUS], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            time.sleep(45)                       # seluruh situs disimpan di latar belakang
            p.terminate()
            p.wait(30)
            for nama in ("Cache", "Code Cache"):  # cache biasa dihapus, supaya yang diuji benar-benar simpanan offline
                shutil.rmtree(os.path.join(profil, "Default", nama), ignore_errors=True)
                shutil.rmtree(os.path.join(profil, nama), ignore_errors=True)
            isi, intro = buka(chrome, "--user-data-dir=" + profil, "--host-resolver-rules=MAP * ~NOTFOUND")
            if isi and intro:
                print("Uji tanpa internet lolos.")
                return []
        except (OSError, subprocess.TimeoutExpired) as e:
            print("Uji tanpa internet belum berhasil:", e)
        finally:
            shutil.rmtree(profil, ignore_errors=True)
    return ["Situs tidak bisa dibuka tanpa internet setelah kunjungan pertama."]


def lapor(judul, isi, terbuka):
    ada = next((i for i in terbuka if i["title"] == judul), None)
    if ada:
        github("POST", "issues/%d/comments" % ada["number"], {"body": isi})
    else:
        github("POST", "issues", {"title": judul, "body": isi})
    print("%s\n%s" % (judul, isi))


def terbit():
    try:
        github("POST", "pages/builds")
        print("Penerbitan diminta.")
    except (OSError, ValueError) as e:
        print("Permintaan penerbitan tidak diterima:", e)
    status = baca("status.json", {}) or {}
    masalah = status.get("masalah", []) + periksa_publik() + uji_browser() + uji_luring()
    terbuka = github("GET", "issues?state=open&per_page=100") or []
    daftar = lambda a: "\n".join("- " + x for x in a)
    if status.get("dibersihkan"):
        lapor(LAPOR_SUSUP, "Penjaga menemukan perubahan yang bukan bagian dari versi sah, lalu membersihkannya:\n\n%s\n\n"
              "Kalau ini bukan perubahan dari tim: ganti kata sandi GitHub, nyalakan verifikasi dua langkah, dan periksa siapa saja yang punya akses.\n"
              "Kalau memang dari tim: ulangi perubahannya dengan tulisan [setujui] di pesan perubahan. Caranya ada di PERAWATAN.md." % daftar(status["dibersihkan"]), terbuka)
    if status.get("disetujui"):
        lapor(LAPOR_SETUJU, "Berkas berikut kini tercatat sebagai versi sah:\n\n%s\n\nKalau bukan tim yang menyetujuinya, ganti kata sandi GitHub sekarang dan kembalikan perubahannya." % daftar(status["disetujui"]), terbuka)
    if status.get("baru"):
        lapor(LAPOR_BARU, "Ditemukan di perubahan terakhir, dan dibiarkan tampil:\n\n%s\n\nKalau memang dari tim, laporan ini boleh ditutup. Kalau bukan, hapus dan ganti kata sandi GitHub." % daftar(status["baru"]), terbuka)
    if masalah:
        lapor(LAPOR_MASALAH, "Pemeriksaan otomatis menemukan:\n\n%s\n\nCara menangani ada di PERAWATAN.md." % daftar(masalah), terbuka)
        sys.exit(1)
    for i in terbuka:
        if i["title"] == LAPOR_MASALAH and i.get("user", {}).get("type") == "Bot":
            github("PATCH", "issues/%d" % i["number"], {"state": "closed"})
    print("Situs publik sehat.")
    if status.get("dibersihkan"):
        sys.exit(1)                          # supaya pemilik juga mendapat surel dari GitHub


if __name__ == "__main__":
    {"perbarui": perbarui, "terbit": terbit}[sys.argv[1]]()
