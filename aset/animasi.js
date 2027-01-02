// Pembuka dan penutup situs: animasi logo Kukerta Abhipura 2027.
// Semuanya digambar langsung oleh browser (canvas 2D + CSS 3D) mengikuti resolusi layar, tanpa video,
// sehingga tetap tajam di layar apa pun dan tidak bergantung pada format video atau layanan luar.
// Animasi menumpang di atas halaman yang digelapkan, tanpa suara. Tombol Tutup bertanya dulu.
// Semua gerak dihitung dari satu waktu `t` (satuan 1/30 detik); penutup memutarnya mundur.
(()=>{
'use strict';
const akar=document.documentElement,intro=document.getElementById('intro');
if(!intro)return;
// tempat logo di halaman (selektor di data-dok): di akhir pembuka, logo terbang ke sana
let tempat=null;try{tempat=intro.dataset.dok?document.querySelector(intro.dataset.dok):null}catch(e){}
const lepas=()=>{intro.hidden=true;akar.dataset.intro='selesai';if(tempat)tempat.style.visibility=''};
try{
const D={"keping":{"sayap1":[21.117,28.301,32.282,17.913],"sayap2":[22.913,37.136,33.883,14.369],"sayap3":[27.136,45.485,23.544,8.981],"jambul":[55.437,23.155,24.515,21.65],"badan":[40.922,40.097,31.117,22.427],"ekor1":[19.806,53.447,41.214,22.67],"ekor2":[26.019,60.68,32.379,19.854]},"garis":[["cincin",[388,84,427,76,466,72,508,71,553,74,599,82,636,92,674,104,704,118,730,132,769,157,790,173,821,202,842,224,868,257,892,296,910,332,919,356,920,362,922,364,922,366,920,366,920,368,922,374,926,374,926,378,932,398,936,420,942,452,944,484,944,515,942,540,938,566,932,598,924,626,916,646,902,678,888,706,872,730,856,752,836,776,812,800,792,818,768,836,743,852,721,864,694,876,660,889,640,895,593,905,566,908,540,910,498,910,467,908,428,902,394,895,401,899,430,908,454,914,482,918,526,922,570,922,616,918,640,914,664,910,694,902,713,895,740,884,770,870,772,870,772,868,784,861,786,862,785,864,778,869,772,871,772,872,740,890,720,898,688,910,640,924,611,930,582,934,543,936,491,935,458,932,439,928,392,916,341,898,306,882,264,858,241,842,225,830,193,801,174,782,152,754,129,722,108,684,92,648,88,642,81,622,81,618,79,614,76,601,70,582,70,580,71,580,70,577,68,576,68,573,63,547,59,514,58,494,58,461,63,419,74,372,88,330,107,290,120,270,132,251,146,232,160,216,192,185,225,158,266,132,303,112,344,96,388,84]],["burung",[798,234,798,234,796,235,792,248,786,260,775,276,757,295,747,303,730,314,710,324,660,344,626,362,600,380,582,398,572,410,564,425,555,444,556,447,581,430,600,423,626,418,648,418,648,421,612,456,583,478,560,494,496,533,424,572,411,579,410,580,436,580,464,578,488,573,512,566,538,556,553,549,585,530,597,520,599,520,600,522,584,538,564,553,550,562,528,574,503,582,478,588,465,590,426,593,407,594,373,598,350,602,347,603,342,604,325,608,308,614,285,625,262,640,246,654,233,668,220,686,208,710,203,726,199,743,198,758,200,758,209,740,220,725,230,714,252,694,268,682,301,664,334,651,356,644,380,639,418,634,438,632,456,631,493,626,510,623,527,618,530,618,530,620,526,622,508,628,489,633,462,638,428,642,392,650,364,660,342,670,328,679,313,690,298,706,283,724,274,740,268,753,262,773,260,801,262,804,269,788,276,776,286,762,296,751,319,730,332,720,349,710,380,694,415,682,492,660,500,659,528,650,552,640,581,624,603,607,626,584,642,560,659,529,672,498,678,478,690,450,700,434,706,425,728,402,764,376,784,358,795,345,796,342,794,342,766,356,736,367,686,378,674,382,671,382,672,380,705,370,731,360,748,352,768,336,778,323,782,315,792,292,797,275,799,262,798,234]],["cincin",[450,24,403,31,358,42,312,57,294,64,267,77,221,104,182,132,154,156,134,176,112,201,82,242,64,274,48,307,36,338,28,362,18,404,12,444,11,465,11,500,14,541,22,587,35,635,55,684,80,731,112,778,142,814,164,837,184,855,210,876,236,896,265,913,282,922,308,935,328,944,374,959,407,967,426,970,472,976,489,977,520,977,562,974,604,968,647,956,690,940,724,924,743,914,786,886,823,856,841,840,864,817,894,782,921,742,939,710,957,671,972,626,982,587,987,542,988,503,988,470,985,442,978,398,969,367,959,336,944,298,925,263,903,228,892,214,891,212,870,186,841,156,806,126,770,100,728,76,684,56,643,42,594,31,554,25,517,22,483,22,450,24]],["burung",[212,286,212,295,216,312,222,327,230,343,245,364,267,382,288,393,310,400,343,404,378,404,395,406,422,410,440,416,464,428,464,430,462,430,448,424,433,420,402,414,383,412,358,412,326,411,311,410,288,405,272,400,260,394,246,386,234,374,230,373,232,380,240,398,246,408,255,421,269,436,282,445,296,453,318,460,333,462,358,462,396,458,418,459,430,461,430,464,401,464,352,470,328,471,314,470,297,466,283,461,276,456,274,456,275,461,290,478,298,486,314,497,330,504,348,509,366,510,399,506,418,506,430,509,441,514,450,522,454,532,454,541,454,544,456,545,553,482,568,471,566,469,560,468,551,466,544,462,534,454,524,442,503,412,492,398,476,384,461,374,446,366,430,360,409,354,380,349,345,345,336,343,330,343,306,339,293,335,288,334,276,330,272,329,254,320,239,311,225,299,214,286,212,286]],["cincin",[885,450,874,450,870,478,868,482,866,493,860,515,858,520,851,542,840,566,830,588,820,605,800,636,770,673,742,703,710,730,676,754,637,776,610,789,567,806,534,815,487,825,442,830,396,832,349,830,316,825,294,820,290,820,293,822,325,833,344,837,374,841,396,842,438,842,481,838,510,834,542,827,586,814,616,802,638,793,682,769,702,756,723,740,756,713,780,688,795,670,808,653,824,630,848,588,858,565,867,541,874,516,880,494,884,460,885,450]],["busur",[638,130,634,128,621,124,597,118,572,114,550,112,531,112,500,112,479,114,443,120,418,126,392,134,348,150,314,167,297,177,267,196,236,221,212,244,186,274,160,312,146,336,146,338,130,368,120,394,112,416,102,461,98,488,96,506,96,542,96,550,98,550,100,532,100,525,106,481,114,446,130,396,148,356,162,328,176,307,202,273,225,247,250,225,266,212,303,187,346,164,392,146,423,136,450,130,466,128,473,126,504,122,545,121,580,122,612,126,635,131,638,130]],["bintang",[886,284,885,285,892,296,907,326,919,356,921,366,918,366,915,364,914,360,911,360,910,359,910,356,908,355,906,353,896,344,896,340,891,334,890,331,886,328,886,325,882,324,878,310,878,295,876,293,875,296,874,314,872,318,866,322,864,328,862,328,857,338,848,348,835,362,835,365,834,366,818,370,824,372,838,375,842,383,846,386,846,388,850,393,860,404,863,412,866,412,867,414,867,417,869,419,872,420,873,433,876,434,876,440,874,454,876,455,885,454,888,412,890,411,891,408,894,406,898,396,901,394,906,388,910,384,910,381,912,380,912,376,922,374,926,374,926,378,936,416,936,408,932,396,930,384,928,380,924,366,918,351,918,349,916,346,915,341,912,336,910,329,906,323,906,321,889,287,886,284]],["huruf",[692,536,690,536,682,551,682,554,691,559,720,573,726,578,727,586,726,590,722,596,716,600,712,600,678,578,670,574,667,576,661,584,659,589,660,591,674,600,676,602,678,602,678,604,676,605,675,604,666,600,656,601,648,604,644,606,620,630,622,634,672,686,676,684,688,672,686,669,673,656,673,653,678,648,686,638,688,630,688,621,684,612,680,608,680,607,678,606,678,604,680,604,681,606,683,606,696,614,705,620,714,622,720,620,724,618,730,614,736,606,746,588,748,580,748,574,746,568,741,561,726,552,692,536]],["bintang",[114,511,110,540,106,552,102,556,101,558,100,558,100,560,97,562,95,568,89,572,83,574,71,577,68,576,68,573,62,542,62,550,63,552,63,558,64,560,66,576,67,578,67,582,78,625,86,648,88,651,95,654,82,622,70,580,73,580,88,584,92,588,92,590,95,590,96,592,96,594,94,596,98,600,98,602,100,606,102,606,104,612,106,612,109,616,113,647,114,650,118,621,123,603,126,602,128,604,132,596,137,592,138,588,142,584,152,581,161,580,160,578,147,575,138,571,128,562,128,560,124,556,118,540,116,516,114,511]],["huruf",[592,652,590,652,575,660,575,662,586,679,588,684,571,693,568,692,556,671,554,670,548,672,538,676,537,678,538,681,570,743,572,745,586,740,591,736,591,734,579,713,579,710,588,704,595,701,599,700,612,722,615,724,620,723,632,714,632,713,626,702,592,652]],["bintang",[532,262,530,262,526,281,522,292,518,300,513,306,500,318,486,324,474,326,476,328,486,330,498,336,506,340,514,348,520,356,524,365,530,388,532,388,532,386,535,374,539,362,544,354,550,346,556,340,564,336,572,332,588,328,586,326,576,324,563,318,550,308,545,300,540,292,536,276,535,270,532,262]],["huruf",[720,480,713,487,708,496,696,522,696,527,713,536,760,554,764,548,768,540,768,536,765,534,750,528,748,526,748,524,750,520,753,518,778,512,784,498,784,492,780,491,770,493,755,498,752,488,750,484,744,480,736,476,728,476,720,480]],["huruf",[440,702,424,704,420,709,413,724,408,742,407,758,408,778,408,784,410,786,430,782,431,780,430,773,430,768,431,766,455,760,458,760,458,762,462,772,465,775,484,772,485,770,480,756,468,735,455,716,440,702]],["huruf",[526,686,520,684,510,685,474,694,470,696,472,706,490,757,492,767,494,770,524,762,538,757,546,752,550,747,552,742,553,730,552,728,546,718,536,714,538,707,538,698,534,692,530,688,526,686]],["huruf",[807,416,806,415,790,415,769,417,744,423,730,431,726,440,725,448,736,458,746,466,766,477,786,486,788,486,792,474,794,466,782,461,782,456,788,438,789,437,801,436,802,435,807,416]],["huruf",[612,636,600,644,599,648,642,704,644,707,646,707,661,695,661,694,615,636,612,636]],["cincin",[947,677,948,680,940,696,932,712,927,718,922,728,919,731,918,734,916,736,912,744,910,746,908,746,907,744,914,735,925,716,944,678,947,677]],["bintang",[876,347,878,348,880,356,884,362,890,366,896,370,896,372,890,374,884,379,880,388,878,398,876,398,874,386,870,378,865,374,858,372,858,368,864,366,870,362,874,356,876,347]],["bintang",[113,558,116,559,118,566,123,573,127,576,132,578,132,580,128,581,122,586,118,592,115,600,112,600,112,594,107,586,102,582,96,580,96,577,102,575,108,571,112,562,113,558]],["cincin",[966,626,966,630,958,656,950,675,946,676,946,672,952,660,959,641,960,640,964,626,966,626]],["huruf",[530,732,532,734,532,737,528,742,516,746,510,747,508,746,505,736,505,734,506,732,519,728,526,728,530,732]],["huruf",[434,725,436,725,448,742,448,745,433,748,429,748,430,734,434,725]]]};
const DURASI={masuk:216,bubar:108},DORONG=1.04,PI=Math.PI;
const JUDUL=intro.dataset.judul||'Kukerta Abhipura 2027';
const MOTO=intro.dataset.moto||'Bersama Mengabdi, Bersama Menginspirasi';
// salinan satu-berkas (offline) menaruh semua gambar di window.ASET_SATU
const url=n=>(window.ASET_SATU&&window.ASET_SATU[n])||'aset/'+n;

/* ---------- fungsi gerak ---------- */
const jepit=(x,a,b)=>x<a?a:x>b?b:x;
const kurva=(x1,y1,x2,y2)=>{
  const f=(p,q,u)=>(((1-3*q+3*p)*u+(3*q-6*p))*u+3*p)*u;
  return x=>{if(x<=0)return 0;if(x>=1)return 1;let a=0,b=1,u=x;for(let i=0;i<22;i++){u=(a+b)/2;if(f(x1,x2,u)<x)a=u;else b=u}return f(y1,y2,u)};
};
const lurus=x=>x,keluar=kurva(.16,1,.3,1),halus=kurva(.65,0,.35,1),dolly=kurva(.7,0,.2,1),zoomAwal=kurva(.3,.1,.7,.9),terbang=kurva(.4,.1,.25,1);
const inOutKuad=x=>x<.5?2*x*x:1-Math.pow(2-2*x,2)/2,inOutSin=x=>(1-Math.cos(PI*x))/2;
const keluarKuad=x=>x*(2-x),keluarKubik=x=>1-Math.pow(1-x,3);
const ip=(t,a,b,e=lurus)=>{let i=0;while(i<a.length-2&&t>a[i+1])i++;return b[i]+(b[i+1]-b[i])*e(jepit((t-a[i])/(a[i+1]-a[i]),0,1))};
const ruas=(t,titik,k)=>{let i=0;while(i<titik.length-2&&t>titik[i+1][0])i++;const a=titik[i],b=titik[i+1];return a[1]+(b[1]-a[1])*k[i](jepit((t-a[0])/(b[0]-a[0]),0,1))};
const campur=(a,b,u)=>{const n=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=n(a),y=n(b);return`rgb(${x.map((v,i)=>Math.round(v+(y[i]-v)*u))})`};
const acak=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,0x5bd1e995);h^=h>>>15;return(h>>>0)/4294967296};

/* ---------- panggung ---------- */
const gaya=document.createElement('style');
gaya.textContent=`.panggung{position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;z-index:1;pointer-events:none}
.panggung canvas,.panggung .dunia,.panggung .judul{position:absolute;left:0;top:0;width:100%;height:100%}
.panggung .kotak,.panggung .burung{position:absolute;transform-style:preserve-3d}
.panggung .kotak>*,.panggung .grup{position:absolute;left:0;top:0;width:100%;height:100%}
.panggung img{position:absolute;display:block;max-width:none;margin:0;padding:0;border:0}
.panggung .sapu{overflow:hidden}.panggung .sapu i{position:absolute;top:-30%;height:160%;transform:rotate(32deg);background:linear-gradient(90deg,rgba(255,250,240,0),rgba(255,250,240,.9) 46%,#fff 50%,rgba(255,250,240,.9) 54%,rgba(255,250,240,0))}
.panggung .blok{position:absolute;left:0;width:100%;text-align:center;font-family:Poppins,system-ui,sans-serif;text-shadow:0 2px 4px rgba(0,0,0,.75),0 0 26px rgba(0,0,0,.6)}
.panggung .alas{position:absolute;left:0;top:-22px;width:100%;height:calc(100% + 44px);background:radial-gradient(ellipse closest-side,rgba(8,20,4,.82) 35%,rgba(8,20,4,.6) 65%,rgba(8,20,4,0))}
.panggung .nama,.panggung .moto{position:relative}
.panggung .nama{display:flex;justify-content:center;font-weight:700;color:#fff;line-height:1.25}
.panggung .nama span{display:inline-block;white-space:pre}
.panggung .moto{display:flex;justify-content:center;white-space:nowrap;font-weight:600;color:#ffd06b;line-height:1.4}
#intro::before{transition:opacity .8s ease}#intro.dok::before{opacity:0}`;
document.head.appendChild(gaya);

const el=(tag,kelas,induk,css)=>{const e=document.createElement(tag);if(kelas)e.className=kelas;if(css)e.style.cssText=css;induk.appendChild(e);return e};
const semuaGambar=[];
const gambar=(nama,induk,css)=>{const i=el('img','',induk,css||'left:0;top:0;width:100%;height:100%');i.alt='';i.src=url(nama);semuaGambar.push(i);return i};
const keping=(induk,n)=>{const k=D.keping[n];gambar('logo/'+n+'.webp',induk,`left:${k[0]}%;top:${k[1]}%;width:${k[2]}%;height:${k[3]}%`)};

const panggung=el('div','panggung',intro);panggung.setAttribute('aria-hidden','true');
const dunia1=el('div','dunia',panggung),kotak1=el('div','kotak',dunia1);
const kLatar=el('canvas','',panggung);
const dunia2=el('div','dunia',panggung),kotak2=el('div','kotak',dunia2);
const kTengah=el('canvas','',panggung);
const burung=el('div','burung',panggung);
const kDepan=el('canvas','',panggung);
const judul=el('div','judul',panggung),blok=el('div','blok',judul),alas=el('div','alas',blok),baris=el('div','nama',blok),moto=el('div','moto',blok);

const lantai=gambar('lantai.png',kotak1);
const tebal=[5,4,3,2,1].map(()=>gambar('tebal.png',kotak2));
const cakram=el('div','',kotak2,'left:1.36%;top:2.52%;width:97.28%;height:94.96%;border-radius:50%;box-shadow:0 20px 60px rgba(0,0,0,.45),0 0 80px rgba(190,235,90,.4)');
const dasar=gambar('dasar.webp',kotak2);
const diam=el('div','',kotak2);
['ekor1','ekor2','badan','jambul','sayap1','sayap2','sayap3'].forEach(n=>keping(diam,n));
const sapu=[[96,152,30,.8],[106,196,14,.65]].map(p=>{
  const d=el('div','sapu',kotak2),m=`url("${url('logo.png')}")`;
  d.style.webkitMaskImage=d.style.maskImage=m;d.style.webkitMaskSize=d.style.maskSize='100% 100%';
  const pita=el('i','',d);pita.style.width=p[2]+'%';pita.style.opacity=p[3];return{d,pita,mulai:p[0],selesai:p[1]};
});
const kaca=el('div','',kotak2,'left:1.9%;top:3.05%;width:96.2%;height:93.9%;border-radius:50%;background:linear-gradient(162deg,rgba(255,255,255,.75) 0%,rgba(255,255,255,.18) 34%,rgba(255,255,255,0) 46%)');
const ekor=el('div','grup',burung);keping(ekor,'ekor1');keping(ekor,'ekor2');
keping(burung,'badan');keping(burung,'jambul');
const sayap=el('div','grup',burung);['sayap1','sayap2','sayap3'].forEach(n=>keping(sayap,n));
sayap.style.transformOrigin='56% 52%';ekor.style.transformOrigin='56% 58%';burung.style.transformOrigin='50.4% 51.9%';
const huruf=JUDUL.split('').map(c=>{const s=el('span','',baris);s.textContent=c;return s});
moto.textContent=MOTO;

/* ---------- tata letak mengikuti layar ---------- */
const cLatar=kLatar.getContext('2d'),cTengah=kTengah.getContext('2d'),cDepan=kDepan.getContext('2d');
let L=null;
function tata(){
  const W=panggung.clientWidth||innerWidth,H=panggung.clientHeight||innerHeight,dpr=Math.min(devicePixelRatio||1,3,Math.max(1,Math.sqrt(5e6/(W*H))));
  if(L&&L.W===W&&L.H===H&&L.dpr===dpr)return;
  const lebar=W>H,S=lebar?Math.min(H*.52,W*.4):Math.min(W*.74,H*.43),cx=W/2,cy=H*(lebar?.42:.43),u=S/(lebar?560:680),d=S*(lebar?3.39:2.8);
  L={W,H,dpr,lebar,S,cx,cy,u,d};
  for(const c of[kLatar,kTengah,kDepan]){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);c.getContext('2d').setTransform(dpr,0,0,dpr,0,0)}
  for(const dn of[dunia1,dunia2]){dn.style.perspective=d+'px';dn.style.perspectiveOrigin=`${cx}px ${cy}px`}
  for(const k of[kotak1,kotak2,burung]){k.style.left=cx-S/2+'px';k.style.top=cy-S/2+'px';k.style.width=k.style.height=S+'px'}
  lantai.style.transform=`translateZ(${-90*u}px)`;
  tebal.forEach((i,n)=>i.style.transform=`translateZ(${-(5-n)*5*u}px)`);
  dasar.style.transform='translateZ(.5px)';diam.style.transform='translateZ(1px)';
  sapu.forEach(s=>s.d.style.transform=`translateZ(${6*u}px)`);kaca.style.transform=`translateZ(${7*u}px)`;
  blok.style.top=cy+S*DORONG/2+30*u+'px';
  const besar=Math.min((lebar?66:62)*u,W*.068),kecil=Math.min((lebar?31:32)*u,(W-20)/22.5);
  baris.style.fontSize=besar+'px';moto.style.fontSize=kecil+'px';
  // lintasan burung: dari pojok kiri atas, menyapu ke bawah, mendarat di tengah logo
  const B=[cx+.004*S,cy+.019*S],P=[[-.34*S,-.32*S],[B[0]*.2,B[1]*1.14+.3*S],[B[0]-.5*S,B[1]+.36*S],B],titik=[],panjang=[0];
  for(let i=0;i<=140;i++){titik.push(bez(P,i/140));if(i)panjang.push(panjang[i-1]+Math.hypot(titik[i][0]-titik[i-1][0],titik[i][1]-titik[i-1][1]))}
  L.P=P;L.titik=titik;L.panjang=panjang;
}
const bez=(P,u)=>{const v=1-u;return[0,1].map(k=>v*v*v*P[0][k]+3*v*v*u*P[1][k]+3*v*u*u*P[2][k]+u*u*u*P[3][k])};

/* ---------- kamera: dekat dan miring, lalu mundur menghadap lurus ---------- */
function kamera(t){
  const k=ruas(t,[[0,3.1],[60,1.95],[105,1],[216,DORONG]],[zoomAwal,dolly,lurus]);
  const rx=ruas(t,[[0,56],[60,42],[105,0]],[inOutKuad,dolly]),rz=ruas(t,[[0,-50],[60,-24],[105,0]],[inOutKuad,dolly]);
  const fx=ruas(t,[[0,-.2],[60,0],[105,0]],[halus,lurus])*L.S,fy=ruas(t,[[0,.1],[60,.09],[105,0]],[halus,dolly])*L.S;
  const a=rz*PI/180,b=rx*PI/180,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  const tx=-k*(fx*ca-fy*sa),ty=-k*(fx*sa+fy*ca)*cb;
  return{k,rx,rz,tx,ty,ca,sa,cb,sb};
}

/* ---------- garis cahaya di tepi logo, diproyeksikan dengan perspektif yang sama ---------- */
function garis(ctx,c,o){
  if(o.panjang<=.002||o.alfa<=.002)return;
  const{S,cx,cy,d}=L,dasarPutar=((o.putar/360)%1+1)%1,skala=o.skala||1,z=(o.z||0)*L.u;
  ctx.strokeStyle=o.warna;ctx.globalAlpha=Math.min(1,o.alfa);ctx.lineCap=ctx.lineJoin='round';
  let i=-1;
  for(const[g,p]of D.garis){
    if(o.golongan&&!o.golongan.includes(g))continue;
    i++;
    let lama=0,x0=0,y0=0,jumlahF=0;const n=p.length/2;
    ctx.beginPath();
    for(let j=0;j<n;j++){
      const px=(p[2*j]/1000-.5)*S*skala,py=(p[2*j+1]/1000-.5)*S*skala;
      const X=px*c.ca-py*c.sa,Y=px*c.sa+py*c.ca,Y2=Y*c.cb-z*c.sb,Z=(Y*c.sb+z*c.cb)*c.k;
      const f=d/Math.max(d*.1,d-Z),x=cx+(X*c.k+c.tx)*f,y=cy+(Y2*c.k+c.ty)*f;
      jumlahF+=f;
      if(j){ctx.lineTo(x,y);lama+=Math.hypot(x-x0,y-y0)}else ctx.moveTo(x,y);
      x0=x;y0=y;
    }
    ctx.lineWidth=o.tebal*S/1000*skala*c.k*jumlahF/n;
    if(o.panjang>=.995)ctx.setLineDash([]);
    else{ctx.setLineDash([o.panjang*lama,(1-o.panjang)*lama]);ctx.lineDashOffset=(dasarPutar+(i*.137)%1)*lama}
    ctx.stroke();
  }
  ctx.setLineDash([]);ctx.globalAlpha=1;
}

const debu=Array.from({length:46},(_,i)=>['x','y','v','r','w','o'].map(k=>acak(k+i)));
const percik=Array.from({length:40},(_,i)=>{const s=(i+1)/42;let lahir=68;while(lahir<112&&maju(lahir)<s)lahir+=.5;return{s,lahir,a:['px','vx','py','pr'].map(k=>acak(k+i))}});
function maju(t){return ip(t,[68,112],[0,1],terbang)}
const bulat=(ctx,x,y,r)=>{ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,2*PI)};

/* ---------- jejak terbang burung ---------- */
function ruasJejak(ctx,a,b,tebalGaris,warna,alfa,geser){
  const{titik,panjang}=L,total=panjang[panjang.length-1],s=a*total,e=b*total;
  if(e-s<.5)return;
  const di=v=>{let i=1;while(i<panjang.length-1&&panjang[i]<v)i++;const f=(v-panjang[i-1])/(panjang[i]-panjang[i-1]||1);return[titik[i-1][0]+(titik[i][0]-titik[i-1][0])*f,titik[i-1][1]+(titik[i][1]-titik[i-1][1])*f+geser,i]};
  const p=di(s),q=di(e);
  ctx.beginPath();ctx.moveTo(p[0],p[1]);
  for(let i=p[2];i<q[2];i++)ctx.lineTo(titik[i][0],titik[i][1]+geser);
  ctx.lineTo(q[0],q[1]);
  ctx.strokeStyle=warna;ctx.globalAlpha=alfa;ctx.lineWidth=tebalGaris;ctx.lineCap=ctx.lineJoin='round';ctx.stroke();ctx.globalAlpha=1;
}
function jejak(ctx,t){
  if(t<68||t>130)return;
  const{S,P}=L,kepala=maju(t),buntut=maju(t-11);
  const g=ctx.createLinearGradient(P[0][0],P[0][1],P[3][0],P[3][1]);g.addColorStop(0,'#5f9e18');g.addColorStop(.55,'#e8c52e');g.addColorStop(1,'#f0801c');
  ruasJejak(ctx,buntut,kepala,S*.17,g,.14,0);ruasJejak(ctx,buntut,kepala,S*.085,g,.26,0);
  ruasJejak(ctx,buntut,kepala,S*.032,g,.95,0);ruasJejak(ctx,buntut,kepala,S*.01,'#fffbe6',1,0);
  ruasJejak(ctx,buntut,kepala,S*.012,'#f0901c',.85,S*.1);ruasJejak(ctx,buntut,kepala,S*.007,'#6ea81c',.85,-S*.09);
  percik.forEach((k,i)=>{
    const umur=t-k.lahir;if(umur<0||umur>18)return;
    const p=bez(P,k.s),u=S/600;
    bulat(ctx,p[0]+(k.a[0]-.5)*S*.3+(k.a[1]-.5)*umur*4*u,p[1]+(k.a[2]-.5)*S*.3+umur*umur*.16*u,(2+k.a[3]*7)*u*(1-umur/18));
    ctx.fillStyle=i%3?'#8cc63a':'#f2a51e';ctx.fill();
  });
}

/* ---------- satu bingkai pada waktu t ---------- */
function adegan(t){
  tata();
  const{W,H,S,cx,cy,u}=L,c=kamera(t);
  for(const x of[cLatar,cTengah,cDepan])x.clearRect(0,0,W,H);

  // butiran cahaya
  const pudarDebu=ip(t,[145,188],[1,0]);
  if(pudarDebu>0)for(const[x,y,v,r,w,o]of debu){
    bulat(cLatar,x*W,((y*H-t*(.4+v*1.4)*u)%H+H)%H,(2+r*5)*Math.max(u,.5));
    cLatar.fillStyle=t<66?'#fff':w>.6?'#ffc45c':'#c8f04a';cLatar.globalAlpha=(.1+o*.32)*pudarDebu;cLatar.fill();
  }
  cLatar.globalAlpha=1;

  // garis cahaya
  const p1=ruas(t,[[0,0],[45,.5],[105,1]],[keluarKuad,halus]),r1=ip(t,[0,128],[-22,-360],keluarKuad);
  const p2=ruas(t,[[6,0],[66,.37],[140,1]],[halus,halus]),r2=ip(t,[6,142],[574,20],keluarKubik);
  const p3=ruas(t,[[24,0],[84,.15],[180,0]],[halus,halus]),r3=ip(t,[24,190],[0,-720]);
  const utama=campur('#ffffff','#e4ff8a',ip(t,[58,72],[0,1])),pendar=campur('#e9ffb0','#a6d62c',ip(t,[58,72],[0,1])),pudar=ip(t,[92,134],[1,0]);
  if(t<106)[[1.07,.16],[1.16,.1],[1.28,.06]].forEach(([s,o],n)=>garis(cLatar,c,{z:-80-n*20,skala:s,panjang:p1,putar:r1,warna:'#b8e04a',tebal:9,alfa:o*ip(t,[0,20,80,105],[0,1,1,0])}));
  if(t<118)for(let n=5;n>=1;n--)garis(cLatar,c,{z:-n*11,panjang:p1,putar:r1,warna:'#86bd38',tebal:3.4,alfa:(1-n/7)*.75*ip(t,[86,112],[1,0])});
  garis(cTengah,c,{z:2,panjang:p1,putar:r1,warna:pendar,tebal:17,alfa:.34*pudar});
  garis(cTengah,c,{z:2,panjang:p1,putar:r1,warna:utama,tebal:4.6,alfa:pudar});
  garis(cTengah,c,{z:2,panjang:p2,putar:r2,warna:pendar,tebal:11,alfa:.45*pudar});
  garis(cTengah,c,{z:2,panjang:p2,putar:r2,warna:utama,tebal:3,alfa:pudar});
  garis(cTengah,c,{z:2,panjang:p3,putar:r3,warna:'#ffb11f',tebal:14,alfa:.4,golongan:['cincin','busur']});
  garis(cTengah,c,{z:2,panjang:p3,putar:r3,warna:'#ffcf4d',tebal:4.5,alfa:1,golongan:['cincin','busur']});
  jejak(cTengah,t);

  // logo 3D
  const ubah=`translate(${c.tx}px,${c.ty}px) scale3d(${c.k},${c.k},${c.k}) rotateX(${c.rx}deg) rotateZ(${c.rz}deg)`;
  kotak1.style.transform=kotak2.style.transform=ubah;
  const terang=ip(t,[4,24,70,105],[0,.28,.24,0]);
  lantai.style.opacity=terang;
  if(terang>.005){
    const g=ip(t,[8,74],[0,12.6])*u,m=`repeating-linear-gradient(180deg,#000 0px,#000 ${g}px,transparent ${g}px,transparent ${18*u}px)`;
    lantai.style.webkitMaskImage=lantai.style.maskImage=m;
  }
  const isi=ip(t,[60,86],[0,1],halus),sisi=t<105?isi*.9:0;
  tebal.forEach(i=>i.style.opacity=sisi);
  cakram.style.opacity=dasar.style.opacity=isi;
  diam.style.display=t>=112?'':'none';
  for(const s of sapu){
    const ada=t>=s.mulai&&t<=s.selesai;s.d.style.display=ada?'':'none';
    if(ada)s.pita.style.left=ip(t,[s.mulai,s.selesai],[-70,135],inOutSin)+'%';
  }
  kaca.style.opacity=ip(t,[132,147,184,204],[0,.5,.5,0]);

  // burung terbang
  const diUdara=t>=68&&t<112;
  burung.style.display=diUdara?'':'none';
  if(diUdara){
    const p=maju(t),pos=bez(L.P,p),B=L.P[3],akhir=kamera(112).k;
    const miring=ip(p,[0,.45,.8,1],[38,20,-14,0]),skala=ip(p,[0,.55,.86,1],[.45,1.18,1.3,akhir]);
    const kepak=ip(t,[68,100,111],[1,.8,0]),ayun=Math.sin((t-68)*.62);
    burung.style.transform=`translate(${pos[0]-B[0]}px,${pos[1]-B[1]}px) rotate(${miring}deg) scale(${skala})`;
    sayap.style.transform=`scaleY(${1-.6*kepak*Math.max(0,ayun)}) rotate(${10*kepak*ayun}deg)`;
    ekor.style.transform=`rotate(${7*kepak*Math.sin((t-68)*.62-1.4)}deg)`;
  }

  // dentuman, riak, dan kerlip bintang
  const kilat=ip(t,[56,61,78],[0,.85,0]);
  if(kilat>.005){
    const g=cDepan.createRadialGradient(cx,cy,0,cx,cy,S*.8);g.addColorStop(0,'#fff');g.addColorStop(.44,'rgba(251,255,224,.9)');g.addColorStop(1,'rgba(240,255,190,0)');
    cDepan.globalAlpha=kilat;cDepan.fillStyle=g;cDepan.fillRect(0,0,W,H);cDepan.globalAlpha=1;
  }
  for(const[mulai,warna,w,sampai]of[[60,'#ffffff',30,1.35],[64,'#a6d62c',16,1.15],[111,'#f2a51e',14,.86],[114,'#8cc63a',9,.76]]){
    const beda=t-mulai,lw=ip(beda,[0,26],[w,0])*u;
    if(beda<0||beda>26||lw<.1)continue;
    bulat(cDepan,cx,cy,ip(beda,[0,26],[S*.2,S*sampai],keluar));cDepan.strokeStyle=warna;cDepan.lineWidth=lw;cDepan.stroke();
  }
  for(const[x,y,mulai]of[[.532,.324,112],[.117,.578,150],[.873,.37,166],[.78,.16,184]]){
    const beda=t-mulai;if(beda<0||beda>22)continue;
    const r=ip(beda,[0,9,22],[0,S*.13,0],halus),s=r*.13;if(r<.5)continue;
    cDepan.save();cDepan.translate(cx+(x-.5)*S*DORONG,cy+(y-.5)*S*DORONG);cDepan.rotate(beda*4*PI/180);
    cDepan.beginPath();[[0,-r],[s,-s],[r,0],[s,s],[0,r],[-s,s],[-r,0],[-s,-s]].forEach(([a,b],n)=>n?cDepan.lineTo(a,b):cDepan.moveTo(a,b));cDepan.closePath();
    cDepan.fillStyle='#fff';cDepan.fill();cDepan.strokeStyle='#f2a51e';cDepan.lineWidth=2.5*u;cDepan.stroke();cDepan.restore();
  }

  // tulisan: huruf muncul berurutan dari buram, lalu tajam
  judul.style.display=t>=116?'':'none';
  if(t>=116){
    huruf.forEach((s,i)=>{
      const m=117+i*1.5,buram=ip(t,[m,m+14],[13,0])*u;
      s.style.opacity=ip(t,[m,m+12],[0,1]);
      s.style.transform=t<m+20?`translate(${ip(t,[m,m+20],[34,0],keluar)*u}px,${ip(t,[m,m+20],[16,0],keluar)*u}px)`:'';
      s.style.filter=buram>.05?`blur(${buram}px)`:'';
    });
    alas.style.opacity=ip(t,[116,140],[0,1]);
    const buram=ip(t,[142,160],[9,0])*u;
    moto.style.opacity=ip(t,[142,162],[0,1]);moto.style.letterSpacing=ip(t,[142,178],[.3,.005],keluar)+'em';moto.style.filter=buram>.05?`blur(${buram}px)`:'';
  }
}
function lukis(jenis,f){
  panggung.style.opacity=jenis==='bubar'?ip(f,[88,106],[1,0],halus):1;
  adegan(jenis==='bubar'?ip(f,[0,96],[215,6]):Math.min(f,215));
}

/* ---------- pemutar ---------- */
const lewati=intro.querySelector('.lewati'),pamit=intro.querySelector('.pamit');
const tombolTutup=document.getElementById('tutup'),tanya=document.getElementById('tanya');
intro.style.animation='none';               // pengaman CSS tidak diperlukan lagi karena skrip berjalan
// tanpa animasi bila browser tidak punya canvas atau pengguna meminta gerak dikurangi
const tenang=!cLatar||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const muat=i=>new Promise((ya,tidak)=>{const cek=()=>i.naturalWidth?ya():tidak(new Error('gambar gagal dimuat: '+i.src.slice(0,80)));if(i.complete)cek();else{i.addEventListener('load',cek);i.addEventListener('error',cek)}});
let siapnya=null;
const siap=()=>siapnya||(siapnya=Promise.all(semuaGambar.map(muat).concat(document.fonts&&document.fonts.load?[Promise.all([document.fonts.load('700 40px Poppins'),document.fonts.load('600 20px Poppins')]).catch(()=>{})]:[])));

let babak=0,jadwal=[],bingkai=0;
const nanti=(ms,f)=>{const t=setTimeout(f,ms);jadwal.push(t);return t};
const bersih=()=>{babak++;jadwal.forEach(clearTimeout);jadwal=[];cancelAnimationFrame(bingkai);
  if(intro.classList.contains('dok')){intro.classList.remove('dok');kotak2.style.transition=judul.style.transition=judul.style.opacity='';dunia2.style.perspective=L.d+'px'}};
const kosongkan=()=>{panggung.style.visibility='hidden'};

// Memutar satu animasi. "usai" pasti terpanggil sekali: saat habis, gagal, atau macet.
function putar(jenis,usai){
  bersih();const ini=babak;kosongkan();
  const akhir=()=>{if(ini!==babak)return;bersih();usai()};
  const penjaga=nanti(8000,akhir);
  siap().then(()=>{
    if(ini!==babak)return;
    clearTimeout(penjaga);nanti(DURASI[jenis]/30*1000+4000,akhir);
    let awal=null;
    const ulang=kini=>{
      if(ini!==babak)return;
      if(awal===null)awal=kini;
      const f=(kini-awal)*.03;
      try{lukis(jenis,Math.min(f,DURASI[jenis]-1));panggung.style.visibility=''}catch(e){console.error(e);akhir();return}
      if(f>=DURASI[jenis]){akhir();return}
      bingkai=requestAnimationFrame(ulang);
    };
    bingkai=requestAnimationFrame(ulang);
  },e=>{console.warn(e.message);akhir()});
}

function selesai(){bersih();lepas()}
const redup=()=>{
  lewati.hidden=true;
  const r=tempat&&L&&tempat.getBoundingClientRect(),p=panggung.getBoundingClientRect();
  if(!r||r.width<8||r.bottom<0||r.top>L.H){intro.classList.add('pergi');nanti(650,selesai);return}
  intro.classList.add('dok');
  judul.style.transition='opacity .35s ease';judul.style.opacity='0';
  dunia2.style.perspective='none';kotak2.style.transition='none';kotak2.style.transform=`translate(0px,0px) scale(${DORONG})`;
  void kotak2.offsetWidth;
  kotak2.style.transition='transform .95s cubic-bezier(.62,.02,.18,1)';
  kotak2.style.transform=`translate(${r.left-p.left+r.width/2-L.cx}px,${r.top-p.top+r.height/2-L.cy}px) scale(${r.width/L.S})`;
  nanti(980,selesai);
};

function masuk(){
  bersih();delete akar.dataset.intro;
  intro.hidden=false;intro.classList.remove('pergi','tutupan');pamit.hidden=true;kosongkan();
  if(tenang){selesai();return}
  if(tempat)tempat.style.visibility='hidden';
  lewati.hidden=false;
  if(document.hidden){   // tab dibuka di latar belakang: tunggu sampai benar-benar dilihat
    const ini=babak;document.addEventListener('visibilitychange',()=>{if(ini===babak)masuk()},{once:true});return;
  }
  putar('masuk',redup);
}
const pergi=()=>{bersih();kosongkan();intro.classList.add('tutupan');pamit.hidden=false;pamit.querySelector('.lagi').focus();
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
pamit.querySelector('.lagi').onclick=masuk;
if(tombolTutup){
  tombolTutup.hidden=false;
  tombolTutup.onclick=()=>{
    if(tanya&&tanya.showModal)tanya.showModal();
    else if(confirm('Tutup halaman ini?'))tutup();
  };
}
if(tanya){
  tanya.querySelector('.batal').onclick=()=>tanya.close();
  tanya.querySelector('.ya').onclick=()=>{tanya.close();tutup()};
  tanya.onclick=e=>{if(e.target===tanya)tanya.close()};   // ketuk di luar kotak = batal
}
// kembali lewat tombol "back": jangan tampilkan layar pamit yang lama
addEventListener('pageshow',e=>{if(e.persisted)selesai()});
// dipakai uji otomatis untuk memotret bingkai tertentu
intro.lukisBingkai=(jenis,f)=>{bersih();intro.hidden=false;intro.classList.remove('pergi');intro.classList.toggle('tutupan',jenis==='bubar');panggung.style.visibility='';lukis(jenis,f)};
masuk();
}catch(e){console.error(e);lepas()}
})();
