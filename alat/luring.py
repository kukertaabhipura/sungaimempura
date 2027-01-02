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
LEWATI = {"sw.js", "berkas.json", "404.html", "robots.txt", "README.md", "PERAWATAN.md", ".gitignore", ".nojekyll", SATU}
TANPA_LURING = set(ATUR.get("tanpa_luring", []))   # berkas unduhan besar, tidak ikut disimpan di perangkat
BERUBAH = {"status.json", "otomatis.json"}   # selalu dicoba dari internet dulu
TIPE = {".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".woff2": "font/woff2",
        ".svg": "image/svg+xml", ".js": "text/javascript", ".css": "text/css", ".html": "text/html",
        ".json": "application/json", ".webmanifest": "application/manifest+json", ".txt": "text/plain"}
MAKS_LURING = 4_000_000                      # berkas lebih besar dari ini tidak disimpan di perangkat pengunjung

# Aturan browser: hanya skrip milik situs ini yang boleh jalan. Skrip sisipan, iframe, formulir, dan
# kiriman data ke server lain ditolak oleh browser pengunjung sendiri.
CSP = ("default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
       "font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'")
META_CSP = '<meta http-equiv="Content-Security-Policy" content="%s">'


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


def kembalikan(nama, layak):
    """Ambil versi terbaru dari riwayat git yang memenuhi syarat layak(nama, isi)."""
    riwayat = subprocess.run(["git", "-C", AKAR, "log", "--format=%H", "--", nama], capture_output=True, text=True).stdout.split()
    for versi in riwayat:
        lama = subprocess.run(["git", "-C", AKAR, "show", "%s:%s" % (versi, nama)], capture_output=True)
        if lama.returncode == 0 and layak(nama, lama.stdout):
            os.makedirs(os.path.dirname(jalur(nama)), exist_ok=True)
            with open(jalur(nama), "wb") as f:
                f.write(lama.stdout)
            return True
    return False


def pulihkan(bersih=lambda nama, isi: True):
    """Kembalikan berkas yang hilang, kosong, atau rusak dari versi terakhir yang utuh dan bersih."""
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
        if kembalikan(nama, lambda n, isi: sah(n, isi) and bersih(n, isi)):
            dipulihkan.append(nama)
        else:
            gagal.append(nama)
    return dipulihkan, gagal


# ---------------------------------------------------------------- tanpa internet
SW = """// Dibuat otomatis oleh alat/luring.py. Jangan disunting langsung.
// Menyimpan seluruh situs di perangkat pengunjung supaya tetap bisa dibuka tanpa internet.
// Tiap berkas dicocokkan dengan sidik SHA-256 di bawah; yang isinya diubah orang lain tidak dipakai.
const NAMA=%(nama)s, VERSI=%(versi)s;
const SIDIK=%(sidik)s;
const SEGAR=%(segar)s;   // dicoba dari internet dulu
const TIPE=%(tipe)s;
const heks=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
const unduh=async n=>{
  const j=await fetch(new Request(n,{cache:'reload'}));
  if(!j.ok)throw new Error('gagal diunduh: '+n);
  const isi=await j.arrayBuffer();
  if(SIDIK[n]&&await heks(isi)!==SIDIK[n])throw new Error('isi tidak cocok: '+n);
  const t=TIPE[n==='./'?'html':n.split('.').pop()]||j.headers.get('content-type')||'application/octet-stream';
  return new Response(isi,{headers:{'content-type':t}});
};
// semua berkas harus cocok dulu, baru versi ini dipakai; kalau tidak, versi lama tetap dipakai
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSI)
  .then(c=>Promise.all([...Object.keys(SIDIK),...SEGAR].map(async n=>c.put(n,await unduh(n))))).then(()=>self.skipWaiting())));
// simpanan situs lain di alamat yang sama tidak disentuh
self.addEventListener('activate',e=>e.waitUntil(caches.keys()
  .then(k=>Promise.all(k.filter(x=>x.startsWith(NAMA+'-v-')&&x!==VERSI).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url),akar=new URL(registration.scope).pathname;
  if(r.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(akar))return;
  let n=u.pathname.slice(akar.length)||'./';
  try{n=decodeURIComponent(n)}catch(_){}
  e.respondWith((async()=>{
    const c=await caches.open(VERSI);
    if(SEGAR.includes(n)){
      try{const j=await fetch(r,{cache:'no-store'});if(j.ok){await c.put(n,j.clone());return j}}catch(_){}
      return (await c.match(n))||Response.error();
    }
    const ada=SIDIK[n]&&await c.match(n);
    if(ada){
      if(!/^(\\.\\/|.*\\.(html|js|css))$/.test(n))return ada;
      if(await heks(await ada.clone().arrayBuffer())===SIDIK[n])return ada;   // halaman dan skrip diperiksa tiap kali dipakai
      await c.delete(n);
    }
    try{return await fetch(r)}
    catch(galat){if(r.mode==='navigate'){const muka=await c.match('./');if(muka)return muka}throw galat}
  })());
});
"""


def data_url(nama):
    return "data:%s;base64,%s" % (TIPE[os.path.splitext(nama)[1]], base64.b64encode(baca_biner(nama)).decode())


def satu_berkas():
    """Seluruh situs dalam satu berkas HTML yang bisa dibuka langsung dari perangkat, tanpa server."""
    html = baca_biner("index.html").decode("utf-8")
    html = re.sub(r"<!--daring-->.*?<!--/daring-->", "", html, flags=re.S)
    html = re.sub(r"<!--luring(.*?)luring-->", r"\1", html, flags=re.S)
    aset = {n[5:]: n for n in daftar()
            if n.startswith("aset/logo/") or n in ("aset/dasar.webp", "aset/logo.png", "aset/lantai.png", "aset/tebal.png")}
    pola = r'(src|href)="((?:aset|foto)/[^"]+\.(?:png|webp|jpg|svg|woff2))"'
    sering = [m[1] for m in re.findall(pola, html)]
    ganda = {n for n in sering if sering.count(n) > 1 or n in aset.values()}   # ditanam sekali, dipakai berkali-kali
    aset.update({n: n for n in ganda if n not in aset.values()})
    kunci = {n: k for k, n in aset.items()}
    html = re.sub(pola, lambda m: 'data-satu="%s %s"' % (m[1], kunci[m[2]]) if m[2] in ganda else '%s="%s"' % (m[1], data_url(m[2])), html)
    html = re.sub(r"url\(((?:aset|foto)/[^)\"']+)\)", lambda m: "url(%s)" % data_url(m[1]), html)
    bagian = ["window.ASET_SATU=%s;\n"
              "document.querySelectorAll('[data-satu]').forEach(e=>{const[a,n]=e.dataset.satu.split(' ');e.setAttribute(a,ASET_SATU[n])})"
              % json.dumps({k: data_url(n) for k, n in aset.items()})]
    tag = re.findall(r'<script src="(aset/[\w-]+\.js)"></script>', html)
    assert tag and html.count(META_CSP % CSP) == 1
    bagian += ["\n%s\n" % baca_biner(n).decode("utf-8").replace("</script", "<\\/script") for n in tag]
    izin = " ".join("'sha256-%s'" % base64.b64encode(hashlib.sha256(b.encode("utf-8")).digest()).decode() for b in bagian)
    html = html.replace(META_CSP % CSP, META_CSP % (
        "default-src 'none'; script-src %s; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; base-uri 'none'; form-action 'none'" % izin))
    for i, n in enumerate(tag):
        isi = ("<script>%s</script>\n" % bagian[0] if i == 0 else "") + "<script>%s</script>" % bagian[i + 1]
        html = html.replace('<script src="%s"></script>' % n, isi)
    return html


def buat():
    if SATU:
        tulis(SATU, satu_berkas())
    semua = daftar()
    tetap = {n: sidik(n) for n in semua if n not in BERUBAH}
    tulis("berkas.json", json.dumps(tetap, indent=0, sort_keys=True) + "\n")
    versi = "%s-v-%s" % (NAMA, hashlib.sha256(json.dumps([SW, tetap], sort_keys=True).encode()).hexdigest()[:12])
    simpan = {n: v for n, v in tetap.items() if n not in TANPA_LURING and os.path.getsize(jalur(n)) <= MAKS_LURING
              and os.path.splitext(n)[1].lower() in TIPE}
    tulis("sw.js", SW % {"nama": json.dumps(NAMA), "versi": json.dumps(versi),
                         "sidik": json.dumps({"./": tetap["index.html"], **simpan}, indent=0),
                         "segar": json.dumps(sorted(BERUBAH & set(semua))),
                         "tipe": json.dumps({k[1:]: v + ("; charset=utf-8" if k in (".js", ".css", ".html", ".json", ".txt") else "") for k, v in TIPE.items()})})
    return versi, len(simpan)


if __name__ == "__main__":
    print("Mode offline diperbarui: %s, %d berkas." % buat())
