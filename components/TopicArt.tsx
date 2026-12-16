import { TopicId } from '@/lib/topics';

/**
 * Ilustracion de una guia sin foto. Cada tema tiene su dibujo y cada guia su
 * propia variante, calculada a partir de la direccion: siempre sale igual.
 */

const INK = '#14261d';
const GREEN = '#2f9e57';
const MIST = '#e7f0ea';

function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

const n = (v: number) => v.toFixed(1);

function Agua({ r }: { r: () => number }) {
  const x = 130 + r() * 150;
  const level = 140 + r() * 22;
  const drop = 26 + r() * 26;
  const x2 = x > 205 ? x - 95 - r() * 20 : x + 95 + r() * 20;
  const cone = `M0 ${n(level)}C${n(x - 70)} ${n(level)} ${n(x - 22)} ${n(level + 6)} ${n(x)} ${n(level + drop)}C${n(x + 22)} ${n(level + 6)} ${n(x + 70)} ${n(level)} 400 ${n(level)}V300H0z`;
  return (
    <>
      <rect width="400" height="300" fill={MIST} />
      <path d="M0 84Q110 70 210 82T400 76V300H0z" fill="#cdbb98" />
      <path d="M0 84Q110 70 210 82T400 76V90Q300 84 210 94T0 97z" fill={GREEN} />
      <path d={cone} fill="#3d8fb0" />
      <path d={`M0 ${n(level + 64)}Q120 ${n(level + 52)} 230 ${n(level + 66)}T400 ${n(level + 58)}V300H0z`} fill="#2a6f8e" />
      <path d="M0 268Q130 256 250 268T400 262V300H0z" fill={INK} />
      <rect x={n(x2 - 3)} y="76" width="6" height={n(level + 34 - 76)} fill="#fff" stroke={INK} strokeWidth="2" />
      <rect x={n(x - 8)} y="62" width="16" height="188" fill="#fff" stroke={INK} strokeWidth="3" />
      <rect x={n(x - 6)} y={n(level + drop)} width="12" height={n(248 - level - drop)} fill="#3d8fb0" />
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M${n(x - 8)} ${n(206 + i * 7)}h16`} stroke={INK} strokeWidth="2" />
      ))}
      <rect x={n(x - 17)} y="50" width="34" height="15" rx="3" fill={INK} />
    </>
  );
}

function Arena({ r }: { r: () => number }) {
  const cell = 25 + Math.floor(r() * 3) * 6;
  const tones = ['#e6c894', '#d9b477', '#f1dfbd', '#c98d45', '#efe6d2'];
  const grains: React.ReactNode[] = [];
  for (let y = 0, j = 0; y < 320; y += cell * 0.86, j++) {
    for (let x = j % 2 ? -cell / 2 : 0; x < 420; x += cell) {
      const s = cell * (0.4 + r() * 0.12);
      const tone = tones[Math.floor(r() * tones.length)];
      grains.push(
        <ellipse
          key={`${j}-${x}`}
          cx={n(x + (r() - 0.5) * 4)}
          cy={n(y + (r() - 0.5) * 4)}
          rx={n(s)}
          ry={n(s * (0.78 + r() * 0.2))}
          transform={`rotate(${Math.floor(r() * 180)} ${n(x)} ${n(y)})`}
          fill={r() > 0.95 ? INK : tone}
        />,
      );
    }
  }
  const cx = 235 + r() * 70;
  const cy = 120 + r() * 60;
  const gap = cell * 0.95;
  const id = `t${Math.floor(r() * 1e9)}`;
  return (
    <>
      <rect width="400" height="300" fill="#a8763a" />
      {grains}
      <clipPath id={id}><circle cx={n(cx)} cy={n(cy)} r="86" /></clipPath>
      <g clipPath={`url(#${id})`} stroke={INK} strokeWidth="3.5">
        {Array.from({ length: 14 }, (_, i) => (
          <g key={i}>
            <path d={`M${n(cx - 90 + i * gap)} ${n(cy - 90)}v180`} />
            <path d={`M${n(cx - 90)} ${n(cy - 90 + i * gap)}h180`} />
          </g>
        ))}
      </g>
      <circle cx={n(cx)} cy={n(cy)} r="86" fill="none" stroke={INK} strokeWidth="11" />
      <circle cx={n(cx)} cy={n(cy)} r="86" fill="none" stroke={GREEN} strokeWidth="4" />
    </>
  );
}

function Suelo({ r }: { r: () => number }) {
  const tx = 70 + r() * 70;
  const px = tx + 55;
  const w = 62 + r() * 34;
  const d = 62 + r() * 36;
  return (
    <>
      <rect width="400" height="300" fill={MIST} />
      <path d="M0 70H400V300H0z" fill="#a9825a" />
      <path d="M0 132Q120 120 240 134T400 126V300H0z" fill="#8a6443" />
      <path d="M0 204Q140 192 260 206T400 198V300H0z" fill="#5d6f74" />
      <path d="M0 262Q140 252 260 264T400 258V300H0z" fill={INK} />
      <path d={`M${n(px - w * 0.6)} 138C${n(px - w)} ${n(150 + d * 0.5)} ${n(px - w * 0.3)} ${n(150 + d)} ${n(px + 18)} ${n(146 + d)}C${n(px + w + 40)} ${n(140 + d)} ${n(px + w)} ${n(140 + d * 0.3)} ${n(px + w * 0.55)} 138z`} fill="#2b1d14" opacity=".82" />
      <rect x={n(tx)} y="98" width="112" height="44" rx="22" fill="#fff" stroke={INK} strokeWidth="4" />
      <path d={`M${n(tx + 26)} 98V66`} stroke={INK} strokeWidth="6" />
      <path d="M0 70H400" stroke={GREEN} strokeWidth="8" />
      {[0, 1, 2].map(i => {
        const x = 232 + i * 56 + r() * 8;
        const len = 92 + r() * 88;
        const tones = ['#e6c894', '#c98d45', '#8a6443', '#5c6470'];
        return (
          <g key={i}>
            {tones.map((c, k) => (
              <rect key={c} x={n(x)} y={n(66 + (len / 4) * k)} width="17" height={n(len / 4 + 0.5)} fill={c} />
            ))}
            <rect x={n(x)} y="66" width="17" height={n(len)} fill="none" stroke="#fff" strokeWidth="3" />
          </g>
        );
      })}
    </>
  );
}

function Ambiente({ r }: { r: () => number }) {
  const a = r() * 46;
  const b = r() * 40;
  const river = `M-20 ${n(236 - b)}C90 ${n(250 - a)} 92 ${n(110 + a)} 196 ${n(138 + b * 0.4)}S300 ${n(48 + a)} 424 ${n(66 + b)}`;
  const pts = [[62, 92], [128, 232], [246, 214], [322, 176], [226, 62]];
  return (
    <>
      <rect width="400" height="300" fill="#d7e8d8" />
      {[0, 1, 2, 3, 4, 5].map(i => (
        <path key={i} d={river} fill="none" stroke={i % 2 ? '#c3dcc7' : '#b2d1b9'} strokeWidth={n(246 - i * 36)} strokeLinecap="round" />
      ))}
      <path d={river} fill="none" stroke={GREEN} strokeWidth="46" />
      <path d={river} fill="none" stroke="#3d8fb0" strokeWidth="27" />
      {pts.map(([x, y], i) => {
        const px = x + (r() - 0.5) * 26;
        const py = y + (r() - 0.5) * 22;
        return (
          <g key={i}>
            <circle cx={n(px)} cy={n(py)} r="13" fill="#fff" />
            <circle cx={n(px)} cy={n(py)} r="7.5" fill={i === 2 ? '#c98d45' : INK} />
          </g>
        );
      })}
    </>
  );
}

function Datos({ r }: { r: () => number }) {
  const cx = 200;
  const tones: [string, string, string][] = [
    ['#e9d3a6', '#d2b179', '#b8935a'],
    ['#8cc6a0', '#58a874', '#3a8757'],
    ['#7fb6cb', '#4d93ae', '#33738c'],
    ['#4a6357', '#2b4137', INK],
  ];
  let y = 64;
  const slabs = tones.map(([top, left, right], i) => {
    const h = 17 + r() * 15;
    const el = (
      <g key={i}>
        <path d={`M${cx - 128} ${n(y)}L${cx} ${n(y + 62)}V${n(y + 62 + h)}L${cx - 128} ${n(y + h)}z`} fill={left} />
        <path d={`M${cx + 128} ${n(y)}L${cx} ${n(y + 62)}V${n(y + 62 + h)}L${cx + 128} ${n(y + h)}z`} fill={right} />
        <path d={`M${cx} ${n(y - 62)}L${cx + 128} ${n(y)}L${cx} ${n(y + 62)}L${cx - 128} ${n(y)}z`} fill={top} />
      </g>
    );
    y += h + 13;
    return el;
  });
  return (
    <>
      <rect width="400" height="300" fill={MIST} />
      <g transform="translate(0 14)">
        {slabs.reverse()}
        {[0, 1, 2, 3, 4].map(i => {
          const u = -0.55 + r() * 1.1;
          const v = -0.55 + r() * 1.1;
          const x = cx + (u - v) * 64;
          const yy = 64 + (u + v) * 31;
          const h = 24 + r() * 26;
          return (
            <g key={i}>
              <path d={`M${n(x)} ${n(yy)}V${n(yy - h)}`} stroke={INK} strokeWidth="4" />
              <circle cx={n(x)} cy={n(yy - h)} r="7" fill={GREEN} stroke="#fff" strokeWidth="3" />
            </g>
          );
        })}
      </g>
    </>
  );
}

/** Mapa de niveles: curvas, flujo y pozos. Redes, estudios y modelos de acuifero. */
function MapaAgua({ r }: { r: () => number }) {
  const tilt = -24 + r() * 48;
  const bend = 20 + r() * 44;
  const tones = ['#c4e0ea', '#a3cddc', '#7fb6cb', '#5b9db7', '#3d8fb0', '#2a6f8e', '#1f5770'];
  const line = (y: number) => `M-60 ${n(y)}C80 ${n(y - bend)} 180 ${n(y + bend)} 300 ${n(y - bend * 0.3)}S430 ${n(y + bend * 0.5)} 470 ${n(y)}`;
  const wells = [[84, 70], [196, 108], [318, 74], [128, 196], [282, 206]];
  return (
    <>
      <rect width="400" height="300" fill={MIST} />
      <g transform={`rotate(${n(tilt)} 200 150)`}>
        {tones.map((c, i) => (
          <path key={c} d={`${line(-10 + i * 48)}V460H-60z`} fill={c} stroke="#fff" strokeWidth="2" />
        ))}
        {[110, 206, 302].map(x => (
          <path key={x} d={`M${x} 88v112m-13-16 13 16 13-16`} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </g>
      {wells.map(([x, y], i) => (
        <g key={i} transform={`translate(${n(x + (r() - 0.5) * 34)} ${n(y + (r() - 0.5) * 30)})`}>
          <circle r="14" fill="#fff" />
          <circle r="8.5" fill={i === 1 ? GREEN : INK} />
        </g>
      ))}
    </>
  );
}

/** Frascos de muestra. Guias de analisis de agua. */
function Muestras({ r }: { r: () => number }) {
  const tones = ['#3d8fb0', '#7fb6cb', '#b9a25c', '#2f9e57', '#5b9db7'];
  const from = Math.floor(r() * tones.length);
  return (
    <>
      <rect width="400" height="300" fill={MIST} />
      <rect y="236" width="400" height="64" fill={INK} />
      {[0, 1, 2, 3].map(i => {
        const x = 46 + i * 80;
        const fill = 64 + r() * 62;
        return (
          <g key={i}>
            <rect x={x} y="86" width="62" height="152" rx="12" fill="#fff" />
            <path d={`M${x} ${n(238 - fill)}h62V226a12 12 0 0 1-12 12h-38a12 12 0 0 1-12-12z`} fill={tones[(from + i) % tones.length]} />
            <rect x={x} y="86" width="62" height="152" rx="12" fill="none" stroke={INK} strokeWidth="5" />
            <rect x={x + 9} y="60" width="44" height="28" rx="5" fill={INK} />
            <rect x={x + 13} y="158" width="36" height="34" rx="3" fill="#fff" />
            <path d={`M${x + 19} 169h24M${x + 19} 180h15`} stroke={INK} strokeWidth="3.5" />
          </g>
        );
      })}
    </>
  );
}

/** Torre de tamices: del grano grueso al fino. Granulometria, norma y ensayos. */
function Tamices({ r }: { r: () => number }) {
  const sizes = [17, 12, 8, 5];
  return (
    <>
      <rect width="400" height="300" fill="#f3e6cb" />
      <rect y="262" width="400" height="38" fill={INK} />
      {sizes.map((s, j) => {
        const y = 34 + j * 57;
        const amount = Math.floor((176 / (s * 2.1)) * (0.55 + r() * 0.45));
        return (
          <g key={s}>
            {Array.from({ length: amount }, (_, i) => (
              <ellipse
                key={i}
                cx={n(118 + s + i * s * 2.05)}
                cy={n(y + 42 - s * 0.95)}
                rx={s}
                ry={n(s * (0.8 + r() * 0.18))}
                fill={['#c98d45', '#d9b477', '#a8763a'][Math.floor(r() * 3)]}
              />
            ))}
            <path d={`M112 ${y}V${y + 48}H288V${y}`} fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
            <path d={`M112 ${y + 45}H288`} stroke={GREEN} strokeWidth="5" strokeDasharray={`${n(s * 0.9)} 4`} />
          </g>
        );
      })}
    </>
  );
}

/** Siluetas de grano, de angulosa a redondeada. Forma y mineralogia. */
function Siluetas({ r }: { r: () => number }) {
  return (
    <>
      <rect width="400" height="300" fill="#f3e6cb" />
      {[0, 1, 2].map(row =>
        [0, 1, 2, 3].map(col => {
          const cx = 62 + col * 92;
          const cy = 58 + row * 92;
          const rough = 0.34 - col * 0.1;
          const flat = 0.62 + (2 - row) * 0.17;
          const pts = Array.from({ length: 11 }, (_, i) => {
            const a = (i / 11) * Math.PI * 2;
            const k = 34 * (1 - Math.max(0, rough) * r());
            return [cx + Math.cos(a) * k, cy + Math.sin(a) * k * flat];
          });
          return (
            <polygon
              key={`${row}-${col}`}
              points={pts.map(([x, y]) => `${n(x)},${n(y)}`).join(' ')}
              fill={row === 0 && col === 3 ? GREEN : ['#a8763a', '#c98d45', '#8a6443'][row]}
              stroke={row === 0 && col === 3 ? GREEN : ['#a8763a', '#c98d45', '#8a6443'][row]}
              strokeWidth={4 + col * 4}
              strokeLinejoin="round"
            />
          );
        }),
      )}
    </>
  );
}

const ART = { agua: Agua, arena: Arena, suelo: Suelo, ambiente: Ambiente, datos: Datos };

// Dibujo mas especifico segun de que trata la guia.
const BY_SLUG: [RegExp, (p: { r: () => number }) => React.ReactNode][] = [
  [/analisis-agua/, Muestras],
  [/red-monitoreo|estudio-hidrogeologico|modelar-el-acuifero|corufa/, MapaAgua],
  [/deposito|tonelaje|proyecto-industrial/, Datos],
  [/esfericidad|solubilidad|muestra-representativa/, Siluetas],
  [/50-100|40-70|ensayos|iso-13503|turbidez|analisis-arena/, Tamices],
];

export default function TopicArt({ topic, seed, className }: { topic: TopicId; seed: string; className?: string }) {
  const Art = BY_SLUG.find(([re]) => re.test(seed))?.[1] ?? ART[topic];
  return (
    <svg className={className} viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <Art r={rng(seed)} />
    </svg>
  );
}
