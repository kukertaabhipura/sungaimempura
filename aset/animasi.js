// Animasi pembuka dan penutup logo Abhipura.
// Masuk: keping burung terbang dari pojok kiri atas, lalu cincin, tulisan, dan bintang melengkapi logo.
// Tutup: kebalikannya. Daftar keping: nama berkas, golongan, kiri, atas, lebar, tinggi (persen).
(()=>{
const KEPING=[
['sayap1','burung',20.097,27.476,37.282,19.515],
['sayap2','burung',22.33,36.893,34.854,14.951],
['sayap3','burung',25.922,44.757,24.563,10.291],
['jambul','burung',54.466,23.01,27.184,22.039],
['badan','burung',40.971,36.893,38.641,25.825],
['ekor1','burung',19.223,53.398,41.553,23.301],
['ekor2','burung',25.437,60.777,33.786,19.903],
['cincin','cincin',0.583,1.262,99.515,97.961],
['busur','busur',7.961,10.583,56.505,45.049],
['bintang','bintang',47.184,24.563,12.621,15.631],
['kilau1','bintang',6.408,50.097,10.777,15.34],
['kilau2','bintang',81.165,28.641,12.233,16.699],
['huruf1','huruf',39.417,69.126,9.612,10.0],
['huruf2','huruf',45.631,68.058,10.388,9.515],
['huruf3','huruf',53.301,64.272,11.165,11.748],
['huruf4','huruf',59.515,62.816,7.67,9.029],
['huruf5','huruf',61.262,58.835,8.058,10.971],
['huruf6','huruf',64.369,52.524,10.874,11.068],
['huruf7','huruf',68.35,46.505,11.553,9.417],
['huruf8','huruf',71.65,40.097,10.68,9.32]];
const akar=document.documentElement,intro=document.getElementById('intro');
if(!intro)return;
const lepas=()=>{intro.hidden=true;akar.classList.remove('membuka');akar.dataset.intro='selesai'};
if(!Element.prototype.animate){lepas();return}
try{
const $=s=>intro.querySelector(s),panggung=$('.panggung'),tirai=$('.tirai'),teks=$('.teks'),pamit=$('.pamit'),lewati=$('.lewati');
const logoKepala=document.querySelector('header .logo'),tombolTutup=document.getElementById('tutup');
const tenang=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
intro.style.animation='none';               // pengaman CSS tidak diperlukan lagi karena skrip berjalan

const buat=(kelas,induk)=>{const d=document.createElement('div');d.className=kelas;induk.appendChild(d);return d};
const burung=document.createElement('div');burung.className='lapis';
const sayap=buat('lapis sayap',burung),keping={burung:[],cincin:[],busur:[],huruf:[],bintang:[]};
KEPING.forEach(([nama,gol,x,y,w,h])=>{
  const g=new Image();g.alt='';g.src=`aset/logo/${nama}.webp`;
  Object.assign(g.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
  keping[gol].push(g);
  (nama.startsWith('sayap')?sayap:gol==='burung'?burung:panggung).appendChild(g);
});
panggung.appendChild(burung);
const utuh=new Image();utuh.alt='';utuh.src='aset/logo.png';utuh.className='utuh';panggung.appendChild(utuh);

let jadwal=[],gerak=[],putaran=0;
const nanti=(ms,f)=>jadwal.push(setTimeout(f,ms));
const animasi=(el,kunci,opsi)=>{const a=el.animate(kunci,Object.assign({fill:'both',easing:'ease-in-out'},opsi));gerak.push(a);return a};
const bersih=()=>{jadwal.forEach(clearTimeout);jadwal=[];gerak.forEach(a=>a.cancel());gerak=[]};
const muncul=(el,dari,ke,lama,tunda=0)=>animasi(el,[{opacity:dari},{opacity:ke}],{duration:lama,delay:tunda});
const siapkan=()=>Promise.race([
  Promise.all([...panggung.querySelectorAll('img')].map(g=>g.decode?g.decode().catch(()=>{}):0))
    .then(()=>new Promise(ok=>{const cek=n=>akar.dataset.peta||n>30?ok():setTimeout(cek,50,n+1);cek(0)})),
  new Promise(ok=>setTimeout(ok,2600))]);

// jarak dari panggung sampai benar-benar di luar pojok kiri atas layar
const pojok=()=>{const r=panggung.getBoundingClientRect();return{r,x:-(r.left+r.width*.86),y:-(r.top+r.height*.84)}};
const keKepala=()=>{const a=panggung.getBoundingClientRect(),b=logoKepala.getBoundingClientRect();
  return`translate(${b.left+b.width/2-a.left-a.width/2}px,${b.top+b.height/2-a.top-a.height/2}px) scale(${b.width/a.width})`};
const kepakan=(lama,kali)=>animasi(sayap,[{transform:'none'},{transform:'scaleY(.45) rotate(7deg)'},{transform:'none'}],{duration:lama,iterations:kali});
const sebar=(g,i,r)=>`translate(${-(i+1)*r.width*.035}px,${((i%3)-1.6)*r.height*.07}px) rotate(${(i%2?1:-1)*(14+i*5)}deg)`;

function selesai(){
  putaran++;bersih();logoKepala.style.visibility='';lepas();
}

async function masuk(){
  const ini=++putaran;bersih();
  intro.hidden=false;intro.classList.remove('usai');pamit.hidden=true;lewati.hidden=false;
  akar.classList.add('membuka');delete akar.dataset.intro;logoKepala.style.visibility='hidden';
  // sembunyikan dulu semua keping sampai gambar siap
  panggung.style.visibility='hidden';
  await siapkan();
  if(ini!==putaran)return;
  panggung.style.visibility='';
  if(tenang){
    [...panggung.children].forEach(c=>c!==utuh&&muncul(c,0,0,1));muncul(utuh,0,1,300);
    nanti(900,()=>muncul(intro,1,0,300));nanti(1250,selesai);return;
  }
  const{r,x,y}=pojok();
  muncul(utuh,0,0,1);
  animasi(burung,[
    {transform:`translate(${x}px,${y}px) rotate(-24deg) scale(.55)`},
    {transform:`translate(${x*.34}px,${y*.12}px) rotate(14deg) scale(.92)`,offset:.56},
    {transform:`translate(${r.width*.03}px,${-r.height*.05}px) rotate(-5deg) scale(1.06)`,offset:.84},
    {transform:'none'}],{duration:1900});
  kepakan(420,4);
  keping.burung.forEach((g,i)=>animasi(g,[{transform:sebar(g,i,r)},{transform:sebar(g,i,r),offset:.45},{transform:'none'}],{duration:1850}));
  keping.cincin.forEach(g=>animasi(g,[{opacity:0,transform:'rotate(-220deg) scale(1.3)'},{opacity:1,transform:'none'}],{duration:950,delay:1500}));
  keping.busur.forEach(g=>animasi(g,[{opacity:0,transform:'rotate(-300deg) scale(.6)'},{opacity:1,transform:'none'}],{duration:900,delay:1650,}));
  keping.huruf.forEach((g,i)=>animasi(g,[{opacity:0,transform:`translate(${-r.width*.3}px,${-r.height*.3}px) rotate(-60deg) scale(1.6)`},{opacity:1,transform:'none'}],
    {duration:520,delay:1800+i*65,easing:'cubic-bezier(.25,1.4,.5,1)'}));
  keping.bintang.forEach((g,i)=>animasi(g,[{opacity:0,transform:'scale(0) rotate(-180deg)'},{opacity:1,transform:'scale(1.6)',offset:.65},{opacity:1,transform:'none'}],{duration:520,delay:2350+i*130}));
  animasi(teks,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:500,delay:2250});
  nanti(3150,()=>{muncul(utuh,0,1,220);[...panggung.children].forEach(c=>c!==utuh&&muncul(c,1,0,120,180))});
  nanti(3500,()=>{
    animasi(panggung,[{transform:'none'},{transform:keKepala()}],{duration:700});
    muncul(tirai,1,0,700);muncul(teks,1,0,250);lewati.hidden=true;
  });
  nanti(4220,selesai);
}

function tutup(){
  putaran++;bersih();
  intro.hidden=false;pamit.hidden=true;lewati.hidden=true;intro.classList.add('usai');
  akar.classList.add('membuka');panggung.style.visibility='';
  const pergi=()=>{muncul(pamit,0,1,450);pamit.hidden=false;$('.lagi').focus();
    nanti(1400,()=>{try{window.close()}catch(e){}})};   // menutup tab bila browser mengizinkan
  if(tenang){[...panggung.children].forEach(c=>muncul(c,0,0,1));muncul(teks,0,0,1);muncul(intro,0,1,300);nanti(350,pergi);return}
  const{r,x,y}=pojok();
  logoKepala.style.visibility='hidden';
  [...panggung.children].forEach(c=>c!==utuh&&muncul(c,0,0,1));muncul(teks,0,0,1);muncul(tirai,0,1,600);
  animasi(panggung,[{transform:keKepala()},{transform:'none'}],{duration:700});
  nanti(750,()=>{
    bersih();muncul(utuh,1,0,180);animasi(teks,[{opacity:1},{opacity:1,offset:.6},{opacity:0}],{duration:1300});
    keping.bintang.forEach((g,i)=>animasi(g,[{transform:'none',opacity:1},{transform:'scale(1.6)',offset:.35},{transform:'scale(0) rotate(180deg)',opacity:0}],{duration:480,delay:i*90}));
    keping.huruf.slice().reverse().forEach((g,i)=>animasi(g,[{opacity:1,transform:'none'},{opacity:0,transform:`translate(${-r.width*.45}px,${-r.height*.45}px) rotate(-70deg) scale(1.5)`}],{duration:520,delay:200+i*55,easing:'ease-in'}));
    keping.cincin.forEach(g=>animasi(g,[{opacity:1,transform:'none'},{opacity:0,transform:'rotate(220deg) scale(1.35)'}],{duration:900,delay:350}));
    keping.busur.forEach(g=>animasi(g,[{opacity:1,transform:'none'},{opacity:0,transform:'rotate(300deg) scale(.6)'}],{duration:850,delay:300}));
    keping.burung.forEach((g,i)=>animasi(g,[{transform:'none'},{transform:sebar(g,i,r),offset:.5},{transform:sebar(g,i,r)}],{duration:1500,delay:450}));
    animasi(burung,[{transform:'none'},
      {transform:`translate(${r.width*.04}px,${r.height*.05}px) rotate(8deg) scale(1.06)`,offset:.18},
      {transform:`translate(${x*.34}px,${y*.12}px) rotate(-12deg) scale(.9)`,offset:.55},
      {transform:`translate(${x}px,${y}px) rotate(26deg) scale(.55)`}],{duration:1700,delay:450});
    kepakan(420,6);
    nanti(2300,pergi);
  });
}

lewati.onclick=selesai;
$('.lagi').onclick=masuk;
if(tombolTutup){tombolTutup.hidden=false;tombolTutup.onclick=tutup}
// kembali lewat tombol "back": jangan tampilkan layar pamit yang lama
addEventListener('pageshow',e=>{if(e.persisted)selesai()});
masuk().catch(e=>{console.error(e);selesai()});
}catch(e){console.error(e);lepas()}
})();
