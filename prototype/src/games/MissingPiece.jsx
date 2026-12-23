import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { GameShell, useCountdown } from "../ui.jsx";
import { NAVY } from "../avatar.jsx";
import { Icon } from "../art.jsx";

const CLUES = [
  { id: "log", title: "Keeper's logbook", detail: "\"Replaced the lamp bulb on Monday. Tested it. Working fine.\"", kind: "ruleout" },
  { id: "weather", title: "Weather report", detail: "Light wind, clear skies all night. No storm warnings.", kind: "ruleout" },
  { id: "fuel", title: "Generator gauge", detail: "Backup generator fuel: three-quarters full. It was never switched on.", kind: "ruleout" },
  { id: "breaker", title: "Breaker panel", detail: "Main breaker found tripped. The panel's log says 21:04.", kind: "key" },
  { id: "receipt", title: "Delivery receipt", detail: "New espresso machine delivered to the keeper's cabin. \"Installed and switched on 20:58.\"", kind: "key" },
  { id: "wiring", title: "Wiring diagram", detail: "The lamp and the keeper's cabin run on the same electrical circuit.", kind: "key" },
  { id: "feathers", title: "Feathers on the rail", detail: "A few gull feathers near the lamp room. Gulls nest here every winter.", kind: "noise" },
  { id: "radio", title: "Fishing boat radio", detail: "\"The light disappeared a few minutes after nine. Never came back.\"", kind: "key" },
];
const LINKS = {
  "breaker|radio": "The breaker tripped at 21:04 — right when the boat saw the light vanish.",
  "breaker|receipt": "The new machine was switched on six minutes before the breaker tripped.",
  "receipt|wiring": "The cabin's new machine shares a circuit with the lamp.",
  "breaker|wiring": "A tripped breaker would cut everything on that shared circuit.",
  "log|weather": "With a fresh bulb and calm weather, the lamp itself probably wasn't the problem.",
  "fuel|breaker": "The generator never kicked in after the breaker tripped, so the light stayed off.",
};
const CONCLUSIONS = [
  ["storm", "A storm damaged the lamp"],
  ["fuel", "The generator ran out of fuel"],
  ["circuit", "The new espresso machine overloaded the shared circuit and tripped the breaker"],
  ["birds", "Nesting gulls blocked the light"],
];
const LOOKS = 6;
const pairKey = (a, b) => [a, b].sort().join("|");

const ClueIcon = ({ id }) => {
  const st = { stroke: NAVY, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" };
  const g = {
    log: <g {...st}><rect x="10" y="8" width="28" height="34" rx="3" fill="#24649B" /><path d="M16 8v34" stroke="#FFB638" strokeWidth="4" /><path d="M22 18h10M22 24h8" stroke="#FAF3EB" strokeWidth="2.5" /></g>,
    weather: <g {...st}><circle cx="18" cy="18" r="8" fill="#FFB638" /><path d="M14 38c-6 0-7-8-1-9 1-6 11-7 13-1 5-2 11 1 10 6 4 1 3 4-1 4Z" fill="#FAF3EB" /></g>,
    fuel: <g {...st}><path d="M8 34a16 16 0 0 1 32 0Z" fill="#DCE9FC" /><path d="M24 34l8-12" strokeWidth="3.5" /><circle cx="24" cy="34" r="3" fill={NAVY} /></g>,
    breaker: <g {...st}><rect x="10" y="6" width="28" height="36" rx="4" fill="#E9D2AE" /><rect x="17" y="13" width="14" height="22" rx="3" fill="#FAF3EB" /><rect x="19" y="24" width="10" height="9" rx="2" fill="#FFB638" /></g>,
    receipt: <g {...st}><path d="M12 6h24v36l-4-3-4 3-4-3-4 3-4-3-4 3Z" fill="#FAF3EB" /><path d="M17 15h14M17 21h10M17 27h12" strokeWidth="2.5" /></g>,
    wiring: <g {...st} fill="none"><path d="M8 14h12v20h20" stroke="#24649B" strokeWidth="4" /><circle cx="8" cy="14" r="4" fill="#FFB638" /><circle cx="40" cy="34" r="4" fill="#FFB638" /><circle cx="20" cy="24" r="3" fill={NAVY} /></g>,
    feathers: <g {...st}><path d="M14 40C14 24 24 10 38 8c0 14-10 26-24 32Z" fill="#FAF3EB" /><path d="M14 40 32 16" /></g>,
    radio: <g {...st}><rect x="8" y="16" width="32" height="24" rx="5" fill="#2F4B78" /><circle cx="18" cy="28" r="5" fill="#96BDF5" /><path d="M28 24h7M28 30h7" stroke="#FAF3EB" strokeWidth="2.5" /><path d="M14 16 30 6" /></g>,
  }[id];
  return <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">{g}</svg>;
};

export default function MissingPiece({ game, avatar, onComplete, onExit }) {
  const [phase, setPhase] = useState("intro");
  const [paused, setPaused] = useState(false);
  const [open, setOpen] = useState([]);
  const [pick, setPick] = useState(null);
  const [links, setLinks] = useState([]);
  const [wrong, setWrong] = useState(0);
  const [concl, setConcl] = useState(null);
  const [say, setSay] = useState(`You have ${LOOKS} looks. Choose what's worth investigating.`);
  const [lines, setLines] = useState([]);
  const [shake, setShake] = useState(null);
  const boardRef = useRef(); const cardRefs = useRef({});
  const startRef = useRef(0);
  const finish = () => setPhase("done");
  const [left] = useCountdown(game.seconds, phase === "play" && !paused, finish);

  const measure = () => {
    const b = boardRef.current?.getBoundingClientRect(); if (!b) return;
    setLines(links.map((k) => { const [a, c] = k.split("|"); const ra = cardRefs.current[a]?.getBoundingClientRect(), rc = cardRefs.current[c]?.getBoundingClientRect(); if (!ra || !rc) return null; return { k, x1: ra.left + ra.width / 2 - b.left, y1: ra.top - b.top, x2: rc.left + rc.width / 2 - b.left, y2: rc.top - b.top }; }).filter(Boolean));
  };
  const mRef = useRef(measure); mRef.current = measure;
  useLayoutEffect(measure, [links, open]);
  useEffect(() => { const ro = new ResizeObserver(() => mRef.current()); if (boardRef.current) ro.observe(boardRef.current); return () => ro.disconnect(); }, [phase]);

  const tap = (c) => {
    if (!open.includes(c.id)) {
      if (open.length >= LOOKS) { setSay("You've used all your looks. Connect what you've found, or make your call."); return; }
      const n = open.length + 1;
      setOpen((o) => [...o, c.id]);
      setSay(n === LOOKS ? "That was your last look. Now link the clues that fit together." : n === 2 ? "Tip: select two opened clues to link them." : `${LOOKS - n} look${LOOKS - n === 1 ? "" : "s"} left.`);
      return;
    }
    if (!pick) { setPick(c.id); setSay(`Linking "${c.title}"… pick another opened clue.`); return; }
    if (pick === c.id) { setPick(null); setSay("Link cancelled."); return; }
    const k = pairKey(pick, c.id);
    if (links.includes(k)) { setSay("You've already connected those two."); setPick(null); return; }
    if (LINKS[k]) { setLinks((l) => [...l, k]); setSay(LINKS[k]); }
    else { setWrong((w) => w + 1); setShake(c.id); setTimeout(() => setShake(null), 500); setSay("Those two don't seem related. Worth trying another pair."); }
    setPick(null);
  };

  const result = () => {
    const relevant = open.filter((id) => CLUES.find((c) => c.id === id).kind !== "noise").length;
    const keys = open.filter((id) => CLUES.find((c) => c.id === id).kind === "key").length;
    const ruleouts = open.filter((id) => CLUES.find((c) => c.id === id).kind === "ruleout").length;
    const correct = concl === "circuit";
    const tUsed = Math.round((Date.now() - startRef.current) / 1000);
    const detail = Math.min(96, Math.round(40 + (relevant / Math.max(1, open.length)) * 30 + keys * 6));
    const logic = Math.min(97, Math.round(36 + links.length * 10 + (correct ? 20 : 0) - wrong * 2));
    const curious = Math.min(94, Math.round(44 + open.length * 7 + (ruleouts ? 6 : 0)));
    const critical = Math.min(95, Math.round(42 + ruleouts * 8 + (correct ? 14 : 4) + Math.min(links.length, 3) * 4));
    const obs = [];
    obs.push(`You opened ${open.length} of 8 clues${open.includes("feathers") ? ", including one that turned out to be background noise" : " and skipped the one that turned out to be noise"}.`);
    if (ruleouts >= 2) obs.push("You checked alternative explanations before focusing on one.");
    if (links.length >= 2) obs.push(`You connected ${links.length} pairs of evidence into a chain of reasoning.`);
    else if (links.length === 1) obs.push("You found one solid connection between pieces of evidence.");
    if (wrong) obs.push(`You tested ${wrong} link${wrong > 1 ? "s" : ""} that didn't hold, and adjusted.`);
    obs.push(correct ? "Your conclusion matched the evidence chain: timing, circuit and the new appliance." : concl ? "Your conclusion pointed elsewhere — the timeline and the wiring were the key overlap." : "Time ran out before a conclusion. Your investigation still shows where your attention went.");
    return {
      score: Math.round((detail + logic + curious + critical) / 4),
      scores: { "Attention to detail": detail, "Logical reasoning": logic, Curiosity: curious, "Critical thinking": critical },
      metrics: { looks: open.length, links: links.length, wrong, correct },
      headline: links.length >= 2 ? "You built your answer by connecting evidence, not guessing." : "You investigated carefully before deciding.",
      observations: obs.slice(0, 5),
      stats: [[`${open.length}/8`, "clues opened"], [links.length, "connections made"], [correct ? "Solved" : "Open", "case"]],
      tUsed,
    };
  };

  const decide = (id) => { setConcl(id); setSay(id === "circuit" ? "That fits the timeline and the wiring. Case closed!" : "A reasonable theory. Let's see what the evidence says."); setTimeout(() => setPhase("done"), 900); };

  return (
    <GameShell game={game} avatar={avatar} phase={phase} paused={paused} onPause={() => setPaused((p) => !p)}
      onStart={() => { setPhase("play"); startRef.current = Date.now(); }} onExit={onExit}
      progress={(open.length / LOOKS) * 0.5 + Math.min(links.length, 3) / 6} progressLabel={`${LOOKS - open.length} looks left`} timeLeft={left} say={say}
      completeText={concl === "circuit" ? "The lighthouse is back on. Mystery solved." : "Case notes filed. Let's look at how you investigated."} onSeeResults={() => onComplete(result())}>
      <div className="mp">
        <div className="mp-brief">
          <svg viewBox="0 0 120 120" width="88" height="88" aria-hidden="true"><rect width="120" height="120" rx="20" fill="#2F4B78" /><circle cx="96" cy="24" r="7" fill="#FAF3EB" /><path d="M0 100c30-10 90-10 120 0v20H0Z" fill="#24649B" /><path d="M48 100l4-58h16l4 58Z" fill="#FAF3EB" stroke={NAVY} strokeWidth="3" /><path d="M50 70h20M49 86h22" stroke="#24649B" strokeWidth="6" /><rect x="50" y="30" width="20" height="13" rx="2" fill="#7B869A" stroke={NAVY} strokeWidth="3" /><path d="M46 30l14-10 14 10Z" fill="#FFB638" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" /></svg>
          <div><span className="eyebrow">The case</span><h3>The lighthouse went dark last night at about 9 pm.</h3><p className="small muted">Why did it go out? Investigate, connect the evidence, then explain it.</p></div>
        </div>
        <div className="mp-board" ref={boardRef}>
          <svg className="mp-lines" aria-hidden="true">{lines.map((l) => { const mx = (l.x1 + l.x2) / 2, my = Math.max(l.y1, l.y2) + 26 + Math.abs(l.x2 - l.x1) * 0.06; const d = `M${l.x1} ${l.y1} Q${mx} ${my} ${l.x2} ${l.y2}`; return <g key={l.k}><path d={d} fill="none" stroke="#B5562E" strokeWidth="3.5" strokeLinecap="round" opacity=".9" /><path d={d} fill="none" stroke="#FFB638" strokeWidth="1.5" strokeDasharray="5 5" />{[[l.x1, l.y1], [l.x2, l.y2]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="7" fill="#FFB638" stroke={NAVY} strokeWidth="3" />)}</g>; })}</svg>
          {CLUES.map((c) => {
            const isOpen = open.includes(c.id);
            const linked = links.some((k) => k.split("|").includes(c.id));
            return (
              <button key={c.id} ref={(el) => (cardRefs.current[c.id] = el)} className={`clue ${isOpen ? "open" : ""} ${pick === c.id ? "pick" : ""} ${linked ? "linked" : ""} ${shake === c.id ? "wobble" : ""}`} onClick={() => tap(c)} aria-label={isOpen ? `${c.title}: ${c.detail}` : `Investigate ${c.title}`}>
                <div className="row" style={{ gap: 8 }}><ClueIcon id={c.id} /><strong className="small">{c.title}</strong></div>
                {isOpen ? <p className="tiny">{c.detail}</p> : <p className="tiny muted"><Icon n="eye" size={14} /> Tap to investigate</p>}
                {linked && <span className="pin" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
        <div className="mp-conclude">
          <div className="row between wrap"><h4>What happened?</h4><span className="tiny muted">{links.length} connection{links.length === 1 ? "" : "s"} · choose when you're ready</span></div>
          <div className="mp-opts">{CONCLUSIONS.map(([id, label]) => <button key={id} className={`choice ${concl === id ? "chosen" : ""}`} onClick={() => decide(id)} disabled={!!concl || open.length < 2}><strong className="small">{label}</strong></button>)}</div>
          {open.length < 2 && <p className="tiny muted" style={{ marginTop: 6 }}>Investigate at least two clues before deciding.</p>}
        </div>
      </div>
    </GameShell>
  );
}
