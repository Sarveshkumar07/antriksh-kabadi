const INK = '#10131F';
const s = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round', strokeLinecap: 'round' };

// Every product is a little drawn object so the store has no stock-photo feel
// and no image can ever 404 during review.
const shapes = {
  panel: (fg) => (
    <g>
      <rect x="22" y="62" width="156" height="76" fill={fg} {...s} />
      <path d="M74 62v76M126 62v76M22 100h156" fill="none" {...s} strokeWidth="3" />
      <path d="M100 138v34" {...s} strokeWidth="7" />
    </g>
  ),
  dish: (fg) => (
    <g>
      <path d="M32 100Q100 180 168 100Z" fill={fg} {...s} />
      <path d="M100 142v32M100 120l30-52" fill="none" {...s} />
      <circle cx="130" cy="66" r="8" fill={INK} />
    </g>
  ),
  helmet: (fg) => (
    <g>
      <circle cx="100" cy="98" r="62" fill={fg} {...s} />
      <path d="M56 90Q100 66 144 90L140 124Q100 142 60 124Z" fill={INK} />
      <path d="M68 92Q84 82 104 82" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".75" />
      <rect x="78" y="158" width="44" height="16" fill={fg} {...s} />
    </g>
  ),
  patch: (fg) => (
    <g>
      <circle cx="100" cy="100" r="68" fill={fg} {...s} />
      <circle cx="100" cy="100" r="54" fill="none" stroke={INK} strokeWidth="3" strokeDasharray="5 6" />
      <polygon points="100,58 109,86 138,86 115,103 124,131 100,114 76,131 85,103 62,86 91,86" fill={INK} />
    </g>
  ),
  bolt: (fg) => (
    <g>
      <polygon points="100,34 152,64 152,128 100,160 48,128 48,64" fill={fg} {...s} />
      <circle cx="100" cy="96" r="26" fill="#fff" {...s} />
    </g>
  ),
  wrench: (fg, bg) => (
    <g transform="rotate(-35 100 100)">
      <rect x="88" y="52" width="24" height="112" rx="8" fill={fg} {...s} />
      <circle cx="100" cy="52" r="28" fill={fg} {...s} />
      <rect x="91" y="18" width="18" height="34" fill={bg} stroke="none" />
    </g>
  ),
  tank: (fg) => (
    <g>
      <rect x="58" y="38" width="84" height="130" rx="42" fill={fg} {...s} />
      <path d="M58 82h84M58 124h84" fill="none" {...s} strokeWidth="3" />
      <rect x="88" y="22" width="24" height="18" fill={INK} />
    </g>
  ),
  capsule: (fg) => (
    <g>
      <path d="M82 40h36l34 112Q100 174 48 152Z" fill={fg} {...s} />
      <circle cx="100" cy="94" r="18" fill={INK} />
      <circle cx="100" cy="94" r="9" fill="#fff" />
      <path d="M58 126h84" fill="none" {...s} strokeWidth="3" />
    </g>
  ),
};

export default function ProductArt({ art, colors, title }) {
  const [bg, fg] = colors;
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={title} className="art">
      <rect width="200" height="200" fill={bg} />
      <path d="M0 170L170 0M0 200L200 0M30 200L200 30" stroke={INK} strokeOpacity=".07" strokeWidth="6" />
      <g className="art-obj">{(shapes[art] || shapes.bolt)(fg, bg)}</g>
    </svg>
  );
}
