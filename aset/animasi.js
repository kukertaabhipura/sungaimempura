// Pembuka dan penutup situs: animasi logo (dibuat dengan Remotion, sumbernya di folder sumber-animasi).
// Animasi menumpang di atas peta yang digelapkan, tanpa suara. Tombol Tutup bertanya dulu.
// Video di aset/video berisi dua bagian: separuh kiri warna, separuh kanan masker bening.
// Keduanya disatukan di kanvas WebGL, sehingga latarnya tembus pandang di semua browser, termasuk iPhone.
(()=>{
const akar=document.documentElement,intro=document.getElementById('intro');
if(!intro)return;
const lepas=()=>{intro.hidden=true;akar.dataset.intro='selesai'};
try{
const $=s=>intro.querySelector(s),kanvas=$('canvas'),film=$('video'),lewati=$('.lewati'),pamit=$('.pamit');
const tombolTutup=document.getElementById('tutup'),tanya=document.getElementById('tanya');
const berkas=jenis=>`aset/video/${jenis}-${innerWidth>=innerHeight?'lebar':'tegak'}.mp4`;
intro.style.animation='none';               // pengaman CSS tidak diperlukan lagi karena skrip berjalan

const gl=(()=>{
  const g=kanvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});
  if(!g)return null;
  const p=g.createProgram();
  [[g.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x,-p.y)*.5+.5;gl_Position=vec4(p,0.,1.);}'],
   [g.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D t;varying vec2 u;void main(){float a=texture2D(t,vec2(u.x*.5+.5,u.y)).r;a=clamp((a-.012)/.976,0.,1.);gl_FragColor=vec4(min(texture2D(t,vec2(u.x*.5,u.y)).rgb,vec3(a)),a);}']]
  .forEach(([jenis,isi])=>{const s=g.createShader(jenis);g.shaderSource(s,isi);g.compileShader(s);g.attachShader(p,s)});
  g.linkProgram(p);
  if(!g.getProgramParameter(p,g.LINK_STATUS))return null;
  g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);
  const titik=g.getAttribLocation(p,'p');g.enableVertexAttribArray(titik);g.vertexAttribPointer(titik,2,g.FLOAT,false,0,0);
  g.bindTexture(g.TEXTURE_2D,g.createTexture());
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
  return g;
})();
// tanpa animasi bila perangkat tidak punya WebGL atau pengguna meminta gerak dikurangi
const tenang=!gl||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);

let babak=0,jadwal=[],bingkai=0;
const nanti=(ms,f)=>{const t=setTimeout(f,ms);jadwal.push(t);return t};
const bersih=()=>{babak++;jadwal.forEach(clearTimeout);jadwal=[];cancelAnimationFrame(bingkai);film.onended=film.onerror=film.onplaying=null;film.pause()};
const kosongkan=()=>{if(gl){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}};
const gambar=()=>{
  if(film.readyState<2||!film.videoWidth)return;
  const l=film.videoWidth/2,t=film.videoHeight;
  if(kanvas.width!==l||kanvas.height!==t){kanvas.width=l;kanvas.height=t;gl.viewport(0,0,l,t)}
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,film);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
};

// Memutar satu animasi. "usai" pasti terpanggil sekali: saat video habis, gagal, atau macet.
function putar(jenis,usai){
  bersih();const ini=babak;kosongkan();
  const akhir=()=>{if(ini!==babak)return;bersih();usai()};
  let pengawas=nanti(9000,akhir);
  film.onplaying=()=>{clearTimeout(pengawas);pengawas=nanti(((film.duration||8)-film.currentTime)*1000+3000,akhir)};
  film.onended=()=>{gambar();akhir()};
  film.onerror=akhir;
  const alamat=berkas(jenis);
  if(film.getAttribute('src')!==alamat)film.src=alamat;else film.currentTime=0;
  film.muted=true;
  const janji=film.play();
  if(janji)janji.catch(akhir);
  const ulang=()=>{if(ini!==babak)return;try{gambar()}catch(e){console.error(e);akhir();return}bingkai=requestAnimationFrame(ulang)};
  ulang();
}

function selesai(){
  bersih();lepas();
  // siapkan animasi penutup supaya langsung jalan saat tombol Tutup dipakai
  if(!tenang)nanti(1500,()=>{kosongkan();film.preload='auto';film.src=berkas('bubar')});
}
const redup=()=>{lewati.hidden=true;intro.classList.add('pergi');nanti(650,selesai)};

function masuk(){
  bersih();delete akar.dataset.intro;
  intro.hidden=false;intro.classList.remove('pergi','tutupan');pamit.hidden=true;
  if(tenang){selesai();return}
  lewati.hidden=false;
  putar('masuk',redup);
}
const pergi=()=>{bersih();kosongkan();intro.classList.add('tutupan');pamit.hidden=false;$('.lagi').focus();
  nanti(1600,()=>{try{window.close()}catch(e){}})};   // menutup tab bila browser mengizinkan
function tutup(){
  bersih();kosongkan();
  pamit.hidden=lewati.hidden=true;
  intro.classList.remove('tutupan');intro.classList.add('pergi');intro.hidden=false;
  void intro.offsetWidth;intro.classList.remove('pergi');
  if(tenang){pergi();return}
  intro.classList.add('tutupan');                    // latar makin gelap selama animasi penutup
  putar('bubar',pergi);
}

lewati.onclick=selesai;
$('.lagi').onclick=masuk;
kanvas.addEventListener('webglcontextlost',selesai);
if(tombolTutup){
  tombolTutup.hidden=false;
  tombolTutup.onclick=()=>{
    if(tanya&&tanya.showModal)tanya.showModal();
    else if(confirm('Tutup peta Sungai Mempura?'))tutup();
  };
}
if(tanya){
  tanya.querySelector('.batal').onclick=()=>tanya.close();
  tanya.querySelector('.ya').onclick=()=>{tanya.close();tutup()};
  tanya.onclick=e=>{if(e.target===tanya)tanya.close()};   // ketuk di luar kotak = batal
}
// kembali lewat tombol "back": jangan tampilkan layar pamit yang lama
addEventListener('pageshow',e=>{if(e.persisted)selesai()});
masuk();
}catch(e){console.error(e);lepas()}
})();
