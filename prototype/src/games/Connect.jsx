import React, { useState } from "react";
import { GameShell, useCountdown } from "../ui.jsx";
import { NAVY } from "../avatar.jsx";
import { Icon } from "../art.jsx";

const OBJ = [
  { id: "umbrella", label: "Umbrella", x: 14, y: 26 }, { id: "key", label: "Key", x: 38, y: 14 }, { id: "spoon", label: "Spoon", x: 64, y: 24 },
  { id: "map", label: "Map", x: 87, y: 16 }, { id: "candle", label: "Candle", x: 22, y: 70 }, { id: "band", label: "Rubber band", x: 48, y: 52 },
  { id: "mirror", label: "Mirror", x: 74, y: 70 }, { id: "seed", label: "Seed", x: 90, y: 50 },
];
const COMMON = ["candle|mirror", "key|map", "seed|spoon", "band|umbrella", "map|mirror"];
const TYPES = [["trait", "Shared trait", "What do they have in common?"], ["invent", "New invention", "What could you build from both?"], ["use", "Unexpected use", "How could one help the other?"]];
const SPARKS = ["What does each one protect, open or grow?", "Imagine them in a kitchen, a forest, or on the moon.", "Which one could replace the other in a pinch?", "What would a child build from these two?", "What does each one do with light, water or time?"];
const pk = (a, b) => [a, b].sort().join("|");

const ObjArt = ({ id }) => {
  const st = { stroke: "#FAF3EB", strokeWidth: 2.6, strokeLinejoin: "round", strokeLinecap: "round", fill: "none" };
  const g = {
    umbrella: <g {...st}><path d="M6 22C6 12 34 12 34 22C31 20 27 20 24 22C22 20 18 20 16 22C13 20 9 20 6 22Z" fill="#24649B" /><path d="M20 15V32c0 3-4 3-4 0" /></g>,
    key: <g {...st}><circle cx="13" cy="20" r="6" fill="#FFB638" stroke={NAVY} /><path d="M19 20h15M29 20v5M33 20v4" stroke="#FFB638" strokeWidth="3.4" /></g>,
    spoon: <g {...st}><ellipse cx="14" cy="16" rx="6" ry="8" fill="#96BDF5" stroke={NAVY} transform="rotate(-40 14 16)" /><path d="M18 21 32 34" stroke="#96BDF5" strokeWidth="4" /></g>,
    map: <g {...st}><path d="M6 10l9-3 10 3 9-3v23l-9 3-10-3-9 3Z" fill="#F3E2C8" stroke={NAVY} /><path d="M15 7v23M25 10v23" stroke={NAVY} /><path d="M10 18l6 3 6-4" stroke="#24649B" strokeDasharray="2 3" /></g>,
    candle: <g {...st}><rect x="14" y="16" width="12" height="18" rx="2" fill="#FAF3EB" stroke={NAVY} /><path d="M20 15c-4-4 0-9 0-9s4 5 0 9Z" fill="#FFB638" stroke={NAVY} /></g>,
    band: <g {...st}><ellipse cx="20" cy="20" rx="13" ry="8" stroke="#FFB638" strokeWidth="4" /></g>,
    mirror: <g {...st}><ellipse cx="20" cy="16" rx="9" ry="11" fill="#DCE9FC" stroke={NAVY} /><path d="M20 27v8M14 35h12" stroke="#E9D2AE" strokeWidth="3.5" /><path d="M16 12l4-3" /></g>,
    seed: <g {...st}><path d="M20 32c-8 0-10-10-6-16 3-4 9-4 12 0 4 6 2 16-6 16Z" fill="#E9D2AE" stroke={NAVY} /><path d="M20 16c0-6 6-9 10-8-1 5-5 8-10 8Z" fill="#9DBF8E" stroke={NAVY} /></g>,
  }[id];
  return <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">{g}</svg>;
};

export default function Connect({ game, avatar, onComplete, onExit }) {
  const [phase, setPhase] = useState("intro");
  const [paused, setPaused] = useState(false);
  const [first, setFirst] = useState(null);
  const [draft, setDraft] = useState(null); // {a,b,type,text}
  const [links, setLinks] = useState([]);
  const [say, setSay] = useState("Tap any two stars to connect their objects.");
  const [spark, setSpark] = useState(null);
  const finish = () => setPhase("done");
  const [left] = useCountdown(game.seconds, phase === "play" && !paused && !draft, finish);
  const objOf = (id) => OBJ.find((o) => o.id === id);

  const tap = (o) => {
    if (draft) return;
    if (!first) { setFirst(o.id); setSay(`${o.label}… now pick something to connect it with.`); return; }
    if (first === o.id) { setFirst(null); return; }
    const k = pk(first, o.id);
    if (links.find((l) => l.k === k)) { setSay("You've linked those already. Try a new pair!"); setFirst(null); return; }
    setDraft({ a: first, b: o.id, type: null, text: "" }); setFirst(null); setSpark(null);
  };
  const save = () => {
    const k = pk(draft.a, draft.b);
    setLinks((l) => [...l, { k, ...draft }]);
    const common = COMMON.includes(k);
    setSay(common ? "A classic pairing, nicely put." : draft.text.length > 3 ? "Ooh, that's an unexpected one." : "Linked! Every connection lights up the sky.");
    setDraft(null);
  };

  const result = () => {
    const n = links.length;
    const objs = new Set(links.flatMap((l) => [l.a, l.b])).size;
    const types = new Set(links.map((l) => l.type)).size;
    const uncommon = links.filter((l) => !COMMON.includes(l.k)).length;
    const named = links.filter((l) => l.text.trim().length > 2).length;
    const assoc = Math.min(97, 36 + n * 8 + objs * 2);
    const orig = Math.min(96, Math.round(38 + (uncommon / Math.max(1, n)) * 28 + named * 4));
    const creat = Math.min(96, Math.round(40 + n * 5 + types * 7 + named * 2));
    const diverg = Math.min(95, Math.round(36 + objs * 5 + types * 6));
    const obs = [];
    obs.push(`You drew ${n} connection${n === 1 ? "" : "s"} using ${objs} of the 8 objects.`);
    if (types >= 3) obs.push("You moved between traits, inventions and unexpected uses rather than repeating one kind of idea.");
    else if (types === 2) obs.push("You explored two different kinds of connection.");
    if (uncommon >= Math.max(2, n * 0.6)) obs.push("Most of your pairings were ones people don't usually put together.");
    if (named >= n * 0.7 && n) obs.push("You put almost every idea into words, not just a link.");
    const best = links.filter((l) => l.text.trim()).slice(-1)[0];
    if (best) obs.push(`One idea: ${objOf(best.a).label} + ${objOf(best.b).label} — “${best.text.trim().slice(0, 80)}”.`);
    return {
      score: Math.round((assoc + orig + creat + diverg) / 4),
      scores: { "Associative thinking": assoc, Originality: orig, Creativity: creat, "Divergent thinking": diverg },
      metrics: { links: n, objs, types, uncommon },
      headline: types >= 2 ? "You looked at the same objects from several different angles." : "You found links between things that don't obviously belong together.",
      observations: obs.slice(0, 5),
      stats: [[n, "connections"], [`${objs}/8`, "objects used"], [types, "kinds of idea"]],
      ideas: links.map((l) => ({ pair: `${objOf(l.a).label} + ${objOf(l.b).label}`, type: TYPES.find((t) => t[0] === l.type)?.[1], text: l.text })),
    };
  };

  return (
    <GameShell game={game} avatar={avatar} phase={phase} paused={paused} onPause={() => setPaused((p) => !p)} onStart={() => setPhase("play")} onExit={onExit}
      progress={Math.min(1, links.length / 6)} progressLabel={`${links.length} link${links.length === 1 ? "" : "s"}`} timeLeft={left} say={draft ? null : say}
      completeText={`${links.length} connections, one constellation that's all yours.`} onSeeResults={() => onComplete(result())}>
      <div className="mc">
        <div className="sky">
          <svg className="sky-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={(i * 37) % 100} cy={(i * 53) % 100} r={i % 5 ? 0.25 : 0.45} fill="#FAF3EB" opacity=".55" />)}
            {links.map((l) => { const a = objOf(l.a), b = objOf(l.b); return <line key={l.k} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#FFB638" strokeWidth="0.6" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 3 }} strokeDasharray="6 6" className="draw" />; })}
          </svg>
          {OBJ.map((o) => {
            const deg = links.filter((l) => l.a === o.id || l.b === o.id).length;
            return (
              <button key={o.id} className={`star ${first === o.id ? "sel" : ""} ${deg ? "lit" : ""}`} style={{ left: `${o.x}%`, top: `${o.y}%` }} onClick={() => tap(o)} aria-label={`${o.label}${deg ? `, ${deg} links` : ""}`}>
                <span className="star-ico"><ObjArt id={o.id} /></span><span className="star-label">{o.label}</span>
              </button>
            );
          })}
          {draft && (
            <div className="mc-panel fade-up" role="dialog" aria-label="Name your connection">
              <div className="row" style={{ gap: 6 }}><span className="mc-ico"><ObjArt id={draft.a} /></span><strong>{objOf(draft.a).label}</strong><Icon n="plus" size={16} /><span className="mc-ico"><ObjArt id={draft.b} /></span><strong>{objOf(draft.b).label}</strong></div>
              <div className="row wrap" style={{ gap: 8, margin: "12px 0" }}>{TYPES.map(([id, label]) => <button key={id} className="pill-toggle" style={{ minHeight: 38, fontSize: 14 }} aria-pressed={draft.type === id} onClick={() => setDraft({ ...draft, type: id })}>{label}</button>)}</div>
              <input className="input" autoFocus placeholder={draft.type ? TYPES.find((t) => t[0] === draft.type)[2] : "Describe the connection in a few words"} value={draft.text} maxLength={90} onChange={(e) => setDraft({ ...draft, text: e.target.value })} onKeyDown={(e) => e.key === "Enter" && draft.type && save()} />
              {spark && <p className="tiny" style={{ marginTop: 8, color: "#FFE6B3" }}>✦ {spark}</p>}
              <div className="row wrap" style={{ marginTop: 12 }}>
                <button className="btn btn-gold btn-sm" onClick={save} disabled={!draft.type}>Connect</button>
                <button className="btn btn-sm" style={{ background: "rgba(255,255,255,.12)", color: "#fff" }} onClick={() => setSpark(SPARKS[Math.floor(Math.random() * SPARKS.length)])}>Need a spark?</button>
                <button className="btn btn-sm" style={{ background: "transparent", color: "#cfd8e6" }} onClick={() => setDraft(null)}>Cancel</button>
              </div>
              <p className="tiny" style={{ marginTop: 8, color: "#AFC0DA" }}>The clock pauses while you write.</p>
            </div>
          )}
        </div>
        <div className="mc-list">
          <div className="row between"><h4>Your constellation</h4><button className="btn btn-soft btn-sm" onClick={finish}>I'm done</button></div>
          {links.length === 0 ? <p className="small muted" style={{ marginTop: 8 }}>Your connections will collect here.</p> : (
            <ul>{links.map((l) => <li key={l.k}><strong className="small">{objOf(l.a).label} + {objOf(l.b).label}</strong><span className="chip chip-blue" style={{ padding: "2px 8px", marginLeft: 6 }}>{TYPES.find((t) => t[0] === l.type)[1]}</span>{l.text && <p className="tiny muted">{l.text}</p>}</li>)}</ul>
          )}
        </div>
      </div>
    </GameShell>
  );
}
