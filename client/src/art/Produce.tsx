import { useId, type ReactNode } from 'react';

const LINER = '#1d2a20';

type Tint = { main: string; shade: string; dots?: string };

/** Thin and soft, so the icon stays quiet next to text. */
const outline = { stroke: LINER, strokeOpacity: 0.55, strokeWidth: 1.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const shine = { fill: 'none', stroke: '#fff', strokeWidth: 3, strokeLinecap: 'round', opacity: 0.45 } as const;
const vein = { fill: 'none', stroke: LINER, strokeWidth: 1.5, strokeLinecap: 'round', opacity: 0.4 } as const;

const LEAF = '#2f9e4f';
const LEAF_DARK = '#1c7438';

/** A body with a darker side, clipped so the shade follows the shape. */
const Body = ({ d, main, shade, id }: { d: string; main: string; shade: string; id: string }) => (
  <>
    <clipPath id={id}>
      <path d={d} />
    </clipPath>
    <path d={d} fill={shade} />
    <g clipPath={`url(#${id})`}>
      <path d={d} fill={main} transform="translate(-10 -9)" />
    </g>
    <path d={d} fill="none" {...outline} />
  </>
);

const seeds = [
  [32, 38], [41, 33], [50, 30], [59, 33], [68, 38], [36, 45], [45, 41], [54, 39], [63, 44], [50, 47], [28, 46], [72, 46], [41, 51], [59, 51],
];

const sack = (id: string, { main, shade, dots }: Tint) => (
  <>
    <Body id={id} main="#d9a566" shade="#b98247" d="M20 50c-6 12-9 30-3 38 10 5 56 5 66 0 6-8 3-26-3-38z" />
    <path d="M30 62c-2 8-3 14-2 21M50 64v22M70 62c2 8 3 14 2 21" {...vein} />
    <path d="M22 50c4-15 17-25 28-25s24 10 28 25c-9 6-47 6-56 0z" fill={main} {...outline} />
    <path d="M58 28c10 4 16 13 19 21-6 4-15 5-24 5 8-7 9-18 5-26z" fill={shade} opacity=".55" />
    {dots && seeds.map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx="2.6" ry="1.7" fill={dots} transform={`rotate(${(x * 7) % 60} ${x} ${y})`} />)}
    <path d="M17 51c0-5 5-6 9-3 12 6 36 6 48 0 4-3 9-2 9 3 0 6-6 8-12 9-14 3-28 3-42 0-6-1-12-3-12-9z" fill="#ecc48c" {...outline} />
  </>
);

const bowl = (id: string, { main, shade, dots }: Tint) => (
  <>
    <path d="M18 55c8-6 17-33 32-33s24 27 32 33z" fill={main} {...outline} />
    <path d="M52 23c13 4 20 26 28 31H58c4-10 2-22-6-31z" fill={shade} opacity=".6" />
    {dots && seeds.map(([x, y]) => <circle key={`${x}${y}`} cx={(x - 50) * 0.8 + 50} cy={y + 3} r="2.1" fill={dots} />)}
    <Body id={id} main="#f0b429" shade="#c98512" d="M12 54h76c0 19-14 31-26 33H38C26 85 12 73 12 54z" />
    <path d="M22 63c2 7 6 12 11 15" {...shine} />
    <path d="M36 88h28l3 5H33z" fill="#c98512" {...outline} />
  </>
);

const jar = (id: string, { main, shade }: Tint) => (
  <>
    <Body id={id} main={main} shade={shade} d="M26 34c-8 5-10 12-10 22v24c0 7 4 10 10 10h48c6 0 10-3 10-10V56c0-10-2-17-10-22z" />
    <path d="M24 52v24" {...shine} />
    <rect x="31" y="54" width="38" height="22" rx="4" fill="#fff" {...outline} />
    <path d="M42 65c4-7 12-7 16 0-4 6-12 6-16 0z" fill={main} />
    <rect x="25" y="16" width="50" height="17" rx="5" fill="#d8372a" {...outline} />
    <path d="M33 22v6M41 22v6M49 22v6M57 22v6M65 22v6" {...vein} />
  </>
);

const leafShape = 'M50 88C40 74 34 56 38 38c2-10 8-18 12-22 4 4 10 12 12 22 4 18-2 36-12 50z';
const bunch = (id: string, { main, shade }: Tint, feathery = false) => (
  <>
    {[-34, 34, -17, 17, 0].map((turn, index) => (
      <g key={turn} transform={`rotate(${turn} 50 86)`}>
        <path d={leafShape} fill={index % 2 ? shade : main} {...outline} />
        <path d={feathery ? 'M50 80V26M50 60l-7-7M50 60l7-7M50 46l-6-7M50 46l6-7' : 'M50 80V28'} {...vein} />
      </g>
    ))}
    <path d="M38 76c8 5 16 5 24 0l4 14c-10 5-22 5-32 0z" fill={LEAF_DARK} {...outline} />
    <path id={id} d="M36 79c9 5 19 5 28 0l1.500 5c-10 5-21 5-31 0z" fill="#f0b429" {...outline} />
  </>
);

const block = (id: string, { main, shade }: Tint) => (
  <>
    <path d="M12 44 46 26l42 14-34 20z" fill="#fff" {...outline} />
    <path d="M12 44v26l42 20V60z" fill={main} {...outline} />
    <path id={id} d="M54 60v30l34-22V40z" fill={shade} {...outline} />
    <path d="M20 56v12" {...shine} />
  </>
);

const DRAWINGS = {
  tomato: (id) => (
    <>
      <Body id={id} main="#e8402a" shade="#b92317" d="M50 31c-10-8-36-5-36 22 0 22 16 36 36 36s36-14 36-36c0-27-26-30-36-22z" />
      <path d="M24 50c1-6 4-9 8-11" {...shine} />
      <path d="M50 34c-6 6-14 7-20 4 5-2 7-6 8-10-4-2-8-2-11 0 4-6 14-8 21-3l-1-13 7 1-1 12c7-5 16-3 20 3-4-2-8-2-11 0 1 4 4 8 8 10-6 3-14 2-20-4z" fill={LEAF} {...outline} />
    </>
  ),
  onion: (id) => (
    <>
      <Body id={id} main="#c93b7c" shade="#932257" d="M50 26c2 12 36 14 36 38 0 16-15 23-36 23s-36-7-36-23c0-24 34-26 36-38z" />
      <path d="M50 30c-14 14-18 34-12 54M50 30c14 14 18 34 12 54M50 30v56" fill="none" stroke="#f6b8d3" strokeWidth="2.500" opacity=".75" />
      <path d="M44 28c2-6 0-12-4-18M50 28V8M56 28c-2-6 0-11 5-16" fill="none" {...outline} />
      <path d="M40 87c4 4 5 6 5 8M50 88v8M60 87c-4 4-5 6-5 8" fill="none" {...outline} strokeWidth="2" />
    </>
  ),
  potato: (id) => (
    <>
      <Body id={id} main="#d8a25a" shade="#ad7836" d="M20 40c10-20 36-24 54-12 16 11 16 32 4 44-14 15-42 16-56 4-11-9-9-24-2-36z" />
      <path d="M28 42c4-7 9-10 15-11" {...shine} />
      {[[40, 50], [60, 42], [66, 62], [46, 70], [30, 62], [74, 50]].map(([x, y]) => (
        <path key={x} d={`M${x - 3} ${y}c2 2 4 2 6 0`} {...vein} />
      ))}
    </>
  ),
  brinjal: (id) => (
    <>
      <Body id={id} main="#6b2a8c" shade="#451463" d="M62 30c16 4 24 20 18 37-6 18-26 26-43 20C20 81 13 66 20 54c7-11 18-11 26-17 5-4 9-8 16-7z" />
      <path d="M28 62c4-6 9-8 15-10" {...shine} />
      <path d="M52 30c4-8 14-10 22-6 6 3 11 9 12 17-5-3-9-3-12 1-3-5-8-7-13-5-3-3-6-5-9-7z" fill={LEAF} {...outline} />
      <path d="M72 24c0-7 4-12 10-14" fill="none" stroke={LEAF_DARK} strokeWidth="5" strokeLinecap="round" />
      <path d="M72 24c0-7 4-12 10-14" fill="none" stroke={LEAF} strokeWidth="2.500" strokeLinecap="round" />
    </>
  ),
  cauliflower: (id) => (
    <>
      <path d="M50 92C26 92 8 74 10 46c12 2 20 10 24 20 2-14 6-20 16-26 10 6 14 12 16 26 4-10 12-18 24-20 2 28-16 46-40 46z" fill={LEAF} {...outline} />
      <Body id={id} main="#fff8e3" shade="#e6d6ab" d="M26 60c-8-3-8-15 1-17-2-9 7-15 14-11 4-8 16-8 20 0 8-4 16 3 14 11 9 3 8 14 0 17-3 9-14 11-21 6-8 6-24 4-28-6z" />
      <path d="M36 46c3-4 8-4 10 0M54 42c3-4 8-4 10 0M44 58c3-4 8-4 10 0" {...vein} />
      <path d="M50 92C36 88 22 78 18 58c10 4 18 12 32 24 14-12 22-20 32-24-4 20-18 30-32 34z" fill={LEAF_DARK} {...outline} />
      <path d="M50 88V74" {...vein} stroke="#fff" />
    </>
  ),
  cabbage: (id) => (
    <>
      <Body id={id} main="#8fd05a" shade="#5da637" d="M50 14c22 0 38 16 38 38S72 90 50 90 12 74 12 52s16-38 38-38z" />
      <path d="M18 40c16 0 28 10 32 26M82 38c-16 0-28 12-32 28M50 90V46M30 24c12 4 18 12 20 22M70 24c-12 4-18 12-20 22" fill="none" {...outline} strokeWidth="2.500" />
      <path d="M50 66c-10-2-20 2-27 10M50 66c10-2 20 2 27 10M50 80c-6-1-10 0-14 4M50 80c6-1 10 0 14 4" fill="none" stroke="#e6fbcf" strokeWidth="2.500" strokeLinecap="round" />
    </>
  ),
  beetroot: (id) => (
    <>
      <path d="M46 42C36 30 24 26 22 10c14 0 24 10 28 26C52 20 60 8 74 6c2 14-8 26-22 36z" fill={LEAF} {...outline} />
      <path d="M46 40c-6-10-12-18-18-24M52 40c4-12 10-20 16-26" fill="none" stroke="#c42763" strokeWidth="4" strokeLinecap="round" />
      <Body id={id} main="#a81f57" shade="#75103a" d="M50 40c22-2 34 8 32 24-2 14-18 20-26 24-3 2-3 6-6 9-3-3-3-7-6-9-8-4-24-10-26-24-2-16 10-26 32-24z" />
      <path d="M26 58c2-5 6-7 10-8" {...shine} />
      <path d="M32 70c6 4 12 4 16 3M56 78c4-1 8-3 10-5" {...vein} />
    </>
  ),
  carrot: (id) => (
    <>
      <path d="M60 36c-6-10-4-20 2-28 4 6 6 12 4 20 6-8 14-12 24-10-2 10-8 16-18 18 8 0 14 2 18 8-8 6-18 6-26 0z" fill={LEAF} {...outline} />
      <Body id={id} main="#f47a20" shade="#c65410" d="M68 34c8 8 6 18-2 26L22 92c-5 3-12-4-9-9l32-44c6-9 16-12 23-5z" />
      <path d="M44 46l8 8M34 60l6 6M56 60l6 4M26 74l5 4" {...vein} />
      <path d="M42 54 30 70" {...shine} />
    </>
  ),
  okra: (id) => (
    <>
      <g transform="rotate(16 50 50)">
        <path d="M58 24c10 18 10 44-2 70-10-22-14-48-8-70z" fill="#4c9f35" {...outline} />
        <path d="M46 25c2-8 12-8 14 0l2 6c-6 3-12 3-18 0z" fill={LEAF_DARK} {...outline} />
        <path d="M53 34c2 16 3 32 2 48" {...vein} />
      </g>
      <g transform="rotate(-22 50 50)">
        <Body id={id} main="#7cc04a" shade="#4c9f35" d="M54 20c12 20 12 50-4 76-12-24-16-54-8-76z" />
        <path d="M40 21c2-9 14-9 16 0l2 7c-7 3-14 3-20 0z" fill={LEAF} {...outline} />
        <path d="M48 32c1 18 2 36 2 52" {...vein} />
        <path d="M48 14V6" fill="none" stroke={LEAF_DARK} strokeWidth="5" strokeLinecap="round" />
      </g>
    </>
  ),
  gourd: (id) => (
    <>
      <Body id={id} main="#a5d86a" shade="#6fae3d" d="M64 14c8 0 14 7 13 16-1 10-6 14-7 24-2 20-12 38-30 38S14 78 18 62c5-18 24-18 32-30 4-7 6-18 14-18z" />
      <path d="M28 66c3-8 9-11 15-15" {...shine} />
      <path d="M66 16c0-6 4-10 10-10" fill="none" stroke={LEAF_DARK} strokeWidth="5" strokeLinecap="round" />
      <path d="M44 74l3 3M56 62l3 3M58 44l3 2M34 80l3 2" {...vein} />
    </>
  ),
  peas: (id) => (
    <>
      <Body id={id} main="#56b04a" shade="#2f8a35" d="M8 40c20-2 34 22 52 24 14 2 24-4 32-14-2 26-22 40-44 34C26 78 10 60 8 40z" />
      <path d="M16 48c16 0 28 24 46 26 8 1 16-1 22-6-8 12-22 16-36 12C32 74 20 62 16 48z" fill="#d8f5b0" {...outline} strokeWidth="2.500" />
      {[[29, 59, 5.5], [41, 68, 7], [56, 74, 7], [70, 74, 5.5]].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} fill="#7ed957" {...outline} strokeWidth="2.500" />
      ))}
      <path d="M8 40c-2-6-2-10 0-14M92 50c2-4 4-8 3-12" fill="none" {...outline} />
    </>
  ),
  chilli: (id) => (
    <>
      <g transform="translate(6 -4) rotate(24 50 50)">
        <path d="M44 24c14 6 18 36-2 66-2 3-6 1-5-3 4-22-2-40-4-54-1-8 5-12 11-9z" fill="#b92317" {...outline} />
      </g>
      <g transform="rotate(-14 50 50)">
        <Body id={id} main="#e8402a" shade="#b92317" d="M58 24c16 8 16 42-10 68-3 3-7 0-5-4 10-20 4-38 3-52-1-9 5-15 12-12z" />
        <path d="M56 36c2 12 1 24-3 34" {...shine} />
        <path d="M44 32c0-10 14-14 21-4l2 6c-7-3-15-3-23-2z" fill={LEAF} {...outline} />
        <path d="M56 22c0-6 2-10 7-14" fill="none" stroke={LEAF_DARK} strokeWidth="5" strokeLinecap="round" />
      </g>
    </>
  ),
  greenchilli: (id) => (
    <g transform="rotate(-14 50 50)">
      <Body id={id} main="#58b947" shade="#2f8a35" d="M58 24c16 8 16 42-10 68-3 3-7 0-5-4 10-20 4-38 3-52-1-9 5-15 12-12z" />
      <path d="M56 36c2 12 1 24-3 34" {...shine} />
      <path d="M44 32c0-10 14-14 21-4l2 6c-7-3-15-3-23-2z" fill={LEAF_DARK} {...outline} />
      <path d="M56 22c0-6 2-10 7-14" fill="none" stroke={LEAF_DARK} strokeWidth="5" strokeLinecap="round" />
    </g>
  ),
  corn: (id) => (
    <>
      <Body id={id} main="#ffcf33" shade="#e0a012" d="M50 8c14 6 20 26 18 48-1 16-8 30-18 34-10-4-17-18-18-34C30 34 36 14 50 8z" />
      <path d="M41 20c6 3 12 3 18 0M36 32c9 4 19 4 28 0M34 44c10 4 22 4 32 0M34 56c10 4 22 4 32 0M44 12v60M56 12v60" {...vein} />
      <path d="M18 44c16 4 28 22 32 50C32 92 18 72 18 44z" fill={LEAF} {...outline} />
      <path d="M82 44c-16 4-28 22-32 50 18-2 32-22 32-50z" fill={LEAF_DARK} {...outline} />
    </>
  ),
  drumstick: () => (
    <>
      {[-20, 2, 24].map((turn, index) => (
        <g key={turn} transform={`rotate(${turn} 50 90)`}>
          <path d="M46 8c4-2 7 0 8 4 3 28 3 54 0 78-2 4-7 4-9 0-3-26-3-54 1-82z" fill={index === 1 ? '#6fae3d' : '#4c9f35'} {...outline} />
          <path d="M50 22v8M50 40v8M50 58v8" {...vein} />
        </g>
      ))}
      <path d="M30 70c12 6 28 6 40 0l2 9c-14 6-30 6-44 0z" fill="#f0b429" {...outline} />
    </>
  ),
  garlic: (id) => (
    <>
      <Body id={id} main="#fff6ee" shade="#e3cfd6" d="M46 12h8c0 16 8 20 18 28 18 14 14 46-22 46S10 54 28 40c10-8 18-12 18-28z" />
      <path d="M50 30c-10 16-14 34-8 54M50 30c10 16 14 34 8 54" fill="none" stroke="#c98db0" strokeWidth="2.500" strokeLinecap="round" />
      <path d="M42 86c2 3 4 5 4 8M50 87v8M58 86c-2 3-4 5-4 8" fill="none" {...outline} strokeWidth="2" />
    </>
  ),
  ginger: (id) => (
    <>
      <Body id={id} main="#e0b06a" shade="#b98247" d="M14 58c-4-10 4-20 14-17 2-12 16-18 24-9 4-10 20-12 24-1 12-3 18 10 11 18 6 10-2 20-13 17-2 12-16 16-24 8-8 10-22 6-23-4-6 0-12-5-13-12z" />
      <path d="M28 46c4 2 6 6 6 11M52 34c3 4 4 9 2 14M74 34c-2 5-1 9 2 13M50 68c-2-4-1-8 2-11" {...vein} />
    </>
  ),
  coconut: (id) => (
    <>
      <Body id={id} main="#8a5a34" shade="#5f3a1d" d="M46 16c22 0 34 16 34 36S66 90 44 90 10 74 10 54s14-38 36-38z" />
      <path d="M24 34c8-6 14-8 22-8M18 50c10-8 20-12 34-12M18 66c12-8 26-12 42-12M28 80c10-5 22-8 34-8" {...vein} />
      <path d="M58 46c18-6 34 4 34 20S78 92 62 90 42 78 44 64c1-9 6-15 14-18z" fill="#8a5a34" {...outline} />
      <path d="M60 52c14-5 26 3 26 14S76 85 64 84 48 75 50 64c1-6 4-10 10-12z" fill="#fff" {...outline} strokeWidth="2.500" />
      <path d="M63 60c8-3 15 1 15 8s-6 10-13 9-8-6-7-10c0-4 2-6 5-7z" fill="#dff1f4" />
    </>
  ),
  eggs: (id) => (
    <>
      <path d="M66 32c10 0 18 14 18 26S76 78 66 78 48 70 48 58s8-26 18-26z" fill="#ffe2c4" {...outline} />
      <Body id={id} main="#fff4e6" shade="#eac9a6" d="M38 26c12 0 21 16 21 30S50 80 38 80 17 70 17 56s9-30 21-30z" />
      <path d="M26 52c1-7 4-11 8-14" {...shine} />
      <path d="M10 66c10 8 70 8 80 0-2 16-12 24-22 25H32C22 90 12 82 10 66z" fill="#d9a566" {...outline} />
      <path d="M24 76l6 12M40 78l4 12M60 78l-4 12M76 76l-6 12" {...vein} />
    </>
  ),
  milk: (id) => (
    <>
      <path d="M32 26C24 8 76 8 68 26" fill="none" {...outline} strokeWidth="4" />
      <Body id={id} main="#e3eaf0" shade="#a9b8c6" d="M36 26h28v12c12 4 18 12 18 24v20c0 6-4 9-9 9H27c-5 0-9-3-9-9V62c0-12 6-20 18-24z" />
      <rect x="31" y="18" width="38" height="11" rx="5" fill="#fff" {...outline} />
      <path d="M28 60v18" {...shine} />
      <path d="M18 64c22 6 42 6 64 0M18 78c22 6 42 6 64 0" {...vein} />
    </>
  ),
  curd: (id) => (
    <>
      <ellipse cx="50" cy="32" rx="30" ry="9" fill="#fff" {...outline} />
      <Body id={id} main="#cf6a3c" shade="#9c4320" d="M20 32c2 12 10 9 60 0 2 10 10 16 10 30 0 18-18 28-40 28S10 80 10 62c0-14 8-20 10-30z" />
      <path d="M20 32c0 8 14 11 30 11s30-3 30-11" fill="none" {...outline} />
      <path d="M12 60l8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6 6-5" fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
    </>
  ),
  oil: (id) => (
    <>
      <Body id={id} main="#ffc42e" shade="#d99310" d="M40 26h20c0 10 14 12 14 26v32c0 5-3 7-7 7H33c-4 0-7-2-7-7V52c0-14 14-16 14-26z" />
      <rect x="38" y="10" width="24" height="16" rx="4" fill="#d8372a" {...outline} />
      <rect x="32" y="54" width="36" height="22" rx="4" fill="#fff" {...outline} />
      <path d="M50 57c5 6 6 9 6 11a6 6 0 0 1-12 0c0-2 1-5 6-11z" fill="#d99310" />
    </>
  ),
  tealeaf: (id) => (
    <>
      <Body id={id} main="#2f9e4f" shade="#1c7438" d="M48 90C16 84 8 52 14 22c28 4 44 28 34 68z" />
      <path d="M50 90c-8-40 12-66 40-70 6 32-10 62-40 70z" fill="#56b04a" {...outline} />
      <path d="M22 32c12 14 20 32 26 56M82 30C68 44 56 62 50 88" {...vein} />
      <path d="M49 88v8" fill="none" {...outline} strokeWidth="4" />
    </>
  ),
  sugarcane: () => (
    <>
      {[[30, -10], [50, 0], [70, 10]].map(([x, turn], index) => (
        <g key={x} transform={`rotate(${turn} 50 96)`}>
          <rect x={x - 7} y="22" width="14" height="70" rx="3" fill={index === 1 ? '#c7a13a' : '#9fae3b'} {...outline} />
          <path d={`M${x - 7} 40h14M${x - 7} 58h14M${x - 7} 76h14`} fill="none" {...outline} strokeWidth="2.500" />
          <path d={`M${x} 22C${x - 4} 12 ${x - 12} 8 ${x - 18} 10M${x} 22c2-10 8-14 16-14`} fill="none" stroke={LEAF} strokeWidth="5" strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  cotton: (id) => (
    <>
      <path d="M50 96V66" fill="none" stroke={LEAF_DARK} strokeWidth="5" strokeLinecap="round" />
      <path d="M50 78C30 80 16 66 14 48c14 2 28 10 36 30 8-20 22-28 36-30-2 18-16 32-36 30z" fill="#a4744a" {...outline} />
      <Body id={id} main="#ffffff" shade="#dfe3ee" d="M28 58c-14-2-16-20-4-25-1-13 15-19 24-10 9-9 25-3 24 10 12 5 10 23-4 25-5 10-15 11-20 5-5 6-15 5-20-5z" />
      <path d="M36 40c4-4 9-4 12 0M54 44c3-4 8-4 11 0" {...vein} />
    </>
  ),
  mango: (id) => (
    <>
      <Body id={id} main="#ffb21f" shade="#e8702a" d="M58 24c22 2 34 24 26 44C76 86 54 92 34 84 14 76 10 56 20 46c10-9 20-6 26-13 3-5 6-9 12-9z" />
      <path d="M28 58c4-6 9-7 14-9" {...shine} />
      <path d="M58 24c0-6 2-10 6-14" fill="none" stroke={LEAF_DARK} strokeWidth="5" strokeLinecap="round" />
      <path d="M60 18c8-10 20-10 28-4-6 9-18 12-28 4z" fill={LEAF} {...outline} />
    </>
  ),
  banana: (id) => (
    <>
      <path d="M26 14c-10 26-2 58 34 72 10 3 18 2 26-2-30-8-46-34-46-70z" fill="#e0a012" {...outline} />
      <Body id={id} main="#ffd83d" shade="#e8b21a" d="M38 12c-4 28 10 54 44 58 6 0 10-2 12-6-26-6-40-26-42-52z" />
      <path d="M26 14c4-6 20-8 26-2" fill="none" stroke={LEAF_DARK} strokeWidth="5" strokeLinecap="round" />
      <path d="M50 38c6 12 14 20 26 25" {...shine} />
    </>
  ),
  apple: (id) => (
    <>
      <Body id={id} main="#e23b3b" shade="#a81f2a" d="M50 34c-8-8-36-8-36 20 0 22 16 38 26 38 5 0 6-2 10-2s5 2 10 2c10 0 26-16 26-38 0-28-28-28-36-20z" />
      <path d="M24 54c0-7 3-11 8-13" {...shine} />
      <path d="M50 34c-1-10 1-16 6-22" fill="none" stroke={LEAF_DARK} strokeWidth="5" strokeLinecap="round" />
      <path d="M54 24c6-10 18-12 26-8-4 10-16 14-26 8z" fill={LEAF} {...outline} />
    </>
  ),
  lemon: (id) => (
    <>
      <Body id={id} main="#ffe04a" shade="#e0b012" d="M18 34c12-14 36-20 52-8 6 4 12 4 16 10 2 5-2 8-2 14 0 22-20 38-42 34-8-1-12 4-18 1-6-4-3-10-6-16-5-11-7-25 0-35z" />
      <path d="M28 44c4-7 10-10 16-11" {...shine} />
      <path d="M44 60l2 2M60 46l2 2M62 66l2 2M40 74l2 2" {...vein} />
    </>
  ),
  capsicum: (id) => (
    <>
      <Body id={id} main="#4fb04a" shade="#2f8a35" d="M50 34c8-8 36-8 36 16 0 22-10 42-24 42-6 0-7-4-12-4s-6 4-12 4c-14 0-24-20-24-42 0-24 28-24 36-16z" />
      <path d="M36 38c-6 14-4 36 4 48M64 38c6 14 4 36-4 48" {...vein} />
      <path d="M23 50c0-5 3-8 6-9" {...shine} />
      <path d="M40 32c4-6 16-6 20 0-6 5-14 5-20 0z" fill={LEAF_DARK} {...outline} />
      <path d="M50 28c0-8 3-13 9-16" fill="none" stroke={LEAF_DARK} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  cucumber: (id) => (
    <>
      <Body id={id} main="#5fb648" shade="#357f2e" d="M80 12c10 4 12 14 6 24L44 84c-8 9-22 10-29 3s-6-20 3-28L64 16c4-4 10-6 16-4z" />
      <path d="M72 24 28 70M80 32 40 78" fill="none" stroke="#c9f0a8" strokeWidth="2.500" strokeLinecap="round" strokeDasharray="9 8" />
      <path d="M82 12c2-4 6-7 10-6" fill="none" stroke={LEAF_DARK} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  radish: (id) => (
    <>
      <path d="M60 36c-6-10-4-20 2-28 4 6 6 12 4 20 6-8 14-12 24-10-2 10-8 16-18 18 8 0 14 2 18 8-8 6-18 6-26 0z" fill={LEAF} {...outline} />
      <Body id={id} main="#ffffff" shade="#dccfe3" d="M68 34c8 8 6 18-2 26L22 92c-5 3-12-4-9-9l32-44c6-9 16-12 23-5z" />
      <path d="M44 46l7 7M34 60l5 5M56 60l6 4" {...vein} />
    </>
  ),
  pumpkin: (id) => (
    <>
      <Body id={id} main="#f59a2b" shade="#cf6c12" d="M50 30c8-6 40-6 40 28 0 22-16 32-28 32-5 0-7-2-12-2s-7 2-12 2c-12 0-28-10-28-32 0-34 32-34 40-28z" />
      <path d="M50 30c-14 12-14 44 0 58M50 30c14 12 14 44 0 58M36 28C20 42 20 74 34 88M64 28c16 14 16 46 2 60" {...vein} />
      <path d="M50 32c-2-8 0-14 8-20" fill="none" {...outline} strokeWidth="9" />
      <path d="M50 32c-2-8 0-14 8-20" fill="none" stroke={LEAF} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  crate: (id) => (
    <>
      <circle cx="34" cy="40" r="14" fill="#e8402a" {...outline} />
      <circle cx="66" cy="40" r="14" fill="#ffb21f" {...outline} />
      <circle cx="50" cy="32" r="14" fill="#7cc04a" {...outline} />
      <Body id={id} main="#d9a566" shade="#b98247" d="M12 48h76l-5 40H17z" />
      <path d="M14 61h72M16 75h68M34 48l2 40M66 48l-2 40" {...vein} />
    </>
  ),
  spinach: (id) => bunch(id, { main: '#37a34d', shade: '#227a3a' }),
  methi: (id) => bunch(id, { main: '#6fbf3f', shade: '#469a30' }, true),
  coriander: (id) => bunch(id, { main: '#58b947', shade: '#2f8a35' }, true),
  curryleaf: (id) => bunch(id, { main: '#2a8a4a', shade: '#176335' }, true),
  bayleaf: (id) => bunch(id, { main: '#8f9f4a', shade: '#6b7a30' }),
  honey: (id) => jar(id, { main: '#f59a1b', shade: '#c96f0a' }),
  ghee: (id) => jar(id, { main: '#ffd75e', shade: '#e3ad28' }),
  paneer: (id) => block(id, { main: '#fbf5e6', shade: '#e5d8b8' }),
  butter: (id) => block(id, { main: '#ffe07a', shade: '#efbf3c' }),
  cheese: (id) => block(id, { main: '#ffc642', shade: '#e89d18' }),
  wheat: (id) => sack(id, { main: '#eeb95a', shade: '#c98a2c', dots: '#9a6318' }),
  rice: (id) => sack(id, { main: '#ffffff', shade: '#dcdce8', dots: '#b9b5cc' }),
  barley: (id) => sack(id, { main: '#e2c98a', shade: '#bb9a52', dots: '#8d6d2c' }),
  soybean: (id) => sack(id, { main: '#f2dd9c', shade: '#cfae5c', dots: '#a9853a' }),
  millet: (id) => sack(id, { main: '#cfc79a', shade: '#a39a68', dots: '#7a7244' }),
  jowar: (id) => sack(id, { main: '#f6ead0', shade: '#d6c194', dots: '#a88a5a' }),
  oats: (id) => sack(id, { main: '#f1e0bd', shade: '#cfb481', dots: '#b08c50' }),
  lentils: (id) => sack(id, { main: '#ff9d3d', shade: '#d96f16', dots: '#b9520a' }),
  greengram: (id) => sack(id, { main: '#8fb83e', shade: '#64902a', dots: '#3f6316' }),
  chickpea: (id) => sack(id, { main: '#eccb8c', shade: '#c79a52', dots: '#96692a' }),
  kidneybean: (id) => sack(id, { main: '#a8323a', shade: '#7a1c28', dots: '#5a0f1a' }),
  peanuts: (id) => sack(id, { main: '#d8965a', shade: '#ab6a34', dots: '#7d4418' }),
  flour: (id) => sack(id, { main: '#fdf6e8', shade: '#ddceb0' }),
  sugar: (id) => sack(id, { main: '#ffffff', shade: '#dbe4ee', dots: '#c3cfdd' }),
  salt: (id) => sack(id, { main: '#fafcff', shade: '#cfd8e6' }),
  coffee: (id) => sack(id, { main: '#7b4524', shade: '#532a12', dots: '#35180a' }),
  turmeric: (id) => bowl(id, { main: '#ffb400', shade: '#dd8300' }),
  chillipowder: (id) => bowl(id, { main: '#dc2f1c', shade: '#a51b10' }),
  corianderpowder: (id) => bowl(id, { main: '#b59a55', shade: '#8a7134' }),
  gingerpowder: (id) => bowl(id, { main: '#ecd3a0', shade: '#c6a566' }),
  mustardpowder: (id) => bowl(id, { main: '#e3b62c', shade: '#b68814' }),
  hing: (id) => bowl(id, { main: '#f3dd9f', shade: '#d0ac58', dots: '#b98a30' }),
  cumin: (id) => bowl(id, { main: '#a9834d', shade: '#7c5a2b', dots: '#50360f' }),
  mustardseed: (id) => bowl(id, { main: '#5a3a2a', shade: '#3a2118', dots: '#a06a3c' }),
  pepper: (id) => bowl(id, { main: '#4a4148', shade: '#2c242b', dots: '#8a7d86' }),
  cloves: (id) => bowl(id, { main: '#7a4326', shade: '#522713', dots: '#33150a' }),
  cardamom: (id) => bowl(id, { main: '#a8cf74', shade: '#77a344', dots: '#527a26' }),
  tamarind: (id) => bowl(id, { main: '#7b3b1f', shade: '#54230f', dots: '#a8623c' }),
  masala: (id) => bowl(id, { main: '#b5562a', shade: '#853812', dots: '#5c2208' }),
} satisfies Record<string, (id: string) => ReactNode>;

export type ArtKey = keyof typeof DRAWINGS;

export default function Produce({ art, className, title }: { art: ArtKey; className?: string; title?: string }) {
  const id = `art${useId().replace(/\W/g, '')}`;
  return (
    <svg viewBox="0 0 100 100" className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      {DRAWINGS[art](id)}
    </svg>
  );
}
