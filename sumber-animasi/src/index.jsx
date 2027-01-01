import {Composition, registerRoot} from 'remotion';
import {Bubar, DURASI_BUBAR, DURASI_MASUK, Masuk} from './Animasi';

// "tampil-*" berlatar penuh (untuk diputar sebagai video); "web-*" bening (untuk situs).
const UKURAN = {lebar: [1920, 1080], tegak: [1080, 1920]};
const ADEGAN = {masuk: [Masuk, DURASI_MASUK], bubar: [Bubar, DURASI_BUBAR]};

const Root = () => (
  <>
    {['tampil', 'web'].map((jenis) => Object.entries(ADEGAN).map(([nama, [Isi, durasi]]) => Object.entries(UKURAN).map(([arah, [w, h]]) => (
      <Composition key={`${jenis}-${nama}-${arah}`} id={`${jenis}-${nama}-${arah}`} component={Isi} durationInFrames={durasi} fps={30} width={w} height={h} defaultProps={{bening: jenis === 'web'}} />
    ))))}
  </>
);
registerRoot(Root);
