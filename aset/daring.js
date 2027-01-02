// Mendaftarkan mode tanpa internet, dan pengaman bila skrip lain gagal dimuat.
'use strict';
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>{try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(_){}});
addEventListener('load',()=>{
  const intro=document.getElementById('intro'),siap=()=>document.documentElement.dataset.peta;
  if(intro&&!intro.style.animation)intro.hidden=true;              // mesin animasi tidak termuat: langsung ke peta
  const gagal=()=>{const g=document.getElementById('muat'),p=document.getElementById('pesan');if(siap()||!g||!p)return;p.textContent='Peta gagal dimuat. Ketuk di sini untuk mencoba lagi.';g.style.cursor='pointer';g.onclick=()=>location.reload()};
  if(!window.L||!document.getElementById('chips').children.length)setTimeout(gagal,window.L?9000:600);
});
