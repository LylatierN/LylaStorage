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

/** A week of classes, with one being slotted into place. */
export function MyTableArt() {
  const ink = "#0f172a";
  const rows = [
    { day: "MON", color: "#ffc64b", blocks: [[0, 2], [3, 2]] },
    { day: "TUE", color: "#f254ff", blocks: [[1, 3]] },
    { day: "WED", color: "#20dc29", blocks: [[0, 1]] },
    { day: "THU", color: "#ff904b", blocks: [[2, 3]] },
    { day: "FRI", color: "#bb41fc", blocks: [[0, 2], [4, 1]] },
  ];
  return (
    <svg viewBox="0 0 640 400" aria-hidden="true">
      <circle cx="340" cy="310" r="250" fill="#2ba9ea" />
      <g transform="rotate(-4 320 220)">
        <rect x="70" y="54" width="510" height="390" rx="18" fill="#0b6fa6" />
        <rect x="56" y="40" width="510" height="390" rx="18" fill={ink} />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect x={151 + i * 80} y="58" width="2" height="350" fill="#334155" />
            <text x={160 + i * 80} y="80" className="font-display" fontSize="16" fontWeight="500" fill="#94a3b8">{9 + i}:00</text>
          </g>
        ))}
        {rows.map(({ day, color, blocks }, r) => (
          <g key={day} transform={`translate(0 ${94 + r * 62})`}>
            <rect x="74" width="70" height="54" rx="8" fill={color} />
            <text x="109" y="33" textAnchor="middle" className="font-display" fontSize="18" fontWeight="600" fill={ink}>{day}</text>
            {blocks.map(([start, span]) => (
              <g key={start} transform={`translate(${155 + start * 80} 0)`}>
                <rect width={span * 80 - 6} height="54" rx="8" fill={color} />
                <rect x="12" y="15" width={span * 80 - 40} height="8" rx="4" fill={ink} />
                <rect x="12" y="32" width={span * 40 - 14} height="7" rx="3.5" fill={ink} opacity=".45" />
              </g>
            ))}
          </g>
        ))}
        <rect x="316" y="219" width="232" height="52" rx="8" fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="7 6" />
      </g>
      <g className="moves">
        <g transform="rotate(5 470 200)">
          <rect x="352" y="186" width="234" height="54" rx="8" fill="#0b8a14" />
          <rect x="346" y="178" width="234" height="54" rx="8" fill="#20dc29" />
          <rect x="360" y="193" width="150" height="8" rx="4" fill={ink} />
          <rect x="360" y="210" width="90" height="7" rx="3.5" fill={ink} opacity=".45" />
        </g>
      </g>
    </svg>
  );
}

/** A wall calendar with one date circled and a term marked across it. */
export function CalendarArt() {
  const ink = "#08291e";
  const bars = [
    { x: 1, y: 0, span: 4, color: "#ffd966" },
    { x: 0, y: 2, span: 3, color: "#ff9d8c" },
    { x: 4, y: 2, span: 2, color: "#c9adff" },
  ];
  return (
    <svg viewBox="0 0 640 400" aria-hidden="true">
      <circle cx="320" cy="310" r="250" fill="#4cc48b" />
      <g className="moves">
        <g transform="rotate(4 320 230)">
          <rect x="112" y="62" width="440" height="380" rx="20" fill="#00664f" />
          <rect x="98" y="48" width="440" height="380" rx="20" fill="#ffffff" />
          <path d="M98 116V68a20 20 0 0 1 20-20h400a20 20 0 0 1 20 20v48Z" fill="#00664f" />
          <text x="318" y="94" textAnchor="middle" className="font-display" fontSize="32" fontWeight="600" fill="#ffffff">มิถุนายน</text>
          {[180, 318, 456].map((x) => <rect key={x} x={x - 6} y="28" width="12" height="38" rx="6" fill={ink} />)}
          {Array.from({ length: 28 }, (_, i) => (
            <text key={i} x={134 + (i % 7) * 61} y={156 + Math.floor(i / 7) * 74} textAnchor="middle" className="font-display" fontSize="20" fontWeight="500" fill={ink}>{i + 1}</text>
          ))}
          {bars.map(({ x, y, span, color }) => (
            <rect key={`${x}-${y}`} x={110 + x * 61} y={168 + y * 74} width={span * 61 - 12} height="20" rx="6" fill={color} />
          ))}
          <circle cx="317" cy="223" r="25" fill="none" stroke="#e5482d" strokeWidth="5" />
        </g>
      </g>
    </svg>
  );
}

/** A phone that has just scanned a student's QR code. */
export function CheckInArt() {
  const navy = "#14213d";
  const qr = qrcode(0, "M");
  qr.addData("https://lyla-storage.vercel.app/lmtcheckin");
  qr.make();
  const count = qr.getModuleCount();
  let path = "";
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.isDark(r, c)) path += `M${c} ${r}h1v1h-1z`;
    }
  }
  return (
    <svg viewBox="0 0 640 400" aria-hidden="true">
      <circle cx="340" cy="310" r="250" fill="#4455bd" />
      <g transform="rotate(-6 210 220)">
        <rect x="82" y="92" width="230" height="270" rx="20" fill={navy} />
        <rect x="70" y="80" width="230" height="270" rx="20" fill="#ffffff" />
        <path d={path} fill={navy} shapeRendering="crispEdges" transform={`translate(95 104) scale(${180 / count})`} />
        <text x="185" y="326" textAnchor="middle" className="font-display" fontSize="30" fontWeight="600" fill={navy}>Mali</text>
      </g>
      <g className="moves">
        <g transform="rotate(7 440 220)">
          <rect x="342" y="36" width="220" height="400" rx="32" fill={navy} />
          <path d="M412 92v-14a10 10 0 0 1 10-10h14M468 68h14a10 10 0 0 1 10 10v14M492 124v14a10 10 0 0 1-10 10h-14M436 148h-14a10 10 0 0 1-10-10v-14" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
          <rect x="352" y="176" width="200" height="250" fill="#0f7a3d" />
          <circle cx="452" cy="238" r="38" fill="#ffffff" />
          <path d="m434 239 13 13 24-27" fill="none" stroke="#0f7a3d" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          <text x="452" y="318" textAnchor="middle" className="font-display" fontSize="28" fontWeight="600" fill="#ffffff">เช็กอินสำเร็จ</text>
        </g>
      </g>
    </svg>
  );
}
