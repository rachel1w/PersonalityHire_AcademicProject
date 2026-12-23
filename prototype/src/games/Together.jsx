import React, { useState } from "react";
import { GameShell, useCountdown } from "../ui.jsx";
import { Avatar, CREW, NAVY } from "../avatar.jsx";
import { Icon } from "../art.jsx";

const TEAM = [
  { id: "pip", name: "Pip", a: CREW[0], skills: { route: 3, build: 1, carry: 1, morale: 2 }, open: "Quick and always first to spot a path.", hidden: "Gets restless sitting still. Would rather do something every stage.", restless: true },
  { id: "moss", name: "Moss", a: CREW[4], skills: { route: 1, build: 2, carry: 3, morale: 1 }, open: "Strong and steady. Can carry a lot.", hidden: "Climbs tire Moss out fast. Better kept off the summit carry.", climbPenalty: true },
  { id: "nova", name: "Nova", a: CREW[1], skills: { route: 1, build: 1, carry: 1, morale: 3 }, open: "Lifts everyone's mood, even in fog.", hidden: "Needs quiet time after each busy stage to recharge.", needsRest: true },
  { id: "juno", name: "Juno", a: CREW[3], skills: { route: 3, build: 2, carry: 1, morale: 1 }, open: "Reads maps carefully and spots risks early.", hidden: "Slower on rough ground. Better guiding than carrying." },
  { id: "bea", name: "Bea", a: CREW[2], skills: { route: 1, build: 3, carry: 2, morale: 2 }, open: "Builds anything from almost nothing.", hidden: "Prefers not to lead — happiest supporting the team.", noLead: true },
];
const SK = { route: "Route-finding", build: "Building", carry: "Carrying", morale: "Morale" };
const STAGES = [
  { id: "river", title: "The river crossing", text: "A fast river blocks the trail. You'll need a way across and to keep the supplies dry.", roles: [["lead", "Lead the way", "route"], ["build", "Build a crossing", "build"], ["carry", "Carry supplies", "carry"]] },
  { id: "fog", title: "The foggy forest", text: "Thick fog rolls in. It's easy to get lost and spirits are dropping.", roles: [["lead", "Navigate", "route"], ["morale", "Keep spirits up", "morale"], ["carry", "Carry supplies", "carry"]] },
  { id: "summit", title: "The summit climb", text: "The last stretch is steep. Pace, packs and encouragement all matter.", roles: [["lead", "Set the pace", "route"], ["carry", "Carry supplies", "carry"], ["morale", "Encourage the team", "morale"]] },
];

export default function Together({ game, avatar, onComplete, onExit }) {
  const [phase, setPhase] = useState("intro");
  const [paused, setPaused] = useState(false);
  const [stage, setStage] = useState(0);
  const [assign, setAssign] = useState({});
  const [energy, setEnergy] = useState({ pip: 3, moss: 3, nova: 3, juno: 3, bea: 3 });
  const [checked, setChecked] = useState({});
  const [pickT, setPickT] = useState(null);
  const [outcomes, setOutcomes] = useState([]);
  const [walking, setWalking] = useState(false);
  const [say, setSay] = useState("Pick a traveller, then a role. Tap a card's Check in to learn more.");
  const [used, setUsed] = useState({});
  const finish = () => setPhase("done");
  const [left] = useCountdown(game.seconds, phase === "play" && !paused && !walking, finish);
  const S = STAGES[stage];

  const roleOf = (tid) => Object.entries(assign).find(([, v]) => v === tid)?.[0];
  const assignTo = (roleId) => {
    if (!pickT) { setSay("First pick a traveller to assign."); return; }
    const t = TEAM.find((x) => x.id === pickT);
    const next = { ...assign };
    for (const k of Object.keys(next)) if (next[k] === pickT) delete next[k];
    next[roleId] = pickT; setAssign(next); setPickT(null);
    if (energy[pickT] <= 1) setSay(`${t.name} looks pretty tired. Still want them on this?`);
    else if (roleId === "lead" && t.noLead && checked[t.id]) setSay(`${t.name} mentioned they'd rather not lead…`);
    else setSay(`${t.name} → ${S.roles.find((r) => r[0] === roleId)[1].toLowerCase()}.`);
  };
  const checkIn = (t) => { setChecked((c) => ({ ...c, [t.id]: (c[t.id] || 0) + 1 })); setSay(`${t.name}: "${t.hidden}"`); };

  const fitOf = (t, role, skill) => {
    let f = t.skills[skill];
    if (energy[t.id] <= 0) f -= 2; else if (energy[t.id] === 1) f -= 1;
    if (role === "lead" && t.noLead) f -= 1;
    if (S.id === "summit" && role === "carry" && t.climbPenalty) f -= 1;
    if (t.id === "juno" && role === "carry") f -= 0;
    return Math.max(0, f);
  };

  const go = () => {
    if (S.roles.some(([r]) => !assign[r])) { setSay("Every role needs someone before you set off."); return; }
    const fits = S.roles.map(([r, , sk]) => { const t = TEAM.find((x) => x.id === assign[r]); return { r, t: t.id, f: fitOf(t, r, sk), best: Math.max(...TEAM.map((x) => x.skills[sk])) === t.skills[sk] }; });
    const total = fits.reduce((a, b) => a + b.f, 0);
    const assigned = new Set(fits.map((f) => f.t));
    const ne = { ...energy };
    TEAM.forEach((t) => {
      if (assigned.has(t.id)) ne[t.id] = Math.max(0, ne[t.id] - (t.needsRest ? 2 : 1) - (S.id === "summit" && t.climbPenalty && roleOf(t.id) === "carry" ? 1 : 0));
      else ne[t.id] = Math.min(3, ne[t.id] + (t.restless ? 0 : 1));
    });
    const restlessBench = TEAM.filter((t) => t.restless && !assigned.has(t.id)).length;
    const tiredUsed = fits.filter((f) => energy[f.t] <= 1).length;
    const out = { stage: S.id, total, fits, quality: total >= 8 ? "smooth" : total >= 6 ? "steady" : "tough", tiredUsed, restlessBench, matched: fits.filter((f) => f.best).length };
    setWalking(true);
    setUsed((u) => { const n = { ...u }; assigned.forEach((id) => (n[id] = (n[id] || 0) + 1)); return n; });
    setSay(out.quality === "smooth" ? "Everyone's in their element. Smooth going!" : out.quality === "steady" ? "Steady progress. A few bumps, but you're through." : "That was hard going — but the team made it through together.");
    setTimeout(() => {
      setOutcomes((o) => [...o, out]); setEnergy(ne); setAssign({}); setWalking(false);
      if (stage >= 2) setPhase("done"); else { setStage(stage + 1); }
    }, 1800);
  };

  const result = () => {
    const O = outcomes; const n = Math.max(1, O.length);
    const avg = O.reduce((a, o) => a + o.total, 0) / n;
    const matched = O.reduce((a, o) => a + o.matched, 0);
    const checks = Object.keys(checked).length;
    const contributed = Object.keys(used).length;
    const tired = O.reduce((a, o) => a + o.tiredUsed, 0);
    const collab = Math.min(96, Math.round(40 + contributed * 7 + checks * 3 + (tired === 0 ? 6 : 0)));
    const deleg = Math.min(96, Math.round(36 + (avg / 9) * 40 + matched * 2));
    const lead = Math.min(94, Math.round(44 + O.filter((o) => o.quality !== "tough").length * 9 + (O.length >= 3 ? 8 : 0) - tired * 3));
    const aware = Math.min(97, Math.round(36 + checks * 9 + (tired === 0 ? 10 : 0)));
    const obs = [];
    obs.push(`You led the team through ${O.length} stage${O.length === 1 ? "" : "s"}${O.length >= 3 ? " to the summit" : ""}.`);
    obs.push(`${contributed === 5 ? "Every traveller" : `${contributed} of 5 travellers`} had a role at some point, ${contributed === 5 ? "so no one was left on the sidelines" : "with others resting"}.`);
    if (checks >= 3) obs.push(`You checked in with ${checks} teammates before relying on them, and learned things their cards didn't show.`);
    else if (checks) obs.push(`You checked in with ${checks === 1 ? "one teammate" : `${checks} teammates`} to understand their needs.`);
    else obs.push("You worked from what each traveller showed openly. Checking in can reveal more.");
    obs.push(tired === 0 ? "You rotated people so no one was pushed while exhausted." : `${tired} time${tired > 1 ? "s" : ""} a tired traveller stayed on duty — a trade-off for keeping strong matches.`);
    if (matched >= 6) obs.push("You often matched each role to the person strongest at it.");
    return {
      score: Math.round((collab + deleg + lead + aware) / 4),
      scores: { Collaboration: collab, Delegation: deleg, Leadership: lead, "Awareness of strengths": aware },
      metrics: { stages: O.length, summit: O.length >= 3, checks, contributed },
      headline: checks >= 2 ? "You got to know your team before asking things of them." : "You matched people to roles and kept the group moving together.",
      observations: obs.slice(0, 5),
      stats: [[`${O.length}/3`, "stages completed"], [`${contributed}/5`, "teammates involved"], [checks, "check-ins"]],
    };
  };

  return (
    <GameShell game={game} avatar={avatar} phase={phase} paused={paused} onPause={() => setPaused((p) => !p)} onStart={() => setPhase("play")} onExit={onExit}
      progress={outcomes.length / 3} progressLabel={`Stage ${Math.min(stage + 1, 3)}/3`} timeLeft={left} say={say}
      completeText={outcomes.length >= 3 ? "The whole team reached the summit together." : "The team set up camp. Every stage counts."} onSeeResults={() => onComplete(result())}>
      <div className="bt">
        <div className="bt-trail">
          <svg viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true" className="bt-trail-bg">
            <rect width="600" height="120" fill="#CFE0FA" /><path d="M0 100 L120 40 L220 80 L340 20 L460 70 L600 10 V120 H0Z" fill="#96BDF5" />
            <path d="M-10 130 L-10 122 C120 100 220 110 300 96 C400 80 500 70 610 50 V130Z" fill="#E9D2AE" stroke={NAVY} strokeWidth="2.5" />
          </svg>
          {STAGES.map((st, i) => <div key={st.id} className={`bt-node ${i < outcomes.length ? "done" : i === stage ? "now" : ""}`} style={{ left: `${12 + i * 33}%` }}><span>{i < outcomes.length ? <Icon n="check" size={16} /> : i + 1}</span><em>{st.title.replace("The ", "")}</em></div>)}
          <div className={`bt-party ${walking ? "walk" : ""}`} style={{ left: `${4 + Math.min(stage + (walking ? 1 : 0), 3) * 30}%` }}><Avatar a={{ ...avatar, bg: "plain" }} size={54} /></div>
          <svg className="bt-flag" viewBox="0 0 40 50" width="34" aria-hidden="true"><path d="M8 48V6h24l-6 8 6 8H8" fill="#FFB638" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" /></svg>
        </div>
        <div className="bt-stage">
          <div><span className="eyebrow">Stage {stage + 1} of 3</span><h3>{S.title}</h3><p className="small muted">{S.text}</p></div>
          <div className="roles">
            {S.roles.map(([r, label, sk]) => { const t = TEAM.find((x) => x.id === assign[r]); return (
              <button key={r} className={`role ${t ? "filled" : ""} ${pickT ? "ready" : ""}`} onClick={() => assignTo(r)} disabled={walking}>
                <span className="tiny muted">{SK[sk]}</span><strong className="small">{label}</strong>
                {t ? <span className="role-who"><Avatar a={t.a} size={34} />{t.name}</span> : <span className="role-who empty">{pickT ? "Tap to assign" : "Unassigned"}</span>}
              </button>
            ); })}
          </div>
          <button className="btn btn-gold" onClick={go} disabled={walking}>{walking ? "On the trail…" : stage >= 2 ? "Head for the summit" : "Set off"} <Icon n="flag" size={18} /></button>
        </div>
        <div className="team">
          {TEAM.map((t) => { const r = roleOf(t.id); return (
            <div key={t.id} className={`mate ${pickT === t.id ? "sel" : ""}`}>
              <button className="mate-main" onClick={() => setPickT(pickT === t.id ? null : t.id)} aria-pressed={pickT === t.id} disabled={walking}>
                <Avatar a={energy[t.id] <= 1 ? { ...t.a, eyes: "sleepy" } : t.a} size={58} />
                <span style={{ flex: 1, textAlign: "left" }}><strong>{t.name}</strong>{r && <span className="chip chip-blue" style={{ marginLeft: 6, padding: "2px 8px" }}>{S.roles.find((x) => x[0] === r)[1]}</span>}<span className="tiny muted" style={{ display: "block" }}>{t.open}</span></span>
              </button>
              <div className="mate-skills">{Object.entries(t.skills).map(([k, v]) => <span key={k} className="tiny" title={SK[k]}>{SK[k].split("-")[0]} <b>{"●".repeat(v)}<i>{"●".repeat(3 - v)}</i></b></span>)}</div>
              <div className="row between"><span className="energy tiny" aria-label={`Energy ${energy[t.id]} of 3`}>Energy {[0, 1, 2].map((i) => <i key={i} className={i < energy[t.id] ? "on" : ""} />)}</span>
                <button className="btn btn-sm btn-ghost" style={{ minHeight: 34, padding: "0 12px" }} onClick={() => checkIn(t)} disabled={walking}>{checked[t.id] ? "Checked in" : "Check in"}</button></div>
              {checked[t.id] && <p className="tiny note">“{t.hidden}”</p>}
            </div>
          ); })}
        </div>
      </div>
    </GameShell>
  );
}
