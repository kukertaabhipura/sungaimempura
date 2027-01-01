// node render.mjs                -> semua: video tampil (16:9 dan 9:16, bersuara) ke ./hasil, video situs ke ../aset/video
// node render.mjs web-masuk-lebar tampil-bubar-tegak gabung   -> sebagian saja
// node render.mjs cek tampil-masuk-lebar 0 40                  -> gambar diam ke ./cek
// Perlu ffmpeg. Suara video tampil diambil dari ./sfx.mp3 (atau variabel SFX); video situs tanpa suara.
import {bundle} from '@remotion/bundler';
import {renderFrames, renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const aset = path.resolve(process.env.ASET || '../aset');
const sfx = path.resolve(process.env.SFX || 'sfx.mp3');
const browserExecutable = process.env.CHROME || null;
const ARG = process.argv.slice(2);
const SEMUA = ['web-masuk-lebar', 'web-masuk-tegak', 'web-bubar-lebar', 'web-bubar-tegak',
  'tampil-masuk-lebar', 'tampil-masuk-tegak', 'tampil-bubar-lebar', 'tampil-bubar-tegak', 'gabung'];
const WARNA = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];
const ffmpeg = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], {stdio: ['ignore', 'inherit', 'inherit']});
const ukuran = (f) => (fs.statSync(f).size / 1e6).toFixed(2) + ' MB';

let serveUrl = null;
const siap = async (id) => {
  serveUrl ??= await bundle({entryPoint: path.resolve('src/index.jsx'), publicDir: aset});
  return selectComposition({serveUrl, id, browserExecutable});
};

// Video situs: bingkai bening dijadikan satu video biasa, separuh kiri warna, separuh kanan masker bening.
// aset/animasi.js menyatukannya lagi di browser, sehingga jalan juga di iPhone.
async function web(id) {
  const composition = await siap(id);
  const bingkai = path.resolve('bagian', id);
  fs.rmSync(bingkai, {recursive: true, force: true});
  await renderFrames({composition, serveUrl, browserExecutable, outputDir: bingkai, imageFormat: 'png', concurrency: 2,
    inputProps: {bening: true}, onStart: () => {}, onFrameUpdate: () => {}});
  fs.mkdirSync(path.join(aset, 'video'), {recursive: true});
  const tujuan = path.join(aset, 'video', `${id.replace('web-', '')}.mp4`);
  const sementara = path.resolve('bagian', `_${id}.mp4`);
  ffmpeg('-framerate', String(composition.fps), '-pattern_type', 'glob', '-i', path.join(bingkai, '*.png'), '-filter_complex',
    '[0:v]format=gbrap,split[c][a];[c]premultiply=inplace=1,format=gbrp[p];[a]alphaextract,format=gbrp[m];' +
    '[p][m]hstack,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
    '-c:v', 'libx264', '-b:v', '3200k', '-maxrate', '5000k', '-bufsize', '8000k', '-preset', 'slow', ...WARNA, '-movflags', '+faststart', '-an', sementara);
  fs.copyFileSync(sementara, tujuan);
  fs.rmSync(sementara);
  fs.rmSync(bingkai, {recursive: true});
  console.log('selesai', id, ukuran(tujuan));
}

async function tampil(id) {
  const composition = await siap(id);
  const sementara = path.resolve('bagian', `_${id}.mp4`);
  await renderMedia({composition, serveUrl, browserExecutable, codec: 'h264', crf: 23, x264Preset: 'slow', pixelFormat: 'yuv420p',
    colorSpace: 'bt709', imageFormat: 'jpeg', jpegQuality: 92, muted: true, outputLocation: sementara, logLevel: 'warn', concurrency: 2});
  fs.renameSync(sementara, path.resolve('bagian', `${id}.mp4`));
  console.log('selesai', id);
}

// Video tampil: pembuka lalu penutup. Suara penutup = suara pembuka yang dibalik dan dipercepat.
function gabung() {
  fs.mkdirSync('hasil', {recursive: true});
  for (const [arah, nama] of [['lebar', '16x9'], ['tegak', '9x16']]) {
    const daftar = path.resolve('bagian', `daftar-${arah}.txt`);
    fs.writeFileSync(daftar, ['masuk', 'bubar'].map((j) => `file '${path.resolve('bagian', `tampil-${j}-${arah}.mp4`)}'`).join('\n'));
    const tujuan = path.resolve('hasil', `Animasi Abhipura ${nama}.mp4`);
    ffmpeg('-f', 'concat', '-safe', '0', '-i', daftar, '-i', sfx, '-filter_complex',
      '[1:a]aresample=48000,asplit[x][y];[x]atrim=0:7.2,afade=t=out:st=6.4:d=0.8,apad=whole_dur=7.2[a];' +
      '[y]atrim=0.2:7.2,asetpts=PTS-STARTPTS,areverse,atempo=2.19,afade=t=in:d=0.15,afade=t=out:st=2.9:d=0.3,apad=whole_dur=3.6[b];' +
      '[a][b]concat=n=2:v=0:a=1[s]',
      '-map', '0:v', '-map', '[s]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', tujuan);
    console.log('selesai', path.basename(tujuan), ukuran(tujuan));
  }
}

fs.mkdirSync('bagian', {recursive: true});
if (ARG[0] === 'cek') {
  const [, id, ...bingkai] = ARG;
  fs.mkdirSync('cek', {recursive: true});
  const composition = await siap(id);
  for (const f of bingkai.map(Number)) {
    await renderStill({composition, serveUrl, browserExecutable, frame: f, output: `cek/${id}-${String(f).padStart(3, '0')}.jpeg`, imageFormat: 'jpeg', jpegQuality: 90});
  }
} else {
  for (const id of ARG.length ? ARG : SEMUA) {
    if (id === 'gabung') gabung();
    else if (id.startsWith('web-')) await web(id);
    else await tampil(id);
  }
}
