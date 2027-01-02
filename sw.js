// Dibuat otomatis oleh alat/luring.py. Jangan disunting langsung.
// Menyimpan seluruh situs di perangkat pengunjung supaya tetap bisa dibuka tanpa internet.
// Tiap berkas dicocokkan dengan sidik SHA-256 di bawah; yang isinya diubah orang lain tidak dipakai.
const NAMA="peta", VERSI="peta-v-58536cc8fcb2";
const SIDIK={
"./": "ad1cba8e86575d9fb229b8ef0a0d5e8d252ff713bc955d8d4b8471e79adc7703",
"aset/LICENSE-leaflet.txt": "53e8dc25862014e4324741ca18fbe3611e11d42ef69f59f86ea8c5389647d4cb",
"aset/LICENSE-poppins.txt": "6be04893d770899a015649c7aa3b582f871b272f8747a92b78b17c3e5c8b2573",
"aset/animasi.js": "134b4cd491fcdadd2f092c8f60d976d9a7a8e9bbdb092482e6e89df40542d6a2",
"aset/daring.js": "aabada75db6e60fcee28f9b3ebafa351cda4c08e9b57f09a061a18fb953c9f84",
"aset/dasar.webp": "aba7136dc0ea5be4356287077c2bb1ca1314e540e2370a308c7301856c8833a8",
"aset/favicon.png": "52be8cd1acf23c522949681404a20a402af993d4c246707ac174398e4d2227fd",
"aset/ikon-512.png": "38cf07406c4c70276c57f38d287e5e22d4414f66b69baedb47d9e6beb0bfcafd",
"aset/ikon.png": "545f9a1ce86a4bcb713a4a469fd4bb21358fc07f782f333fa743129537ff2034",
"aset/images/layers-2x.png": "066daca850d8ffbef007af00b06eac0015728dee279c51f3cb6c716df7c42edf",
"aset/images/layers.png": "1dbbe9d028e292f36fcba8f8b3a28d5e8932754fc2215b9ac69e4cdecf5107c6",
"aset/images/marker-icon-2x.png": "00179c4c1ee830d3a108412ae0d294f55776cfeb085c60129a39aa6fc4ae2528",
"aset/images/marker-icon.png": "574c3a5cca85f4114085b6841596d62f00d7c892c7b03f28cbfa301deb1dc437",
"aset/images/marker-shadow.png": "264f5c640339f042dd729062cfc04c17f8ea0f29882b538e3848ed8f10edb4da",
"aset/instagram.svg": "89c47d0111aa016e34ede970da8e267e783b617f43670cbb56abd9d00c7fd435",
"aset/lantai.png": "f490e62cfd8bfa075325d7e963e96b79be3b6a64c3e9c0d704ad2c3e64ddd5cc",
"aset/leaflet.css": "a7837102824184820dfa198d1ebcd109ff6d0ff9a2672a074b9a1b4d147d04c6",
"aset/leaflet.js": "dc71f8a6880bc3ca1bd9fa8dc5f1af48c702dc510b0a78240a07c5feed7ce935",
"aset/logo.png": "9eb900fefc3af3f2aafbe5da0baaf66d4a77613a4751fa6ee0ea49fd57671e64",
"aset/logo/badan.webp": "2763bfcfe33a9cca248eec0383fd6f69ec357c90dd6bb9a8d8eb93dd3a328b9c",
"aset/logo/ekor1.webp": "8f0339c67dfe8a00dd59fcddc4c80a377ab3afc54029c22a5bb4ece68854e8c7",
"aset/logo/ekor2.webp": "7743649c6cc1dcc13c44203577c0db1672b5761b664b39033b03aef73cc74e26",
"aset/logo/jambul.webp": "c4c3ca922cb7f3e873daa1f70949d2d622c69444a8cc5f9382f3fb68005715f3",
"aset/logo/sayap1.webp": "ff218eec9d5e40e78e55f8e01dfc9623e913d01cf36a47f94fc66993ca9ac727",
"aset/logo/sayap2.webp": "6e2d65f04eac859e1bd6c4d244f05417a5f3b8411b45f759e761f4040ddfadb2",
"aset/logo/sayap3.webp": "7ff2ac355a9844e7fea725f460c04ff9ec99235dde062abf5551f9f0f029e0b1",
"aset/peta.js": "2b3ffc93dc4c8fffa86b4f1179cad5d5148c1088776266f2d190cc296c79a958",
"aset/poppins-400.woff2": "cf389bd7676987d73945cc6537a8284a5111ab565414a7e73bf93c7bdfc84092",
"aset/poppins-500.woff2": "3e14a453093d342888de7c6b4bf2ca8ee465f66c0326600bf4bd735a9b520a47",
"aset/poppins-600.woff2": "6d2d974fdba85aa1d2380d4a6038a72a1b7a4e7c72ac17cf99c84b39a9a91e61",
"aset/poppins-700.woff2": "7a3e458978c7f2e88f1d5bbaa180bcb8f11090a6bf8983f473e272ec96fa9c1b",
"aset/tebal.png": "acbb1ec6a83391663e219a1b9dcdf84ed807e1939e91793a32aff51b7f7a9286",
"batas.json": "02c1bfd8870b288f2196a3a32cda5855b9e09103540932e9df8f19e4b812b650",
"citra.jpg": "5f3d76608e11c32af909fa0a2f449ee1f40c6eab58a855910ed2a999704bfee6",
"citra_detail.jpg": "7ae29a939d250c3d3a0e056aa8f203a6bf834114a2d8f68d4a004260c6b00489",
"fasilitas.json": "5ba20a6a69cea5ade3b44c9421a59730ac8600355ce6a1e36b59261e9ae48f50",
"index.html": "ad1cba8e86575d9fb229b8ef0a0d5e8d252ff713bc955d8d4b8471e79adc7703",
"jalan.json": "fb91caf8f0ff586df7a7c4f4e2e2567c46d04489eb9972d9a461d33c263b5f75",
"lahan.json": "4b7fe2ebf77126e14532d45984ceeef160278c610870a8c6c68b4d1cbb01fff2",
"p_bolu.jpg": "463ffcfd0784dc4e3f6c91cafdc323b3cc12713ad4d5d484c3e388c39c18c45d",
"p_bupati.jpg": "a21bbf708c2636b8a24f9fd2542f1645da4db206b168399af6e6378fe256a6bd",
"p_burung.jpg": "97089af4257127763ba98c7bb794ae401f9e4a338c970f8fa8b68a584c32be6e",
"p_durian.jpg": "0bca3b5ac3b73a1e85dde2e165b8511a298791a812e8ec813a97fbbd8fff83e8",
"p_jembatan.jpg": "52c05df5c311160cb876d4a3cec3e0fc188b0175fae77543cec1b97ed5021047",
"p_kampung.jpg": "61e6b2012d10bc8720e5e1262574e8c039a62cfbba7da5f06cdc93c71f1d06a1",
"p_kejaksaan.jpg": "c2c97887b4f40e5c45449cddd88f6bd9c3191c8e0496610bbea7dd0f2d9e00c8",
"p_kopi.jpg": "8fef80a6fba9f1846980061cdd84856cc5a469ef90d0de604e166eb8a816d01a",
"p_lalin.jpg": "af0077c495ef95445e8acbbb84ab51dde3b0c3cbb91716c72c8345d26502cb14",
"p_makam.jpg": "bd86efeb6ba342c33cad8bf6d89e665e8aab157f1d0addc35c8eff92eda35f5b",
"p_manisan.jpg": "6d37e3f23730181bb5e0bf5e32c03c5344c563b385718df1dd4c3081ff0d0cf6",
"p_pn.jpg": "7d9b192b683c3957d908cfa5b61830a4e74dab9af8e5946be0c4f8f7df0a7f8a",
"p_politeknik.jpg": "560d38ccc16e8e7c8cd583df9f5c610d489c3c536a0c50fc9273f3bb91a87202",
"p_roda.jpg": "ab5c6c8e66f0edeccf5161f328afb6895fb67014b391988a1460776351efc08c",
"p_sri.jpg": "1a8f9dd7a04c3403312635a9e8b9f280a379ad23eb075f27e05217486df70291",
"p_tanjak.jpg": "e29348483b80095908cd2e1ae4f4c8d5f68a192877faec23d710cd77b03802b2",
"p_tenun.jpg": "361d5742faa38777a8283a8bc7c3d14af6afc719d60de62f536d5693a995c108",
"p_wan.jpg": "981250a0a820d4726e5917d03388ec1361a5c8ab0154fc297db1efac4893e05a",
"sungai.json": "1cbc252709dbaf1c8689bf5cac46f381d822feaf7ff42f9e6c971949c2e0d9e9"
};
const SEGAR=["otomatis.json", "status.json"];   // dicoba dari internet dulu
const TIPE={"png": "image/png", "webp": "image/webp", "jpg": "image/jpeg", "jpeg": "image/jpeg", "woff2": "font/woff2", "svg": "image/svg+xml", "js": "text/javascript; charset=utf-8", "css": "text/css; charset=utf-8", "html": "text/html; charset=utf-8", "json": "application/json; charset=utf-8", "webmanifest": "application/manifest+json", "txt": "text/plain; charset=utf-8"};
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
      if(!/^(\.\/|.*\.(html|js|css))$/.test(n))return ada;
      if(await heks(await ada.clone().arrayBuffer())===SIDIK[n])return ada;   // halaman dan skrip diperiksa tiap kali dipakai
      await c.delete(n);
    }
    try{return await fetch(r)}
    catch(galat){if(r.mode==='navigate'){const muka=await c.match('./');if(muka)return muka}throw galat}
  })());
});
