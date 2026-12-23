import React, { useMemo, useState } from "react";
import { useApp, go, firstName, ToastHost } from "./store.jsx";
import { Avatar } from "./avatar.jsx";
import { Icon, Logo, Sparkle } from "./art.jsx";
import { Bar, Modal } from "./ui.jsx";
import { PERSPECTIVES, P, PK, STYLES, STYLE_KEYS, PREFS, PROJECTS, styleOf, topPerspectives, level, analyze, missingPerspectives, buildOptions, explain, compareTeams, pairGuide } from "./model.js";
import { proOf } from "./hub.js";
import { DnaFlower, PerspectiveBars, StyleMix, StyleBadge, PChip, Face } from "./viz.jsx";

let simSeed = null; // { name, members, baseline, teamId }
const openSim = (seed) => { simSeed = seed; go("m-sim"); };
const ago = (t) => { const h = Math.round((Date.now() - t) / 3600e3); return h < 1 ? "just now" : h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`; };
const teamName = (state, id) => state.teams.find((t) => t.id === id)?.name || "No team yet";

const NAV = [["m-overview", "Overview", "home"], ["m-teams", "Teams", "people"], ["m-people", "People", "user"], ["m-builder", "Team Builder", "sparkle"], ["m-sim", "Simulator", "explore"]];
export function MShell({ route, children, top }) {
  const { state } = useApp();
  const fresh = state.activity.filter((a) => a.fresh).length;
  const cur = route.startsWith("m-team-") ? "m-teams" : route.startsWith("m-person-") ? "m-people" : route.startsWith("m-sim") ? "m-sim" : route;
  return (
    <div className="mshell">
      <aside className="mside">
        <span className="brand" style={{ padding: "0 8px 6px" }}><Logo size={34} /><span className="wordmark">Personality<b>Hire</b></span></span>
        <p className="mtag">Different people. Stronger teams.</p>
        <nav aria-label="Manager" style={{ display: "grid", gap: 4, marginTop: 18 }}>{NAV.map(([r, l, i]) => <button key={r} className="nav-item" aria-current={cur === r ? "page" : undefined} onClick={() => go(r)}><Icon n={i} size={20} />{l}{r === "m-overview" && fresh > 0 && <span className="nbadge">{fresh}</span>}</button>)}</nav>
        <div className="side-foot" style={{ marginTop: "auto" }}><span className="co-mark" style={{ width: 40, height: 40, background: "#24649B", fontSize: 15 }}>LL</span><div style={{ lineHeight: 1.25 }}><strong className="small">Dana Mor</strong><span className="tiny muted" style={{ display: "block" }}>Head of Product · Lumen Labs</span></div></div>
      </aside>
      <ToastHost /><main className="mmain" id="mmain"><div className="mtopbar">{top}</div><div className="fade-in" key={route}>{children}</div></main>
    </div>
  );
}

function Head({ eyebrow, title, sub, action, back }) {
  return (
    <div className="mhead">
      <div>{back && <button className="linkish small" style={{ marginBottom: 8 }} onClick={() => go(back[0])}><Icon n="back" size={14} /> {back[1]}</button>}{eyebrow && <span className="eyebrow" style={{ display: "block" }}>{eyebrow}</span>}<h1 className="mh1">{title}</h1>{sub && <p className="muted" style={{ marginTop: 6, maxWidth: 720 }}>{sub}</p>}</div>
      {action}
    </div>
  );
}
const AiTag = ({ text = "Team assistant" }) => <span className="ai-tag"><Sparkle size={14} color="#182C4D" />{text}</span>;

// ---------- overview ----------
export function MOverview() {
  const { state, byId, people, dispatch } = useApp();
  const teams = state.teams.map((t) => ({ ...t, ms: t.members.map(byId).filter(Boolean) }));
  const disc = teams.find((t) => t.id === "discovery");
  const miss = disc ? missingPerspectives(disc.ms, people)[0] : null;
  React.useEffect(() => { const t = setTimeout(() => dispatch({ type: "seen" }), 4000); return () => clearTimeout(t); }, []);
  return (
    <div>
      <Head eyebrow="Good morning, Dana" title="Different people. Stronger teams." sub="See what each team brings, where perspectives are missing, and how a new combination could change the way people work together." action={<div className="row" style={{ gap: 8 }}><button className="btn btn-ghost" onClick={() => go("m-sim")}>Open simulator</button><button className="btn btn-gold" onClick={() => go("m-builder")}><Icon n="sparkle" size={18} />Build a team</button></div>} />
      {miss && disc && (
        <section className="insight-hero card">
          <div className="ih-text">
            <AiTag text="Team assistant · suggestion" />
            <h2 style={{ marginTop: 10 }}>{disc.name} may be missing a {P[miss.k].name.toLowerCase()} perspective</h2>
            <p className="muted" style={{ marginTop: 8 }}>{miss.why}</p>
            {miss.cands[0] && <p className="small" style={{ marginTop: 10 }}>For example, <strong>{miss.cands[0].name}</strong> ({teamName(state, miss.cands[0].team)}) shows this strongly in challenges.</p>}
            <div className="row wrap" style={{ gap: 8, marginTop: 16 }}>
              {miss.cands[0] && <button className="btn btn-primary" onClick={() => openSim({ name: disc.name, teamId: disc.id, baseline: disc.members, members: [...disc.members, miss.cands[0].id] })}>See the impact in the simulator <Icon n="arrow" /></button>}
              <button className="btn btn-ghost" onClick={() => go(`m-team-${disc.id}`)}>Open Team DNA</button>
            </div>
            <p className="tiny muted" style={{ marginTop: 12 }}>Based on challenge results, not on performance. The decision is yours.</p>
          </div>
          <div className="ih-viz"><DnaFlower scores={analyze(disc.ms).cov} size={280} labels={false} center={<text textAnchor="middle" y="8" fontSize="22" fontWeight="800" fill="#182C4D">{disc.ms.length}</text>} /></div>
        </section>
      )}
      <div className="mgrid2">
        <section>
          <div className="row between" style={{ marginBottom: 12 }}><h2 className="mh2">Your teams</h2><button className="btn btn-ghost btn-sm" onClick={() => go("m-teams")}>All teams</button></div>
          <div className="tgrid">{teams.map((t) => <TeamCard key={t.id} t={t} />)}</div>
        </section>
        <section className="card card-pad">
          <h3>Recent activity</h3>
          <ul className="feed">{state.activity.slice(0, 7).map((a, i) => { const p = a.who && byId(a.who); return (
            <li key={i} className={a.fresh ? "fresh" : ""}>{p ? <Face person={p} size={36} /> : <span className="nl-ico" style={{ width: 36, height: 36 }}><Icon n="people" size={16} /></span>}<div><p className="small">{a.text}</p><span className="tiny muted">{ago(a.at)}{a.fresh ? " · new" : ""}</span></div></li>
          ); })}</ul>
          <p className="tiny muted" style={{ marginTop: 10 }}>Employee challenge results update team views automatically.</p>
        </section>
      </div>
    </div>
  );
}

function TeamCard({ t }) {
  const { people } = useApp();
  const a = analyze(t.ms); const miss = missingPerspectives(t.ms, people);
  return (
    <button className="tcard card" onClick={() => go(`m-team-${t.id}`)}>
      <div className="tcard-top"><div><strong>{t.name}</strong><span className="tiny muted" style={{ display: "block" }}>{t.goal}</span></div><DnaFlower scores={a.cov} size={96} labels={false} /></div>
      <div className="faces">{t.ms.map((p) => <Face key={p.id} person={p} size={34} ring={p.isMe ? "#FFB638" : undefined} />)}</div>
      <div className="row wrap" style={{ gap: 6, marginTop: 10 }}>
        <span className="chip chip-blue">{a.covered}/8 perspectives</span>
        <span className="chip">{a.styleCount}/4 thinking styles</span>
        {miss.length > 0 && <span className="chip chip-gold">Missing: {P[miss[0].k].name}</span>}
        {a.pending.length > 0 && <span className="chip chip-outline">{a.pending.length} in progress</span>}
      </div>
    </button>
  );
}

export function MTeams() {
  const { state, byId } = useApp();
  const teams = state.teams.map((t) => ({ ...t, ms: t.members.map(byId).filter(Boolean) }));
  return (<div><Head eyebrow="Teams" title="Your teams" sub="Every team has its own mix of perspectives and thinking styles." action={<button className="btn btn-gold" onClick={() => go("m-builder")}><Icon n="plus" size={18} />New team</button>} /><div className="tgrid wide">{teams.map((t) => <TeamCard key={t.id} t={t} />)}</div></div>);
}

// ---------- team detail ----------
export function teamTips(ms) {
  const a = analyze(ms); const tips = [];
  const s = a.styles;
  if (s.big >= 2 && s.struct === 0) tips.push("Many big-picture thinkers and few structured ones: end each meeting with owners and dates.");
  if (s.logic === 0) tips.push("No one leans logical: agree upfront which evidence will guide decisions.");
  if (s.rel === 0) tips.push("No relational thinker: check in on how changes land with the people affected.");
  const dec = ms.map((m) => m.prefs?.decide).filter(Boolean);
  if (dec.includes("reflect") && dec.includes("room")) tips.push("Some reflect before deciding, others decide in the room: send a short pre-read before decision meetings.");
  const com = ms.map((m) => m.prefs?.comm).filter(Boolean);
  if (com.includes("async") && com.includes("live")) tips.push("Mixed communication styles: follow live discussions with a written summary.");
  const fb = ms.map((m) => m.prefs?.feedback).filter(Boolean);
  if (fb.includes("direct") && fb.includes("gentle")) tips.push("Feedback preferences differ: agree on how and where you give critique.");
  if (a.overlaps.length) tips.push(`Several people lean ${P[a.overlaps[0]].name.toLowerCase()}: rotate who speaks first so other views get airtime.`);
  return tips.slice(0, 5);
}
export function MTeam({ id }) {
  const { state, byId, people } = useApp();
  const t = state.teams.find((x) => x.id === id);
  const [tab, setTab] = useState("dna");
  const [act, setAct] = useState(null);
  const [pa, setPa] = useState(null), [pb, setPb] = useState(null);
  if (!t) return <p>Team not found.</p>;
  const ms = t.members.map(byId).filter(Boolean);
  const a = analyze(ms); const miss = missingPerspectives(ms, people);
  const A = pa && byId(pa), B = pb && byId(pb); const g = A && B && pairGuide(A, B);
  return (
    <div>
      <Head back={["m-teams", "Teams"]} eyebrow={`${ms.length} people`} title={t.name} sub={t.goal} action={<button className="btn btn-primary" onClick={() => openSim({ name: t.name, teamId: t.id, baseline: t.members, members: t.members })}><Icon n="explore" size={18} />Open in simulator</button>} />
      <div className="row wrap" style={{ gap: 8, marginBottom: 18 }}>{ms.map((m) => <button key={m.id} className="mchip" onClick={() => go(`m-person-${m.id}`)}><Face person={m} size={30} ring={m.isMe ? "#FFB638" : undefined} />{m.name}{m.assessed < 3 && <span className="tiny muted"> · in progress</span>}</button>)}</div>
      <div className="seg" style={{ maxWidth: 380 }}>{[["dna", "Team DNA"], ["guide", "Collaboration guide"]].map(([k, l]) => <button key={k} aria-selected={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === "dna" ? (
        <div className="dna-grid" style={{ marginTop: 18 }}>
          <section className="card card-pad dna-main">
            <DnaFlower scores={a.cov} size={500} active={act} onActive={setAct} who={a.who} center={<text textAnchor="middle" y="8" fontSize="22" fontWeight="800" fill="#182C4D">{ms.length}</text>} />
            <p className="tiny muted" style={{ textAlign: "center" }}>Tap a perspective to see who brings it.</p>
          </section>
          <section className="stack-m">
            {act ? (
              <div className="card card-pad"><div className="row" style={{ gap: 8 }}><span className="pdot" style={{ background: P[act].color, width: 14, height: 14 }} /><h3>{P[act].name}</h3><span className="chip">{level(a.cov[act])}</span></div><p className="small muted" style={{ marginTop: 6 }}>Someone who {P[act].does}.</p>
                <h4 style={{ marginTop: 14 }}>Who brings it</h4>{a.who[act].length ? <div className="stack-s" style={{ marginTop: 8 }}>{a.who[act].map((m) => <div key={m.id} className="row" style={{ gap: 10 }}><Face person={m} size={34} /><span className="small"><strong>{m.name}</strong> · {level(m.p[act]).toLowerCase()}</span></div>)}</div> : <p className="small muted" style={{ marginTop: 6 }}>No one strongly yet.</p>}</div>
            ) : (
              <div className="card card-pad">
                <h3>At a glance</h3>
                <div className="kpis"><div><strong>{a.covered}<small>/8</small></strong><span>perspectives covered</span></div><div><strong>{a.styleCount}<small>/4</small></strong><span>thinking styles</span></div><div><strong>{a.overlaps.length}</strong><span>overlaps</span></div></div>
                <h4 style={{ marginTop: 16 }}>Thinking styles</h4><div style={{ marginTop: 8 }}><StyleMix styles={a.styles} total={ms.length} /></div>
                {a.overlaps.length > 0 && <><h4 style={{ marginTop: 16 }}>Overlapping strengths</h4><div className="row wrap" style={{ gap: 6, marginTop: 8 }}>{a.overlaps.map((k) => <PChip key={k} k={k} strong />)}</div><p className="tiny muted" style={{ marginTop: 6 }}>Shared strengths are a foundation — and a possible blind spot.</p></>}
              </div>
            )}
            {miss.length > 0 && (
              <div className="card card-pad miss">
                <AiTag text="Missing perspective" />
                {miss.slice(0, 2).map((m) => (
                  <div key={m.k} className="miss-item">
                    <div className="row" style={{ gap: 8 }}><span className="pdot" style={{ background: P[m.k].color, width: 14, height: 14 }} /><h3>{P[m.k].name}</h3><span className="chip chip-outline">{m.severity === "gap" ? "Gap" : "Thin"}</span></div>
                    <p className="small" style={{ marginTop: 6 }}>{m.why}</p>
                    {m.cands.length > 0 && <div className="stack-s" style={{ marginTop: 10 }}>{m.cands.slice(0, 2).map((c) => (
                      <div key={c.id} className="cand"><Face person={c} size={36} /><div style={{ flex: 1 }}><strong className="small">{c.name}</strong><span className="tiny muted" style={{ display: "block" }}>{c.role} · {teamName(state, c.team)}</span></div><button className="btn btn-soft btn-sm" onClick={() => openSim({ name: t.name, teamId: t.id, baseline: t.members, members: [...t.members, c.id] })}>Try in simulator</button></div>
                    ))}</div>}
                  </div>
                ))}
                <p className="tiny muted">Suggestions explain their reasoning and aren't predictions of success.</p>
              </div>
            )}
            {a.pending.length > 0 && <div className="card card-pad"><p className="small"><strong>{a.pending.map(firstName).join(", ")}</strong> {a.pending.length > 1 ? "are" : "is"} still completing challenges ({a.pending.map((p) => `${p.assessed}/6`).join(", ")}). This view updates as results come in.</p></div>}
          </section>
        </div>
      ) : (
        <div className="dna-grid" style={{ marginTop: 18 }}>
          <section className="card card-pad">
            <h3>How this team can work well together</h3>
            <ul className="obs big">{teamTips(ms).map((x, i) => <li key={i}>{x}</li>)}</ul>
            <h4 style={{ marginTop: 18 }}>Preferences at a glance</h4>
            <table className="ptable"><thead><tr><th></th>{Object.values(PREFS).map((p) => <th key={p.label}>{p.label}</th>)}</tr></thead><tbody>{ms.map((m) => <tr key={m.id}><td><span className="row" style={{ gap: 8 }}><Face person={m} size={28} />{firstName(m)}</span></td>{Object.entries(PREFS).map(([k, p]) => <td key={k}>{m.prefs?.[k] ? (p.a[0] === m.prefs[k] ? p.a[1] : p.b[1]) : "—"}</td>)}</tr>)}</tbody></table>
            <p className="tiny muted" style={{ marginTop: 8 }}>Self-described by each person.</p>
          </section>
          <section className="card card-pad">
            <h3>Pair guide</h3>
            <p className="small muted" style={{ marginTop: 4 }}>Pick two people to see how they can work best together.</p>
            {[[pa, setPa, pb], [pb, setPb, pa]].map(([v, set, other], i) => <div key={i} className="row wrap" style={{ gap: 6, marginTop: 12 }}>{ms.map((m) => <button key={m.id} className="pill-toggle" style={{ minHeight: 40, paddingLeft: 6 }} aria-pressed={v === m.id} disabled={other === m.id} onClick={() => set(m.id)}><Face person={m} size={26} />{firstName(m)}</button>)}</div>)}
            {g ? <div style={{ marginTop: 16 }}><div className="row" style={{ gap: 8 }}><Face person={A} size={44} /><Icon n="plus" /><Face person={B} size={44} /><span className="small muted">{STYLES[g.sa]?.name} + {STYLES[g.sb]?.name}</span></div>{g.leverage && <p className="small" style={{ marginTop: 10 }}>{g.leverage}</p>}<ul className="obs big">{g.tips.map((x, i) => <li key={i}>{x}</li>)}</ul></div> : <p className="small muted" style={{ marginTop: 14 }}>Select two people above.</p>}
          </section>
        </div>
      )}
    </div>
  );
}

// ---------- people ----------
export function MPeople() {
  const { people, state } = useApp();
  const [q, setQ] = useState(""); const [team, setTeam] = useState("all"); const [pk, setPk] = useState(null);
  const list = people.filter((p) => (team === "all" || (p.team || "none") === team) && (!q || (p.name + p.role).toLowerCase().includes(q.toLowerCase())) && (!pk || (p.p[pk] || 0) >= 68)).sort((a, b) => (pk ? (b.p[pk] || 0) - (a.p[pk] || 0) : 0));
  return (
    <div>
      <Head eyebrow="People" title="Everyone brings something different" sub="Profiles come from short challenges and what people say about themselves. They describe tendencies, not ability." />
      <div className="mfilters"><div className="search" style={{ marginTop: 0, flex: "1 1 260px" }}><Icon n="explore" size={18} /><input className="input" placeholder="Search by name or role" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search people" /></div>
        <select className="input" style={{ width: 220 }} value={team} onChange={(e) => setTeam(e.target.value)} aria-label="Team"><option value="all">All teams</option>{state.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}<option value="none">No team yet</option></select></div>
      <div className="row wrap" style={{ gap: 6, margin: "12px 0 18px" }}><span className="tiny muted" style={{ fontWeight: 700 }}>Strong in:</span>{PERSPECTIVES.map((p) => <button key={p.k} className="pill-toggle" style={{ minHeight: 34, fontSize: 13 }} aria-pressed={pk === p.k} onClick={() => setPk(pk === p.k ? null : p.k)}><span className="pdot" style={{ background: p.color }} />{p.name}</button>)}</div>
      <div className="pgrid">{list.map((p) => (
        <button key={p.id} className="pcard card" onClick={() => go(`m-person-${p.id}`)}>
          <div className="row" style={{ gap: 12 }}><Face person={p} size={58} ring={p.isMe ? "#FFB638" : undefined} /><div style={{ textAlign: "left" }}><strong>{p.name}</strong><span className="tiny muted" style={{ display: "block" }}>{p.role} · {teamName(state, p.team)}</span></div></div>
          <div className="row wrap" style={{ gap: 4, marginTop: 12 }}>{topPerspectives(p, 2).length ? topPerspectives(p, 2).map((k) => <PChip key={k} k={k} strong />) : <span className="chip chip-outline">Assessment in progress</span>}</div>
          <div style={{ marginTop: 8 }}><DnaFlower scores={p.p} size={110} labels={false} /></div>
        </button>
      ))}</div>
    </div>
  );
}

export function MPerson({ id }) {
  const { byId, people, state } = useApp();
  const p = byId(id);
  if (!p) return <p>Person not found.</p>;
  const light = PK.filter((k) => p.p[k] != null && p.p[k] < 55);
  const comp = light.length ? people.filter((o) => o.id !== p.id && light.some((k) => (o.p[k] || 0) >= 78)).map((o) => ({ o, fills: light.filter((k) => (o.p[k] || 0) >= 78) })).sort((a, b) => b.fills.length - a.fills.length).slice(0, 3) : [];
  const tops = topPerspectives(p, 2);
  return (
    <div>
      <Head back={["m-people", "People"]} eyebrow={`${p.role} · ${teamName(state, p.team)}`} title={p.name} sub={tops.length ? `${firstName(p)} ${P[tops[0]].does}${tops[1] ? `, and ${P[tops[1]].does.split(" and ")[0]}` : ""}.` : "Still completing challenges — this profile fills in as results come in."} />
      <div className="person-grid">
        <section className="card card-pad stack-m">
          <div className="hp-scene" style={{ width: "100%" }}><Avatar a={{ ...p.avatar, bg: "plain" }} size={160} /></div>
          <StyleBadge person={p} />
          {(() => { const pro = proOf(p, state); return <div><span className="chip chip-gold">Self-reported</span><h4 style={{ marginTop: 10 }}>Professional skills</h4><div className="row wrap" style={{ gap: 6, marginTop: 6 }}>{pro.skills.length ? pro.skills.map((x) => <span key={x} className="chip">{x}</span>) : <span className="small muted">Not shared yet</span>}</div><ul className="prefs" style={{ marginTop: 10 }}><li><span className="tiny muted">Experience</span><strong className="small">{pro.years} years</strong></li><li><span className="tiny muted">Availability</span><strong className="small">{pro.hours} h/week</strong></li><li><span className="tiny muted">Interests</span><strong className="small">{pro.interests.join(", ") || "—"}</strong></li></ul></div>; })()}
          <div><h4>Motivated by</h4><div className="row wrap" style={{ gap: 6, marginTop: 6 }}>{p.motivations.length ? p.motivations.map((m) => <span key={m} className="chip">{m}</span>) : <span className="small muted">Not shared yet</span>}</div></div>
          <div><h4>Collaboration preferences</h4><ul className="prefs">{Object.entries(PREFS).map(([k, pr]) => { const v = p.prefs?.[k]; return <li key={k}><span className="tiny muted">{pr.label}</span><strong className="small">{v ? (pr.a[0] === v ? pr.a[1] : pr.b[1]) : "Not shared"}</strong></li>; })}</ul></div>
        </section>
        <section className="card card-pad">
          <div className="row between"><h3>Human Profile</h3><span className="chip chip-blue">{p.assessed} game{p.assessed === 1 ? "" : "s"} played</span></div>
          <div style={{ textAlign: "center" }}><DnaFlower scores={p.p} size={380} own empty={{ title: "No games played yet" }} /></div>
          <h4 style={{ marginTop: 6 }}>Five core strengths</h4>
          {p.strengths.length ? <ol className="strengths">{p.strengths.map((s, i) => <li key={s}><span>{i + 1}</span>{s}</li>)}</ol> : <p className="small muted">Appears after the first challenge.</p>}
        </section>
        <section className="stack-m">
          <div className="card card-pad"><AiTag text="Complementary colleagues" /><p className="small muted" style={{ marginTop: 8 }}>People who bring what {firstName(p)} shows less of.</p>
            {comp.length ? <div className="stack-s" style={{ marginTop: 10 }}>{comp.map(({ o, fills }) => <button key={o.id} className="cand" style={{ width: "100%", textAlign: "left" }} onClick={() => go(`m-person-${o.id}`)}><Face person={o} size={36} /><div style={{ flex: 1 }}><strong className="small">{o.name}</strong><span className="tiny muted" style={{ display: "block" }}>Brings {fills.map((k) => P[k].name.toLowerCase()).join(", ")}</span></div><Icon n="chevron" size={16} /></button>)}</div> : <p className="small muted" style={{ marginTop: 8 }}>Not enough data yet.</p>}
          </div>
          <p className="tiny muted">Profiles describe tendencies seen in short challenges. They're not measures of ability or performance.</p>
        </section>
      </div>
    </div>
  );
}

// ---------- smart team builder ----------
export function MBuilder() {
  const { people, dispatch, notify } = useApp();
  const [f, setF] = useState({ name: PROJECTS[0].name, objective: PROJECTS[0].objective, size: PROJECTS[0].size, want: PROJECTS[0].want, must: [] });
  const [opts, setOpts] = useState(null);
  const [saveFor, setSaveFor] = useState(null);
  const run = () => setOpts(buildOptions(f, people));
  return (
    <div>
      <Head eyebrow="Smart Team Builder" title="Find the right combination, not just the right person" sub="Describe the project. The team assistant suggests combinations of people and explains why they could work well together." />
      <div className="builder">
        <section className="card card-pad stack-m bform">
          <div><h4 style={{ marginBottom: 8 }}>Start from a scenario</h4><div className="row wrap" style={{ gap: 6 }}>{PROJECTS.map((p) => <button key={p.id} className="pill-toggle" style={{ minHeight: 36, fontSize: 13 }} aria-pressed={f.name === p.name} onClick={() => { setF({ name: p.name, objective: p.objective, size: p.size, want: p.want, must: [] }); setOpts(null); }}>{p.name}</button>)}</div></div>
          <div className="field"><label htmlFor="b-n">Project</label><input id="b-n" className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
          <div className="field"><label htmlFor="b-o">Objective</label><textarea id="b-o" className="input" style={{ minHeight: 80 }} value={f.objective} onChange={(e) => setF({ ...f, objective: e.target.value })} /></div>
          <div className="field"><label htmlFor="b-s">Team size: {f.size}</label><input id="b-s" type="range" min="3" max="7" value={f.size} onChange={(e) => setF({ ...f, size: +e.target.value })} /></div>
          <div><h4 style={{ marginBottom: 8 }}>Qualities this project needs most</h4><div className="row wrap" style={{ gap: 6 }}>{PERSPECTIVES.map((p) => { const on = f.want.includes(p.k); return <button key={p.k} className="pill-toggle" style={{ minHeight: 36, fontSize: 13 }} aria-pressed={on} onClick={() => setF({ ...f, want: on ? f.want.filter((x) => x !== p.k) : [...f.want, p.k] })}><span className="pdot" style={{ background: p.color }} />{p.name}</button>; })}</div></div>
          <div><h4 style={{ marginBottom: 8 }}>Must include <span className="tiny muted">· optional</span></h4><div className="row wrap" style={{ gap: 6 }}>{people.filter((p) => p.assessed >= 3).map((p) => { const on = f.must.includes(p.id); return <button key={p.id} className="pill-toggle" style={{ minHeight: 34, fontSize: 12.5, paddingLeft: 4 }} aria-pressed={on} disabled={!on && f.must.length >= f.size - 1} onClick={() => setF({ ...f, must: on ? f.must.filter((x) => x !== p.id) : [...f.must, p.id] })}><Face person={p} size={24} />{firstName(p)}</button>; })}</div></div>
          <button className="btn btn-gold" onClick={run}><Sparkle size={18} color="#182C4D" />Suggest teams</button>
          <p className="tiny muted">Only people with at least 3 completed challenges are suggested.</p>
        </section>
        <section className="stack-m">
          {!opts && <div className="card card-pad empty-b"><Sparkle size={32} /><h3>Your suggestions will appear here</h3><p className="small muted">Pick a scenario or describe your own project, then press Suggest teams.</p></div>}
          {opts && opts.map((o, i) => (
            <article key={o.key} className="card card-pad bopt fade-up" style={{ animationDelay: `${i * 0.08}s` }}>
              <div className="opt-head"><div><AiTag text={`Option ${i + 1} · ${o.label}`} /><p className="small muted" style={{ marginTop: 6 }}>{o.blurb}</p></div><DnaFlower scores={o.analysis.cov} size={120} labels={false} /></div>
              <p className="small" style={{ fontWeight: 700, marginTop: 6 }}>{o.summary}</p>
              <ul className="reasons">{o.reasons.map(({ m, why }) => <li key={m.id}><Face person={m} size={34} /><div><strong className="small">{m.name}</strong> <span className="tiny muted">· {m.role}</span><span className="tiny" style={{ display: "block" }}>{why}</span></div></li>)}</ul>
              {o.watch.length > 0 && <div className="watch"><strong className="tiny">Worth watching</strong>{o.watch.map((w, j) => <p key={j} className="tiny">{w}</p>)}</div>}
              <div className="row wrap" style={{ gap: 8, marginTop: 12 }}><button className="btn btn-primary btn-sm" onClick={() => openSim({ name: f.name, members: o.members.map((m) => m.id), baseline: o.members.map((m) => m.id) })}><Icon n="explore" size={16} />Adjust in simulator</button><button className="btn btn-ghost btn-sm" onClick={() => setSaveFor(o)}>Save as team</button></div>
            </article>
          ))}
          {opts && <p className="tiny muted">Suggestions are a starting point based on challenge results. They don't predict success — you make the final call.</p>}
        </section>
      </div>
      {saveFor && <SaveTeam members={saveFor.members.map((m) => m.id)} name={f.name} goal={f.objective} onClose={() => setSaveFor(null)} />}
    </div>
  );
}

function SaveTeam({ members, name, goal, teamId, onClose }) {
  const { dispatch, notify, state } = useApp();
  const [n, setN] = useState(name || "New team"); const [g, setG] = useState(goal || "");
  const existing = teamId && state.teams.find((t) => t.id === teamId);
  const [mode, setMode] = useState(existing ? "update" : "new");
  const save = () => {
    const id = mode === "update" && existing ? existing.id : `t-${Date.now().toString(36)}`;
    dispatch({ type: "saveTeam", team: { id, name: n.trim() || "New team", goal: g, members } });
    notify(mode === "update" ? "Team updated" : "Team saved"); onClose(); go(`m-team-${id}`);
  };
  return (
    <Modal onClose={onClose} label="Save team">
      <h2>Save team</h2>
      {existing && <div className="seg" style={{ marginTop: 12 }}>{[["update", `Update ${existing.name}`], ["new", "Save as new team"]].map(([k, l]) => <button key={k} aria-selected={mode === k} onClick={() => setMode(k)}>{l}</button>)}</div>}
      <div className="stack-m" style={{ marginTop: 14 }}>
        {(mode === "new") && <><div className="field"><label htmlFor="st-n">Team name</label><input id="st-n" className="input" value={n} onChange={(e) => setN(e.target.value)} /></div><div className="field"><label htmlFor="st-g">Goal</label><input id="st-g" className="input" value={g} onChange={(e) => setG(e.target.value)} /></div></>}
        <p className="small muted">{members.length} people. This is a planning change inside the prototype — nobody is notified.</p>
        <div className="row"><button className="btn btn-primary" onClick={save}>Save</button><button className="btn btn-ghost" onClick={onClose}>Cancel</button></div>
      </div>
    </Modal>
  );
}

// ---------- simulator ----------
export function MSim() {
  const { state, people, byId } = useApp();
  const init = simSeed || { name: "Product Discovery", teamId: "discovery", baseline: state.teams.find((t) => t.id === "discovery")?.members || [], members: state.teams.find((t) => t.id === "discovery")?.members || [] };
  const [seed, setSeed] = useState(init);
  const [cur, setCur] = useState(init.members);
  const [over, setOver] = useState(false);
  const [q, setQ] = useState("");
  const [save, setSave] = useState(false);
  const [last, setLast] = useState(null);
  React.useEffect(() => { simSeed = null; }, []);
  const base = seed.baseline.map(byId).filter(Boolean), now = cur.map(byId).filter(Boolean);
  const { A, B, notes } = compareTeams(base, now);
  const lastCmp = last ? compareTeams(last.before.map(byId).filter(Boolean), now) : null;
  const pool = people.filter((p) => !cur.includes(p.id) && (!q || p.name.toLowerCase().includes(q.toLowerCase())));
  const gapKs = PK.filter((k) => B.strong[k] === 0);
  const fills = (p) => gapKs.filter((k) => (p.p[k] || 0) >= 68);
  pool.sort((a, b) => fills(b).length - fills(a).length);
  const add = (id) => { if (cur.includes(id) || cur.length >= 8) return; setLast({ before: cur, who: id, kind: "add" }); setCur([...cur, id]); };
  const remove = (id) => { setLast({ before: cur, who: id, kind: "remove" }); setCur(cur.filter((x) => x !== id)); };
  const load = (t) => { const s = { name: t.name, teamId: t.id, baseline: t.members, members: t.members }; setSeed(s); setCur(t.members); setLast(null); };
  const onDrop = (e, target) => { e.preventDefault(); setOver(false); const id = e.dataTransfer.getData("text/plain"); const from = e.dataTransfer.getData("from"); if (target === "team" && from === "pool") add(id); if (target === "pool" && from === "team") remove(id); };
  const lp = last && byId(last.who);
  return (
    <div>
      <Head eyebrow="Team Simulator" title={seed.name || "New team"} sub="Drag people in and out and watch how the team's perspectives change. The dashed outline shows where you started." action={<div className="row" style={{ gap: 8 }}><select className="input" style={{ width: 220 }} value={seed.teamId || ""} onChange={(e) => { const t = state.teams.find((x) => x.id === e.target.value); if (t) load(t); }} aria-label="Load a team"><option value="" disabled>Load a team…</option>{state.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select><button className="btn btn-ghost" onClick={() => { setCur(seed.baseline); setLast(null); }}><Icon n="reset" size={16} />Reset</button><button className="btn btn-primary" onClick={() => setSave(true)}>Save team</button></div>} />
      <div className="sim">
        <aside className="card sim-pool" onDragOver={(e) => e.preventDefault()} onDrop={(e) => onDrop(e, "pool")}>
          <h3>People</h3>
          <div className="search" style={{ marginTop: 10 }}><Icon n="explore" size={16} /><input className="input" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search people" /></div>
          <p className="tiny muted" style={{ margin: "8px 0" }}>Drag onto the team, or use +. People who fill a current gap come first.</p>
          <div className="pool-list">{pool.map((p) => { const f = fills(p); return (
            <div key={p.id} className="pool-card" draggable onDragStart={(e) => { e.dataTransfer.setData("text/plain", p.id); e.dataTransfer.setData("from", "pool"); }}>
              <Face person={p} size={38} />
              <div style={{ flex: 1, minWidth: 0 }}><strong className="small">{p.name}</strong><span className="tiny muted" style={{ display: "block" }}>{topPerspectives(p, 2).map((k) => P[k].name).join(" · ") || "In progress"}</span>{f.length > 0 && <span className="fills">Fills {f.map((k) => P[k].name.toLowerCase()).join(", ")}</span>}</div>
              <button className="btn btn-icon btn-soft" style={{ width: 34, height: 34, minHeight: 34 }} onClick={() => add(p.id)} aria-label={`Add ${p.name}`}><Icon n="plus" size={16} /></button>
            </div>
          ); })}</div>
        </aside>
        <section className={`card sim-team ${over ? "over" : ""}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => onDrop(e, "team")}>
          <div className="row between"><h3>Team · {now.length}</h3><span className="tiny muted">Drag a card back to the list to remove</span></div>
          <div className="team-cards">
            {now.map((m) => (
              <div key={m.id} className={`tm-card ${seed.baseline.includes(m.id) ? "" : "new"}`} draggable onDragStart={(e) => { e.dataTransfer.setData("text/plain", m.id); e.dataTransfer.setData("from", "team"); }}>
                <button className="tm-x" onClick={() => remove(m.id)} aria-label={`Remove ${m.name}`}><Icon n="close" size={14} /></button>
                <Face person={m} size={64} ring={m.isMe ? "#FFB638" : undefined} />
                <strong className="small">{m.name}</strong>
                <span className="tiny muted">{m.role}</span>
                <div className="row wrap" style={{ gap: 3, justifyContent: "center", marginTop: 6 }}>{topPerspectives(m, 2).map((k) => <PChip key={k} k={k} />)}</div>
                {!seed.baseline.includes(m.id) && <span className="new-tag">Added</span>}
              </div>
            ))}
            <div className="tm-drop"><Icon n="plus" size={22} /><span className="tiny">Drop someone here</span></div>
          </div>
          {lp && lastCmp && (
            <div className="impact fade-up" key={last.who + last.kind + cur.length}>
              <Face person={lp} size={40} />
              <div><strong className="small">{last.kind === "add" ? `Adding ${firstName(lp)}` : `Removing ${firstName(lp)}`}</strong>
                {lastCmp.notes.length ? lastCmp.notes.map((n, i) => <p key={i} className={`tiny note-${n.tone}`}>{n.tone === "good" ? "▲" : "▼"} {n.text}</p>) : <p className="tiny muted">Little change in the team's overall mix.</p>}</div>
            </div>
          )}
        </section>
        <section className="card sim-viz">
          <h3>Team DNA</h3>
          <div style={{ textAlign: "center" }}><DnaFlower scores={B.cov} baseline={A.cov} size={330} center={<text textAnchor="middle" y="8" fontSize="22" fontWeight="800" fill="#182C4D">{now.length}</text>} /></div>
          <div className="kpis small3">
            <div><strong>{A.covered}→{B.covered}</strong><span>perspectives</span></div>
            <div><strong>{A.styleCount}→{B.styleCount}</strong><span>thinking styles</span></div>
            <div><strong>{A.overlaps.length}→{B.overlaps.length}</strong><span>overlaps</span></div>
          </div>
          <h4 style={{ marginTop: 14 }}>Compared with the start</h4>
          {notes.length ? <ul className="cnotes">{notes.map((n, i) => <li key={i} className={`note-${n.tone}`}>{n.tone === "good" ? "▲" : "▼"} {n.text}</li>)}</ul> : <p className="tiny muted" style={{ marginTop: 6 }}>No changes yet. Try adding someone who fills a gap.</p>}
          <h4 style={{ marginTop: 14 }}>Thinking styles</h4><div style={{ marginTop: 6 }}><StyleMix styles={B.styles} total={now.length} /></div>
          <p className="tiny muted" style={{ marginTop: 12 }}>These are possible dynamics based on challenge results, not predictions. You decide.</p>
        </section>
      </div>
      {save && <SaveTeam members={cur} name={seed.name} goal={state.teams.find((t) => t.id === seed.teamId)?.goal || ""} teamId={seed.teamId} onClose={() => setSave(false)} />}
    </div>
  );
}
