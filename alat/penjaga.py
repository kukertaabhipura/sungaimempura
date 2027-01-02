#!/usr/bin/env python3
"""Penjaga situs: menemukan dan membersihkan sisipan atau malware. Hanya memakai pustaka bawaan Python.

  python3 alat/penjaga.py            periksa saja, tidak mengubah apa pun
  python3 alat/penjaga.py setujui    catat skrip dan alat yang ada sekarang sebagai versi sah

Tiga tingkat penanganan:
  1. Skrip, gaya, dan alat harus sama persis dengan versi sah di alat/sah.json. Yang berubah dikembalikan.
  2. Halaman, data, dan gambar yang berisi sisipan dikembalikan ke versi bersih terakhir dari riwayat git.
  3. Berkas asing yang berbahaya dihapus. Berkas asing yang tidak berbahaya hanya dilaporkan.
"""
import hashlib, html.parser, json, os, re, subprocess, sys, unicodedata, urllib.parse

sys.dont_write_bytecode = True
import luring

AKAR, jalur, ATUR = luring.AKAR, luring.jalur, luring.ATUR
SAH = "alat/sah.json"
HALAMAN = {"index.html", "404.html"}
DIBUAT = {"sw.js", "berkas.json", "status.json", luring.SATU}          # selalu ditulis ulang oleh perawatan
TERKUNCI = (".js", ".mjs", ".css", ".py", ".webmanifest", ".yml", ".yaml")   # harus sama dengan versi sah
GAMBAR = (".png", ".webp", ".jpg", ".jpeg")
DIKENAL = TERKUNCI + GAMBAR + (".json", ".svg", ".woff2", ".txt", ".md", ".html", ".pdf", ".tsx", ".ts", ".jsx", ".ico")
DOMAIN = {"kukertaabhipura.github.io", "www.instagram.com", "instagram.com", "www.google.com", "maps.app.goo.gl",
          "www.openstreetmap.org", "commons.wikimedia.org", "creativecommons.org", "github.com", "unri.ac.id"} | set(ATUR.get("domain", []))
SUMBER = "sumber-animasi/"                     # kode sumber video, tidak pernah dijalankan halaman

SPAM = re.compile(r"\b(slot\s*(gacor|online|maxwin|demo|deposit|88|777)|situs\s*slot|judi(\s*(online|bola|slot))?|togel|toto\s*(macau|gelap|slot)|"
                  r"maxwin|gacor|sbobet|casino|kasino|poker\s*online|bandar\s*(bola|judi|togel|q)|domino\s*qq|rtp\s*(live|slot)|scatter\s*hitam|"
                  r"bokep|viagra|cialis|pinjol)\b", re.I)
MENTAH = [
    (re.compile(r"<\s*/?\s*(iframe|frame|frameset|object|embed|applet|base|form|portal|fencedframe|template|math)\b", re.I), "elemen terlarang"),
    (re.compile(r"<[^>]*[\s\"'/]on[a-z]{3,}\s*=", re.I), "pemicu skrip pada elemen"),
    (re.compile(r"(javascript|vbscript|livescript)\s*(:|&colon;|&#0*58;?|&#x0*3a;?)", re.I), "tautan berisi skrip"),
    (re.compile(r"data\s*:\s*(text/html|text/javascript|application/|image/svg\+xml[^\"')]*(script|onload))", re.I), "halaman atau skrip tersembunyi"),
    (re.compile(r"(@import|expression\s*\(|-moz-binding|(?<![\w-])behavior\s*:|url\(\s*[\"']?\s*(https?:)?//)", re.I), "gaya dari server luar"),
    (re.compile(r"<\?php|<%@|\beval\s*\(|\batob\s*\(|document\.write|CreateObject|WriteData|DropFileName", re.I), "kode mencurigakan"),
]
ASING_KODE = re.compile(rb"<script|<\?php|<iframe|<form|<%@|<svg[^>]*onload|document\.write|powershell|CreateObject", re.I)
SIHIR = [(b"MZ", "program Windows"), (b"\x7fELF", "program Linux"), (b"PK\x03\x04", "arsip atau aplikasi"), (b"Rar!", "arsip"), (b"7z\xbc\xaf", "arsip"),
         (b"\x1f\x8b", "arsip"), (b"\xca\xfe\xba\xbe", "program"), (b"\xcf\xfa\xed\xfe", "program macOS"), (b"#!", "skrip"), (b"dex\n", "program Android")]
BERBAHAYA = set("exe msi apk aab bat cmd com scr pif vbs vbe jse wsf wsh ps1 psm1 sh bash php php3 php5 phtml asp aspx jsp cgi pl rb jar hta lnk reg dll so "
                "iso img dmg pkg deb rpm zip rar 7z gz tgz tar cab xhtml shtml mht mhtml swf xsl xslt svgz htc wasm htaccess".split())
# tanda arah tulisan dan huruf tak terlihat yang dipakai untuk menyamarkan nama
SAMAR = re.compile("[\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u2069\ufeff]")


def polos(teks):
    return SAMAR.sub("", unicodedata.normalize("NFKC", teks))


# ---------------------------------------------------------------- pemeriksaan per jenis
class Halaman(html.parser.HTMLParser):
    def __init__(self, nama, sah):
        super().__init__(convert_charrefs=True)
        self.temuan, self.domain_baru, self.skrip, self.sah, self.teks = [], set(), 0, sah, []
        self.nama, self.dalam, self.csp, self.selesai = nama, None, 0, False

    def handle_starttag(self, tag, attrs):
        at = {k: (v or "") for k, v in attrs}
        if self.selesai:
            self.temuan.append("isi tambahan setelah akhir halaman")
        for k, v in attrs:
            nilai = re.sub(r"[\x00-\x20]+", "", polos(v or "")).lower()
            if k.startswith("on"):
                self.temuan.append("pemicu skrip %s pada <%s>" % (k, tag))
            if k in ("href", "src", "action", "formaction", "data", "poster", "ping", "background", "srcset", "xlink:href", "manifest"):
                if re.match(r"(javascript|vbscript|data:(text|application)|blob|file|ftp):?", nilai):
                    self.temuan.append("alamat berbahaya pada <%s>" % tag)
                luar = re.match(r"(?:https?:)?//([^/?#]+)", nilai)
                if luar and tag == "a" and k == "href":
                    host = luar[1].split("@")[-1].split(":")[0]
                    if "@" in luar[1]:
                        self.temuan.append("tautan menyamar: " + host)
                    elif host not in DOMAIN:
                        self.domain_baru.add(host)
                elif luar or k == "ping":
                    self.temuan.append("<%s> memanggil server luar: %s" % (tag, nilai[:60]))
        if tag == "script":
            self.skrip += 1
            sumber = at.get("src", "")
            if not re.fullmatch(r"aset/[\w-]+\.js", sumber) or sumber not in self.sah:
                self.temuan.append("skrip yang tidak dikenal: " + (sumber[:60] or "ditulis langsung di halaman"))
            if set(at) - {"src", "defer"}:
                self.temuan.append("atribut skrip tidak dikenal")
        if tag in ("script", "style"):
            self.dalam = tag
        if tag == "meta" and at.get("http-equiv"):
            if at["http-equiv"].lower() == "content-security-policy" and at.get("content") == luring.CSP and not self.skrip:
                self.csp += 1
            else:
                self.temuan.append("pengalihan atau aturan browser diubah (%s)" % at["http-equiv"])
        if tag == "input" and at.get("type", "").lower() in ("password", "email", "tel", "file", "hidden"):
            self.temuan.append("isian data pribadi")
        if tag == "link" and not at.get("rel", "").lower() in ("icon", "apple-touch-icon", "stylesheet", "manifest", "canonical", "alternate"):
            self.temuan.append("jenis <link> tidak dikenal")

    def handle_endtag(self, tag):
        if tag == self.dalam:
            self.dalam = None
        if tag == "html":
            self.selesai = True

    def handle_data(self, data):
        if self.dalam == "script" and data.strip():
            self.temuan.append("skrip ditulis langsung di halaman")
        elif self.dalam != "style":
            self.teks.append(data)
            if self.selesai and data.strip():
                self.temuan.append("isi tambahan setelah akhir halaman")


def periksa_halaman(nama, isi, sah):
    teks = isi.decode("utf-8", "replace")
    p = Halaman(nama, sah)
    try:
        p.feed(teks)
        p.close()
    except Exception as e:                      # halaman yang tidak bisa dibaca dianggap rusak
        return ["halaman tidak terbaca: %s" % e], set()
    temuan = p.temuan
    for pola, arti in MENTAH:
        m = pola.search(SAMAR.sub("", teks))
        if m:
            temuan.append("%s: %s" % (arti, " ".join(m[0].split())[-50:]))
    if len(re.findall(r"<\s*script\b", teks, re.I)) != p.skrip:
        temuan.append("skrip yang disamarkan")
    if (p.csp != 1 or teks.count("Content-Security-Policy") != 1) and (nama in HALAMAN or p.skrip):
        temuan.append("aturan pengaman browser hilang atau diubah")
    m = SPAM.search(polos(" ".join(p.teks + re.findall(r'(?:content|alt|title|aria-label)="([^"]*)"', teks))))
    if m:
        temuan.append("spam: " + m[0])
    return sorted(set(temuan)), p.domain_baru


def periksa_data(isi):
    try:
        data = json.loads(isi.decode("utf-8"))
    except ValueError:
        return [], set()                        # kerusakan format ditangani luring.pulihkan
    temuan, domain, antre = set(), set(), [data]
    while antre:
        x = antre.pop()
        if isinstance(x, dict):
            antre += list(x) + list(x.values())
        elif isinstance(x, list):
            antre += x
        elif isinstance(x, str):
            t = polos(x)
            if t != unicodedata.normalize("NFKC", x):
                temuan.add("huruf tersembunyi")
            if re.search(r"<\s*[a-z!/?]|javascript\s*:|data\s*:\s*text|\bon[a-z]{3,}\s*=", t, re.I):
                temuan.add("kode di dalam data: " + t[:50])
            for host in re.findall(r"(?:https?:)?//([^/?#\s\"']+)", t, re.I):
                if "@" in host:
                    temuan.add("tautan menyamar di dalam data: " + host[:50])
                elif host.lower() not in DOMAIN:
                    domain.add(host.lower()[:80])
            if SPAM.search(t):
                temuan.add("spam di dalam data: " + t[:50])
    return sorted(temuan), domain


def ujung_gambar(isi):
    """Panjang gambar yang sebenarnya. Apa pun setelahnya bukan bagian gambar."""
    n = len(isi)
    if isi[:4] == b"RIFF" and isi[8:12] == b"WEBP":
        return min(n, int.from_bytes(isi[4:8], "little") + 8)
    if isi[:8] == b"\x89PNG\r\n\x1a\n":
        i = 8
        while i + 12 <= n:
            i, jenis = i + 12 + int.from_bytes(isi[i:i + 4], "big"), isi[i + 4:i + 8]
            if jenis == b"IEND":
                return min(i, n)
        return n
    if isi[:2] == b"\xff\xd8":
        i = 2
        while i + 4 <= n:
            if isi[i] != 0xFF:                  # di dalam data gambar: lompat ke penanda berikutnya
                i = isi.find(b"\xff", i)
                if i < 0:
                    return n
                continue
            k = isi[i + 1]
            if k == 0xD9:
                return i + 2
            if k in (0x00, 0xFF) or 0xD0 <= k <= 0xD8 or k == 0x01:
                i += 1 if k == 0xFF else 2
                continue
            i += 2 + int.from_bytes(isi[i + 2:i + 4], "big")
        return n
    return 0                                    # bukan gambar sama sekali


def periksa_svg(isi):
    t = polos(isi.decode("utf-8", "replace"))
    ada = re.search(r"<\s*(script|foreignObject|iframe|a|use|animate|set)\b|[\s\"'/]on[a-z]{3,}\s*=|javascript\s*:|<!ENTITY|<!DOCTYPE|(href|src)\s*=\s*[\"']?\s*(https?:)?//|url\(\s*[\"']?https?:", t, re.I)
    return ["kode di dalam gambar SVG: " + ada[0].strip()[:40]] if ada else []


# ---------------------------------------------------------------- seluruh berkas
def baca_sah():
    try:
        with open(jalur(SAH), encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return {}


def semua_berkas():
    for akar, folder, berkas in os.walk(AKAR):
        folder[:] = sorted(d for d in folder if d not in (".git", "node_modules", "__pycache__"))
        for d in folder:
            if os.path.islink(os.path.join(akar, d)):
                yield os.path.relpath(os.path.join(akar, d), AKAR).replace(os.sep, "/")
        for b in sorted(berkas):
            yield os.path.relpath(os.path.join(akar, b), AKAR).replace(os.sep, "/")


def sidik_isi(isi):
    return hashlib.sha256(isi).hexdigest()


def nilai(nama, isi, sah):
    """(temuan, domain_baru). Temuan kosong berarti bersih."""
    akhiran = os.path.splitext(nama)[1].lower()
    if sah.get(nama) == sidik_isi(isi):
        return [], set()                        # versi ini sudah disetujui apa adanya
    if nama.startswith(SUMBER) and akhiran not in (".html", ".svg") + GAMBAR:
        return ([], set()) if akhiran in DIKENAL or os.path.basename(nama) == ".gitignore" else (["jenis berkas asing"], set())
    if akhiran in TERKUNCI:
        return ["skrip atau alat berbeda dari versi sah"], set()
    if akhiran == ".html":
        return periksa_halaman(nama, isi, sah)
    if akhiran == ".json":
        return periksa_data(isi)
    if akhiran == ".svg":
        return periksa_svg(isi), set()
    if akhiran in GAMBAR and isi:
        ujung = ujung_gambar(isi)
        if not ujung:
            return ["berkas ini bukan gambar"], set()
        if len(isi) > ujung:
            return ["data tersembunyi setelah gambar (%d bita)" % (len(isi) - ujung)], set()
    return [], set()


def bersih(nama, isi):
    return not nilai(nama, isi, baca_sah())[0]


def berbahaya(nama, isi):
    akhiran = nama.rsplit("/", 1)[-1].rsplit(".", 1)[-1].lower()
    if nama == "CNAME":
        return "mengalihkan alamat situs"
    for awal, arti in SIHIR:
        if isi.startswith(awal):
            return arti
    if akhiran in BERBAHAYA:
        return "jenis berkas ." + akhiran
    if akhiran not in ("pdf", "md", "txt") and ASING_KODE.search(isi):      # teks biasa tidak pernah dijalankan browser
        return "berisi kode"
    return ""


def jaga(ubah=True):
    """Periksa semua berkas. Hasil: (dibersihkan, masalah, catatan)."""
    sah, dibersihkan, masalah, catatan = baca_sah(), [], [], []
    if not sah:
        masalah.append("Daftar versi sah (alat/sah.json) hilang atau rusak.")
        if ubah and luring.kembalikan(SAH, lambda n, i: luring.sah(n, i) and len(i) > 2):
            sah = baca_sah()
    ada = set()
    for nama in list(semua_berkas()):
        if nama in DIBUAT or nama.endswith(".tmp") or nama in (SAH, ".nojekyll", ".gitignore"):
            continue
        ada.add(nama)
        if os.path.islink(jalur(nama)):
            if ubah:
                os.unlink(jalur(nama))
            dibersihkan.append("%s dihapus (pintasan berkas)" % nama)
            continue
        isi = luring.baca_biner(nama)
        akhiran = os.path.splitext(nama)[1].lower()
        milik = nama in sah or nama in HALAMAN or kenal(nama)
        temuan, domain = nilai(nama, isi, sah)
        alasan = "; ".join(temuan[:3])
        for h in sorted(domain):
            catatan.append("Tautan ke alamat baru di %s: %s. Pastikan memang ditambahkan tim." % (nama, h))
        if nama.startswith(".github/"):         # alur kerja tidak bisa diubah oleh robot GitHub, jadi hanya dilaporkan
            if temuan or not milik:
                masalah.append("%s: %s. Periksa dan kembalikan sendiri." % (nama, alasan or "berkas asing"))
            continue
        if not milik:
            tak_wajar = alasan if akhiran in TERKUNCI + GAMBAR + (".html", ".svg") and "data tersembunyi" not in alasan else ""
            jahat = berbahaya(nama, isi) if akhiran not in TERKUNCI + GAMBAR else ""
            if jahat or tak_wajar:
                if ubah:
                    os.unlink(jalur(nama))
                dibersihkan.append("%s dihapus (%s)" % (nama, tak_wajar or jahat))
                continue
            if (akhiran not in DIKENAL or akhiran in (".html", ".pdf")) and not nama.startswith(SUMBER):
                catatan.append("Berkas baru: %s. Pastikan memang ditambahkan tim." % nama)
        if not temuan:
            continue
        if akhiran in GAMBAR and "data tersembunyi" in alasan:      # gambar aslinya utuh, cukup dipotong
            if ubah:
                with open(jalur(nama), "wb") as f:
                    f.write(isi[:ujung_gambar(isi)])
            ekor = isi[ujung_gambar(isi):]           # foto ponsel kadang membawa data tambahan yang tidak berbahaya
            curiga = ASING_KODE.search(ekor) or any(awal in ekor[:64] for awal, _ in SIHIR if len(awal) > 2)
            (dibersihkan if curiga else catatan).append("%s dirapikan (%s)" % (nama, alasan))
            continue
        layak = (lambda n, i: sidik_isi(i) == sah.get(n)) if akhiran in TERKUNCI else (lambda n, i: luring.sah(n, i) and not nilai(n, i, sah)[0])
        if not ubah or luring.kembalikan(nama, layak):
            dibersihkan.append("%s dikembalikan ke versi bersih (%s)" % (nama, alasan))
        else:
            masalah.append("%s tidak bisa dibersihkan otomatis (%s)." % (nama, alasan))
    for nama in sorted(set(sah) - ada):          # berkas sah yang hilang
        if nama.startswith(".github/"):
            masalah.append("Alur kerja hilang: " + nama)
        elif ubah and luring.kembalikan(nama, lambda n, i: sidik_isi(i) == sah.get(n)):
            dibersihkan.append("%s dikembalikan (terhapus)" % nama)
        elif ubah:
            masalah.append("Berkas sah hilang dan tidak ada di riwayat: " + nama)
    return dibersihkan, masalah, catatan


_kenal = None


def kenal(nama):
    """Berkas yang pernah tercatat sebagai bagian situs."""
    global _kenal
    if _kenal is None:
        hasil = subprocess.run(["git", "-C", AKAR, "show", "HEAD:berkas.json"], capture_output=True).stdout or b"{}"
        try:
            _kenal = set(json.loads(hasil)) | {"otomatis.json"}
        except ValueError:
            _kenal = set()
    return nama in _kenal


def setujui():
    sah = {}
    for nama in semua_berkas():
        if nama in DIBUAT or nama.startswith(SUMBER) or nama == SAH or nama.endswith(".tmp"):
            continue
        if os.path.splitext(nama)[1].lower() in TERKUNCI:
            sah[nama] = sidik_isi(luring.baca_biner(nama))
    luring.tulis(SAH, json.dumps(sah, indent=0, sort_keys=True) + "\n")
    return sah


if __name__ == "__main__":
    if sys.argv[1:] == ["setujui"]:
        print("Versi sah dicatat: %d berkas." % len(setujui()))
    else:
        hasil = jaga(ubah=False)
        for judul, isi in zip(("Perlu dibersihkan", "Masalah", "Catatan"), hasil):
            for b in isi:
                print("%s: %s" % (judul, b))
        if not any(hasil):
            print("Bersih.")
        sys.exit(1 if hasil[0] or hasil[1] else 0)
