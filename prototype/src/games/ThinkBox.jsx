import React, { useRef, useState } from "react";
import { GameShell, useCountdown } from "../ui.jsx";
import { Avatar, NAVY } from "../avatar.jsx";
import { Icon } from "../art.jsx";

const ITEMS = [
  { id: "plank", label: "Plank" }, { id: "crate", label: "Crate" }, { id: "spring", label: "Spring" },
  { id: "rope", label: "Rope" }, { id: "balloon", label: "Balloon" }, { id: "umbrella", label: "Umbrella" }, { id: "fan", label: "Fan" },
];
const SOLUTIONS = {
  "spring": { name: "Bounce", text: "Boing! The spring launches you straight up to the island." },
  "crate+plank": { name: "Ramp", text: "The crate props up the plank into a ramp. Up you go." },
  "plank+rope": { name: "Rope bridge", text: "You lash the plank with rope and swing it across as a bridge." },
  "balloon+rope": { name: "Tethered balloon", text: "The balloon lifts you and the rope lets you pull in to land." },
  "plank+spring": { name: "Catapult", text: "A springy plank becomes a launcher. Unconventional, and it works." },
  "balloon+fan": { name: "Steered float", text: "The balloon lifts, the fan steers. A gentle landing." },
  "fan+umbrella": { name: "Sail-glide", text: "Open the umbrella, aim the fan, and glide across like a sailboat." },
  "crate+spring": { name: "Spring step", text: "The crate gives height, the spring does the rest." },
};
const FAIL = {
  plank: "Too short on its own — the island is higher than you are.", crate: "A step up, but the gap is still there.",
  balloon: "You float up… and drift away. Something to steer or hold on with?", rope: "Nothing to tie it to from here.",
  fan: "A lovely breeze. No lift though.", umbrella: "Stylish, but you're not airborne.",
};
const key = (sel) => [...sel].sort().join("+");

export function ItemArt({ id, size = 46 }) {
  const s = { width: size, height: size };
  const st = { stroke: NAVY, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" };
  const body = {
    plank: <g {...st}><rect x="4" y="20" width="40" height="10" rx="3" fill="#E9D2AE" transform="rotate(-14 24 25)" /><path d="M12 24 h6 M26 22h6" stroke={NAVY} strokeWidth="2" opacity=".5" transform="rotate(-14 24 25)" /></g>,
    crate: <g {...st}><rect x="9" y="12" width="30" height="28" rx="4" fill="#E9D2AE" /><path d="M9 12 L39 40 M39 12 L9 40" strokeWidth="2" opacity=".45" /></g>,
    spring: <g {...st} fill="none"><path d="M12 40 h24 M12 10 h24" strokeWidth="4" /><path d="M14 36 l20 -4 -20 -4 20 -4 -20 -4 20 -4" stroke="#24649B" strokeWidth="3.5" /></g>,
    rope: <g {...st} fill="none"><path d="M14 10 c-10 10 10 14 0 24 c-6 6 6 10 14 6 c10 -6 6 -18 -2 -14 c-6 4 2 12 8 8" stroke="#C89B5E" strokeWidth="5" /><path d="M14 10 c-10 10 10 14 0 24 c-6 6 6 10 14 6 c10 -6 6 -18 -2 -14 c-6 4 2 12 8 8" stroke={NAVY} strokeWidth="1.5" strokeDasharray="2 4" /></g>,
    balloon: <g {...st}><path d="M24 30 c-10 0 -14 -8 -14 -14 c0 -8 6 -12 14 -12 s14 4 14 12 c0 6 -4 14 -14 14Z" fill="#FFB638" /><path d="M24 30 l-3 4 h6Z" fill="#FFB638" /><path d="M24 34 c-4 4 4 6 0 10" fill="none" strokeWidth="2" /><path d="M17 12 a6 6 0 0 1 5 -4" stroke="#fff" fill="none" strokeWidth="2.5" /></g>,
    umbrella: <g {...st}><path d="M6 24 C6 12 42 12 42 24 C38 21 34 21 30 24 C27 21 21 21 18 24 C14 21 10 21 6 24Z" fill="#24649B" /><path d="M24 15 V40 c0 4 -6 4 -6 0" fill="none" /></g>,
    fan: <g {...st}><circle cx="24" cy="20" r="14" fill="#DCE9FC" /><path d="M24 20 c-2-8 6-12 8-6 M24 20 c8-2 12 6 6 8 M24 20 c2 8 -6 12 -8 6 M24 20 c-8 2 -12-6-6-8" fill="#96BDF5" /><path d="M24 34 v8 M16 44 h16" fill="none" /></g>,
  }[id];
  return <svg viewBox="0 0 48 48" style={s} aria-hidden="true">{body}</svg>;
}

export default function ThinkBox({ game, avatar, onComplete, onExit }) {
  const [phase, setPhase] = useState("intro");
  const [paused, setPaused] = useState(false);
  const [sel, setSel] = useState([]);
  const [tries, setTries] = useState([]); // {k, ok, t}
  const [found, setFound] = useState([]);
  const [anim, setAnim] = useState(null); // {ok, k, n}
  const [say, setSay] = useState("Pick one or two objects. Let's experiment!");
  const startRef = useRef(0);
  const finish = () => setPhase("done");
  const [left] = useCountdown(game.seconds, phase === "play" && !paused, finish);

  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= 2 ? [s[1], id] : [...s, id]));
  const tryIt = () => {
    if (!sel.length || anim) return;
    const k = key(sel); const sol = SOLUTIONS[k];
    const t = (Date.now() - startRef.current) / 1000;
    setTries((tr) => [...tr, { k, ok: !!sol, t, items: sel.length }]);
    const isNew = sol && !found.includes(k);
    setAnim({ ok: !!sol, k, n: Date.now(), sel: [...sel] });
    if (sol) { if (isNew) setFound((f) => [...f, k]); setSay(isNew ? `${sol.name}! ${sol.text}` : `That route works — you've found it already. Something new?`); }
    else setSay(sel.length === 1 ? FAIL[sel[0]] : "Interesting combination! It doesn't get you there — what else could you pair?");
    setTimeout(() => { setAnim(null); setSel([]); }, sol ? 1700 : 900);
  };

  const result = () => {
    const attempts = tries.length, solutions = found.length;
    const used = new Set(tries.flatMap((t) => t.k.split("+"))).size;
    const distinct = new Set(tries.map((t) => t.k)).size;
    const unusual = found.filter((k) => ["plank+spring", "fan+umbrella", "balloon+fan", "crate+spring"].includes(k)).length;
    const first = tries.find((t) => t.ok);
    const pairs = tries.filter((t) => t.items === 2).length;
    const creativity = Math.min(98, 38 + solutions * 9 + unusual * 7 + used * 3);
    const problem = Math.min(97, solutions ? 52 + solutions * 9 + (first && first.t < 20 ? 6 : 0) : 34 + Math.min(attempts, 6) * 3);
    const flex = Math.min(96, 40 + Math.round((distinct / Math.max(1, attempts)) * 30) + Math.min(pairs, 6) * 4);
    const obs = [];
    if (solutions >= 2) obs.push(`You found ${solutions} different routes instead of stopping at the first one that worked.`);
    else if (solutions === 1) obs.push("You found a working route and kept testing other ideas around it.");
    else obs.push("You tested several ideas. The routes weren't obvious this time, and you kept experimenting anyway.");
    if (used >= 5) obs.push(`You tried ${used} of the 7 objects, including less obvious ones.`);
    if (unusual) obs.push(`${unusual === 1 ? "One" : unusual} of your routes used an unconventional combination.`);
    if (pairs >= attempts / 2 && attempts > 2) obs.push("You often combined objects rather than relying on one.");
    if (first) { const sec = Math.max(1, Math.round(first.t)); obs.push(`Your first working idea came after ${sec} second${sec === 1 ? "" : "s"} of exploring.`); }
    return {
      score: Math.round((creativity + problem + flex) / 3),
      scores: { Creativity: creativity, "Problem-solving": problem, "Cognitive flexibility": flex },
      metrics: { attempts, solutions, used, distinct, unusual },
      headline: solutions >= 2 ? "You explored multiple approaches before settling on any one." : "You experimented freely and learned from each attempt.",
      observations: obs.slice(0, 4),
      stats: [[solutions, "routes found"], [attempts, "ideas tested"], [`${used}/7`, "objects used"]],
      found: found.map((k) => SOLUTIONS[k].name),
    };
  };

  const scene = anim?.ok ? "reach" : anim ? "fail" : "";
  return (
    <GameShell game={game} avatar={avatar} phase={phase} paused={paused} onPause={() => setPaused((p) => !p)}
      onStart={() => { setPhase("play"); startRef.current = Date.now(); }} onExit={onExit}
      progress={Math.min(1, found.length / 3)} progressLabel={`${found.length} route${found.length === 1 ? "" : "s"} found`} timeLeft={left} say={say}
      completeText={found.length ? `You found ${found.length} way${found.length > 1 ? "s" : ""} across. Let's see what your experiments say.` : "You kept experimenting to the end. Let's see what that says."}
      onSeeResults={() => onComplete(result())}>
      <div className="tb">
        <div className="tb-scene">
          <svg viewBox="0 0 800 380" preserveAspectRatio="xMidYMid slice" className="tb-bg" aria-hidden="true">
            <rect width="800" height="380" fill="#CFE0FA" />
            <path d="M-10 260 L160 120 L280 220 L420 90 L560 210 L700 120 L820 240 V380 H-10Z" fill="#AECBF5" />
            <path d="M-10 280 H250 C246 330 226 400 196 400 H-10Z" fill="#24649B" stroke={NAVY} strokeWidth="5" />
            <rect x="-10" y="266" width="266" height="22" rx="11" fill="#F3E2C8" stroke={NAVY} strokeWidth="5" />
            <g className="floaty"><path d="M520 150 C560 136 700 136 740 150 C722 236 540 236 520 150Z" fill="#24649B" stroke={NAVY} strokeWidth="5" /><path d="M520 150 C560 136 700 136 740 150 C700 166 560 166 520 150Z" fill="#F3E2C8" stroke={NAVY} strokeWidth="5" /><path d="M680 148 V80 h40 l-8 11 8 11 h-40" fill="#FFB638" stroke={NAVY} strokeWidth="5" strokeLinejoin="round" /></g>
            <path d="M270 300 q120 40 240 -110" stroke="#FAF3EB" strokeWidth="4" strokeDasharray="2 14" strokeLinecap="round" fill="none" opacity=".9" />
          </svg>
          <div className={`tb-props ${anim ? "show" : ""}`}>{(anim?.sel || sel).map((id) => <div key={id} className="tb-prop"><ItemArt id={id} size={58} /></div>)}</div>
          <div className={`tb-hero ${scene}`} key={anim?.n || "idle"}><Avatar a={{ ...avatar, eyes: anim?.ok ? "happy" : anim ? "wide" : avatar.eyes, bg: "plain" }} size={112} /></div>
          <div className="tb-found">{found.map((k) => <span key={k} className="chip chip-gold"><Icon n="check" size={14} />{SOLUTIONS[k].name}</span>)}</div>
        </div>
        <div className="tb-kit">
          <div className="row between wrap"><h4>Your kit <span className="muted tiny" style={{ fontWeight: 600 }}>· pick up to two</span></h4><span className="tiny muted">{tries.length} idea{tries.length === 1 ? "" : "s"} tested</span></div>
          <div className="tb-items">
            {ITEMS.map((it) => (
              <button key={it.id} className="tb-item" aria-pressed={sel.includes(it.id)} onClick={() => toggle(it.id)} disabled={!!anim}>
                <ItemArt id={it.id} /><span>{it.label}</span>
              </button>
            ))}
          </div>
          <div className="row wrap" style={{ marginTop: 14 }}>
            <button className="btn btn-gold" onClick={tryIt} disabled={!sel.length || !!anim}><Icon n="play" size={18} />Try it</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setSel([])} disabled={!sel.length || !!anim}>Clear</button>
            <button className="btn btn-soft btn-sm" style={{ marginLeft: "auto" }} onClick={finish}>I'm done exploring</button>
          </div>
        </div>
      </div>
    </GameShell>
  );
}
