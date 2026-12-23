import React, { useState } from "react";
import { useApp } from "./store.jsx";
import { Icon } from "./art.jsx";
import { P, PK } from "./model.js";
import { Toggle } from "./shared.jsx";
import { go } from "./store.jsx";
import { proOf, relevance, isClosed } from "./hub.js";
import { Face } from "./viz.jsx";

export const teamOf = (pr, byId) => (pr.team?.members || []).filter((id) => ["accepted"].includes(pr.invites?.[id]?.status)).map(byId).filter(Boolean);

// Profile: where this person would add the most right now
export function AddMost() {
  const { state, me, byId } = useApp();
  if (!me.assessed) return null;
  const pro = proOf(me, state);
  const list = state.challenges.filter((c) => !isClosed(c)).map((c) => { const pr = state.projects.find((p) => p.id === c.projectId); const team = teamOf(pr, byId); return { c, pr, team, r: relevance(me, pro, pr, c, team) }; }).sort((a, b) => b.r.s - a.r.s).slice(0, 2);
  if (!list.length) return null;
  return (
    <section className="card card-pad">
      <h3>Where you'd add the most</h3>
      <div className="stack-s" style={{ marginTop: 12 }}>{list.map(({ c, pr, team, r }) => <button key={c.id} className="row-card" onClick={() => go(`e-ch-${c.id}`)}>{team.length ? <span className="faces tight">{team.slice(0, 2).map((m) => <Face key={m.id} person={m} size={30} />)}</span> : <span className="nl-ico"><Icon n="briefcase" size={16} /></span>}<span className="rc-text"><strong>{pr.name}</strong><small>{r.reasons[0].text}</small></span><Icon n="chevron" size={18} /></button>)}</div>
    </section>
  );
}

// Lightweight check-in about the team mix — never about individual performance.
export const MIX_Q = [["perspectives", "Did different perspectives lead to better decisions?"], ["covered", "Were the needed capabilities covered?"], ["used", "Were people's strengths put to use?"], ["complement", "Did people complement each other?"], ["styles", "Were different working styles handled well?"]];
const ANS = [["yes", "Yes"], ["partly", "Partly"], ["no", "No"]];
export function MixFeedback({ tid, who }) {
  const { state, dispatch, notify } = useApp();
  const done = state.teamFeedback?.[tid]?.[who];
  const [ans, setAns] = useState({});
  const [miss, setMiss] = useState([]);
  if (done) return <div className="note-good"><Icon n="check" size={16} /><span className="small">Thanks — this shapes future team suggestions.</span></div>;
  const ready = MIX_Q.every(([k]) => ans[k]);
  return (
    <div className="stack-m">
      {MIX_Q.map(([k, q]) => <div key={k}><p className="small" style={{ fontWeight: 600 }}>{q}</p><div className="row" style={{ gap: 6, marginTop: 8 }}>{ANS.map(([v, l]) => <Toggle key={v} on={ans[k] === v} onClick={() => setAns({ ...ans, [k]: v })}>{l}</Toggle>)}</div></div>)}
      <div><p className="small" style={{ fontWeight: 600 }}>What was missing? <span className="tiny muted">optional</span></p><div className="row wrap" style={{ gap: 6, marginTop: 8 }}>{PK.map((k) => <Toggle key={k} on={miss.includes(k)} onClick={() => setMiss(miss.includes(k) ? miss.filter((x) => x !== k) : [...miss, k])}><span className="pdot" style={{ background: P[k].color }} />{P[k].name}</Toggle>)}</div></div>
      <button className="btn btn-primary btn-sm" style={{ alignSelf: "flex-start" }} disabled={!ready} onClick={() => { dispatch({ type: "teamFeedback", tid, who, answers: ans, missing: miss }); notify("Thanks for the feedback"); }}>Send</button>
      <p className="tiny muted">About the mix, not about people. Answers are combined across the team.</p>
    </div>
  );
}
