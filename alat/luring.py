#!/usr/bin/env python3
"""Mode tanpa internet dan perbaikan mandiri. Hanya memakai pustaka bawaan Python.

  python3 alat/luring.py      tulis ulang berkas.json, sw.js, dan salinan satu-berkas (bila diatur)

Pengaturan ada di alat/situs.json.
"""
import base64, hashlib, json, os, re, shutil, subprocess, sys

AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with open(os.path.join(AKAR, "alat", "situs.json"), encoding="utf-8") as f:
    ATUR = json.load(f)
NAMA = ATUR["nama"]                          # awalan simpanan offline, harus beda antarsitus
SATU = ATUR.get("satu_berkas")               # nama salinan satu-berkas, boleh kosong
LEWATI_FOLDER = {".git", ".github", "alat", "sumber-animasi"}
LEWATI = {"sw.js", "berkas.json", "README.md", "PERAWATAN.md", ".gitignore", ".nojekyll", SATU}
BERUBAH = {"status.json", "otomatis.json"}   # selalu dicoba dari internet dulu


def jalur(nama):
    return os.path.join(AKAR, nama)


def daftar():
    hasil = []
    for akar, folder, berkas in os.walk(AKAR):
        folder[:] = [d for d in folder if d not in LEWATI_FOLDER and d != "__pycache__"]
        for b in berkas:
            nama = os.path.relpath(os.path.join(akar, b), AKAR).replace(os.sep, "/")
            if nama not in LEWATI and not nama.endswith(".tmp"):
                hasil.append(nama)
    return sorted(hasil)


def sidik(nama):
    with open(jalur(nama), "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def tulis(nama, isi):
    sementara = jalur(nama) + ".tmp"
    with open(sementara, "w", encoding="utf-8", newline="\n") as f:
        f.write(isi)
    os.replace(sementara, jalur(nama))


# ---------------------------------------------------------------- berkas rusak
def sah(nama, isi):
    """Apakah isi berkas masih utuh. Hanya menilai kerusakan yang pasti, bukan perubahan isi."""
    if not isi:
        return False
    akhiran = os.path.splitext(nama)[1].lower()
    if akhiran == ".png":
        return isi.startswith(b"\x89PNG") and b"IEND" in isi[-16:]
    if akhiran == ".webp":
        return isi[:4] == b"RIFF" and isi[8:12] == b"WEBP" and len(isi) >= int.from_bytes(isi[4:8], "little") + 8
    if akhiran in (".jpg", ".jpeg"):
        return isi.startswith(b"\xff\xd8") and b"\xff\xd9" in isi[-4096:]
    if akhiran == ".woff2":
        return isi.startswith(b"wOF2") and len(isi) >= int.from_bytes(isi[8:12], "big")
    if akhiran in (".json", ".webmanifest"):
        try:
            json.loads(isi.decode("utf-8"))
            return True
        except ValueError:
            return False
    if akhiran == ".html":
        return b"</html>" in isi[-400:]
    if akhiran == ".js" and shutil.which("node"):
        return subprocess.run(["node", "--check", "-"], input=isi, capture_output=True).returncode == 0
    return True


def baca_biner(nama):
    try:
        with open(jalur(nama), "rb") as f:
            return f.read()
    except OSError:
        return b""


def pulihkan():
    """Kembalikan berkas yang hilang, kosong, atau rusak dari versi terakhir yang utuh di riwayat git."""
    try:
        dikenal = json.loads(baca_biner("berkas.json").decode("utf-8"))
    except ValueError:
        dikenal = {}
    if not dikenal:                          # daftar itu sendiri rusak: pakai daftar berkas di git
        hasil = subprocess.run(["git", "-C", AKAR, "ls-files"], capture_output=True, text=True).stdout.split("\n")
        dikenal = {n: "" for n in hasil if n and n.split("/")[0] not in LEWATI_FOLDER and n not in LEWATI}
    try:
        with open(jalur("alat/dihapus.txt"), encoding="utf-8") as f:
            dibuang = {b.strip() for b in f if b.strip() and not b.startswith("#")}
    except OSError:
        dibuang = set()
    dipulihkan, gagal = [], []
    for nama in sorted((set(dikenal) | {"index.html"}) - dibuang - {SATU}):
        if sah(nama, baca_biner(nama)):
            continue
        riwayat = subprocess.run(["git", "-C", AKAR, "log", "--format=%H", "--", nama], capture_output=True, text=True).stdout.split()
        for versi in riwayat:
            lama = subprocess.run(["git", "-C", AKAR, "show", "%s:%s" % (versi, nama)], capture_output=True).stdout
            if sah(nama, lama):
                os.makedirs(os.path.dirname(jalur(nama)), exist_ok=True)
                with open(jalur(nama), "wb") as f:
                    f.write(lama)
                dipulihkan.append(nama)
                break
        else:
            gagal.append(nama)
    return dipulihkan, gagal


# ---------------------------------------------------------------- tanpa internet
SW = """// Dibuat otomatis oleh alat/luring.py. Jangan disunting langsung.
// Menyimpan seluruh situs di perangkat pengunjung supaya tetap bisa dibuka tanpa internet.
const NAMA=%(nama)s, VERSI=%(versi)s;
const BERKAS=%(berkas)s;
const SEGAR=%(segar)s;   // dicoba dari internet dulu
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSI)
  .then(c=>c.addAll(BERKAS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
// simpanan situs lain di alamat yang sama tidak disentuh
self.addEventListener('activate',e=>e.waitUntil(caches.keys()
  .then(k=>Promise.all(k.filter(x=>x.startsWith(NAMA+'-v-')&&x!==VERSI).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(VERSI);
    if(SEGAR.some(n=>u.pathname.endsWith('/'+n))){
      try{const j=await fetch(r,{cache:'no-store'});if(j.ok){await c.put(u.pathname,j.clone());return j}}catch(_){}
      return (await c.match(u.pathname))||(await c.match(r,{ignoreSearch:true}))||Response.error();
    }
    const simpanan=await c.match(r,{ignoreSearch:true});
    if(simpanan)return simpanan;
    try{return await fetch(r)}
    catch(galat){if(r.mode==='navigate'){const muka=await c.match('./');if(muka)return muka}throw galat}
  })());
});
"""

TIPE = {".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".woff2": "font/woff2",
        ".svg": "image/svg+xml", ".js": "text/javascript", ".css": "text/css"}


def data_url(nama):
    return "data:%s;base64,%s" % (TIPE[os.path.splitext(nama)[1]], base64.b64encode(baca_biner(nama)).decode())


def satu_berkas():
    """Seluruh situs dalam satu berkas HTML yang bisa dibuka langsung dari perangkat, tanpa server."""
    html = baca_biner("index.html").decode("utf-8")
    html = re.sub(r"<!--daring-->.*?<!--/daring-->", "", html, flags=re.S)
    mesin = baca_biner("aset/animasi.js").decode("utf-8")
    aset = {n[5:]: data_url(n) for n in daftar()
            if n.startswith("aset/logo/") or n in ("aset/dasar.webp", "aset/logo.png", "aset/lantai.png", "aset/tebal.png")}
    skrip = "<script>window.ASET_SATU=%s</script>\n<script>\n%s\n</script>" % (json.dumps(aset), mesin.replace("</script", "<\\/script"))
    assert '<script src="aset/animasi.js"></script>' in html
    html = html.replace('<script src="aset/animasi.js"></script>', "\0")
    html = re.sub(r'(src|href)="((?:aset|foto)/[^"]+\.(?:png|webp|jpg|svg|woff2))"', lambda m: '%s="%s"' % (m[1], data_url(m[2])), html)
    html = re.sub(r"url\(((?:aset|foto)/[^)\"']+)\)", lambda m: "url(%s)" % data_url(m[1]), html)
    return html.replace("\0", skrip)


def buat():
    if SATU:
        tulis(SATU, satu_berkas())
    semua = daftar()
    tetap = {n: sidik(n) for n in semua if n not in BERUBAH}
    tulis("berkas.json", json.dumps(tetap, indent=0, sort_keys=True) + "\n")
    versi = "%s-v-%s" % (NAMA, hashlib.sha256(json.dumps(tetap, sort_keys=True).encode()).hexdigest()[:12])
    tulis("sw.js", SW % {"nama": json.dumps(NAMA), "versi": json.dumps(versi),
                         "berkas": json.dumps(["./"] + semua), "segar": json.dumps(sorted(BERUBAH))})
    return versi, len(semua)


if __name__ == "__main__":
    print("Mode offline diperbarui: %s, %d berkas." % buat())
