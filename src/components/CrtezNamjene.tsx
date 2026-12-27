// Mali crtezi za namjene iz lib/namjene.ts. Na svakom je ista guma, samo drugacije iskoristena.

// Guma gledana sprijeda
function Guma({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} className="c-sara" strokeWidth={r * 0.16} strokeDasharray={`${r * 0.24} ${r * 0.09}`} />
      <circle cx={x} cy={y} r={r * 0.73} className="c-guma" strokeWidth={r * 0.46} />
      <circle cx={x} cy={y} r={r * 0.7} className="c-linija" />
    </>
  );
}

// Guma polozena na zemlju. "sredina" je ono sto viri iz nje.
function Polozena({ x, y, r, sredina }: { x: number; y: number; r: number; sredina?: React.ReactNode }) {
  const v = r * 0.42;
  return (
    <>
      <path d={`M${x - r} ${y} v${v} a${r} ${r * 0.36} 0 0 0 ${r * 2} 0 v${-v} z`} className="c-puno" />
      {[-0.78, -0.47, -0.16, 0.16, 0.47, 0.78].map((k) => (
        <path key={k} d={`M${x + r * k} ${y + r * 0.36 * Math.sqrt(1 - k * k) + 3} v${v - 5}`} className="c-linija" />
      ))}
      <ellipse cx={x} cy={y} rx={r} ry={r * 0.36} className="c-bok" />
      <ellipse cx={x} cy={y} rx={r * 0.6} ry={r * 0.2} className="c-rupa" />
      {sredina}
    </>
  );
}

const crtezi: Record<string, React.ReactNode> = {
  Saksija: (
    <Polozena x={80} y={86} r={52} sredina={
      <>
        <ellipse cx="80" cy="86" rx="31" ry="10" className="c-zemlja" />
        <path d="M80 86 V34 M62 87 V54 M99 87 V50 M80 66 q-13 -2 -15 -14 M80 72 q13 -2 16 -13" className="c-stabljika" />
        {[[80, 26], [61, 47], [100, 43]].map(([x, y]) => (
          <g key={x}>
            {[0, 72, 144, 216, 288].map((ugao) => <circle key={ugao} cx={x} cy={y - 7} r="5.5" className="c-lava" transform={`rotate(${ugao} ${x} ${y})`} />)}
            <circle cx={x} cy={y} r="4" className="c-bijelo" />
          </g>
        ))}
      </>
    } />
  ),
  Ljuljačka: (
    <>
      <path d="M8 16 Q70 24 152 10" className="c-grana" />
      <path d="M66 20 L72 62 M96 18 L90 62" className="c-uze" />
      <Guma x={81} y={88} r={35} />
      <path d="M26 17 q-4 12 -14 13 q0 -12 14 -13 M130 14 q8 9 18 6 q-4 -10 -18 -6" className="c-lava" />
    </>
  ),
  'Zaštita u garaži': (
    <>
      <path d="M22 6 V128 M6 128 H154" className="c-crta" />
      <path d="M6 20 H22 M6 40 H22 M6 60 H22 M6 80 H22 M6 100 H22" className="c-crta tanka" />
      <path d="M43 20 V52" className="c-uze" />
      <rect x="24" y="52" width="24" height="60" rx="9" className="c-puno" />
      <path d="M28 64 h16 M28 76 h16 M28 88 h16 M28 100 h16" className="c-linija" />
      <path d="M154 58 H122 Q104 60 98 74 L62 80 Q52 82 52 94 V106 Q52 112 60 112 H154 Z" className="c-lava" />
      <path d="M154 66 H126 Q114 67 109 76 H154 Z" className="c-bijelo" />
      <circle cx="92" cy="112" r="15" className="c-puno" /><circle cx="92" cy="112" r="6" className="c-bijelo" />
    </>
  ),
  Trening: (
    <>
      <Polozena x={42} y={98} r={32} />
      <Polozena x={118} y={98} r={32} />
      <Polozena x={80} y={72} r={32} />
      <path d="M14 58 q20 -34 48 -8" className="c-skok" /><path d="M66 40 l-2 12 l-12 -3" className="c-skok" />
      <path d="M92 48 q24 -30 46 14" className="c-skok" /><path d="M141 50 l-2 13 l-12 -4" className="c-skok" />
    </>
  ),
  Reciklaža: (
    <>
      <Guma x={48} y={62} r={38} />
      <path d="M96 62 h24 m-9 -9 l9 9 l-9 9" className="c-skok" />
      {[[134, 34], [146, 46], [132, 52], [147, 64], [134, 70], [145, 82], [131, 88]].map(([x, y], i) => <rect key={y} x={x - 4} y={y - 4} width="8" height="8" rx="2" className={i % 3 ? 'c-puno' : 'c-lava'} transform={`rotate(${i * 25} ${x} ${y})`} />)}
      <path d="M6 128 H154" className="c-crta" /><path d="M16 120 H144" className="c-granule" />
    </>
  ),
};

export default function CrtezNamjene({ naziv }: { naziv: string }) {
  return <svg className="crtez-namjene" viewBox="0 0 160 136" aria-hidden="true">{crtezi[naziv]}</svg>;
}
