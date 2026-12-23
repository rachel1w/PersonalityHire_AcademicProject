import React, { useMemo, useLayoutEffect, useRef, useState } from "react";
import { Avatar, CREW, NAVY } from "./avatar.jsx";

// ---------- line icons ----------
const P = {
  home: "M3 11.5 12 4l9 7.5M5.5 9.8V20h13V9.8M10 20v-5.5h4V20",
  explore: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm3.8-12.8-2.2 5.4-5.4 2.2 2.2-5.4 5.4-2.2Z",
  journey: "M4 6.5 9 4l6 2.5L20 4v13.5L15 20l-6-2.5L4 20V6.5ZM9 4v13.5M15 6.5V20",
  award: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm-3.5-1 -1.5 7 5-2.5 5 2.5-1.5-7",
  user: "M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm-8 9c.8-4 4-6.5 8-6.5s7.2 2.5 8 6.5",
  play: "M7 4.5v15l12-7.5-12-7.5Z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13.5V12l3 2",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  back: "M19 12H5m6-6-6 6 6 6",
  check: "m5 12.5 4.5 4.5L19 7",
  lock: "M6.5 10.5h11v10h-11zM8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5",
  share: "M8.6 13.5l6.8 4M15.4 6.5l-6.8 4M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm12 7a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  link: "M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1",
  edit: "M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Zm9.5-13.5 4 4",
  eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Zm9.5 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  eyeOff: "M3 3l18 18M10.6 5.6A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.7 3.4M6.6 6.6C4 8.3 2.5 12 2.5 12S6 18.5 12 18.5c1.8 0 3.4-.6 4.7-1.4M9.9 9.9a3 3 0 0 0 4.2 4.2",
  shuffle: "M3 7h3.5c5 0 6 10 11 10H21m0 0-3-3m3 3-3 3M3 17h3.5c1.6 0 2.7-1 3.6-2.4M21 7h-3.5c-1.6 0-2.7 1-3.6 2.4M21 7l-3-3m3 3-3 3",
  reset: "M4 4v5h5M4.6 14.5A8 8 0 1 0 6 7.5L4 9",
  close: "M6 6l12 12M18 6 6 18",
  sparkle: "M12 3c.6 4.8 2.2 6.4 7 7-4.8.6-6.4 2.2-7 7-.6-4.8-2.2-6.4-7-7 4.8-.6 6.4-2.2 7-7Z",
  chevron: "m9 5 7 7-7 7",
  plus: "M12 5v14M5 12h14",
  pause: "M8 5v14M16 5v14",
  flag: "M5 21V4m0 0h11l-2 4 2 4H5",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-4a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-4a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-5v-4.5m0-3.5h.01",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-9-9h18M12 3c2.5 2.6 3.5 5.6 3.5 9s-1 6.4-3.5 9c-2.5-2.6-3.5-5.6-3.5-9s1-6.4 3.5-9Z",
  briefcase: "M4 8h16v11H4zM9 8V5.5h6V8M4 13h16",
  cap: "M2.5 9 12 5l9.5 4-9.5 4-9.5-4Zm4 2v4.5c1.5 1.5 3.5 2.2 5.5 2.2s4-.7 5.5-2.2V11M21.5 9v5",
  logout: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10",
  bolt: "M13 3 5 13.5h6L10 21l9-11h-6l1-7Z",
  people: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 9c.6-3.4 3-5.5 6-5.5s5.4 2.1 6 5.5M16 4.5a3.5 3.5 0 0 1 0 6.5m2 3.5c1.6.8 2.7 2.6 3 5.5",
  leaf: "M5 19C5 10 10 5 20 4c0 10-5 15-14 15m0 0 7-7",
  motion: "M4 12h4l2-6 4 12 2-6h4",
  bell: "M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 2h-15l1.5-2ZM10 20.5a2 2 0 0 0 4 0",
  bookmark: "M6.5 4h11v16.5L12 16.8l-5.5 3.7V4Z",
  mail: "M3.5 6h17v12h-17zM3.5 6.5 12 13l8.5-6.5",
  filter: "M4 5h16l-6 7.5V19l-4-2v-4.5L4 5Z",
  thumb: "M7 10.5V20H4v-9.5h3Zm0 0L11 4c1.7 0 2.5 1 2.2 2.6L12.6 10H19a1.6 1.6 0 0 1 1.6 1.9l-1.3 6.5A2 2 0 0 1 17.4 20H7",
};
export function Icon({ n, size = 20, sw = 2, className, style }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style} aria-hidden="true"><path d={P[n]} /></svg>;
}

export function Logo({ size = 34 }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      <path d="M20 4 C31 4 35 12 35 21 C35 31 29 36 20 36 C11 36 5 31 5 21 C5 12 9 4 20 4Z" fill="#FBF1E3" stroke={NAVY} strokeWidth="3" />
      <path d="M8 12 C8 2 32 2 32 12Z" fill="#5B79C9" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" /><path d="M24 12 C30 11 37 12 38 14 C33 16 27 15 22 14Z" fill="#FFB638" stroke={NAVY} strokeWidth="2.6" strokeLinejoin="round" />
      <ellipse cx="15.5" cy="21" rx="2" ry="3.2" fill={NAVY} /><ellipse cx="24.5" cy="21" rx="2" ry="3.2" fill={NAVY} />
    </svg>
  );
}

export function Sparkle({ size = 28, color = "#FFB638", className, style }) {
  return <svg viewBox="0 0 40 40" width={size} height={size} className={className} style={style} aria-hidden="true"><path d="M20 3c1.2 9 4.6 12.6 15 15-10.4 2.4-13.8 6-15 15-1.2-9-4.6-12.6-15-15 10.4-2.4 13.8-6 15-15Z" fill="none" stroke={color} strokeWidth="3.2" strokeLinejoin="round" /></svg>;
}

// ---------- badges ----------
const hexD = (cx, cy, r) => {
  const pts = [0, 60, 120, 180, 240, 300].map((a) => [cx + r * Math.cos(((a - 90) * Math.PI) / 180), cy + r * Math.sin(((a - 90) * Math.PI) / 180)]);
  const f = 0.16; let d = "";
  pts.forEach((p, i) => { const pr = pts[(i + 5) % 6], nx = pts[(i + 1) % 6]; const a = [p[0] + (pr[0] - p[0]) * f, p[1] + (pr[1] - p[1]) * f], b = [p[0] + (nx[0] - p[0]) * f, p[1] + (nx[1] - p[1]) * f]; d += `${i ? "L" : "M"}${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)} `; });
  return d + "Z";
};
const BADGE_ICONS = {
  "problem-solver": <g><path d="M34 40h9a6 6 0 1 1 12 0h9v10a6 6 0 1 1 0 12v10H55a6 6 0 1 0-12 0H34Z" fill="#FFB638" stroke={NAVY} strokeWidth="3.5" strokeLinejoin="round" /></g>,
  "strategic-thinker": <g><path d="M24 72 L46 40 L58 56 L66 46 L80 72Z" fill="#24649B" stroke={NAVY} strokeWidth="3.5" strokeLinejoin="round" /><path d="M46 40 L40 49 L46 47 L52 49Z" fill="#FAF3EB" stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" /><path d="M46 40 V24 h12 l-3 4 3 4 H46" fill="#FFB638" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" /></g>,
  "creative-explorer": <g><path d="M52 24c-11 0-18 8-18 17 0 6 3 10 7 13v6h22v-6c4-3 7-7 7-13 0-9-7-17-18-17Z" fill="#FFB638" stroke={NAVY} strokeWidth="3.5" strokeLinejoin="round" /><path d="M42 66h20M45 72h14" stroke={NAVY} strokeWidth="3.5" strokeLinecap="round" /><path d="M48 46l4 6 4-6" fill="none" stroke={NAVY} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></g>,
  collaborator: <g fill="#96BDF5" stroke={NAVY} strokeWidth="3.5"><circle cx="36" cy="42" r="7" /><circle cx="68" cy="42" r="7" /><path d="M24 68c1-8 6-12 12-12s9 3 10 6M80 68c-1-8-6-12-12-12s-9 3-10 6" fill="none" strokeLinecap="round" /><circle cx="52" cy="38" r="9" fill="#FFB638" /><path d="M36 72c1-10 8-15 16-15s15 5 16 15Z" fill="#FFB638" strokeLinejoin="round" /></g>,
  "adaptable-mind": <g><path d="M52 74V46" stroke={NAVY} strokeWidth="4" strokeLinecap="round" /><path d="M52 50c-2-12-14-16-22-12 2 10 12 14 22 12Z" fill="#9DBF8E" stroke={NAVY} strokeWidth="3.5" strokeLinejoin="round" /><path d="M52 44c2-14 16-18 24-13-2 12-14 16-24 13Z" fill="#FFB638" stroke={NAVY} strokeWidth="3.5" strokeLinejoin="round" /><path d="M38 74h28" stroke={NAVY} strokeWidth="4" strokeLinecap="round" /></g>,
  "detail-detective": <g><circle cx="47" cy="45" r="15" fill="#DCE9FC" stroke={NAVY} strokeWidth="4" /><path d="M58 56l14 14" stroke={NAVY} strokeWidth="6" strokeLinecap="round" /><path d="M58 56l14 14" stroke="#FFB638" strokeWidth="2" strokeLinecap="round" /><path d="M40 42a8 8 0 0 1 8-6" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" /></g>,
  "decision-maker": <g><path d="M52 76V26" stroke={NAVY} strokeWidth="4" strokeLinecap="round" /><path d="M52 32h20l6 6-6 6H52Z" fill="#FFB638" stroke={NAVY} strokeWidth="3.5" strokeLinejoin="round" /><path d="M52 48H32l-6 6 6 6h20Z" fill="#96BDF5" stroke={NAVY} strokeWidth="3.5" strokeLinejoin="round" /></g>,
  "clear-communicator": <g><path d="M26 32h34a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H40l-9 8v-8h-5a6 6 0 0 1-6-6V38a6 6 0 0 1 6-6Z" fill="#96BDF5" stroke={NAVY} strokeWidth="3.5" strokeLinejoin="round" /><path d="M70 46h6a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6h-2v6l-8-6H56" fill="#FFB638" stroke={NAVY} strokeWidth="3.5" strokeLinejoin="round" /><path d="M32 42h22M32 48h14" stroke={NAVY} strokeWidth="3" strokeLinecap="round" /></g>,
};
const BADGE_FRAME = { "problem-solver": "#24649B", "strategic-thinker": "#FFB638", "creative-explorer": "#24649B", collaborator: "#FFB638", "adaptable-mind": "#24649B", "detail-detective": "#FFB638", "decision-maker": "#24649B", "clear-communicator": "#FFB638" };
export function BadgeArt({ id, earned = true, size = 96, className, style }) {
  const frame = BADGE_FRAME[id] || "#24649B";
  const icoRef = useRef(null);
  const [fit, setFit] = useState(null);
  useLayoutEffect(() => {
    try {
      const b = icoRef.current.getBBox(); const pad = 3.5; // allow for stroke width
      const w = b.width + pad, h = b.height + pad, box = 38;
      const k = Math.min(box / w, box / h);
      setFit(`translate(52 52) scale(${k.toFixed(3)}) translate(${-(b.x + b.width / 2)} ${-(b.y + b.height / 2)})`);
    } catch (e) { setFit("translate(52 52) scale(.62) translate(-52 -52)"); }
  }, [id]);
  return (
    <svg viewBox="0 0 104 104" width={size} height={size} className={className} style={style} aria-hidden="true">
      <path d={hexD(52, 54, 48)} fill={NAVY} opacity=".12" transform="translate(0 3)" />
      <path d={hexD(52, 52, 48)} fill={earned ? frame : "#E4DCCF"} stroke={NAVY} strokeWidth="3.5" strokeLinejoin="round" />
      <path d={hexD(52, 52, 38)} fill={earned ? "#FAF3EB" : "#F3ECE2"} stroke={NAVY} strokeWidth="3" strokeLinejoin="round" opacity={earned ? 1 : 0.6} />
      {earned && <path d={hexD(52, 52, 43)} fill="none" stroke="#fff" strokeWidth="1.5" strokeDasharray="2 5" opacity=".7" />}
      <g opacity={earned ? 1 : 0.28} style={{ filter: earned ? "none" : "grayscale(1)" }} transform={fit || "translate(52 52) scale(.62) translate(-52 -52)"}><g ref={icoRef}>{BADGE_ICONS[id]}</g></g>
      {!earned && <g transform="translate(64 64)"><circle r="13" fill={NAVY} /><path d="M-5 -1h10v8h-10zM-3 -1v-3a3 3 0 0 1 6 0v3" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" /></g>}
      {earned && <path d="M86 18c.5 4 2 5.5 6 6-4 .5-5.5 2-6 6-.5-4-2-5.5-6-6 4-.5 5.5-2 6-6Z" fill="#FFB638" stroke={NAVY} strokeWidth="2" strokeLinejoin="round" />}
    </svg>
  );
}

// ---------- game cover art ----------
const Cloud = ({ x, y, s = 1, o = 1 }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 20c-10 0-12-14-2-16 2-10 18-12 22-2 8-4 18 2 16 10 8 2 6 10-2 10Z" fill="#FAF3EB" opacity={o} />;
export function GameArt({ id, avatar }) {
  const sky = <><rect width="320" height="180" fill="#CFE0FA" /><Cloud x={30} y={24} s={1.1} /><Cloud x={236} y={18} s={0.9} o={0.9} /></>;
  let body = null;
  if (id === "think-box") body = (<g>
    {sky}
    <path d="M0 120 L70 60 L120 104 L170 50 L260 120Z" fill="#96BDF5" />
    <g><path d="M-10 132 H110 C106 160 96 190 76 190 H-10Z" fill="#24649B" stroke={NAVY} strokeWidth="3" /><path d="M0 132 H110" stroke={NAVY} strokeWidth="3" /><rect x="0" y="126" width="112" height="12" rx="6" fill="#F3E2C8" stroke={NAVY} strokeWidth="3" /></g>
    <g transform="translate(200 70)"><path d="M0 10 C20 2 70 2 92 10 C84 44 10 44 0 10Z" fill="#24649B" stroke={NAVY} strokeWidth="3" /><path d="M0 10 C20 2 70 2 92 10 C70 18 20 18 0 10Z" fill="#F3E2C8" stroke={NAVY} strokeWidth="3" /><path d="M60 8 V-28 h18 l-4 6 4 6 H60" fill="#FFB638" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" /></g>
    <g transform="translate(126 120)"><rect width="22" height="22" rx="4" fill="#E9D2AE" stroke={NAVY} strokeWidth="3" /><path d="M0 0 L22 22 M22 0 L0 22" stroke={NAVY} strokeWidth="2" opacity=".4" /></g>
    <path d="M158 140 c6 -6 12 6 18 0 c6 -6 12 6 18 0" fill="none" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
    <path d="M120 70 q14 -20 30 -6" fill="none" stroke="#FFB638" strokeWidth="3" strokeDasharray="4 6" strokeLinecap="round" />
  </g>);
  if (id === "change-plans") body = (<g>
    <rect width="320" height="180" fill="#F3E2C8" />
    <rect x="40" y="40" width="240" height="140" rx="8" fill="#FAF3EB" stroke={NAVY} strokeWidth="3" />
    <path d="M30 40 H290 L280 70 H40Z" fill="#24649B" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${40 + i * 40} 70 a20 14 0 0 0 40 0`} fill={i % 2 ? "#FAF3EB" : "#FFB638"} stroke={NAVY} strokeWidth="3" />)}
    <rect x="60" y="100" width="200" height="16" rx="4" fill="#E9D2AE" stroke={NAVY} strokeWidth="3" />
    {[80, 130, 180, 226].map((x, i) => <g key={x} transform={`translate(${x} ${78})`}><path d="M0 0 h18 l-2 22 h-14Z" fill={i % 2 ? "#96BDF5" : "#FAF3EB"} stroke={NAVY} strokeWidth="3" strokeLinejoin="round" /><path d="M18 6 c8 0 8 10 0 10" fill="none" stroke={NAVY} strokeWidth="3" /></g>)}
    <g transform="translate(70 128)"><rect width="70" height="40" rx="6" fill="#fff" stroke={NAVY} strokeWidth="3" /><path d="M10 12h40M10 22h28M10 31h34" stroke={NAVY} strokeWidth="3" strokeLinecap="round" opacity=".5" /></g>
    <g transform="translate(200 126)"><circle r="20" cx="20" cy="20" fill="#FFB638" stroke={NAVY} strokeWidth="3" /><path d="M20 8 V20 l8 5" stroke={NAVY} strokeWidth="3" strokeLinecap="round" fill="none" /></g>
  </g>);
  if (id === "missing-piece") body = (<g>
    <rect width="320" height="180" fill="#2F4B78" />
    {[[30, 20], [80, 40], [150, 16], [260, 30], [290, 70], [210, 52]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.8" fill="#FAF3EB" opacity=".8" />)}
    <circle cx="270" cy="38" r="14" fill="#FAF3EB" opacity=".9" /><circle cx="276" cy="34" r="12" fill="#2F4B78" />
    <path d="M0 150 C80 136 240 136 320 150 V180 H0Z" fill="#24649B" />
    <path d="M60 140 C100 128 150 128 190 140 L190 190 H60Z" fill="#E9D2AE" stroke={NAVY} strokeWidth="3" />
    <g transform="translate(108 40)"><path d="M4 100 L10 22 H30 L36 100Z" fill="#FAF3EB" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" /><path d="M7 60 H33 M6 80 H34" stroke="#24649B" strokeWidth="8" /><rect x="6" y="6" width="28" height="18" rx="3" fill="#7B869A" stroke={NAVY} strokeWidth="3" /><path d="M2 6 L20 -8 L38 6Z" fill="#FFB638" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" /><text x="20" y="20" textAnchor="middle" fontSize="12" fontWeight="800" fill="#FAF3EB">?</text></g>
    <g transform="translate(212 96)"><rect width="56" height="42" rx="5" fill="#FAF3EB" stroke={NAVY} strokeWidth="3" transform="rotate(-6)" /><circle cx="16" cy="16" r="5" fill="#FFB638" stroke={NAVY} strokeWidth="2" /><circle cx="40" cy="26" r="5" fill="#96BDF5" stroke={NAVY} strokeWidth="2" /><path d="M16 16 L40 26" stroke="#FFB638" strokeWidth="2.5" strokeDasharray="3 4" /></g>
  </g>);
  if (id === "build-island") body = (<g>
    <rect width="320" height="180" fill="#96BDF5" />
    {[[30, 40], [250, 150], [280, 40], [40, 150]].map(([x, y], i) => <path key={i} d={`M${x} ${y} q8 -6 16 0 q8 6 16 0`} stroke="#FAF3EB" strokeWidth="3" fill="none" strokeLinecap="round" />)}
    <path d="M60 96 C60 46 260 40 264 92 C268 140 70 150 60 96Z" fill="#F3E2C8" stroke={NAVY} strokeWidth="3" />
    <path d="M80 94 C82 60 240 56 244 92 C246 124 84 130 80 94Z" fill="#B9CFA0" stroke={NAVY} strokeWidth="2.5" />
    {[[110, 74], [150, 64], [126, 100]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><rect width="22" height="18" rx="3" fill="#FAF3EB" stroke={NAVY} strokeWidth="2.5" /><path d="M-3 1 L11 -11 L25 1Z" fill={i ? "#24649B" : "#FFB638"} stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" /></g>)}
    {[[196, 76], [214, 96], [186, 104]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="10" fill="#7FA77A" stroke={NAVY} strokeWidth="2.5" /></g>)}
    <circle cx="170" cy="100" r="8" fill="#5B8FD6" stroke={NAVY} strokeWidth="2.5" />
  </g>);
  if (id === "better-together") body = (<g>
    {sky}
    <path d="M-10 150 L90 50 L170 120 L230 70 L330 150Z" fill="#96BDF5" />
    <path d="M-10 190 C40 140 120 120 200 120 C260 120 300 110 330 96 V190Z" fill="#E9D2AE" stroke={NAVY} strokeWidth="3" />
    <path d="M40 160 C90 140 180 132 280 112" stroke="#FFB638" strokeWidth="3" strokeDasharray="2 6" fill="none" strokeLinecap="round" />
    {CREW.slice(0, 4).map((a, i) => <svg key={i} x={50 + i * 56} y={86 - i * 8} width="64" height="64" viewBox="0 0 200 200"><Avatar a={a} size={64} /></svg>)}
    <path d="M276 112 V72 h18 l-4 6 4 6 h-18" fill="#FFB638" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" />
  </g>);
  if (id === "make-connection") body = (<g>
    <rect width="320" height="180" fill="#182C4D" />
    {Array.from({ length: 26 }).map((_, i) => <circle key={i} cx={(i * 73) % 320} cy={(i * 47) % 180} r={i % 4 ? 1.2 : 2} fill="#FAF3EB" opacity=".6" />)}
    <path d="M60 120 L120 60 L190 96 L250 44 M120 60 L150 140 L190 96" stroke="#FFB638" strokeWidth="2.5" strokeDasharray="5 6" fill="none" />
    {[[60, 120, "#96BDF5"], [120, 60, "#FFB638"], [190, 96, "#FAF3EB"], [250, 44, "#96BDF5"], [150, 140, "#FFB638"]].map(([x, y, c], i) => <g key={i}><circle cx={x} cy={y} r="15" fill={c} stroke="#FAF3EB" strokeWidth="2.5" /><circle cx={x} cy={y} r="22" fill="none" stroke={c} opacity=".3" strokeWidth="2" /></g>)}
  </g>);
  if (id === "say-it-simply") body = (<g>
    <rect width="320" height="180" fill="#F3E2C8" />
    <g transform="translate(70 40)"><path d="M0 8a8 8 0 0 1 8-8h96a8 8 0 0 1 8 8v40a8 8 0 0 1-8 8H40l-20 18V56H8a8 8 0 0 1-8-8Z" fill="#96BDF5" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" /><path d="M16 20h70M16 34h50" stroke={NAVY} strokeWidth="4" strokeLinecap="round" opacity=".5" /></g>
    <g transform="translate(160 84)"><path d="M0 8a8 8 0 0 1 8-8h80a8 8 0 0 1 8 8v34a8 8 0 0 1-8 8H76v16L58 50H8a8 8 0 0 1-8-8Z" fill="#FFB638" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" /><path d="M16 18h60M16 30h36" stroke={NAVY} strokeWidth="4" strokeLinecap="round" opacity=".5" /></g>
  </g>);
  return <svg viewBox="0 0 320 180" width="100%" style={{ display: "block", aspectRatio: "16/9" }} aria-hidden="true" preserveAspectRatio="xMidYMid slice">{body}</svg>;
}

// ---------- hero landscape ----------
export function HeroLandscape({ avatar, height = "100%" }) {
  const crew = useMemo(() => [CREW[0], CREW[1], avatar || CREW[2], CREW[3], CREW[4]], [avatar]);
  return (
    <svg viewBox="0 0 1000 620" width="100%" height={height} preserveAspectRatio="xMidYMax slice" role="img" aria-label="A group of abstract characters setting off on a trail toward a mountain with a flag at the top">
      <defs>
        <linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FB7EF" /><stop offset=".7" stopColor="#CFE0FA" /><stop offset="1" stopColor="#FAF3EB" /></linearGradient>
      </defs>
      <rect width="1000" height="620" fill="url(#hsky)" />
      <g className="cloud-drift"><Cloud x={120} y={70} s={3} /><Cloud x={560} y={40} s={2.2} o={0.9} /></g>
      <g className="cloud-drift" style={{ animationDuration: "26s" }}><Cloud x={820} y={120} s={2.6} o={0.85} /></g>
      <path d="M-20 420 L140 250 L260 360 L420 200 L560 330 L700 220 L1020 430Z" fill="#AECBF5" />
      <path d="M380 470 L700 130 L1020 470Z" fill="#24649B" stroke={NAVY} strokeWidth="5" strokeLinejoin="round" />
      <path d="M700 130 L650 184 L676 176 L700 196 L726 172 L752 186Z" fill="#FAF3EB" stroke={NAVY} strokeWidth="4" strokeLinejoin="round" />
      <path d="M700 130 L840 470 L1020 470Z" fill={NAVY} opacity=".18" />
      <g className="floaty" style={{ transformOrigin: "700px 130px" }}><path d="M700 132 V60 h48 l-10 14 10 14 h-48" fill="#FFB638" stroke={NAVY} strokeWidth="5" strokeLinejoin="round" /><path d="M722 66l2 7 7 1-7 2-2 7-2-7-7-2 7-1Z" fill="#FAF3EB" /></g>
      <path d="M-20 470 C160 410 320 420 520 440 C700 456 860 420 1020 400 V620 H-20Z" fill="#9DBF8E" />
      <path d="M-20 500 C200 450 420 470 600 480 C780 490 900 470 1020 460 V680 H-20Z" fill="#E9D2AE" stroke={NAVY} strokeWidth="4" />
      <path d="M560 620 C580 560 720 530 700 470 C690 440 760 360 720 300" stroke="#FAF3EB" strokeWidth="22" fill="none" strokeLinecap="round" opacity=".95" />
      {[[40, 520, 1.3], [930, 500, 1.1]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0 C-10 -50 20 -80 40 -90 C30 -60 30 -30 0 0Z" fill="#5E8C6A" stroke={NAVY} strokeWidth="4" strokeLinejoin="round" /><path d="M0 0 C30 -40 70 -40 90 -30 C60 -14 30 -6 0 0Z" fill="#7FA77A" stroke={NAVY} strokeWidth="4" strokeLinejoin="round" /></g>)}
      {crew.map((a, i) => {
        const pos = [[150, 392, 140], [280, 368, 165], [400, 300, 245], [620, 366, 170], [770, 396, 150]][i];
        return <g key={i} className="floaty" style={{ animationDelay: `${i * -0.7}s`, animationDuration: `${4 + (i % 3) * 0.6}s` }}><svg x={pos[0]} y={pos[1]} width={pos[2]} height={pos[2]} viewBox="0 0 200 200" overflow="visible"><Avatar a={a} size={pos[2]} /></svg></g>;
      })}
    </svg>
  );
}

// ---------- confetti ----------
export function Confetti({ n = 40 }) {
  const bits = useMemo(() => Array.from({ length: n }).map((_, i) => ({ left: Math.random() * 100, delay: Math.random() * 0.8, dur: 2.2 + Math.random() * 1.6, c: ["#FFB638", "#96BDF5", "#24649B", "#F3E2C8", "#182C4D"][i % 5], w: 6 + Math.random() * 8, r: Math.random() > 0.5 })), [n]);
  return <div aria-hidden="true" style={{ position: "fixed", inset: 0, pointerEvents: "none", overflow: "hidden", zIndex: 150 }}>{bits.map((b, i) => <span key={i} style={{ position: "absolute", top: -20, left: `${b.left}%`, width: b.w, height: b.r ? b.w : b.w * 0.45, borderRadius: b.r ? "50%" : 2, background: b.c, animation: `confetti ${b.dur}s ${b.delay}s cubic-bezier(.3,.6,.5,1) forwards` }} />)}</div>;
}
