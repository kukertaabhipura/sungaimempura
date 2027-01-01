// Animasi logo Kukerta Abhipura 2027, mengikuti susunan template After Effects "Clean Logo Reveal":
// garis cahaya menelusuri tepi logo, logo timbul 3D, kamera dekat-miring lalu mundur, sapuan kilau, tagline.
// Tambahan khas kelompok: burung masuk dari pojok kiri atas. Semua gerak dihitung dari satu waktu `t` (30 fps),
// sehingga versi bubar cukup memutarnya mundur.
import {createContext, useContext} from 'react';
import {AbsoluteFill, Easing, Img, interpolate, interpolateColors, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {CameraMotionBlur} from '@remotion/motion-blur';
import KONTUR from './kontur.json';
import tebal from './tebal.png';
import siluet from './siluet.png';
import lantaiTerang from './lantai-terang.png';

loadFont({family: 'Poppins', url: staticFile('poppins-700.woff2'), weight: '700'});
loadFont({family: 'Poppins', url: staticFile('poppins-600.woff2'), weight: '600'});

export const DURASI_MASUK = 216;   // 7,2 detik, mengikuti efek suara
export const DURASI_BUBAR = 108;   // 3,6 detik
export const DORONG = 1.04;
// bening = versi untuk situs: tanpa latar, supaya animasi menumpang di atas peta yang digelapkan.
const Bening = createContext(false);        // pembesaran pelan di akhir

// Ukuran dan posisi logo. Harus sama dengan angka di aset/animasi.js (serah terima ke halaman web).
export const tataLetak = (W, H) => {
  const lebar = W > H;
  const S = lebar ? 560 : 680;
  const cx = W / 2;
  const cy = H * (lebar ? 0.42 : 0.44);
  return {W, H, S, cx, cy, lebar};
};

const K = {
  sayap1: [20.097, 27.476, 37.282, 19.515], sayap2: [22.33, 36.893, 34.854, 14.951], sayap3: [25.922, 44.757, 24.563, 10.291],
  jambul: [54.466, 23.01, 27.184, 22.039], badan: [40.971, 36.893, 38.641, 25.825], ekor1: [19.223, 53.398, 41.553, 23.301],
  ekor2: [25.437, 60.777, 33.786, 19.903], cincin: [0.583, 1.262, 99.515, 97.961], busur: [7.961, 10.583, 56.505, 45.049],
  bintang: [47.184, 24.563, 12.621, 15.631], kilau1: [6.408, 50.097, 10.777, 15.34], kilau2: [81.165, 28.641, 12.233, 16.699],
  huruf1: [39.417, 69.126, 9.612, 10.0], huruf2: [45.631, 68.058, 10.388, 9.515], huruf3: [53.301, 64.272, 11.165, 11.748],
  huruf4: [59.515, 62.816, 7.67, 9.029], huruf5: [61.262, 58.835, 8.058, 10.971], huruf6: [64.369, 52.524, 10.874, 11.068],
  huruf7: [68.35, 46.505, 11.553, 9.417], huruf8: [71.65, 40.097, 10.68, 9.32],
};
const BUKAN_BURUNG = ['cincin', 'busur', 'bintang', 'kilau1', 'kilau2', 'huruf1', 'huruf2', 'huruf3', 'huruf4', 'huruf5', 'huruf6', 'huruf7', 'huruf8'];

const keluar = Easing.bezier(0.16, 1, 0.3, 1);
const halus = Easing.bezier(0.65, 0, 0.35, 1);
const pantul = Easing.bezier(0.34, 1.6, 0.64, 1);
const dolly = Easing.bezier(0.7, 0, 0.2, 1);
const ip = (t, a, b, easing) => interpolate(t, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});
// bertahap: tiap ruas punya kurva sendiri
const ruas = (t, titik, kurva) => {
  for (let i = 0; i < titik.length - 1; i++) {
    if (t <= titik[i + 1][0] || i === titik.length - 2) return ip(t, [titik[i][0], titik[i + 1][0]], [titik[i][1], titik[i + 1][1]], kurva[i]);
  }
  return titik[0][1];
};
export const TERANG = (L) => `radial-gradient(circle at ${L.cx}px ${L.cy}px, #ffffff 0%, #ffffff 20%, #f1f5e0 55%, #d9e3b8 100%)`;

const Keping = ({nama, gaya}) => {
  const k = K[nama];
  return <Img src={staticFile(`logo/${nama}.webp`)} style={{position: 'absolute', left: `${k[0]}%`, top: `${k[1]}%`, width: `${k[2]}%`, height: `${k[3]}%`, ...gaya}} />;
};
const Kanvas = ({L, children}) => <svg width={L.W} height={L.H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>;

/* ---------- kamera: dekat dan miring, lalu mundur menghadap lurus ---------- */
const kamera = (t, L) => {
  const linear = Easing.linear;
  const k = ruas(t, [[0, 3.1], [60, 1.95], [105, 1], [216, DORONG]], [Easing.bezier(0.3, 0.1, 0.7, 0.9), dolly, linear]);
  const rx = ruas(t, [[0, 56], [60, 42], [105, 0]], [Easing.inOut(Easing.quad), dolly]);
  const rz = ruas(t, [[0, -50], [60, -24], [105, 0]], [Easing.inOut(Easing.quad), dolly]);
  const fx = ruas(t, [[0, -0.2], [60, 0], [105, 0]], [halus, linear]) * L.S;
  const fy = ruas(t, [[0, 0.1], [60, 0.09], [105, 0]], [halus, dolly]) * L.S;
  const a = (rz * Math.PI) / 180, b = (rx * Math.PI) / 180;
  const x = fx * Math.cos(a) - fy * Math.sin(a);
  const y = (fx * Math.sin(a) + fy * Math.cos(a)) * Math.cos(b);
  return {k, rx, rz, tx: -k * x, ty: -k * y};
};

/* ---------- latar: hijau sage, lalu terang tepat pada dentuman ---------- */
const Latar = ({t, L}) => {
  const bening = useContext(Bening);
  return (
  <>
    {bening ? null : <AbsoluteFill style={{background: `radial-gradient(circle at ${L.cx}px ${L.cy}px, #c9d8a2 0%, #96ad6e 45%, #5f7845 100%)`}} />}
    {bening ? null : <AbsoluteFill style={{background: TERANG(L), opacity: ip(t, [58, 76], [0, 1], halus)}} />}
    {new Array(46).fill(0).map((_, i) => {
      const x = random(`x${i}`) * L.W;
      const y = (random(`y${i}`) * L.H - t * (0.4 + random(`v${i}`) * 1.4) + L.H * 2) % L.H;
      const r = 2 + random(`r${i}`) * 5;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: '50%', background: t < 66 ? '#ffffff' : random(`w${i}`) > 0.6 ? (bening ? '#ffc45c' : '#e8a33a') : (bening ? '#c8f04a' : '#8fbf2e'), opacity: (0.1 + random(`o${i}`) * 0.32) * ip(t, [145, 188], [1, 0])}} />;
    })}
  </>
  );
};

/* ---------- garis tepi (efek "Vegas") ---------- */
const Garis = ({L, panjang, putar, warna, tebalGaris, opasitas = 1, golongan}) => {
  if (panjang <= 0.002 || opasitas <= 0.002) return null;
  const dasar = (((putar / 360) % 1) + 1) % 1;
  return KONTUR.filter((o) => !golongan || golongan.includes(o.g)).map((o, i) => (
    <path key={i} d={o.d} pathLength={1} fill="none" stroke={warna} strokeWidth={tebalGaris} strokeLinecap="round" strokeLinejoin="round" opacity={opasitas}
      strokeDasharray={panjang >= 0.995 ? undefined : `${panjang} ${1 - panjang}`} strokeDashoffset={panjang >= 0.995 ? undefined : dasar + ((i * 0.137) % 1)} />
  ));
};
const Lapis = ({L, z = 0, skala = 1, children}) => (
  <svg viewBox="0 0 1000 1000" width={L.S} height={L.S} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', transform: `translateZ(${z}px) scale(${skala})`}}>{children}</svg>
);

const Vegas = ({t, L}) => {
  const p1 = ruas(t, [[0, 0], [45, 0.5], [105, 1]], [Easing.out(Easing.quad), halus]);
  const r1 = ip(t, [0, 128], [-22, -360], Easing.out(Easing.quad));
  const p2 = ruas(t, [[6, 0], [66, 0.37], [140, 1]], [halus, halus]);
  const r2 = ip(t, [6, 142], [574, 20], Easing.out(Easing.cubic));
  const p3 = ruas(t, [[24, 0], [84, 0.15], [180, 0]], [halus, halus]);
  const r3 = ip(t, [24, 190], [0, -720]);
  const bening = useContext(Bening);
  const utama = interpolateColors(t, [58, 72], ['#ffffff', bening ? '#e4ff8a' : '#3f7f12']);
  const pendar = interpolateColors(t, [58, 72], ['#e9ffb0', '#a6d62c']);
  const pudar = ip(t, [92, 134], [1, 0]);
  return (
    <>
      {/* bayangan memancar, meniru CC Radial Fast Blur */}
      {t < 106 ? [[1.07, 0.16], [1.16, 0.1], [1.28, 0.06]].map(([s, o], n) => (
        <Lapis key={`r${n}`} L={L} z={-80 - n * 20} skala={s}><Garis L={L} panjang={p1} putar={r1} warna={bening ? '#b8e04a' : '#1d3d0c'} tebalGaris={9} opasitas={o * ip(t, [0, 20, 80, 105], [0, 1, 1, 0])} /></Lapis>
      )) : null}
      {/* dinding timbul 3D */}
      {t < 118 ? new Array(7).fill(0).map((_, n) => 7 - n).map((n) => (
        <Lapis key={`z${n}`} L={L} z={-n * 8}><Garis L={L} panjang={p1} putar={r1} warna={bening ? '#86bd38' : '#3d6a17'} tebalGaris={3.4} opasitas={(1 - n / 9) * 0.75 * ip(t, [86, 112], [1, 0])} /></Lapis>
      )) : null}
      <Lapis L={L} z={2}>
        <Garis L={L} panjang={p1} putar={r1} warna={pendar} tebalGaris={17} opasitas={0.34 * pudar} />
        <Garis L={L} panjang={p1} putar={r1} warna={utama} tebalGaris={4.6} opasitas={pudar} />
        <Garis L={L} panjang={p2} putar={r2} warna={pendar} tebalGaris={11} opasitas={0.45 * pudar} />
        <Garis L={L} panjang={p2} putar={r2} warna={utama} tebalGaris={3} opasitas={pudar} />
        <Garis L={L} panjang={p3} putar={r3} warna="#ffb11f" tebalGaris={14} opasitas={0.4} golongan={['cincin', 'busur']} />
        <Garis L={L} panjang={p3} putar={r3} warna="#ffcf4d" tebalGaris={4.5} golongan={['cincin', 'busur']} />
      </Lapis>
    </>
  );
};

/* ---------- sapuan cahaya pada logo (efek "CC Light Sweep") ---------- */
const Sapuan = ({t, mulai, selesai, lebarPita, kuat}) => {
  if (t < mulai || t > selesai) return null;
  const x = ip(t, [mulai, selesai], [-70, 135], Easing.inOut(Easing.sin));
  const topeng = `url(${staticFile('logo.png')})`;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', transform: 'translateZ(6px)', WebkitMaskImage: topeng, maskImage: topeng, WebkitMaskSize: '100% 100%', maskSize: '100% 100%'}}>
      <div style={{position: 'absolute', top: '-30%', height: '160%', width: `${lebarPita}%`, left: `${x}%`, transform: 'rotate(32deg)', opacity: kuat,
        background: 'linear-gradient(90deg, rgba(255,250,240,0), rgba(255,250,240,0.9) 46%, #fff 50%, rgba(255,250,240,0.9) 54%, rgba(255,250,240,0))'}} />
    </div>
  );
};

/* ---------- logo di dalam "dunia" 3D ---------- */
const Dunia = ({t, L}) => {
  const bening = useContext(Bening);
  const c = kamera(t, L);
  const isi = ip(t, [60, 86], [0, 1], halus);
  const garisGerai = ip(t, [8, 74], [0, 12.6]);
  const lantai = ip(t, [4, 24, 70, 105], [0, 0.28, 0.24, 0]);
  const penuh = {position: 'absolute', left: 0, top: 0, width: L.S, height: L.S};
  const stripe = `repeating-linear-gradient(180deg, #000 0px, #000 ${garisGerai}px, transparent ${garisGerai}px, transparent 18px)`;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: L.W, height: L.H, perspective: 1900, perspectiveOrigin: `${L.cx}px ${L.cy}px`}}>
      <div style={{position: 'absolute', left: L.cx - L.S / 2, top: L.cy - L.S / 2, width: L.S, height: L.S, transformStyle: 'preserve-3d',
        transform: `translate(${c.tx}px, ${c.ty}px) scale3d(${c.k}, ${c.k}, ${c.k}) rotateX(${c.rx}deg) rotateZ(${c.rz}deg)`}}>
        {lantai > 0.005 ? <Img src={bening ? lantaiTerang : siluet} style={{...penuh, opacity: lantai, transform: 'translateZ(-90px)', WebkitMaskImage: stripe, maskImage: stripe}} /> : null}
        {/* sisi tebal logo saat masih miring */}
        {isi > 0.01 && t < 105 ? [6, 5, 4, 3, 2, 1].map((n) => <Img key={n} src={tebal} style={{...penuh, opacity: isi * 0.9, transform: `translateZ(${-n * 5}px)`}} />) : null}
        {isi > 0.005 ? (
          <div style={{...penuh, opacity: isi, transform: 'translateZ(0.5px)'}}>
            <div style={{position: 'absolute', left: '1.36%', top: '2.52%', width: '97.28%', height: '94.96%', borderRadius: '50%', background: '#fff', boxShadow: bening ? '0 20px 60px rgba(0,0,0,0.45), 0 0 80px rgba(190,235,90,0.4)' : '0 18px 60px rgba(40,80,15,0.22)'}} />
            {BUKAN_BURUNG.map((n) => <Keping key={n} nama={n} />)}
          </div>
        ) : null}
        {t >= 112 ? (
          <div style={{...penuh, transform: 'translateZ(1px)'}}>
            {['ekor1', 'ekor2', 'badan', 'jambul', 'sayap1', 'sayap2', 'sayap3'].map((n) => <Keping key={n} nama={n} />)}
          </div>
        ) : null}
        <Vegas t={t} L={L} />
        <Sapuan t={t} mulai={96} selesai={152} lebarPita={30} kuat={0.8} />
        <Sapuan t={t} mulai={106} selesai={196} lebarPita={14} kuat={0.65} />
        {/* pantulan kaca */}
        {t > 130 ? <div style={{...penuh, transform: 'translateZ(7px)', opacity: ip(t, [132, 147, 184, 204], [0, 0.5, 0.5, 0]),
          borderRadius: '50%', background: 'linear-gradient(162deg, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0.18) 34%, rgba(255,255,255,0) 46%)'}} /> : null}
      </div>
    </div>
  );
};

/* ---------- burung: terbang dari pojok kiri atas, mendarat di dalam logo ---------- */
const pusatBurung = (L) => [L.cx + 0.004 * L.S, L.cy + 0.019 * L.S];
const jalur = (L) => {
  const B = pusatBurung(L);
  return [[-0.34 * L.S, -0.32 * L.S], [B[0] * 0.2, B[1] * 1.14 + 0.3 * L.S], [B[0] - 0.5 * L.S, B[1] + 0.36 * L.S], B];
};
const titikJalur = (P, u) => {
  const v = 1 - u;
  return [0, 1].map((k) => v * v * v * P[0][k] + 3 * v * v * u * P[1][k] + 3 * v * u * u * P[2][k] + u * u * u * P[3][k]);
};
const maju = (t) => ip(t, [68, 112], [0, 1], Easing.bezier(0.4, 0.1, 0.25, 1));

const Jejak = ({t, L}) => {
  if (t < 68 || t > 130) return null;
  const P = jalur(L);
  const kepala = maju(t);
  const ekor = maju(t - 11);
  const d = `M${P[0]} C${P[1]} ${P[2]} ${P[3]}`;
  const garis = (w, warna, op, geser = 0) => (
    <path d={d} pathLength={1} fill="none" stroke={warna} strokeWidth={w} strokeLinecap="round" opacity={op}
      strokeDasharray={`${Math.max(0.0001, kepala - ekor)} 3`} strokeDashoffset={-ekor} transform={`translate(0 ${geser})`} />
  );
  const percik = new Array(40).fill(0).map((_, i) => {
    const u = (i + 1) / 42;
    let lahir = 68;
    while (lahir < 112 && maju(lahir) < u) lahir += 0.5;
    const umur = t - lahir;
    if (umur < 0 || umur > 18) return null;
    const p = titikJalur(P, u);
    const x = p[0] + (random(`px${i}`) - 0.5) * L.S * 0.3 + (random(`vx${i}`) - 0.5) * umur * 4;
    const y = p[1] + (random(`py${i}`) - 0.5) * L.S * 0.3 + umur * umur * 0.16;
    return <circle key={i} cx={x} cy={y} r={(2 + random(`pr${i}`) * 7) * (1 - umur / 18)} fill={i % 3 === 0 ? '#f2a51e' : '#8cc63a'} />;
  });
  return (
    <Kanvas L={L}>
      <defs>
        <linearGradient id="jejak" gradientUnits="userSpaceOnUse" x1={P[0][0]} y1={P[0][1]} x2={P[3][0]} y2={P[3][1]}>
          <stop offset="0" stopColor="#5f9e18" /><stop offset="0.55" stopColor="#e8c52e" /><stop offset="1" stopColor="#f0801c" />
        </linearGradient>
      </defs>
      {garis(L.S * 0.17, 'url(#jejak)', 0.14)}
      {garis(L.S * 0.085, 'url(#jejak)', 0.26)}
      {garis(L.S * 0.032, 'url(#jejak)', 0.95)}
      {garis(L.S * 0.01, '#fffbe6', 1)}
      {garis(L.S * 0.012, '#f0901c', 0.85, L.S * 0.1)}
      {garis(L.S * 0.007, '#6ea81c', 0.85, -L.S * 0.09)}
      {percik}
    </Kanvas>
  );
};

const Burung = ({t, L}) => {
  if (t < 68 || t >= 112) return null;
  const P = jalur(L);
  const p = maju(t);
  const pos = titikJalur(P, p);
  const B = P[3];
  const akhir = kamera(t, L).k > 1.06 ? 1 : kamera(112, L).k;
  const dx = pos[0] - B[0], dy = pos[1] - B[1];
  const miring = ip(p, [0, 0.45, 0.8, 1], [38, 20, -14, 0]);
  const skala = ip(p, [0, 0.55, 0.86, 1], [0.45, 1.18, 1.3, akhir]);
  const kepak = ip(t, [68, 100, 111], [1, 0.8, 0]);
  const ayun = Math.sin((t - 68) * 0.62);
  const sayap = {transformOrigin: '56% 52%', transform: `scaleY(${1 - 0.6 * kepak * Math.max(0, ayun)}) rotate(${10 * kepak * ayun}deg)`};
  const ekor = {transformOrigin: '56% 58%', transform: `rotate(${7 * kepak * Math.sin((t - 68) * 0.62 - 1.4)}deg)`};
  const penuh = {position: 'absolute', inset: 0};
  return (
    <div style={{position: 'absolute', left: L.cx - L.S / 2, top: L.cy - L.S / 2, width: L.S, height: L.S, transformOrigin: '50.4% 51.9%', transform: `translate(${dx}px, ${dy}px) rotate(${miring}deg) scale(${skala})`}}>
      <div style={{...penuh, ...ekor}}><Keping nama="ekor1" /><Keping nama="ekor2" /></div>
      <Keping nama="badan" />
      <Keping nama="jambul" />
      <div style={{...penuh, ...sayap}}><Keping nama="sayap1" /><Keping nama="sayap2" /><Keping nama="sayap3" /></div>
    </div>
  );
};

/* ---------- kilatan dentuman, riak pendaratan, dan kerlip bintang ---------- */
const Kilatan = ({t, L}) => {
  const bening = useContext(Bening);
  const a = ip(t, [56, 61, 78], [0, bening ? 0.85 : 0.95, 0]);
  const jangkau = bening ? 0.8 : 1.25;
  const riak = (mulai, warna, w, sampai) => {
    const d = t - mulai;
    if (d < 0 || d > 26) return null;
    return <circle cx={L.cx} cy={L.cy} r={ip(d, [0, 26], [L.S * 0.2, L.S * sampai], keluar)} fill="none" stroke={warna} strokeWidth={ip(d, [0, 26], [w, 0])} />;
  };
  return (
    <>
      {a > 0.005 ? <AbsoluteFill style={{opacity: a, background: `radial-gradient(circle at ${L.cx}px ${L.cy}px, #ffffff 0%, #fbffe0 ${L.S * 0.35}px, rgba(240,255,190,0) ${L.S * jangkau}px)`}} /> : null}
      <Kanvas L={L}>
        {riak(60, '#ffffff', 30, 1.35)}
        {riak(64, '#a6d62c', 16, 1.15)}
        {riak(111, '#f2a51e', 14, 0.86)}
        {riak(114, '#8cc63a', 9, 0.76)}
      </Kanvas>
    </>
  );
};

const Kerlip = ({t, L}) => (
  <Kanvas L={L}>
    {[[0.532, 0.324, 112], [0.117, 0.578, 150], [0.873, 0.37, 166], [0.78, 0.16, 184]].map(([x, y, mulai], n) => {
      const d = t - mulai;
      if (d < 0 || d > 22) return null;
      const r = ip(d, [0, 9, 22], [0, L.S * 0.13, 0], halus);
      const px = L.cx + (x - 0.5) * L.S * DORONG, py = L.cy + (y - 0.5) * L.S * DORONG;
      const s = r * 0.13;
      return <path key={n} fill="#fff" stroke="#f2a51e" strokeWidth={2.5} transform={`translate(${px} ${py}) rotate(${d * 4})`}
        d={`M0 ${-r} L${s} ${-s} L${r} 0 L${s} ${s} L0 ${r} L${-s} ${s} L${-r} 0 L${-s} ${-s} Z`} />;
    })}
  </Kanvas>
);

/* ---------- tagline: huruf muncul berurutan dari buram (seperti animator teks template) ---------- */
const Tagline = ({t, L}) => {
  const bening = useContext(Bening);
  if (t < 116) return null;
  const bayang = bening ? '0 2px 4px rgba(0,0,0,0.75), 0 0 26px rgba(0,0,0,0.6)' : 'none';
  const atas = L.cy + (L.S * DORONG) / 2 + 30;
  return (
    <div style={{position: 'absolute', left: 0, width: L.W, top: atas, textAlign: 'center', fontFamily: 'Poppins'}}>
      <div style={{fontSize: L.lebar ? 66 : 62, fontWeight: 700, color: bening ? '#ffffff' : '#1f4715', textShadow: bayang, lineHeight: 1.25, whiteSpace: 'pre'}}>
        {'Kukerta Abhipura 2027'.split('').map((c, i) => {
          const m = 117 + i * 1.5;
          return (
            <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: ip(t, [m, m + 12], [0, 1]),
              transform: `translate(${ip(t, [m, m + 20], [34, 0], keluar)}px, ${ip(t, [m, m + 20], [16, 0], keluar)}px)`,
              filter: `blur(${ip(t, [m, m + 14], [13, 0])}px)`}}>{c}</span>
          );
        })}
      </div>
      <div style={{fontSize: L.lebar ? 31 : 32, fontWeight: 600, color: bening ? '#ffd06b' : '#d4581a', textShadow: bayang, whiteSpace: 'nowrap', opacity: ip(t, [142, 162], [0, 1]),
        letterSpacing: `${ip(t, [142, 178], [0.3, 0.005], keluar)}em`, filter: `blur(${ip(t, [142, 160], [9, 0])}px)`}}>
        Bersama Mengabdi, Bersama Menginspirasi
      </div>
    </div>
  );
};

// Lapisan depan dipisah dari latar, supaya gradasi latar tidak ikut digabung oleh motion blur (menghindari garis-garis).
const Depan = ({t}) => {
  const {width, height} = useVideoConfig();
  const L = tataLetak(width, height);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Dunia t={t} L={L} />
      <Jejak t={t} L={L} />
      <Burung t={t} L={L} />
      <Kilatan t={t} L={L} />
      <Kerlip t={t} L={L} />
      <Tagline t={t} L={L} />
    </AbsoluteFill>
  );
};

const waktuMasuk = (f) => f;
// mundur dari bingkai terakhir pembuka sampai awal, supaya sambungannya mulus; suara dibalik dengan cara yang sama
const waktuBubar = (f) => ip(f, [0, 96], [215, 6]);
const DepanMasuk = () => <Depan t={waktuMasuk(useCurrentFrame())} />;
const DepanBubar = () => <Depan t={waktuBubar(useCurrentFrame())} />;

// Motion blur hanya dipakai saat ada gerak cepat; setelah logo diam, gambar dibiarkan tajam.
const Adegan = ({waktu, Isi}) => {
  const f = useCurrentFrame();
  const t = waktu(f);
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Latar t={t} L={tataLetak(width, height)} />
      {t < 134 ? <CameraMotionBlur shutterAngle={200} samples={6}><Isi /></CameraMotionBlur> : <Isi />}
    </AbsoluteFill>
  );
};

export const Masuk = ({bening = false}) => (
  <Bening.Provider value={bening}>
    <Adegan waktu={waktuMasuk} Isi={DepanMasuk} />
  </Bening.Provider>
);
export const Bubar = ({bening = false}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  return (
    <Bening.Provider value={bening}>
      <AbsoluteFill style={{opacity: bening ? ip(f, [88, 106], [1, 0], halus) : 1}}>
        <Adegan waktu={waktuBubar} Isi={DepanBubar} />
      </AbsoluteFill>
      {bening ? null : <AbsoluteFill style={{background: TERANG(tataLetak(width, height)), opacity: ip(f, [90, 106], [0, 1], halus)}} />}
    </Bening.Provider>
  );
};
