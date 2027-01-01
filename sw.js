// Dibuat otomatis oleh alat/luring.py. Jangan disunting langsung.
// Menyimpan seluruh situs di perangkat pengunjung supaya tetap bisa dibuka tanpa internet.
const NAMA="peta", VERSI="peta-v-05f86989cf70";
const BERKAS=["./", "aset/LICENSE-leaflet.txt", "aset/LICENSE-poppins.txt", "aset/animasi.js", "aset/dasar.webp", "aset/favicon.png", "aset/ikon-512.png", "aset/ikon.png", "aset/images/layers-2x.png", "aset/images/layers.png", "aset/images/marker-icon-2x.png", "aset/images/marker-icon.png", "aset/images/marker-shadow.png", "aset/instagram.svg", "aset/lantai.png", "aset/leaflet.css", "aset/leaflet.js", "aset/logo.png", "aset/logo/badan.webp", "aset/logo/ekor1.webp", "aset/logo/ekor2.webp", "aset/logo/jambul.webp", "aset/logo/sayap1.webp", "aset/logo/sayap2.webp", "aset/logo/sayap3.webp", "aset/poppins-400.woff2", "aset/poppins-500.woff2", "aset/poppins-600.woff2", "aset/poppins-700.woff2", "aset/tebal.png", "batas.json", "citra.jpg", "citra_detail.jpg", "fasilitas.json", "index.html", "jalan.json", "lahan.json", "otomatis.json", "p_bolu.jpg", "p_bupati.jpg", "p_burung.jpg", "p_durian.jpg", "p_jembatan.jpg", "p_kampung.jpg", "p_kejaksaan.jpg", "p_kopi.jpg", "p_lalin.jpg", "p_makam.jpg", "p_manisan.jpg", "p_pn.jpg", "p_politeknik.jpg", "p_roda.jpg", "p_sri.jpg", "p_tanjak.jpg", "p_tenun.jpg", "p_wan.jpg", "status.json", "sungai.json"];
const SEGAR=["otomatis.json", "status.json"];   // dicoba dari internet dulu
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
