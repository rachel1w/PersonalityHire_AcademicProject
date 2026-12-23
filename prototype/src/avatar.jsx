import React, { useId } from "react";

export const NAVY = "#182C4D";
const SW = 5; // outline width

// ---------- options ----------
export const AVATAR_OPTIONS = {
  shape: [
    { id: "pebble", label: "Rounded" },
    { id: "star", label: "Star" },
    { id: "blob", label: "Organic" },
    { id: "hex", label: "Geometric" },
    { id: "cloud", label: "Cloud" },
  ],
  color: [
    { id: "#FBF1E3", label: "Cream" },
    { id: "#FFB638", label: "Gold" },
    { id: "#96BDF5", label: "Sky" },
    { id: "#5B8FD6", label: "Lake" },
    { id: "#B3ACEB", label: "Lilac" },
    { id: "#A3C49A", label: "Sage" },
    { id: "#F4A98C", label: "Coral" },
    { id: "#E9D2AE", label: "Sand" },
  ],
  eyes: [
    { id: "dots", label: "Calm" },
    { id: "happy", label: "Joyful" },
    { id: "wide", label: "Curious" },
    { id: "focus", label: "Focused" },
    { id: "sleepy", label: "Dreamy" },
  ],
  mouth: [
    { id: "none", label: "Quiet" },
    { id: "smile", label: "Smile" },
    { id: "oh", label: "Wonder" },
    { id: "grin", label: "Grin" },
  ],
  head: [
    { id: "none", label: "None" },
    { id: "cap", label: "Cap" },
    { id: "beanie", label: "Beanie" },
    { id: "bucket", label: "Bucket hat" },
    { id: "beret", label: "Beret" },
    { id: "sprout", label: "Sprout" },
  ],
  acc: [
    { id: "none", label: "None" },
    { id: "headphones", label: "Headphones" },
    { id: "glasses", label: "Round glasses" },
    { id: "square", label: "Square glasses" },
    { id: "scarf", label: "Scarf" },
  ],
  item: [
    { id: "none", label: "None" },
    { id: "notebook", label: "Notebook" },
    { id: "compass", label: "Compass" },
    { id: "camera", label: "Camera" },
    { id: "plant", label: "Plant" },
    { id: "brush", label: "Paintbrush" },
  ],
  pack: [
    { id: "none", label: "None" },
    { id: "backpack", label: "Backpack" },
    { id: "satchel", label: "Satchel" },
    { id: "tube", label: "Map tube" },
  ],
  bg: [
    { id: "mountains", label: "Mountains" },
    { id: "forest", label: "Forest" },
    { id: "city", label: "City" },
    { id: "island", label: "Island" },
    { id: "plain", label: "Plain" },
  ],
};

export const DEFAULT_AVATAR = { shape: "pebble", color: "#FBF1E3", eyes: "dots", mouth: "none", head: "cap", acc: "none", item: "none", pack: "backpack", bg: "mountains", cheeks: true };

export function randomAvatar() {
  const pick = (k) => AVATAR_OPTIONS[k][Math.floor(Math.random() * AVATAR_OPTIONS[k].length)].id;
  return { shape: pick("shape"), color: pick("color"), eyes: pick("eyes"), mouth: pick("mouth"), head: pick("head"), acc: pick("acc"), item: pick("item"), pack: pick("pack"), bg: pick("bg"), cheeks: Math.random() > 0.4 };
}

// ---------- geometry ----------
function roundedPoly(pts, f) {
  const n = pts.length;
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  let d = "";
  for (let i = 0; i < n; i++) {
    const p = pts[i], prev = pts[(i - 1 + n) % n], next = pts[(i + 1) % n];
    const a = lerp(p, prev, f), b = lerp(p, next, f);
    d += (i === 0 ? `M${a[0].toFixed(1)} ${a[1].toFixed(1)}` : `L${a[0].toFixed(1)} ${a[1].toFixed(1)}`) + ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)} `;
  }
  return d + "Z";
}
function polar(cx, cy, r, deg) { const a = (deg * Math.PI) / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }

const starPts = []; for (let i = 0; i < 10; i++) starPts.push(polar(100, 114, i % 2 ? 36 : 74, -90 + i * 36));
const blobR = [62, 58, 66, 60, 64, 57, 63, 59];
const blobPts = blobR.map((r, i) => polar(100, 112, r, -90 + i * 45));
const hexPts = [0, 60, 120, 180, 240, 300].map((a) => polar(100, 112, 66, a));

export const SHAPES = {
  pebble: { d: "M100 42 C141 42 159 74 159 112 C159 150 136 172 100 172 C64 172 41 150 41 112 C41 74 59 42 100 42Z", top: 42, hw: 46, face: [100, 100], ears: [41, 159], hands: [[42, 128], [158, 128]], feet: 170, waist: 148 },
  star: { d: roundedPoly(starPts, 0.3), top: 48, hw: 26, face: [100, 114], ears: [62, 138], hands: [[38, 96], [162, 96]], feet: 168, waist: 146 },
  blob: { d: roundedPoly(blobPts, 0.5), top: 54, hw: 44, face: [100, 108], ears: [40, 162], hands: [[40, 128], [160, 128]], feet: 170, waist: 150 },
  hex: { d: roundedPoly(hexPts, 0.22), top: 56, hw: 40, face: [100, 108], ears: [42, 158], hands: [[38, 124], [162, 124]], feet: 172, waist: 152 },
  cloud: { circles: [[68, 118, 30], [100, 92, 38], [134, 114, 30], [82, 144, 28], [120, 144, 28], [100, 124, 40]], top: 56, hw: 42, face: [100, 112], ears: [42, 160], hands: [[40, 136], [160, 136]], feet: 170, waist: 152 },
};

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
  return `rgb(${r},${g},${b})`;
}

// ---------- scenes ----------
export function AvatarScene({ bg }) {
  if (bg === "plain") return <g><rect width="200" height="200" fill="#F3E2C8" /><circle cx="100" cy="104" r="78" fill="#FAF3EB" /></g>;
  if (bg === "forest") return (
    <g>
      <rect width="200" height="200" fill="#DCE9FC" />
      <circle cx="160" cy="40" r="14" fill="#FFE6B3" />
      {[[22, 150, 46], [58, 140, 58], [150, 140, 56], [186, 150, 44]].map(([x, y, h], i) => (
        <g key={i}><path d={`M${x} ${y - h} C${x + 22} ${y - h + 10} ${x + 26} ${y} ${x} ${y} C${x - 26} ${y} ${x - 22} ${y - h + 10} ${x} ${y - h}Z`} fill={i % 2 ? "#5E8C6A" : "#7FA77A"} stroke={NAVY} strokeWidth="2.5" /><path d={`M${x} ${y - h + 14} V${y + 12}`} stroke={NAVY} strokeWidth="2.5" /></g>
      ))}
      <path d="M0 168 C50 158 150 158 200 168 V200 H0Z" fill="#B9CFA0" />
      <path d="M0 176 C60 170 140 172 200 180 V200 H0Z" fill="#9DBF8E" />
    </g>
  );
  if (bg === "city") return (
    <g>
      <rect width="200" height="200" fill="#F3E2C8" />
      <rect width="200" height="110" fill="#BBD3F6" />
      <circle cx="44" cy="44" r="16" fill="#FFB638" opacity=".85" />
      {[[6, 70, 34], [42, 52, 28], [72, 84, 30], [104, 40, 34], [140, 66, 26], [168, 50, 32]].map(([x, h, w], i) => (
        <g key={i}><rect x={x} y={168 - h - 30} width={w} height={h + 30} rx="4" fill={i % 2 ? "#24649B" : "#3F6FA3"} stroke={NAVY} strokeWidth="2.5" />
          {Array.from({ length: Math.floor((h + 20) / 16) }).map((_, j) => <rect key={j} x={x + 7} y={168 - h - 22 + j * 16} width={w - 14} height="6" rx="2" fill={(i + j) % 3 ? "#FFE6B3" : "#96BDF5"} />)}
        </g>
      ))}
      <rect y="166" width="200" height="34" fill="#E9D2AE" />
      <path d="M0 176 H200" stroke="#FAF3EB" strokeWidth="3" strokeDasharray="12 10" />
    </g>
  );
  if (bg === "island") return (
    <g>
      <rect width="200" height="200" fill="#CFE0FA" />
      <path d="M150 40 c8 -10 26 -8 28 4 c10 0 12 12 2 14 h-34 c-8 -2 -6 -16 4 -18z" fill="#FAF3EB" />
      <g transform="translate(26 64)"><path d="M0 8 C10 2 30 2 40 8 C34 22 6 22 0 8Z" fill="#24649B" stroke={NAVY} strokeWidth="2" /><path d="M0 8 C10 2 30 2 40 8" fill="#F3E2C8" stroke={NAVY} strokeWidth="2" /></g>
      <path d="M14 168 C40 152 160 152 186 168 C170 196 30 196 14 168Z" fill="#3F6FA3" stroke={NAVY} strokeWidth="3" />
      <path d="M14 168 C40 152 160 152 186 168 C160 176 40 176 14 168Z" fill="#F3E2C8" stroke={NAVY} strokeWidth="3" />
      <path d="M100 196 L94 210 M70 190 L66 200 M134 190 L138 202" stroke="#3F6FA3" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
  // mountains
  return (
    <g>
      <rect width="200" height="200" fill="#CFE0FA" />
      <path d="M128 34 c8 -10 26 -8 28 4 c10 0 12 12 2 14 h-34 c-8 -2 -6 -16 4 -18z" fill="#FAF3EB" />
      <path d="M-10 150 L50 70 L92 120 L130 64 L210 150Z" fill="#96BDF5" />
      <path d="M30 160 L96 82 L170 160Z" fill="#24649B" stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M96 82 L80 101 L88 98 L96 106 L104 97 L112 101Z" fill="#FAF3EB" stroke={NAVY} strokeWidth="2" strokeLinejoin="round" />
      <path d="M0 160 C50 146 150 146 200 162 V200 H0Z" fill="#E9D2AE" />
      <path d="M120 200 C110 182 150 172 140 156" stroke="#FAF3EB" strokeWidth="9" fill="none" strokeLinecap="round" />
    </g>
  );
}

// ---------- parts ----------
function Eyes({ type, fx, fy, gap }) {
  const L = fx - gap, R = fx + gap;
  if (type === "happy") return <g fill="none" stroke={NAVY} strokeWidth="4.5" strokeLinecap="round"><path d={`M${L - 6} ${fy + 2} Q${L} ${fy - 7} ${L + 6} ${fy + 2}`} /><path d={`M${R - 6} ${fy + 2} Q${R} ${fy - 7} ${R + 6} ${fy + 2}`} /></g>;
  if (type === "wide") return <g>{[L, R].map((x) => <g key={x}><circle cx={x} cy={fy} r="8.5" fill="#fff" stroke={NAVY} strokeWidth="3" /><circle className="eye" cx={x + 1.5} cy={fy + 1} r="4.2" fill={NAVY} /><circle cx={x + 3} cy={fy - 1} r="1.4" fill="#fff" /></g>)}</g>;
  if (type === "focus") return <g>{[L, R].map((x, i) => <g key={x}><ellipse className="eye" cx={x} cy={fy + 1} rx="4.5" ry="6.5" fill={NAVY} /><path d={i ? `M${x - 7} ${fy - 12} L${x + 6} ${fy - 9}` : `M${x - 6} ${fy - 9} L${x + 7} ${fy - 12}`} stroke={NAVY} strokeWidth="3.5" strokeLinecap="round" /></g>)}</g>;
  if (type === "sleepy") return <g>{[L, R].map((x) => <g key={x}><path d={`M${x - 7} ${fy} Q${x} ${fy + 7} ${x + 7} ${fy}`} fill={NAVY} stroke={NAVY} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></g>)}</g>;
  return <g>{[L, R].map((x) => <g key={x}><ellipse className="eye" cx={x} cy={fy} rx="5" ry="8" fill={NAVY} /><ellipse cx={x + 1.5} cy={fy - 3} rx="1.6" ry="2.2" fill="#fff" opacity=".9" /></g>)}</g>;
}

function Mouth({ type, fx, fy }) {
  const y = fy + 17;
  if (type === "smile") return <path d={`M${fx - 7} ${y} Q${fx} ${y + 7} ${fx + 7} ${y}`} fill="none" stroke={NAVY} strokeWidth="3.5" strokeLinecap="round" />;
  if (type === "oh") return <ellipse cx={fx} cy={y + 2} rx="4" ry="5" fill={NAVY} />;
  if (type === "grin") return <path d={`M${fx - 9} ${y - 1} Q${fx} ${y + 12} ${fx + 9} ${y - 1}Z`} fill={NAVY} stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />;
  return null;
}

function Head({ type, s }) {
  if (type === "none") return null;
  const k = s.hw / 46;
  const t = `translate(100 ${s.top}) scale(${k})`;
  if (type === "cap") return <g transform={t}><path d="M-44 14 C-46 -22 44 -22 44 12 Z" fill="#5B79C9" stroke={NAVY} strokeWidth={SW / k} strokeLinejoin="round" /><path d="M-6 -16 C4 -6 6 6 4 12" fill="none" stroke={NAVY} strokeWidth={3 / k} opacity=".5" /><path d="M20 12 C40 8 64 10 72 18 C60 24 32 22 14 18Z" fill="#FFB638" stroke={NAVY} strokeWidth={SW / k} strokeLinejoin="round" /><circle cx="0" cy="-18" r="4" fill={NAVY} /></g>;
  if (type === "beanie") return <g transform={t}><path d="M-42 12 C-44 -30 44 -30 42 12Z" fill="#FFB638" stroke={NAVY} strokeWidth={SW / k} strokeLinejoin="round" /><rect x="-46" y="4" width="92" height="16" rx="8" fill="#F39C1F" stroke={NAVY} strokeWidth={SW / k} /><circle cx="0" cy="-28" r="9" fill="#FAF3EB" stroke={NAVY} strokeWidth={SW / k} />{[-30, -15, 0, 15, 30].map((x) => <path key={x} d={`M${x} 8 V16`} stroke={NAVY} strokeWidth={2.5 / k} opacity=".4" />)}</g>;
  if (type === "bucket") return <g transform={t}><path d="M-36 10 C-36 -26 36 -26 36 10Z" fill="#E9D2AE" stroke={NAVY} strokeWidth={SW / k} strokeLinejoin="round" /><path d="M-60 18 C-50 4 50 4 60 18 C40 26 -40 26 -60 18Z" fill="#E9D2AE" stroke={NAVY} strokeWidth={SW / k} strokeLinejoin="round" /><path d="M-35 4 C-20 8 20 8 35 4" stroke="#24649B" strokeWidth={6 / k} fill="none" /></g>;
  if (type === "beret") return <g transform={t}><path d="M-48 8 C-56 -20 30 -32 52 -4 C56 10 30 16 -10 14 C-30 14 -44 14 -48 8Z" fill="#24649B" stroke={NAVY} strokeWidth={SW / k} strokeLinejoin="round" /><path d="M4 -22 l2 -8" stroke={NAVY} strokeWidth={5 / k} strokeLinecap="round" /></g>;
  if (type === "sprout") return <g transform={`translate(100 ${s.top}) scale(${Math.max(k, 0.8)})`}><path d="M0 4 C0 -6 0 -14 0 -20" stroke={NAVY} strokeWidth="4" strokeLinecap="round" /><path d="M0 -18 C-4 -34 -24 -36 -28 -26 C-20 -16 -6 -16 0 -18Z" fill="#9DBF8E" stroke={NAVY} strokeWidth="4" strokeLinejoin="round" /><path d="M0 -20 C6 -38 26 -40 30 -30 C22 -18 8 -18 0 -20Z" fill="#7FA77A" stroke={NAVY} strokeWidth="4" strokeLinejoin="round" /></g>;
  return null;
}

function Acc({ type, s, gap }) {
  const [fx, fy] = s.face;
  if (type === "headphones") {
    const [l, r] = s.ears;
    return <g><path d={`M${l + 2} ${fy} C${l - 4} ${s.top - 30} ${r + 4} ${s.top - 30} ${r - 2} ${fy}`} fill="none" stroke={NAVY} strokeWidth="7" strokeLinecap="round" /><path d={`M${l + 2} ${fy} C${l - 4} ${s.top - 30} ${r + 4} ${s.top - 30} ${r - 2} ${fy}`} fill="none" stroke="#5B79C9" strokeWidth="2.5" strokeLinecap="round" />{[l, r].map((x, i) => <rect key={i} x={x - 9} y={fy - 14} width="18" height="28" rx="9" fill="#2F4B78" stroke={NAVY} strokeWidth="4" />)}{[l, r].map((x, i) => <rect key={"i" + i} x={x - 4} y={fy - 8} width="8" height="16" rx="4" fill="#96BDF5" />)}</g>;
  }
  if (type === "glasses") return <g fill="rgba(255,255,255,.25)" stroke={NAVY} strokeWidth="3.5"><circle cx={fx - gap} cy={fy} r="12" /><circle cx={fx + gap} cy={fy} r="12" /><path d={`M${fx - gap + 12} ${fy - 2} Q${fx} ${fy - 8} ${fx + gap - 12} ${fy - 2}`} fill="none" /></g>;
  if (type === "square") return <g fill="rgba(255,255,255,.25)" stroke={NAVY} strokeWidth="3.5"><rect x={fx - gap - 12} y={fy - 10} width="24" height="20" rx="5" /><rect x={fx + gap - 12} y={fy - 10} width="24" height="20" rx="5" /><path d={`M${fx - gap + 12} ${fy - 3} H${fx + gap - 12}`} /></g>;
  if (type === "scarf") return <g><path d={`M${fx - 40} ${fy + 30} C${fx - 20} ${fy + 42} ${fx + 20} ${fy + 42} ${fx + 40} ${fy + 30} L${fx + 42} ${fy + 42} C${fx + 20} ${fy + 54} ${fx - 20} ${fy + 54} ${fx - 42} ${fy + 42}Z`} fill="#FFB638" stroke={NAVY} strokeWidth="4" strokeLinejoin="round" /><path d={`M${fx + 18} ${fy + 46} l6 26 l14 -4 l-6 -24`} fill="#F39C1F" stroke={NAVY} strokeWidth="4" strokeLinejoin="round" /></g>;
  return null;
}

function PackBack({ type, s, color }) {
  const [fx, fy] = s.face;
  if (type === "backpack") return <rect x={s.ears[0] - 20} y={fy + 2} width="40" height="54" rx="14" fill="#FFB638" stroke={NAVY} strokeWidth={SW} />;
  if (type === "satchel") return null;
  if (type === "tube") return <g transform={`rotate(-28 ${s.ears[1]} ${fy})`}><rect x={s.ears[1] - 4} y={fy - 50} width="20" height="80" rx="9" fill="#24649B" stroke={NAVY} strokeWidth="4.5" /><rect x={s.ears[1] - 6} y={fy - 54} width="24" height="12" rx="5" fill="#FFB638" stroke={NAVY} strokeWidth="4" /></g>;
  return null;
}
function PackFront({ type, s }) {
  const [fx, fy] = s.face;
  if (type === "backpack") return <g fill="none" strokeLinecap="round"><path d={`M${fx - 30} ${fy + 22} C${fx - 34} ${fy + 38} ${fx - 30} ${fy + 50} ${fx - 26} ${s.waist - 2}`} stroke={NAVY} strokeWidth="5" /><path d={`M${fx + 30} ${fy + 22} C${fx + 34} ${fy + 38} ${fx + 30} ${fy + 50} ${fx + 26} ${s.waist - 2}`} stroke={NAVY} strokeWidth="5" /></g>;
  if (type === "satchel") return <g><path d={`M${fx + 34} ${fy + 20} L${fx - 30} ${s.waist - 8}`} stroke={NAVY} strokeWidth="9" strokeLinecap="round" /><path d={`M${fx + 34} ${fy + 20} L${fx - 30} ${s.waist - 8}`} stroke="#24649B" strokeWidth="3.5" strokeLinecap="round" /><rect x={fx - 52} y={s.waist - 16} width="36" height="28" rx="8" fill="#E9D2AE" stroke={NAVY} strokeWidth="4.5" /><path d={`M${fx - 52} ${s.waist - 6} H${fx - 16}`} stroke={NAVY} strokeWidth="3.5" /><circle cx={fx - 34} cy={s.waist - 2} r="3" fill="#FFB638" stroke={NAVY} strokeWidth="2" /></g>;
  return null;
}

function Item({ type, s }) {
  if (type === "none") return null;
  const [x, y] = s.hands[1];
  const g = (c) => <g transform={`translate(${x - 4} ${y - 18})`}>{c}</g>;
  if (type === "notebook") return g(<g><rect x="-4" y="-2" width="30" height="38" rx="5" fill="#24649B" stroke={NAVY} strokeWidth="4" transform="rotate(10)" /><rect x="2" y="2" width="6" height="34" fill="#FFB638" transform="rotate(10)" /></g>);
  if (type === "compass") return g(<g><circle cx="12" cy="16" r="17" fill="#FAF3EB" stroke={NAVY} strokeWidth="4" /><path d="M12 4 L16 16 L12 28 L8 16Z" fill="#FFB638" stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" /><circle cx="12" cy="16" r="2.5" fill={NAVY} /></g>);
  if (type === "camera") return g(<g><rect x="-6" y="2" width="38" height="28" rx="7" fill="#2F4B78" stroke={NAVY} strokeWidth="4" /><rect x="0" y="-4" width="12" height="8" rx="3" fill="#2F4B78" stroke={NAVY} strokeWidth="3" /><circle cx="13" cy="16" r="9" fill="#96BDF5" stroke={NAVY} strokeWidth="3.5" /><circle cx="15" cy="14" r="2.5" fill="#fff" /></g>);
  if (type === "plant") return g(<g><path d="M14 8 C8 -6 -6 -8 -8 2 C-2 8 8 8 14 8Z" fill="#9DBF8E" stroke={NAVY} strokeWidth="3.5" strokeLinejoin="round" /><path d="M14 8 C18 -8 32 -10 34 0 C30 8 20 8 14 8Z" fill="#7FA77A" stroke={NAVY} strokeWidth="3.5" strokeLinejoin="round" /><path d="M0 10 H28 L24 36 H4Z" fill="#FFB638" stroke={NAVY} strokeWidth="4" strokeLinejoin="round" /></g>);
  if (type === "brush") return g(<g transform="rotate(30 12 18)"><rect x="8" y="6" width="8" height="34" rx="4" fill="#E9D2AE" stroke={NAVY} strokeWidth="3.5" /><path d="M6 8 C6 -6 18 -6 18 8Z" fill="#FFB638" stroke={NAVY} strokeWidth="3.5" strokeLinejoin="round" /><rect x="6" y="6" width="12" height="7" rx="2" fill="#96BDF5" stroke={NAVY} strokeWidth="3" /></g>);
  return null;
}

// ---------- avatar ----------
export function Avatar({ a = DEFAULT_AVATAR, size = 160, bg = false, round = false, className = "", style, title }) {
  const rid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const s = SHAPES[a.shape] || SHAPES.pebble;
  const color = a.color || "#FBF1E3";
  const [fx, fy] = s.face;
  const gap = a.shape === "star" ? 13 : 16;
  const bodyEl = (props) => s.circles ? <g {...props}>{s.circles.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g> : <path d={s.d} {...props} />;
  const clip = `cl${rid}`, bgc = `bg${rid}`;
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className={className} style={style} role="img" aria-label={title || "Your avatar"}>
      <defs>
        <clipPath id={clip}>{s.circles ? s.circles.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />) : <path d={s.d} />}</clipPath>
        {bg && <clipPath id={bgc}>{round ? <circle cx="100" cy="100" r="100" /> : <rect width="200" height="200" rx="28" />}</clipPath>}
      </defs>
      {bg && <g clipPath={`url(#${bgc})`}><AvatarScene bg={a.bg} /></g>}
      <ellipse cx="100" cy={s.feet + 8} rx="46" ry="7" fill={NAVY} opacity=".14" />
      <PackBack type={a.pack} s={s} color={color} />
      {/* feet + arms (behind body) */}
      <g fill={color} stroke={NAVY} strokeWidth={SW}>
        <ellipse cx="82" cy={s.feet} rx="14" ry="9" />
        <ellipse cx="118" cy={s.feet} rx="14" ry="9" />
        {a.shape !== "star" && s.hands.map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="12" ry="10" transform={`rotate(${i ? 30 : -30} ${x} ${y})`} />)}
      </g>
      {/* body */}
      {s.circles ? (
        <>
          <g fill={NAVY}>{s.circles.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r + SW / 2} />)}</g>
          <g fill={color}>{s.circles.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r - SW / 2} />)}</g>
        </>
      ) : <path d={s.d} fill={color} stroke={NAVY} strokeWidth={SW} strokeLinejoin="round" />}
      <g clipPath={`url(#${clip})`} style={{ pointerEvents: "none" }}>
        <ellipse cx="70" cy={s.top + 26} rx="28" ry="20" fill="#fff" opacity=".35" />
        <path d={`M20 ${s.feet - 18} C70 ${s.feet - 30} 130 ${s.feet - 30} 190 ${s.feet - 18} V200 H20Z`} fill={shade("#182C4D", 0)} opacity=".07" />
        {[[60, 130], [132, 92], [120, 150], [80, 76], [146, 128], [96, 160]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill={NAVY} opacity=".1" />)}
      </g>
      <PackFront type={a.pack} s={s} />
      {a.acc === "scarf" && <Acc type="scarf" s={s} gap={gap} />}
      {a.cheeks && <g fill="#F28C7A" opacity=".35"><ellipse cx={fx - gap - 12} cy={fy + 13} rx="7" ry="4.5" /><ellipse cx={fx + gap + 12} cy={fy + 13} rx="7" ry="4.5" /></g>}
      <Eyes type={a.eyes} fx={fx} fy={fy} gap={gap} />
      <Mouth type={a.mouth} fx={fx} fy={fy} />
      {(a.acc === "glasses" || a.acc === "square") && <Acc type={a.acc} s={s} gap={gap} />}
      <Head type={a.head} s={s} />
      {a.acc === "headphones" && <Acc type="headphones" s={s} gap={gap} />}
      <Item type={a.item} s={s} />
    </svg>
  );
}

// a small group of preset avatars used in illustrations
export const CREW = [
  { shape: "star", color: "#FFB638", eyes: "dots", mouth: "none", head: "none", acc: "none", item: "none", pack: "none", bg: "plain", cheeks: false },
  { shape: "cloud", color: "#5B8FD6", eyes: "dots", mouth: "none", head: "none", acc: "headphones", item: "none", pack: "none", bg: "plain", cheeks: false },
  { shape: "pebble", color: "#FBF1E3", eyes: "dots", mouth: "none", head: "cap", acc: "none", item: "none", pack: "backpack", bg: "plain", cheeks: false },
  { shape: "blob", color: "#B3ACEB", eyes: "dots", mouth: "none", head: "none", acc: "glasses", item: "none", pack: "none", bg: "plain", cheeks: false },
  { shape: "hex", color: "#A3C49A", eyes: "dots", mouth: "none", head: "cap", acc: "none", item: "none", pack: "none", bg: "plain", cheeks: false },
];
