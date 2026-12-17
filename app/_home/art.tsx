import qrcode from "qrcode-generator";

// Illustrations for the home page cards. All decorative, so hidden from screen
// readers. Elements with class "moves" animate on hover (see home.css).

/** A sheet of paper being written on with a pencil. */
export function NotesArt() {
  const ink = "#2b2100";
  return (
    <svg viewBox="0 0 640 400" aria-hidden="true">
      <circle cx="400" cy="300" r="250" fill="#ffc21a" />
      <g transform="rotate(5 330 260)">
        <rect x="122" y="66" width="400" height="420" rx="14" fill="#e0a200" />
        <rect x="108" y="50" width="400" height="420" rx="14" fill="#fff6d1" />
      </g>
      <g transform="rotate(-5 310 260)">
        <rect x="112" y="56" width="400" height="420" rx="14" fill="#e0a200" />
        <rect x="98" y="42" width="400" height="420" rx="14" fill="#ffffff" />
        <g className="font-display" fill={ink}>
          <text x="136" y="112" fontSize="44" fontWeight="600">
            <tspan fill="#d9b545"># </tspan>Big ideas
          </text>
          <g fontSize="25" fontWeight="500">
            <text x="182" y="172" fill="#a08c4d" textDecoration="line-through">Learn to juggle</text>
            <text x="182" y="222">Build a tiny website</text>
            <text x="182" y="272">Water plants</text>
          </g>
        </g>
        <rect x="138" y="150" width="28" height="28" rx="7" fill="#ff7a59" />
        <path d="m145 164 6 7 10-13" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {[201, 251].map((y) => (
          <rect key={y} x="139.5" y={y} width="25" height="25" rx="6" fill="none" stroke={ink} strokeWidth="3" />
        ))}
        <path d="M138 318q16-16 32 0t32 0 32 0 32 0 32 0 32 0" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" />
      </g>
      <g className="moves">
        <g transform="translate(347 329) rotate(-42)">
          <path d="M0 0 44-21H262v42H44Z" fill="#c98f00" transform="translate(6 14)" opacity=".55" />
          <path d="M0 0 44-21v42Z" fill="#ffe2bd" />
          <path d="M0 0 15-7v14Z" fill={ink} />
          <path d="M44-21H222V-7H44Z" fill="#5b8cff" />
          <path d="M44-7H222V7H44Z" fill="#3565e0" />
          <path d="M44 7H222V21H44Z" fill="#2349ad" />
          <path d="M222-21h20v42h-20Z" fill="#d7dbe2" />
          <path d="M242-21h16a12 12 0 0 1 12 12V9a12 12 0 0 1-12 12h-16Z" fill="#ff7a59" />
        </g>
      </g>
    </svg>
  );
}

/** A real, scannable code that opens QR Maker. */
export function QRArt() {
  const qr = qrcode(0, "M");
  qr.addData("https://lyla-storage.vercel.app/qrmaker");
  qr.make();
  const count = qr.getModuleCount();
  let path = "";
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.isDark(r, c)) path += `M${c} ${r}h1v1h-1z`;
    }
  }
  return (
    <svg viewBox="0 0 480 340" aria-hidden="true">
      <circle cx="240" cy="260" r="200" fill="#ff7a59" />
      <g className="moves">
        <g transform="rotate(-8 240 180)">
          <rect x="112" y="44" width="280" height="280" rx="26" fill="#c9472a" />
          <rect x="100" y="30" width="280" height="280" rx="26" fill="#ffffff" />
          <path d={path} fill="#2a0f08" shapeRendering="crispEdges" transform={`translate(128 58) scale(${224 / count})`} />
        </g>
      </g>
    </svg>
  );
}

/** A lecture hall: the screen, its light, and the audience. */
export function OpenhouseArt() {
  const heads = [
    { x: 40, r: 30 }, { x: 118, r: 34 }, { x: 200, r: 29 },
    { x: 282, r: 34 }, { x: 362, r: 30 }, { x: 440, r: 34 },
  ];
  const teeth = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <svg viewBox="0 0 480 340" aria-hidden="true">
      <path d="M70 226h340l70 114H0Z" fill="#5a35bd" />
      <rect x="66" y="30" width="348" height="200" rx="10" fill="#1e0c55" />
      <rect x="78" y="42" width="324" height="176" rx="4" fill="#fff3d0" />
      <g className="moves">
        <g transform="translate(150 130)" fill="#ffb627">
          {teeth.map((a) => (
            <rect key={a} x="-10" y="-52" width="20" height="24" rx="4" transform={`rotate(${a})`} />
          ))}
          <circle r="38" />
          <circle r="16" fill="#fff3d0" />
        </g>
      </g>
      <g className="font-display" fill="#3b1d8f">
        <text x="222" y="120" fontSize="32" fontWeight="600">วิศวะ มก.</text>
        <text x="222" y="158" fontSize="23" fontWeight="500">Open House</text>
      </g>
      {heads.map(({ x, r }, i) => (
        <g key={x} fill={i % 2 ? "#1e0c55" : "#2a1270"}>
          <circle cx={x} cy={282} r={r} />
          <path d={`M${x - r * 1.5} 344q0-44 ${r * 1.5}-44t${r * 1.5} 44Z`} />
        </g>
      ))}
    </svg>
  );
}
