import React, { useEffect, useMemo, useRef, useState } from "react";
import { useApp, go, firstName, ToastHost } from "./store.jsx";
import { Icon, Logo, GameArt } from "./art.jsx";
import { Modal, Bar } from "./ui.jsx";
import { GAMES } from "./data.js";
import { P, PK, PERSPECTIVES, STYLES, STYLE_KEYS, PEOPLE, analyze, topPerspectives, styleOf, level } from "./model.js";
import { DnaFlower, StyleMix, PChip, Face } from "./viz.jsx";
import { teamTips } from "./manager.jsx";
import { and, PRO, SKILLS, TYPES, PRIORITIES, LEAD, proOf, gamePerspectives, isClosed, daysLeft, ago, recommendGames, demonstrated, extractBrief, analyzeNeeds, gamePlan, QUESTIONS, DEPTS, compareTeams, personContext, learnedFor, diversityTarget, parseGap, fillGap, relevance, recommend, insights, replacements, responsibilities, poolFor } from "./hub.js";
import { EvTag, EvList, AiTag, Status, Empty, Steps, NotifList, Toggle } from "./shared.jsx";
import { MixFeedback } from "./feedback.jsx";

const NAV = [["m-dash", "Dashboard", "home"], ["m-projects", "Projects", "briefcase"], ["m-people", "People", "user"], ["m-builder", "Team Builder", "sparkle"], ["m-challenges", "Challenges", "flag"], ["m-notifs", "Notifications", "bell"]];
export function MShell({ route, children, top }) {
  const { state } = useApp();
  const unread = state.notifs.m.filter((n) => !n.read).length;
  const cur = route.startsWith("m-project") || route === "m-new" ? "m-projects" : route.startsWith("m-person") ? "m-people" : route.startsWith("m-challenge") || route.startsWith("m-publish") ? "m-challenges" : route.startsWith("m-team") ? "m-dash" : route;
  return (
    <div className="mshell">
      <aside className="mside">
        <span className="brand" style={{ padding: "0 8px 6px" }}><Logo size={34} /><span className="wordmark">Personality<b>Hire</b></span></span>
        <p className="mtag">Different people. Stronger teams.</p>
        <nav aria-label="Manager" style={{ display: "grid", gap: 4, marginTop: 18 }}>{NAV.map(([r, l, i]) => <button key={r} className="nav-item" aria-current={cur === r ? "page" : undefined} onClick={() => go(r)}><Icon n={i} size={20} />{l}{r === "m-notifs" && unread > 0 && <span className="nbadge">{unread}</span>}</button>)}</nav>
        <button className="btn btn-gold btn-sm" style={{ marginTop: 18 }} onClick={() => go("m-new")}><Icon n="plus" size={16} />New project</button>
        <div className="side-foot" style={{ marginTop: "auto" }}><span className="co-mark" style={{ width: 40, height: 40, background: "#24649B", fontSize: 15 }}>DM</span><div style={{ lineHeight: 1.25 }}><strong className="small">{LEAD.name}</strong><span className="tiny muted" style={{ display: "block" }}>{LEAD.role} · Lumen Labs</span></div></div>
      </aside>
      <ToastHost /><main className="mmain" id="mmain"><div className="mtopbar">{top}</div><div className="fade-in" key={route}>{children}</div></main>
    </div>
  );
}
export function Head({ eyebrow, title, sub, action, back }) {
  return (
    <div className="mhead">
      <div>{back && <button className="linkish small" style={{ marginBottom: 8 }} onClick={() => go(back[0])}><Icon n="back" size={14} /> {back[1]}</button>}{eyebrow && <span className="eyebrow" style={{ display: "block" }}>{eyebrow}</span>}<h1 className="mh1">{title}</h1>{sub && <p className="muted" style={{ marginTop: 6, maxWidth: 720 }}>{sub}</p>}</div>
      {action}
    </div>
  );
}
const STAGES = ["Define", "Recruit", "Build", "Invite", "Confirmed"];
const stageAt = (p) => ({ draft: 0, recruiting: 1, building: 2, inviting: 3, confirmed: 4 }[p.status] ?? 0);
const chOf = (state, p) => state.challenges.find((c) => c.id === p.challengeId);
const appsOf = (state, cid) => state.apps.filter((a) => a.challengeId === cid);

// ---------- simulated reach when a challenge goes live ----------
export function simulateLaunch(pr, ch, people, state) {
  const okDept = (d) => !ch.depts?.length || ch.depts.includes(d);
  const fict = people.filter((p) => !p.isMe && (PRO[p.id]?.hours || 0) >= ch.minHours && (p.assessed || 0) >= 3 && okDept(PRO[p.id]?.dept));
  const teamMs = (pr.team?.members || []).map((id) => people.find((x) => x.id === id)).filter(Boolean);
  const ranked = fict.filter((p) => !pr.team?.members?.includes(p.id)).map((p) => ({ p, r: relevance(p, proOf(p, state), pr, ch, teamMs) })).sort((a, b) => b.r.s - a.r.s);
  const apps = ranked.slice(0, 3).map(({ p }, i) => ({ personId: p.id, status: ["submitted", "in_progress", "interested"][i], games: i === 0 ? Object.fromEntries(ch.games.map((g) => [g, 1])) : i === 1 ? { [ch.games[0]]: 1 } : {} }));
  const me = people.find((p) => p.isMe);
  const notifyMe = (state.me.hours ?? 8) >= ch.minHours && okDept("Product");
  const r0 = notifyMe ? relevance(me, proOf(me, state), pr, ch, teamMs).reasons[0] : null;
  const meWhy = r0 && r0.tag !== "inf" ? r0.text.replace(/^Your/, "your").replace(/^You/, "you") : "";
  return { apps, notifyMe, meWhy, notified: fict.length + (notifyMe ? 1 : 0), strong: ranked.filter((x) => x.r.s >= 40).length };
}

// ---------- dashboard ----------
export function MDash() {
  const { state, byId } = useApp();
  const active = state.projects.filter((p) => p.status !== "confirmed");
  const openCh = state.challenges.filter((c) => !isClosed(c));
  const newApps = state.apps.filter((a) => a.status === "submitted");
  const pendingInv = state.projects.flatMap((p) => Object.entries(p.invites).filter(([, v]) => v.status === "pending").map(([id, v]) => ({ p, id, v })));
  const actions = [];
  for (const p of state.projects) {
    const bad = Object.entries(p.invites).filter(([id, v]) => ["declined", "expired"].includes(v.status) && p.team.members.includes(id));
    bad.forEach(([id, v]) => actions.push({ t: v.status === "expired" ? `${firstName(byId(id))}'s invitation to ${p.name} expired` : `${firstName(byId(id))} declined the invitation to ${p.name}`, sub: "See suggested replacements", link: `m-project-${p.id}-invites`, icon: "shuffle" }));
    const c = chOf(state, p);
    const sub = c ? appsOf(state, c.id).filter((a) => a.status === "submitted").length : 0;
    if (sub) actions.push({ t: `Review ${sub} new application${sub > 1 ? "s" : ""} for ${p.name}`, sub: "See how applicants could complement each other", link: `m-project-${p.id}-apps`, icon: "user" });
    if (c && isClosed(c) && p.status === "building" && !p.team.members.length) actions.push({ t: `${p.name}: applications closed — build the team`, sub: "Get AI team options from the applicants", link: `m-project-${p.id}-team`, icon: "sparkle" });
    if (p.status === "inviting" && p.team.members.length && p.team.members.every((id) => p.invites[id]?.status === "accepted")) actions.push({ t: `Everyone accepted for ${p.name}`, sub: "Confirm the team", link: `m-project-${p.id}-invites`, icon: "check" });
  }
  return (
    <div>
      <Head eyebrow="Good morning, Dana" title="Build teams that complement each other" action={<button className="btn btn-gold" onClick={() => go("m-new")}><Icon n="plus" size={18} />New project</button>} />
      <div className="kpis k4" style={{ marginBottom: 22 }}>
        <button onClick={() => go("m-projects")}><strong>{active.length}</strong><span>active projects</span></button>
        <button onClick={() => go("m-challenges")}><strong>{openCh.length}</strong><span>open challenges</span></button>
        <button onClick={() => go("m-challenges")}><strong>{newApps.length}</strong><span>new applications</span></button>
        <button onClick={() => go("m-projects")}><strong>{pendingInv.length}</strong><span>pending invitations</span></button>
      </div>
      <div className="mgrid2">
        <div className="stack-l">
          <section className="card card-pad">
            <AiTag text="Recommended actions" />
            {actions.length ? <ul className="alist">{actions.slice(0, 5).map((a, i) => <li key={i}><button onClick={() => go(a.link)}><span className="nl-ico"><Icon n={a.icon} size={16} /></span><span><strong className="small">{a.t}</strong><span className="tiny muted" style={{ display: "block" }}>{a.sub}</span></span><Icon n="chevron" size={16} /></button></li>)}</ul> : <p className="small muted" style={{ marginTop: 10 }}>Nothing needs you right now.</p>}
          </section>
          <section>
            <div className="row between" style={{ marginBottom: 12 }}><h2 className="mh2">Active projects</h2><button className="btn btn-ghost btn-sm" onClick={() => go("m-projects")}>All projects</button></div>
            <div className="tgrid">{active.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
          </section>
          <section>
            <h2 className="mh2" style={{ marginBottom: 12 }}>Existing teams</h2>
            <div className="row wrap" style={{ gap: 10 }}>{state.teams.map((t) => <button key={t.id} className="mchip" style={{ padding: "6px 14px 6px 6px" }} onClick={() => go(`m-team-${t.id}`)}><span className="faces tight">{t.members.slice(0, 3).map((id) => byId(id)).filter(Boolean).map((m) => <Face key={m.id} person={m} size={28} />)}</span>{t.name}</button>)}</div>
          </section>
        </div>
        <div className="stack-l">
          <section className="card card-pad">
            <div className="row between"><h3>Incoming applications</h3><button className="linkish small" onClick={() => go("m-challenges")}>Challenges</button></div>
            <ul className="feed">{[...state.apps].filter((a) => a.status !== "withdrawn").sort((a, b) => b.at - a.at).slice(0, 5).map((a) => { const p = byId(a.personId); const pr = state.projects.find((x) => x.challengeId === a.challengeId); return p && pr ? <li key={a.id}><Face person={p} size={36} ring={p.isMe ? "#FFB638" : undefined} /><div><p className="small"><strong>{p.name}</strong> · {pr.name}</p><span className="tiny muted"><Status s={a.status} /> {ago(a.at)}</span></div></li> : null; })}</ul>
          </section>
          <section className="card card-pad">
            <h3>Pending invitations</h3>
            {pendingInv.length ? <ul className="feed">{pendingInv.map(({ p, id, v }) => { const m = byId(id); return <li key={p.id + id}><Face person={m} size={36} ring={m.isMe ? "#FFB638" : undefined} /><div><p className="small"><strong>{m.name}</strong> · {p.name}</p><span className="tiny muted">Sent {ago(v.sentAt)}</span></div></li>; })}</ul> : <p className="small muted" style={{ marginTop: 8 }}>None waiting.</p>}
          </section>
          <section className="card card-pad">
            <h3>Published challenges</h3>
            <div className="stack-s" style={{ marginTop: 10 }}>{state.challenges.map((c) => <ChallengeRow key={c.id} c={c} />)}</div>
          </section>
        </div>
      </div>
    </div>
  );
}

function ProjectCard({ p }) {
  const { state, byId } = useApp();
  const c = chOf(state, p);
  const apps = c ? appsOf(state, c.id).filter((a) => ["submitted", "under_review", "invited", "accepted"].includes(a.status)).length : 0;
  return (
    <button className="tcard card" onClick={() => go(`m-project-${p.id}`)}>
      <div className="row between" style={{ alignItems: "flex-start", gap: 8 }}><div><strong>{p.name}</strong><span className="tiny muted" style={{ display: "block" }}>{p.desc}</span></div><Status s={p.status} inv /></div>
      <Steps steps={STAGES} at={stageAt(p)} />
      <div className="row wrap" style={{ gap: 6 }}>
        <span className="chip">{p.size} people · {p.duration}</span>
        <span className="chip chip-outline">{{ smart: "Smart Matching", open: "Open Challenge", both: "Matching + Challenge" }[p.method]}</span>
        {c && <span className="chip chip-blue">{apps} completed applications</span>}
      </div>
      {p.team.members.length > 0 && <div className="faces">{p.team.members.map(byId).filter(Boolean).map((m) => <Face key={m.id} person={m} size={32} ring={m.isMe ? "#FFB638" : undefined} />)}</div>}
    </button>
  );
}
function ChallengeRow({ c }) {
  const { state } = useApp();
  const pr = state.projects.find((p) => p.id === c.projectId);
  const as = appsOf(state, c.id);
  const done = as.filter((a) => ["submitted", "under_review", "invited", "accepted", "not_selected"].includes(a.status)).length;
  return <button className="cand" style={{ width: "100%", textAlign: "left" }} onClick={() => go(`m-challenge-${c.id}`)}><span className="nl-ico"><Icon n="flag" size={16} /></span><div style={{ flex: 1 }}><strong className="small">{pr?.name}</strong><span className="tiny muted" style={{ display: "block" }}>{as.length} joined · {done} completed · {isClosed(c) ? "closed" : daysLeft(c.deadline)}</span></div><Status s={isClosed(c) ? "closed" : "open"} inv /></button>;
}

export function MProjects() {
  const { state } = useApp();
  const [f, setF] = useState("all");
  const list = state.projects.filter((p) => f === "all" || (f === "active" ? p.status !== "confirmed" : p.status === "confirmed"));
  return <div><Head eyebrow="Projects" title="Projects" action={<button className="btn btn-gold" onClick={() => go("m-new")}><Icon n="plus" size={18} />New project</button>} />
    <div className="seg" style={{ maxWidth: 360, marginBottom: 18 }}>{[["all", "All"], ["active", "Active"], ["done", "Confirmed"]].map(([k, l]) => <button key={k} aria-selected={f === k} onClick={() => setF(k)}>{l}</button>)}</div>
    <div className="tgrid wide">{list.map((p) => <ProjectCard key={p.id} p={p} />)}</div></div>;
}

// ---------- create a project: describe → AI needs → AI challenge → review ----------
const EXAMPLE_TEXT = "We want to build an AI assistant that guides new customers through setup inside the product. Onboarding causes a lot of support tickets today, and we're not sure yet what the assistant should look like — chat, a checklist or something else. We need to launch a pilot with 50 customers in 8 weeks, working with Support, Design and Engineering. The team needs machine learning and UX research skills, about 4 people at 8 hours a week. Last time a similar project stalled because nobody owned the decisions.";
const blank = { name: "", text: "", type: "New products", goals: [], duration: "6 weeks", size: 4, hours: 6, roles: [], nature: null, clarity: null, uncertainty: null, pace: null, cross: null, lessons: "", challenges: [], existing: [], want: null, styles: [], priorities: [], method: "both", auto: [] };
export function MNew() {
  const { state, dispatch, people, notify } = useApp();
  const [f, setF] = useState(blank);
  const [step, setStep] = useState(0);
  const [reading, setReading] = useState(false);
  const [ch, setCh] = useState(null);
  const set = (patch) => setF((x) => ({ ...x, ...patch }));
  const needCh = f.method !== "smart";
  const labels = ["Describe", "Questions", "Team needs", "Method", ...(needCh ? ["Challenge"] : []), "Review"];
  const cur = labels[step], last = labels.length - 1;
  const an = useMemo(() => (step >= 2 ? analyzeNeeds({ ...f, learned: learnedFor(f.type, state) }, people) : null), [step, f.nature, f.clarity, f.uncertainty, f.pace, f.cross, f.type, f.roles.join(), f.lessons, f.existing.join()]);
  const want = f.want || an?.needs.map((n) => n.k) || [];
  const pr = { id: "p-" + (f.name || "new").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 24) + "-" + (Date.now() % 1e4), name: f.name, type: f.type, desc: f.text.split(/(?<=[.!?])\s+/).slice(0, 2).join(" "), goals: f.goals.length ? f.goals : [f.text.split(/(?<=[.!?])\s+/)[0]], duration: f.duration, size: f.size, hours: f.hours, roles: f.roles, want, styles: an?.styles || [], priorities: an?.priorities || [], notes: "", method: f.method, nature: f.nature, clarity: f.clarity, uncertainty: f.uncertainty, pace: f.pace, cross: f.cross, lessons: f.lessons, status: needCh ? "recruiting" : "building", team: { members: [...f.existing], locked: [...f.existing] }, invites: Object.fromEntries(f.existing.map((id) => [id, { status: "accepted", existing: true }])), challengeId: null };
  const read = () => {
    setReading(true);
    setTimeout(() => {
      const x = extractBrief(f.text);
      const auto = Object.keys(x).filter((k) => x[k] && (!Array.isArray(x[k]) || x[k].length) && k !== "challenges");
      setF((o) => ({ ...o, ...Object.fromEntries(Object.entries(x).filter(([, v]) => v && (!Array.isArray(v) || v.length))), name: o.name || "", auto, want: null }));
      setReading(false); setStep(1);
    }, 900);
  };
  useEffect(() => { if (cur === "Challenge" && !ch) setCh(defaultChallenge(pr)); }, [cur]);
  const answered = Object.keys(QUESTIONS).every((k) => f[k]);
  const valid = { Describe: f.name.trim() && f.text.trim().length > 30, Questions: answered, "Team needs": f.roles.length > 0 && want.length > 0 }[cur] ?? true;
  const finish = () => {
    if (needCh) { const c = { ...ch, id: "c-" + pr.id.slice(2), projectId: pr.id, status: "open", publishedAt: Date.now() }; const sim = simulateLaunch(pr, c, people, state); c.notified = sim.notified; dispatch({ type: "createProject", project: { ...pr, challengeId: c.id }, challenge: c, sim }); notify(`Published · ${sim.notified} employees notified`); }
    else { dispatch({ type: "createProject", project: pr }); notify("Project created"); }
    go(`m-project-${pr.id}${needCh ? "" : "-team"}`);
  };
  return (
    <div>
      <Head back={["m-projects", "Projects"]} eyebrow="New project" title={f.name || "Create a project"} />
      <Steps steps={labels} at={step} />
      <section className="card card-pad wiz" style={{ marginTop: 18 }}>
        {cur === "Describe" && (reading ? <div className="reading"><span className="ai-dot" /><strong>Reading your description…</strong><span className="small muted">Looking for goals, pace, skills and challenges</span></div> : <div className="stack-m">
          <div className="row between wrap" style={{ gap: 10 }}><h2 className="mh2">Tell us about the project</h2><button className="btn btn-ghost btn-sm" onClick={() => set({ name: "Smart onboarding assistant", text: EXAMPLE_TEXT })}><Icon n="sparkle" size={16} />Fill with an example</button></div>
          <div className="field"><label htmlFor="pn">Project name</label><input id="pn" className="input" value={f.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Smart onboarding assistant" /></div>
          <div className="field"><label htmlFor="ptext">Describe it in your own words</label><textarea id="ptext" className="input" rows={7} value={f.text} onChange={(e) => set({ text: e.target.value })} placeholder="What are you trying to achieve? What will you deliver, by when, with which teams? What's hard about it? What happened last time?" /></div>
          <p className="tiny muted">No need to know about personalities or team dynamics — that's our part.</p>
        </div>)}
        {cur === "Questions" && <Questions f={f} set={set} people={people} />}
        {cur === "Team needs" && an && <NeedsStep f={f} set={set} an={an} want={want} />}
        {cur === "Method" && <div className="stack-m">
          <h2 className="mh2">How do you want to find people?</h2>
          <div className="grid g3" style={{ gap: 12 }}>{[["smart", "Smart Matching", "Suggestions from existing profiles.", "sparkle"], ["open", "Open Challenge", "Employees apply by playing.", "flag"], ["both", "Both", "Suggestions plus an open challenge.", "people"]].map(([k, l, d, i]) => <button key={k} className={`choice mcard ${f.method === k ? "chosen" : ""}`} onClick={() => set({ method: k })}><span className="nl-ico"><Icon n={i} size={18} /></span><strong>{l}</strong><span className="small muted">{d}</span></button>)}</div>
        </div>}
        {cur === "Challenge" && ch && <ChallengeForm pr={pr} ch={ch} setCh={setCh} an={an} />}
        {cur === "Review" && <Preview pr={pr} ch={needCh ? ch : null} an={an} />}
        {!reading && <div className="row between" style={{ marginTop: 24 }}>
          <button className="btn btn-ghost" onClick={() => (step ? setStep(step - 1) : go("m-projects"))}>{step ? "Back" : "Cancel"}</button>
          {cur === "Describe" ? <button className="btn btn-primary" disabled={!valid} onClick={read}><Icon n="sparkle" size={16} />Analyse project</button>
            : step < last ? <button className="btn btn-primary" disabled={!valid} onClick={() => { if (cur === "Team needs" && !f.want) set({ want }); setStep(step + 1); }}>Continue <Icon n="arrow" /></button>
            : <button className="btn btn-gold" onClick={finish}>{needCh ? "Publish and notify" : "Create project"} <Icon n="arrow" /></button>}
        </div>}
      </section>
    </div>
  );
}

function Questions({ f, set, people }) {
  const [editing, setEditing] = useState([]);
  const [q, setQ] = useState("");
  const ks = Object.keys(QUESTIONS);
  const known = ks.filter((k) => f.auto.includes(k) && f[k] && !editing.includes(k));
  const ask = ks.filter((k) => !known.includes(k));
  const extra = [["type", "Project type", f.type], ["duration", "Duration", f.duration], ["roles", "Skills", f.roles.join(", ")], ["goals", "Deliverable", f.goals[0]]].filter(([k, , v]) => v && (f.auto.includes(k) || k === "type"));
  const pool = people.filter((p) => !f.existing.includes(p.id) && (!q || p.name.toLowerCase().includes(q.toLowerCase()))).slice(0, 6);
  return (
    <div className="stack-l">
      {(known.length > 0 || extra.length > 0) && <div className="understood">
        <AiTag text="From your description" />
        <ul className="ulist">{extra.map(([k, l, v]) => <li key={k}><span className="tiny muted">{l}</span><strong className="small">{v}</strong></li>)}{known.map((k) => <li key={k}><span className="tiny muted">{QUESTIONS[k].q.replace("?", "")}</span><strong className="small">{QUESTIONS[k].opts[f[k]]}</strong><button className="linkish tiny" onClick={() => setEditing([...editing, k])}>Change</button></li>)}</ul>
      </div>}
      {ask.length > 0 && <div className="stack-m">
        <h3>{known.length ? "Just a few more" : "A few questions"}</h3>
        {ask.map((k) => <div key={k} className="qrow"><h4>{QUESTIONS[k].q}</h4><div className="row wrap" style={{ gap: 6 }}>{Object.entries(QUESTIONS[k].opts).map(([v, l]) => <Toggle key={v} on={f[k] === v} onClick={() => set({ [k]: v })}>{l}</Toggle>)}</div></div>)}
      </div>}
      <div className="grid g2" style={{ gap: 18 }}>
        <div className="qrow"><h4>Anyone already on the team? <span className="tiny muted">optional</span></h4>
          {f.existing.length > 0 && <div className="row wrap" style={{ gap: 6, marginBottom: 10 }}>{f.existing.map((id) => { const m = people.find((p) => p.id === id); return <button key={id} className="mchip" onClick={() => set({ existing: f.existing.filter((x) => x !== id) })}><Face person={m} size={26} />{m.name}<Icon n="close" size={12} sw={3} /></button>; })}</div>}
          <label className="search" style={{ marginTop: 0 }}><Icon n="explore" size={18} /><input className="input" placeholder="Search people" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          {q && <div className="stack-s" style={{ marginTop: 8 }}>{pool.map((p) => <button key={p.id} className="cand" onClick={() => { set({ existing: [...f.existing, p.id] }); setQ(""); }}><Face person={p} size={30} /><span className="rc-text"><strong>{p.name}</strong><small>{p.role}</small></span><Icon n="plus" size={16} /></button>)}</div>}
        </div>
        <div className="field"><label htmlFor="ls">Lessons from similar projects <span className="tiny muted">optional</span></label><textarea id="ls" className="input" rows={3} value={f.lessons} onChange={(e) => set({ lessons: e.target.value })} placeholder="e.g. it stalled because nobody owned decisions" /></div>
      </div>
    </div>
  );
}

function SkillPick({ roles, onChange }) {
  const [open, setOpen] = useState(false);
  return <div>
    <div className="row wrap" style={{ gap: 6 }}>{roles.map((r) => <button key={r} className="chip chip-navy chip-x" onClick={() => onChange(roles.filter((x) => x !== r))}>{r}<Icon n="close" size={12} sw={3} /></button>)}{roles.length < 5 && <button className="pill-toggle sm" onClick={() => setOpen(!open)}><Icon n={open ? "close" : "plus"} size={13} />{open ? "Done" : "Add skill"}</button>}</div>
    {open && <div className="row wrap skillpool" style={{ gap: 6 }}>{SKILLS.filter((x) => !roles.includes(x)).map((x) => <button key={x} className="pill-toggle sm" onClick={() => onChange([...roles, x].slice(0, 5))}>{x}</button>)}</div>}
  </div>;
}

function NeedsStep({ f, set, an, want }) {
  const tog = (k) => set({ want: want.includes(k) ? want.filter((x) => x !== k) : [...want, k].slice(0, 5) });
  const others = PK.filter((k) => !an.needs.some((n) => n.k === k) && !an.covered.some((c) => c.k === k));
  return (
    <div className="stack-l">
      <div className="needs-grid">
        <section className="needbox">
          <div className="row between"><h3>Must-haves</h3><span className="chip">Set by you</span></div>
          <p className="tiny muted" style={{ marginTop: 4 }}>Professional requirements.</p>
          <h4 style={{ margin: "14px 0 8px" }}>Skills</h4>
          <SkillPick roles={f.roles} onChange={(roles) => set({ roles })} />
          <div className="grid g3" style={{ gap: 14, marginTop: 16 }}>
            <div className="field"><label htmlFor="sz">Team · {f.size}</label><input id="sz" type="range" min="2" max="7" value={f.size} onChange={(e) => set({ size: +e.target.value })} /></div>
            <div className="field"><label htmlFor="hr">{f.hours} h/week</label><input id="hr" type="range" min="2" max="20" value={f.hours} onChange={(e) => set({ hours: +e.target.value })} /></div>
            <div className="field"><label htmlFor="du">Duration</label><input id="du" className="input" value={f.duration} onChange={(e) => set({ duration: e.target.value })} /></div>
          </div>
        </section>
        <section className="needbox ai">
          <div className="row between"><h3>Suggested capabilities</h3><AiTag text="Suggestion" /></div>
          <p className="tiny muted" style={{ marginTop: 4 }}>Across the team — not in every person.</p>
          <div className="stack-s" style={{ marginTop: 14 }}>{an.needs.map((n) => { const on = want.includes(n.k); return <div key={n.k} className={`needrow ${on ? "" : "off"}`}><div className="nr-top"><PChip k={n.k} strong={on} /><span className={`chip sm ${n.level === "Important" ? "chip-gold" : ""}`}>{n.level}</span><span style={{ flex: 1 }} /><button className="btn btn-icon btn-soft sm" aria-label={on ? `Remove ${P[n.k].name}` : `Add ${P[n.k].name}`} onClick={() => tog(n.k)}><Icon n={on ? "close" : "plus"} size={14} /></button></div><span className="small">{n.why}</span></div>; })}</div>
          {want.filter((k) => !an.needs.some((n) => n.k === k)).map((k) => <div key={k} className="needrow" style={{ marginTop: 8 }}><div className="nr-top"><PChip k={k} strong /><span style={{ flex: 1 }} /><button className="btn btn-icon btn-soft sm" aria-label={`Remove ${P[k].name}`} onClick={() => tog(k)}><Icon n="close" size={14} /></button></div><span className="small muted">Added by you</span></div>)}
          {others.filter((k) => !want.includes(k)).length > 0 && <div className="row wrap" style={{ gap: 6, marginTop: 14 }}><span className="tiny muted" style={{ alignSelf: "center" }}>Add</span>{others.filter((k) => !want.includes(k)).map((k) => <button key={k} className="pill-toggle sm" onClick={() => tog(k)}><span className="pdot" style={{ background: P[k].color }} />{P[k].name}</button>)}</div>}
        </section>
      </div>
      <section className="needbox div-target"><div className="row" style={{ gap: 12 }}><span className="nl-ico"><Icon n="people" size={18} /></span><div><strong>Diversity to aim for: {diversityTarget({ ...f, want }).label.toLowerCase()}</strong><p className="small muted" style={{ marginTop: 2 }}>{diversityTarget({ ...f, want }).why}</p></div></div></section>
      {an.existingMs.length > 0 && <section className="needbox">
        <h3>Your current team</h3>
        <div className="row wrap" style={{ gap: 10, marginTop: 12 }}>{an.existingMs.map((m) => <span key={m.id} className="row" style={{ gap: 8 }}><Face person={m} size={34} /><span className="small"><strong>{firstName(m)}</strong> · {topPerspectives(m, 2).map((k) => P[k].name).join(", ")}</span></span>)}</div>
        {an.covered.length > 0 && <p className="small" style={{ marginTop: 12 }}>Already covered: <strong>{an.covered.map((c) => P[c.k].name).join(", ")}</strong>. Suggestions above complement them.</p>}
      </section>}
      <div className="grid g3" style={{ gap: 14 }}>
        <section className="needbox"><h4>Suggested split</h4><ul className="obs">{an.contributions.map((c) => <li key={c}>{c}</li>)}</ul></section>
        <section className="needbox"><h4>Working styles to mix</h4><div className="row wrap" style={{ gap: 6, marginTop: 10 }}>{an.styles.map((s) => <span key={s} className="chip">{STYLES[s].name}</span>)}</div></section>
        <section className="needbox"><h4>Watch for</h4><ul className="obs">{an.watch.map((w) => <li key={w}>{w}</li>)}</ul></section>
      </div>
      <p className="tiny muted">Simulated suggestions to support your decision — edit anything.</p>
    </div>
  );
}

export const defaultChallenge = (pr) => {
  const plan = gamePlan(pr.want, !pr.team?.members?.length);
  return { title: `Join ${pr.name || "the new project"}`, opportunity: pr.desc, positions: Math.max(1, Math.ceil(pr.size / 2)), deadlineDays: 7, deadline: Date.now() + 7 * 24 * 3600e3, minHours: pr.hours, openTo: "all", depts: [], roles: [...pr.roles], games: plan.map((g) => g.id), meta: Object.fromEntries(plan.map((g) => [g.id, g])), eligibility: "" };
};
export function ChallengeForm({ pr, ch, setCh, an }) {
  const [swap, setSwap] = useState(null);
  const set = (patch) => setCh((x) => { const n = { ...x, ...patch }; n.deadline = Date.now() + n.deadlineDays * 24 * 3600e3; n.eligibility = `${n.depts.length ? n.depts.join(", ") : "All departments"} · ${n.minHours}+ h/week`; return n; });
  useEffect(() => set({}), []);
  const used = new Set();
  const whyMap = Object.fromEntries(ch.games.map((id) => { const ks = (ch.meta?.[id]?.explores || []); const opts = (an?.needs || []).filter((x) => ks.includes(P[x.k].name)); const n = opts.find((x) => !used.has(x.k)) || opts[0]; if (n) used.add(n.k); return [id, n ? `${P[n.k].name}: ${n.why.charAt(0).toLowerCase() + n.why.slice(1)}` : "Adds a wider view of how people work"]; }));
  const whyFor = (ks, id) => whyMap[id];
  const metaOf = (id) => ch.meta?.[id] || { explores: gamePerspectives(id).filter((k) => pr.want.includes(k)).map((k) => P[k].name), need: "Optional" };
  const rest = GAMES.filter((g) => !ch.games.includes(g.id));
  return (
    <div className="stack-l">
      <section>
        <div className="row between wrap" style={{ gap: 10 }}><h2 className="mh2">Recommended challenge</h2><AiTag text="Built from the team needs" /></div>
        <p className="small muted" style={{ marginTop: 6 }}>{an?.existingMs?.length || pr.team?.members?.length ? `Your team already covers ${an?.covered?.length ? and(an.covered.map((c) => P[c.k].name.toLowerCase())) : "some of this"} — these games look for what it's missing.` : "No team yet — a broader set, to find complementary combinations."}</p>
        <div className="stack-s" style={{ marginTop: 14 }}>{ch.games.map((id) => { const g = GAMES.find((x) => x.id === id); const m = metaOf(id); return (
          <div key={id} className="grow">
            <div className="grow-art"><GameArt id={id} /></div>
            <div className="grow-body">
              <div className="row wrap" style={{ gap: 8 }}><strong>{g.title}</strong><span className={`chip sm ${m.need === "Necessary" ? "chip-gold" : ""}`}>{m.need}</span><span className="tiny muted">{g.duration}</span></div>
              <p className="small" style={{ marginTop: 6 }}><strong>Explores</strong> {m.explores.join(", ").toLowerCase() || "how people work together"}</p>
              <p className="small muted" style={{ marginTop: 2 }}>{whyFor(m.explores, id)}</p>
            </div>
            <div className="grow-act"><button className="btn btn-soft btn-sm" onClick={() => setSwap(swap === id ? null : id)}><Icon n="shuffle" size={14} />Replace</button><button className="btn btn-icon btn-soft sm" aria-label={`Remove ${g.title}`} onClick={() => set({ games: ch.games.filter((x) => x !== id) })}><Icon n="close" size={14} /></button></div>
            {swap === id && <div className="swap">{rest.map((r) => <button key={r.id} className="pill-toggle sm" onClick={() => { set({ games: ch.games.map((x) => (x === id ? r.id : x)), meta: { ...ch.meta, [r.id]: { explores: gamePerspectives(r.id).filter((k) => pr.want.includes(k)).map((k) => P[k].name), need: m.need } } }); setSwap(null); }}>{r.title}</button>)}</div>}
          </div>
        ); })}</div>
        {rest.length > 0 && ch.games.length < 4 && <div className="row wrap" style={{ gap: 6, marginTop: 12 }}><span className="tiny muted" style={{ alignSelf: "center" }}>Add a game</span>{rest.map((r) => <button key={r.id} className="pill-toggle sm" onClick={() => set({ games: [...ch.games, r.id], meta: { ...ch.meta, [r.id]: { explores: gamePerspectives(r.id).filter((k) => pr.want.includes(k)).map((k) => P[k].name), need: "Optional" } } })}><Icon n="plus" size={13} />{r.title}</button>)}</div>}
      </section>
      <section className="needbox">
        <h3>Who can apply</h3>
        <div className="grid g2" style={{ gap: 16, marginTop: 14 }}>
          <div className="field"><label htmlFor="ct">Title</label><input id="ct" className="input" value={ch.title} onChange={(e) => set({ title: e.target.value })} /></div>
          <div className="field"><label htmlFor="co">Opportunity</label><input id="co" className="input" value={ch.opportunity} onChange={(e) => set({ opportunity: e.target.value })} /></div>
        </div>
        <h4 style={{ margin: "16px 0 8px" }}>Open roles</h4>
        <div className="row wrap" style={{ gap: 6 }}>{pr.roles.map((r) => <Toggle key={r} on={ch.roles.includes(r)} onClick={() => set({ roles: ch.roles.includes(r) ? ch.roles.filter((x) => x !== r) : [...ch.roles, r] })}>{r}</Toggle>)}</div>
        <h4 style={{ margin: "16px 0 8px" }}>Departments</h4>
        <div className="row wrap" style={{ gap: 6 }}><Toggle on={!ch.depts.length} onClick={() => set({ depts: [] })}>All</Toggle>{DEPTS.map((d) => <Toggle key={d} on={ch.depts.includes(d)} onClick={() => set({ depts: ch.depts.includes(d) ? ch.depts.filter((x) => x !== d) : [...ch.depts, d] })}>{d}</Toggle>)}</div>
        <div className="grid g3" style={{ gap: 16, marginTop: 16 }}>
          <div className="field"><label htmlFor="cp">Positions · {ch.positions}</label><input id="cp" type="range" min="1" max={pr.size} value={ch.positions} onChange={(e) => set({ positions: +e.target.value })} /></div>
          <div className="field"><label htmlFor="cd">Deadline · {ch.deadlineDays} days</label><input id="cd" type="range" min="1" max="21" value={ch.deadlineDays} onChange={(e) => set({ deadlineDays: +e.target.value })} /></div>
          <div className="field"><label htmlFor="cm">Availability · {ch.minHours}+ h/week</label><input id="cm" type="range" min="2" max="20" value={ch.minHours} onChange={(e) => set({ minHours: +e.target.value })} /></div>
        </div>
        <p className="tiny muted" style={{ marginTop: 10 }}>Time commitment: {pr.hours} h/week for {pr.duration}.</p>
      </section>
    </div>
  );
}
function Preview({ pr, ch, an }) {
  const { people, state } = useApp();
  const sim = ch ? simulateLaunch(pr, { ...ch, id: "x", projectId: pr.id }, people, state) : null;
  return (
    <div className="stack-l">
      {ch && <section className="prev-opp">
        <span className="eyebrow">What employees will see</span>
        <h2 style={{ marginTop: 6 }}>{pr.name}</h2>
        <p className="small" style={{ marginTop: 6 }}>{ch.opportunity}</p>
        <div className="row wrap" style={{ gap: 6, marginTop: 12 }}><span className="chip">{ch.positions} spots</span><span className="chip">{pr.hours} h/week · {pr.duration}</span><span className="chip">Closes in {ch.deadlineDays} days</span><span className="chip">{ch.depts.length ? ch.depts.join(", ") : "All departments"}</span></div>
      </section>}
      <div className="grid g3" style={{ gap: 14 }}>
        <section className="needbox"><h4>Must-haves</h4><div className="row wrap" style={{ gap: 6, marginTop: 10 }}>{pr.roles.map((r) => <span key={r} className="chip">{r}</span>)}</div><p className="tiny muted" style={{ marginTop: 10 }}>{pr.size} people · {pr.hours} h/week · {pr.duration}</p></section>
        <section className="needbox"><h4>Capabilities to look for</h4><div className="row wrap" style={{ gap: 6, marginTop: 10 }}>{pr.want.map((k) => <PChip key={k} k={k} strong />)}</div></section>
        {ch ? <section className="needbox"><h4>Games</h4><ul className="obs">{ch.games.map((id) => <li key={id}>{GAMES.find((g) => g.id === id).title} · {(ch.meta?.[id]?.need || "Optional").toLowerCase()}</li>)}</ul></section>
          : <section className="needbox"><h4>Next</h4><p className="small" style={{ marginTop: 8 }}>You'll get team options from existing profiles.</p></section>}
      </div>
      {sim && <div className="note-good"><Icon n="bell" size={16} /><span className="small">{sim.notified} eligible employees will be notified.</span></div>}
    </div>
  );
}
// ---------- project page ----------
export function MProject({ id, tab: tab0 }) {
  const { state, dispatch } = useApp();
  const p = state.projects.find((x) => x.id === id);
  const [tab, setTab] = useState(tab0 || "overview");
  if (!p) return <Empty title="Project not found" action={<button className="btn btn-primary btn-sm" onClick={() => go("m-projects")}>All projects</button>} />;
  const c = chOf(state, p);
  const tabs = [["overview", "Overview"], ...(c ? [["apps", "Applications"]] : []), ["team", "Team Builder"], ["invites", "Invitations"], ["insights", "Team insights"]];
  const pick = (k) => { setTab(k); history.replaceState(null, "", `#m-project-${p.id}-${k}`); };
  return (
    <div>
      <Head back={["m-projects", "Projects"]} eyebrow={`${p.type} · ${p.duration} · led by ${LEAD.name}`} title={p.name} sub={p.desc} action={<Status s={p.status} inv />} />
      <Steps steps={STAGES} at={stageAt(p)} />
      <div className="seg" style={{ maxWidth: 760, margin: "18px 0" }} role="tablist">{tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => pick(k)}>{l}</button>)}</div>
      {tab === "overview" && <POverview p={p} c={c} pick={pick} />}
      {tab === "apps" && c && <PApps p={p} c={c} pick={pick} />}
      {tab === "team" && <TeamBuilder p={p} pick={pick} />}
      {tab === "invites" && <PInvites p={p} pick={pick} />}
      {tab === "insights" && <PInsights p={p} />}
    </div>
  );
}

function POverview({ p, c, pick }) {
  const { state, dispatch, notify } = useApp();
  const [edit, setEdit] = useState(false);
  return (
    <div className="dna-grid">
      <section className="card card-pad stack-m">
        <div className="row between"><h3>Requirements</h3><button className="btn btn-ghost btn-sm" onClick={() => setEdit(true)}><Icon n="edit" size={15} />Edit</button></div>
        <div><h4>Goals</h4><ul className="obs">{p.goals.map((g) => <li key={g}>{g}</li>)}</ul></div>
        <ul className="prefs"><li><span className="tiny muted">Team size</span><strong className="small">{p.size} people</strong></li><li><span className="tiny muted">Availability</span><strong className="small">{p.hours} h/week</strong></li><li><span className="tiny muted">Duration</span><strong className="small">{p.duration}</strong></li></ul>
        <div><h4 style={{ marginBottom: 6 }}>Professional skills</h4><div className="row wrap" style={{ gap: 6 }}>{p.roles.map((r) => <span key={r} className="chip">{r}</span>)}</div></div>
        <div><h4 style={{ marginBottom: 6 }}>Perspectives and styles</h4><div className="row wrap" style={{ gap: 6 }}>{p.want.map((k) => <PChip key={k} k={k} />)}{(p.styles || []).map((s) => <span key={s} className="chip chip-outline">{STYLES[s].name}</span>)}</div></div>
        <div><h4 style={{ marginBottom: 6 }}>Priorities</h4><div className="row wrap" style={{ gap: 6 }}>{p.priorities.map((k) => <span key={k} className="chip chip-gold">{PRIORITIES[k].label}</span>)}</div></div>
      </section>
      <section className="stack-m">
        <div className="card card-pad">
          <h3>How you're building this team</h3>
          <div className="row wrap" style={{ gap: 6, marginTop: 10 }}>{["smart", "open"].map((m) => <Toggle key={m} on={p.method === m || p.method === "both"} onClick={() => { const has = (x) => p.method === x || p.method === "both"; const sm = m === "smart" ? !has("smart") : has("smart"), op = m === "open" ? !has("open") : has("open"); if (!sm && !op) return; dispatch({ type: "updateProject", id: p.id, patch: { method: sm && op ? "both" : sm ? "smart" : "open" } }); }}>{m === "smart" ? "Smart Matching" : "Open Challenge"}</Toggle>)}</div>
          <div className="stack-s" style={{ marginTop: 14 }}>
            <button className="choice" onClick={() => pick("team")}><strong>Get AI team options</strong><span className="small muted">Built from {p.method === "open" ? "challenge applicants" : p.method === "both" ? "profiles and applicants" : "existing profiles"}</span><Icon n="chevron" /></button>
            {c ? <button className="choice" onClick={() => go(`m-challenge-${c.id}`)}><strong>{c.title}</strong><span className="small muted">{isClosed(c) ? "Applications closed" : daysLeft(c.deadline)} · {appsOf(state, c.id).length} joined</span><Icon n="chevron" /></button>
              : p.method !== "smart" && <button className="choice" onClick={() => go(`m-publish-${p.id}`)}><strong>Publish an open challenge</strong><span className="small muted">Let employees apply by playing</span><Icon n="chevron" /></button>}
          </div>
        </div>
        
      </section>
      {edit && <EditReq p={p} onClose={() => setEdit(false)} onSave={(patch) => { dispatch({ type: "updateProject", id: p.id, patch }); notify("Requirements updated — recommendations recalculated"); setEdit(false); }} />}
    </div>
  );
}
function EditReq({ p, onClose, onSave }) {
  const [f, setF] = useState({ size: p.size, hours: p.hours, roles: p.roles, want: p.want, priorities: p.priorities });
  const tog = (key, v, max = 99) => setF((x) => ({ ...x, [key]: x[key].includes(v) ? x[key].filter((y) => y !== v) : x[key].length >= max ? x[key] : [...x[key], v] }));
  return <Modal onClose={onClose} label="Edit requirements" wide>
    <h2>Edit requirements</h2>
    <div className="grid g2" style={{ gap: 14, marginTop: 14 }}><div className="field"><label>Team size · {f.size}</label><input type="range" min="2" max="7" value={f.size} onChange={(e) => setF({ ...f, size: +e.target.value })} /></div><div className="field"><label>Availability · {f.hours} h/week</label><input type="range" min="2" max="20" value={f.hours} onChange={(e) => setF({ ...f, hours: +e.target.value })} /></div></div>
    <h4 style={{ margin: "14px 0 8px" }}>Skills</h4><div className="row wrap" style={{ gap: 6 }}>{SKILLS.map((s) => <Toggle key={s} on={f.roles.includes(s)} onClick={() => tog("roles", s, 5)}>{s}</Toggle>)}</div>
    <h4 style={{ margin: "14px 0 8px" }}>Perspectives</h4><div className="row wrap" style={{ gap: 6 }}>{PERSPECTIVES.map((x) => <Toggle key={x.k} on={f.want.includes(x.k)} onClick={() => tog("want", x.k, 4)}><span className="pdot" style={{ background: x.color }} />{x.name}</Toggle>)}</div>
    <h4 style={{ margin: "14px 0 8px" }}>Priorities</h4><div className="row wrap" style={{ gap: 6 }}>{Object.entries(PRIORITIES).map(([k, v]) => <Toggle key={k} on={f.priorities.includes(k)} onClick={() => tog("priorities", k, 3)}>{v.label}</Toggle>)}</div>
    <div className="row" style={{ marginTop: 18, gap: 8 }}><button className="btn btn-primary" onClick={() => onSave(f)}>Save and recalculate</button><button className="btn btn-ghost" onClick={onClose}>Cancel</button></div>
  </Modal>;
}

// ---------- applications ----------
function PApps({ p, c, pick }) {
  const { state, byId, dispatch, notify } = useApp();
  const [f, setF] = useState("all");
  useEffect(() => { if (appsOf(state, c.id).some((a) => a.status === "submitted")) { const t = setTimeout(() => dispatch({ type: "review", cid: c.id }), 1500); return () => clearTimeout(t); } }, []);
  const as = appsOf(state, c.id).filter((a) => a.status !== "withdrawn");
  const grp = { interested: as.filter((a) => a.status === "interested"), started: as.filter((a) => a.status === "in_progress"), done: as.filter((a) => !["interested", "in_progress"].includes(a.status)) };
  const list = f === "all" ? as : grp[f];
  const inTeam = (id) => p.team.members.includes(id);
  const toggle = (id) => { const members = inTeam(id) ? p.team.members.filter((x) => x !== id) : [...p.team.members, id]; dispatch({ type: "setTeam", id: p.id, team: { members } }); notify(inTeam(id) ? "Removed from the team draft" : "Added to the team draft"); };
  const doneMs = grp.done.map((a) => byId(a.personId)).filter(Boolean);
  const da = analyze(doneMs);
  return (
    <div className="dna-grid">
      <section className="stack-m">
        <div className="kpis">
          {[["all", as.length, "joined"], ["interested", grp.interested.length, "interested"], ["started", grp.started.length, "started"], ["done", grp.done.length, "completed"]].map(([k, n, l]) => <button key={k} className={f === k ? "on" : ""} onClick={() => setF(k)}><strong>{n}</strong><span>{l}</span></button>)}
        </div>
        <p className="tiny muted">Not a ranking — each card shows what the person would add to your current draft.</p>
        {list.map((a) => { const m = byId(a.personId); if (!m) return null; const pro = proOf(m, state); const dem = demonstrated(m, Object.keys(a.games || {})); const done = !["interested", "in_progress"].includes(a.status); return (
          <article key={a.id} className="card card-pad appcard">
            <div className="row" style={{ gap: 12 }}><Face person={m} size={48} ring={m.isMe ? "#FFB638" : undefined} /><div style={{ flex: 1 }}><strong>{m.name}</strong><span className="tiny muted" style={{ display: "block" }}>{m.role} · {pro.dept} · {pro.years} yrs</span></div><Status s={a.status} />{done && <button className={`btn btn-sm ${inTeam(m.id) ? "btn-primary" : "btn-soft"}`} onClick={() => toggle(m.id)}>{inTeam(m.id) ? <><Icon n="check" size={15} />In team draft</> : <><Icon n="plus" size={15} />Add to team</>}</button>}</div>
            <div className="grid g2" style={{ gap: 12, marginTop: 12 }}>
              <div><div className="row" style={{ gap: 6 }}><EvTag t="demo" /><span className="tiny muted">{Object.keys(a.games || {}).length}/{c.games.length} games</span></div>{done && dem.length ? <div className="row wrap" style={{ gap: 4, marginTop: 6 }}>{dem.slice(0, 3).map(({ k, v }) => <PChip key={k} k={k} strong={v >= 68} />)}</div> : <p className="tiny muted" style={{ marginTop: 6 }}>{done ? "Results are forming" : "Shown once the challenge is complete"}</p>}</div>
              <div><EvTag t="self" /><p className="tiny" style={{ marginTop: 6 }}>{pro.skills.join(" · ")}<br /><span className="muted">{pro.hours} h/week · {m.prefs?.comm === "async" ? "prefers written updates" : "prefers live conversations"}</span></p></div>
            </div>
            {done && (() => { const draft = p.team.members.filter((x) => x !== m.id).map(byId).filter(Boolean); if (!draft.length) return null; const c = personContext(m, [...draft, m], p, state); return <p className="small ctxline"><Icon n="sparkle" size={14} />{[c.adds || c.shares, c.fills, c.pair].filter(Boolean).join(" · ")}</p>; })()}
          </article>
        ); })}
        {!list.length && <Empty title="No one here yet" action={<button className="btn btn-primary btn-sm" onClick={() => pick("team")}>Try Smart Matching</button>} />}
      </section>
      <section className="stack-m">
        <div className="card card-pad">
          <AiTag text="How completed applicants complement each other" />
          {doneMs.length ? <><div style={{ textAlign: "center" }}><DnaFlower scores={da.cov} size={280} who={da.who} center={<text textAnchor="middle" y="8" fontSize="22" fontWeight="800" fill="#182C4D">{doneMs.length}</text>} /></div>
            <p className="small">Together they cover <strong>{da.covered} of 8</strong> perspectives. {p.want.filter((k) => da.strong[k] === 0).length ? <>Still light on <strong>{p.want.filter((k) => da.strong[k] === 0).map((k) => P[k].name.toLowerCase()).join(", ")}</strong> — Smart Matching can fill that from existing profiles.</> : "Every perspective you asked for appears among them."}</p></> : <p className="small muted" style={{ marginTop: 8 }}>Appears when applications are completed.</p>}
          <button className="btn btn-primary" style={{ marginTop: 14, width: "100%" }} onClick={() => pick("team")}><Icon n="sparkle" size={18} />Get AI team options</button>
        </div>
        <div className="card card-pad"><h3>Challenge</h3><p className="small muted" style={{ marginTop: 4 }}>{c.title}</p><div className="row wrap" style={{ gap: 6, marginTop: 10 }}><Status s={isClosed(c) ? "closed" : "open"} inv /><span className="chip">{isClosed(c) ? "Closed" : daysLeft(c.deadline)}</span><span className="chip">{c.positions} positions</span></div>{!isClosed(c) && <button className="btn btn-ghost btn-sm" style={{ marginTop: 12 }} onClick={() => { dispatch({ type: "closeChallenge", cid: c.id }); notify("Applications closed"); }}>Close applications now</button>}</div>
      </section>
    </div>
  );
}

// ---------- team builder ----------
export function TeamBuilder({ p, pick }) {
  const { state, people, byId, dispatch, notify } = useApp();
  const [nonce, setNonce] = useState(0);
  const [modal, setModal] = useState(null); // {type:'replace',id} | {type:'add'}
  const [open, setOpen] = useState(null);
  const opts = useMemo(() => recommend(p, people, state), [p.size, p.hours, p.roles.join(), p.want.join(), p.priorities.join(), p.method, p.team.locked.join(), JSON.stringify(p.invites), state.apps.length, state.me.games, state.feedback, nonce]);
  const ms = p.team.members.map(byId).filter(Boolean);
  const ins = ms.length ? insights(ms, p, people, state) : null;
  const prevRef = useRef(null);
  const [delta, setDelta] = useState(null);
  useEffect(() => { const key = p.team.members.join(); if (prevRef.current != null && prevRef.current.key !== key && prevRef.current.ms.length) setDelta({ from: prevRef.current.ms, to: ms, list: compareTeams(prevRef.current.ms, ms, p, state) }); prevRef.current = { key, ms }; }, [p.team.members.join()]);
  const setMembers = (members, locked = p.team.locked.filter((x) => members.includes(x))) => dispatch({ type: "setTeam", id: p.id, team: { members, locked } });
  const lock = (id) => dispatch({ type: "setTeam", id: p.id, team: { locked: p.team.locked.includes(id) ? p.team.locked.filter((x) => x !== id) : [...p.team.locked, id] } });
  const confirmed = p.status === "confirmed";
  const uninvited = p.team.members.filter((id) => !p.invites[id] || p.invites[id].status === "expired");
  const send = () => {
    const fict = uninvited.filter((id) => id !== "me");
    const plan = {}; let declinePlanned = false;
    fict.forEach((id, i) => { const decline = !p.declinePlanned && fict.length >= 2 && i === 1; if (decline) declinePlanned = true; plan[id] = { at: Date.now() + 2500 + i * 1700, outcome: decline ? "declined" : "accepted", reason: decline ? "I'm committed to another launch this month and can't give it the time it deserves." : undefined }; });
    dispatch({ type: "sendInvites", id: p.id, ids: uninvited, plan, declinePlanned });
    notify(`${uninvited.length} invitation${uninvited.length > 1 ? "s" : ""} sent`);
    pick("invites");
  };
  return (
    <div className="stack-l">
      <section className="card card-pad">
        <div className="row between wrap" style={{ gap: 12 }}>
          <div><AiTag text="Smart Matching" /><h2 className="mh2" style={{ marginTop: 8 }}>Suggested team compositions</h2><p className="small muted" style={{ marginTop: 4 }}>From {p.method === "open" ? "applicants" : p.method === "both" ? "profiles and applicants" : "profiles"}. Locked people stay in every option.</p></div>
          <div className="row wrap" style={{ gap: 6 }}>{Object.entries(PRIORITIES).map(([k, v]) => <Toggle key={k} on={p.priorities.includes(k)} onClick={() => dispatch({ type: "updateProject", id: p.id, patch: { priorities: p.priorities.includes(k) ? p.priorities.filter((x) => x !== k) : [...p.priorities, k].slice(-3) } })}>{v.label}</Toggle>)}<button className="btn btn-soft btn-sm" onClick={() => { setNonce(nonce + 1); notify("Recommendations recalculated"); }}><Icon n="reset" size={15} />Recalculate</button></div>
        </div>
        <div className="optgrid" style={{ marginTop: 16 }}>{opts.map((o, i) => (
          <article key={o.key} className="card optc">
            <span className="eyebrow">Option {i + 1}</span><h3 style={{ marginTop: 4 }}>{o.label}</h3><p className="tiny muted">{o.blurb}</p>
            <div className="faces" style={{ marginTop: 14 }}>{o.members.map((m) => <Face key={m.id} person={m} size={36} ring={m.isMe ? "#FFB638" : undefined} />)}</div>
            <div className="kpis small3"><div><strong>{o.analysis.covered}<small>/8</small></strong><span>perspectives</span></div><div><strong>{o.covered}<small>/{o.reqTotal}</small></strong><span>requirements</span></div><div><strong>{o.analysis.styleCount}<small>/4</small></strong><span>styles</span></div></div>
            <div style={{ flex: 1 }} />
            <button className="linkish small" style={{ marginTop: 14, alignSelf: "flex-start" }} onClick={() => setOpen(i)}>Why this team?</button>
            <button className="btn btn-primary btn-sm" style={{ marginTop: 14, width: "100%" }} disabled={confirmed} onClick={() => { setMembers(o.members.map((m) => m.id)); notify(`"${o.label}" loaded into your composition`); }}>Use this composition</button>
          </article>
        ))}</div>
        {!opts.length && <Empty title="Not enough people yet" action={<button className="btn btn-primary btn-sm" onClick={() => (p.method === "open" ? dispatch({ type: "updateProject", id: p.id, patch: { method: "both" } }) : pick("overview"))}>{p.method === "open" ? "Add Smart Matching" : "Edit requirements"}</button>} />}
        <p className="tiny muted" style={{ marginTop: 14 }}>Simulated suggestions, not predictions. The decision is yours.</p>
      </section>

      <div className="dna-grid">
        <section className="card card-pad">
          <div className="row between"><h2 className="mh2">Your composition</h2><span className="chip">{ms.length}/{p.size} people</span></div>
          
          <div className="stack-s" style={{ marginTop: 14 }}>
            {ms.map((m) => { const inv = p.invites[m.id]; const pro = proOf(m, state); const applied = poolFor(p, people, state).applicants.has(m.id); return (
              <div key={m.id} className="crow">
                <Face person={m} size={42} ring={m.isMe ? "#FFB638" : undefined} />
                <span className="rc-text"><strong>{m.name}</strong><small>{m.role} · {pro.hours} h/week</small></span>{applied && <span className="chip chip-blue">Applied</span>}
                {inv && (inv.existing ? <span className="chip chip-navy">Existing</span> : <Status s={inv.status} inv />)}
                <button className="btn btn-icon btn-soft sm" aria-label={p.team.locked.includes(m.id) ? `Unlock ${m.name}` : `Lock ${m.name}`} aria-pressed={p.team.locked.includes(m.id)} title={p.team.locked.includes(m.id) ? "Locked" : "Lock"} onClick={() => lock(m.id)} disabled={confirmed}><Icon n="lock" size={16} /></button>
                <button className="btn btn-soft btn-sm" onClick={() => setModal({ type: "replace", id: m.id })} disabled={confirmed}><Icon n="shuffle" size={15} />Replace</button>
                <button className="btn btn-icon btn-soft sm" aria-label={`Remove ${m.name}`} onClick={() => setMembers(p.team.members.filter((x) => x !== m.id))} disabled={confirmed}><Icon n="close" size={16} /></button>
              </div>
            ); })}
            {!ms.length && <p className="small muted">Start from an option above, or add people yourself.</p>}
            {!confirmed && ms.length < 7 && <button className="btn btn-ghost btn-sm" style={{ alignSelf: "flex-start" }} onClick={() => setModal({ type: "add" })}><Icon n="plus" size={15} />Add a person</button>}
          </div>
          <div className="row wrap" style={{ gap: 8, marginTop: 18 }}>
            <button className="btn btn-gold" disabled={!uninvited.length || confirmed} onClick={send}><Icon n="mail" size={18} />{uninvited.length ? `Send ${uninvited.length} invitation${uninvited.length > 1 ? "s" : ""}` : ms.length ? "Everyone invited" : "Send invitations"}</button>
            {Object.keys(p.invites).length > 0 && <button className="btn btn-ghost" onClick={() => pick("invites")}>Track invitations</button>}
          </div>
        </section>
        <section className="stack-m">
          {delta && <div className="card card-pad delta"><div className="row between"><h4>What changed</h4><button className="btn btn-icon btn-soft sm" aria-label="Dismiss" onClick={() => setDelta(null)}><Icon n="close" size={14} /></button></div><ul className="dlist">{delta.list.map((d, j) => <li key={j} className={d.good ? "up" : "down"}><Icon n={d.good ? "check" : "close"} size={13} sw={3} />{d.text}</li>)}</ul></div>}
          {!confirmed && <GapFinder p={p} ms={ms} onAdd={(id) => { setMembers([...p.team.members, id]); notify(`${firstName(byId(id))} added — see what changed`); }} />}
          {ins ? <>
            <div className="card card-pad"><div className="row between"><h4>Relevant diversity</h4><span className="chip sm">{ins.diversity.target.label}</span></div><p className="tiny muted" style={{ marginTop: 4 }}>{ins.diversity.target.why}</p><ul className="divlist">{ins.diversity.dims.map(([l, v, ok]) => <li key={l}><span className="small">{l}</span><strong className="small">{v}</strong><i className={ok} /></li>)}</ul>
              {ins.overlap.length > 0 && <div className="stack-s" style={{ marginTop: 12 }}>{ins.overlap.map((o) => <p key={o.k} className="small"><span className={`chip sm ${o.useful ? "chip-blue" : "st-bad"}`}>{o.useful ? "Useful depth" : "Concentration"}</span> {o.n} people lean {P[o.k].name.toLowerCase()}{o.useful ? " — central to this project" : ""}</p>)}</div>}
            </div>
            <div className="card card-pad" style={{ textAlign: "center" }}><h3 style={{ textAlign: "left" }}>Live team insights</h3><DnaFlower scores={ins.analysis.cov} size={300} who={ins.analysis.who} center={<text textAnchor="middle" y="8" fontSize="22" fontWeight="800" fill="#182C4D">{ms.length}</text>} /><div className="kpis small3"><div><strong>{ins.analysis.covered}<small>/8</small></strong><span>perspectives</span></div><div><strong>{ins.covered}<small>/{ins.reqTotal}</small></strong><span>requirements</span></div><div><strong>{ins.analysis.styleCount}<small>/4</small></strong><span>styles</span></div></div></div>
            <div className="card card-pad"><h4>Requirements</h4><ul className="reqs">{ins.reqSkills.map((s) => <li key={s.r} className={s.ok ? "ok" : "no"}><Icon n={s.ok ? "check" : "close"} size={14} sw={3} />{s.r}{s.ok ? <span className="tiny muted"> · {s.who.map(firstName).join(", ")}</span> : null}</li>)}{ins.reqPersp.map((s) => <li key={s.k} className={s.ok ? "ok" : "no"}><Icon n={s.ok ? "check" : "close"} size={14} sw={3} />{P[s.k].name}{s.ok ? <span className="tiny muted"> · {s.who.map(firstName).join(", ")}</span> : null}</li>)}</ul></div>
            {ins.gaps.length > 0 && <div className="card card-pad miss"><AiTag text="Gaps and alternatives" />{ins.gaps.map((g, j) => <div key={j} className="miss-item"><p className="small"><strong>{g.label}:</strong> {g.text}</p>{g.alts.length ? <div className="stack-s" style={{ marginTop: 8 }}>{g.alts.slice(0, 2).map((c) => <div key={c.id} className="cand"><Face person={c} size={32} /><div style={{ flex: 1 }}><strong className="small">{c.name}</strong><span className="tiny muted" style={{ display: "block" }}>{c.role} · {proOf(c, state).hours} h/wk</span></div><button className="btn btn-soft btn-sm" disabled={confirmed} onClick={() => { setMembers([...p.team.members, c.id]); notify(`${firstName(c)} added`); }}><Icon n="plus" size={14} />Add</button></div>)}</div> : <p className="tiny muted">No one in the pool lists this yet — consider an open challenge.</p>}</div>)}</div>}
            {ins.watch.length > 0 && <div className="card card-pad"><div className="row" style={{ gap: 6 }}><h4>Collaboration to watch</h4><EvTag t="inf" /></div><ul className="obs">{ins.watch.map((w, j) => <li key={j}>{w}</li>)}</ul></div>}
          </> : <Empty icon="sparkle" title="No one in the team yet" action={<button className="btn btn-primary btn-sm" onClick={() => setModal({ type: "add" })}>Add a person</button>} />}
        </section>
      </div>
      {open != null && opts[open] && <WhyModal o={opts[open]} onClose={() => setOpen(null)} onUse={() => { setMembers(opts[open].members.map((m) => m.id)); notify(`"${opts[open].label}" loaded into your composition`); setOpen(null); }} confirmed={confirmed} />}
      {modal && <PickModal p={p} modal={modal} onClose={() => setModal(null)} onPick={(id) => { const members = modal.type === "replace" ? p.team.members.map((x) => (x === modal.id ? id : x)) : [...p.team.members, id]; setMembers(members); notify(modal.type === "replace" ? `Replaced with ${firstName(byId(id))} — insights updated` : `${firstName(byId(id))} added`); setModal(null); }} />}
    </div>
  );
}

function GapFinder({ p, ms, onAdd }) {
  const { state, people } = useApp();
  const [text, setText] = useState("");
  const [gap, setGap] = useState(null);
  const run = (g) => setGap(g);
  const res = gap && (gap.k || gap.skill) ? fillGap(gap, ms, p, people, state) : null;
  return (
    <div className="card card-pad gapf">
      <h4>What feels missing?</h4>
      <form className="row" style={{ gap: 8, marginTop: 10 }} onSubmit={(e) => { e.preventDefault(); run(parseGap(text)); }}>
        <input className="input" style={{ flex: 1 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. no one pushes back on ideas" aria-label="Describe what feels missing" />
        <button className="btn btn-primary btn-sm" disabled={!text.trim()}>Find</button>
      </form>
      <div className="row wrap" style={{ gap: 6, marginTop: 10 }}>{PK.map((k) => <button key={k} className="pill-toggle sm" aria-pressed={gap?.k === k && !gap.skill} onClick={() => { setText(""); run({ k, skill: null }); }}><span className="pdot" style={{ background: P[k].color }} />{P[k].name}</button>)}</div>
      {gap && !gap.k && !gap.skill && <p className="small muted" style={{ marginTop: 12 }}>Couldn't tell what's missing — try a perspective above or name a skill.</p>}
      {res && <div className="stack-s" style={{ marginTop: 14 }}>
        <p className="small">Looking for <strong>{[gap.k && P[gap.k].name.toLowerCase(), gap.skill].filter(Boolean).join(" + ")}</strong>{gap.k && ms.some((m) => (m.p[gap.k] || 0) >= 65) ? <> — {ms.filter((m) => (m.p[gap.k] || 0) >= 65).map(firstName).join(", ")} already bring{ms.filter((m) => (m.p[gap.k] || 0) >= 65).length === 1 ? "s" : ""} some</> : ""}</p>
        {res.map(({ c, changes, ctx, fills }) => <div key={c.id} className="gres"><div className="row" style={{ gap: 10 }}><Face person={c} size={36} ring={c.isMe ? "#FFB638" : undefined} /><span className="rc-text"><strong>{c.name}</strong><small>{fills} · {proOf(c, state).hours} h/week</small></span><button className="btn btn-soft btn-sm" onClick={() => onAdd(c.id)}><Icon n="plus" size={14} />Add</button></div>
          <ul className="dlist">{changes.slice(0, 3).map((d, j) => <li key={j} className={d.good ? "up" : "down"}><Icon n={d.good ? "check" : "close"} size={13} sw={3} />{d.text}</li>)}</ul>{ctx.pair && <p className="tiny muted" style={{ marginTop: 4 }}>{ctx.pair}</p>}</div>)}
        {!res.length && <p className="small muted">No one in the pool shows this strongly — an open challenge could find someone.</p>}
        {ms.length >= p.size && res.length > 0 && <p className="tiny muted">The team is at {p.size} — adding someone goes over the planned size.</p>}
      </div>}
    </div>
  );
}

function WhyModal({ o, onClose, onUse, confirmed }) {
  const { state, dispatch, notify } = useApp();
  return <Modal onClose={onClose} label={`Why: ${o.label}`} wide>
    <span className="eyebrow">Why this team</span><h2 style={{ marginTop: 4 }}>{o.label}</h2><p className="small muted" style={{ marginTop: 4 }}>{o.blurb}</p>
    <div className="why-grid">
      <div className="stack-s">{o.rows.map((r) => { const m = r.m; return <div key={m.id} className="why-row">
        <div className="row" style={{ gap: 10 }}><Face person={m} size={36} ring={m.isMe ? "#FFB638" : undefined} /><span className="rc-text"><strong>{m.name}</strong><small>{r.contributes}</small></span>
          <button className="btn btn-icon btn-soft sm" title="Good fit" aria-label={`Good suggestion: ${m.name}`} aria-pressed={state.feedback[m.id] > 0} onClick={() => { dispatch({ type: "feedback", pid: m.id, v: 1 }); notify("Thanks — this shapes future suggestions"); }}><Icon n="thumb" size={14} /></button>
          <button className="btn btn-icon btn-soft sm flip" title="Not a fit" aria-label={`Not a good fit: ${m.name}`} aria-pressed={state.feedback[m.id] < 0} onClick={() => { dispatch({ type: "feedback", pid: m.id, v: -1 }); notify("Noted — weighted lower next time"); }}><Icon n="thumb" size={14} /></button></div>
        <ul className="ctxlist">{[r.ctx.adds || r.ctx.shares, r.ctx.fills, r.ctx.pair, r.ctx.effect].filter(Boolean).map((t) => <li key={t}>{t}</li>)}</ul>
        <EvList items={r.ev.filter((e) => e.tag !== "inf").slice(0, 2)} /></div>; })}</div>
      <div className="stack-m">
        <div><h4>Requirements</h4><ul className="reqs">{o.reqSkills.map((x) => <li key={x.r} className={x.ok ? "ok" : "no"}><Icon n={x.ok ? "check" : "close"} size={14} sw={3} />{x.r}</li>)}{o.reqPersp.map((x) => <li key={x.k} className={x.ok ? "ok" : "no"}><Icon n={x.ok ? "check" : "close"} size={14} sw={3} />{P[x.k].name}</li>)}</ul></div>
        {o.complements.length > 0 && <div><h4>How they complement each other</h4><ul className="obs">{o.complements.slice(0, 2).map((c, j) => <li key={j}>{c.text}</li>)}</ul></div>}
        {o.gaps.length > 0 && <div><h4>May be missing</h4><ul className="obs">{o.gaps.map((g, j) => <li key={j}>{g.text}{g.alts[0] ? ` Try ${g.alts.slice(0, 2).map((a) => a.name.split(" ")[0]).join(" or ")}.` : ""}</li>)}</ul></div>}
        {o.watch.length > 0 && <div><h4>Watch for</h4><ul className="obs">{o.watch.slice(0, 3).map((w, j) => <li key={j}>{w}</li>)}</ul></div>}
        {o.tradeoffs.length > 0 && <div><h4>Trade-offs</h4><ul className="obs">{o.tradeoffs.map((w, j) => <li key={j}>{w}</li>)}</ul></div>}
      </div>
    </div>
    <div className="row" style={{ gap: 8, marginTop: 20 }}><button className="btn btn-primary" disabled={confirmed} onClick={onUse}>Use this composition</button><button className="btn btn-ghost" onClick={onClose}>Close</button></div>
  </Modal>;
}

function PickModal({ p, modal, onClose, onPick }) {
  const { state, people, byId } = useApp();
  const [q, setQ] = useState("");
  const ms = p.team.members.map(byId).filter(Boolean);
  const list = replacements(ms, modal.type === "replace" ? modal.id : "__none", p, people, state).filter((r) => !q || (r.p.name + r.p.role + proOf(r.p, state).skills.join()).toLowerCase().includes(q.toLowerCase()));
  const cur = modal.type === "replace" && byId(modal.id);
  return <Modal onClose={onClose} label="Choose a person" wide>
    <h2>{cur ? `Replace ${cur.name}` : "Add a person"}</h2>
    <p className="small muted" style={{ marginTop: 4 }}>{cur ? `What changes if ${firstName(cur)} is swapped for each person.` : "What changes if each person joins."}</p>
    <label className="search"><Icon n="explore" size={18} /><input className="input" placeholder="Search name, role or skill" value={q} onChange={(e) => setQ(e.target.value)} /></label>
    <div className="stack-s" style={{ marginTop: 12, maxHeight: 420, overflow: "auto" }}>{list.slice(0, 12).map((r) => <div key={r.p.id} className="cand"><Face person={r.p} size={40} ring={r.p.isMe ? "#FFB638" : undefined} /><div style={{ flex: 1 }}><strong className="small">{r.p.name}</strong><span className="tiny muted" style={{ display: "block" }}>{r.p.role}</span><ul className="dlist compact">{compareTeams(ms, modal.type === "replace" ? ms.map((x) => (x.id === modal.id ? r.p : x)) : [...ms, r.p], p, state).slice(0, 3).map((d, j) => <li key={j} className={d.good ? "up" : "down"}><Icon n={d.good ? "check" : "close"} size={12} sw={3} />{d.text}</li>)}</ul></div>{r.applied && <span className="chip chip-blue">Applied</span>}<button className="btn btn-primary btn-sm" onClick={() => onPick(r.p.id)}>{cur ? "Swap in" : "Add"}</button></div>)}</div>
  </Modal>;
}

// ---------- invitations ----------
function PInvites({ p, pick }) {
  const { state, people, byId, dispatch, notify } = useApp();
  const ms = p.team.members.map(byId).filter(Boolean);
  const allOk = ms.length > 1 && ms.every((m) => p.invites[m.id]?.status === "accepted");
  const swap = (oldId, newId) => {
    dispatch({ type: "setTeam", id: p.id, team: { members: p.team.members.map((x) => (x === oldId ? newId : x)) } });
    dispatch({ type: "sendInvites", id: p.id, ids: [newId], plan: newId === "me" ? {} : { [newId]: { at: Date.now() + 3000, outcome: "accepted" } } });
    notify(`${firstName(byId(newId))} invited — team insights updated`);
  };
  const extra = Object.keys(p.invites).filter((id) => !p.team.members.includes(id)).map(byId).filter(Boolean);
  return (
    <div className="dna-grid">
      <section className="card card-pad">
        <div className="row between"><h2 className="mh2">Invitations</h2>{p.status !== "confirmed" && <button className="btn btn-ghost btn-sm" onClick={() => pick("team")}>Edit composition</button>}</div>
        <div className="stack-m" style={{ marginTop: 14 }}>
          {ms.map((m) => { const inv = p.invites[m.id]; const bad = inv && ["declined", "expired"].includes(inv.status); const reps = bad ? replacements(ms, m.id, p, people, state).slice(0, 3) : []; return (
            <div key={m.id} className={`invrow ${bad ? "bad" : ""}`}>
              <div className="row" style={{ gap: 12 }}><Face person={m} size={44} ring={m.isMe ? "#FFB638" : undefined} /><div style={{ flex: 1 }}><strong className="small">{m.name}</strong><span className="tiny muted" style={{ display: "block" }}>{inv ? inv.status === "pending" ? `Sent ${ago(inv.sentAt)} · expires in ${((d) => (d === 1 ? "1 day" : `${d} days`))(Math.max(1, Math.round((inv.expiresAt - Date.now()) / 864e5)))}` : inv.at ? `Replied ${ago(inv.at)}` : "" : "Not invited yet"}</span></div>{inv ? <Status s={inv.status} inv /> : <span className="chip chip-outline">Not invited</span>}</div>
              {inv?.reason && <p className="small" style={{ marginTop: 8 }}>“{inv.reason}”</p>}
              {bad && <div className="alts"><AiTag text="Suggested replacements" />{reps.map((r) => <div key={r.p.id} className="cand"><Face person={r.p} size={34} /><div style={{ flex: 1 }}><strong className="small">{r.p.name}</strong><span className="tiny muted" style={{ display: "block" }}>{r.why}</span></div><button className="btn btn-primary btn-sm" onClick={() => swap(m.id, r.p.id)}>Swap in & invite</button></div>)}<button className="linkish small" onClick={() => dispatch({ type: "setTeam", id: p.id, team: { members: p.team.members.filter((x) => x !== m.id) } })}>Continue without a replacement</button></div>}
              {!inv && p.status !== "confirmed" && <button className="btn btn-soft btn-sm" style={{ marginTop: 8 }} onClick={() => { dispatch({ type: "sendInvites", id: p.id, ids: [m.id], plan: m.isMe ? {} : { [m.id]: { at: Date.now() + 3000, outcome: "accepted" } } }); notify("Invitation sent"); }}><Icon n="mail" size={15} />Send invitation</button>}
            </div>
          ); })}
          {!ms.length && <Empty title="No one invited yet" action={<button className="btn btn-primary btn-sm" onClick={() => pick("team")}>Open Team Builder</button>} />}
          {extra.length > 0 && <p className="tiny muted">Earlier invitations: {extra.map((m) => `${m.name} (${p.invites[m.id].status})`).join(", ")}</p>}
        </div>
      </section>
      <section className="stack-m">
        <div className="card card-pad">
          <h3>Confirm the team</h3>
          <p className="small muted" style={{ marginTop: 4 }}>{p.status === "confirmed" ? "Confirmed. Both sides can see the team." : allOk ? "Everyone accepted." : "Once everyone has accepted."}</p>
          <div className="row wrap" style={{ gap: 6, marginTop: 10 }}>{["accepted", "pending", "declined", "expired"].map((s) => { const n = ms.filter((m) => p.invites[m.id]?.status === s).length; return n ? <span key={s} className="chip">{n} {s}</span> : null; })}</div>
          {p.status === "confirmed" ? <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={() => pick("insights")}>Open team insights</button> : <button className="btn btn-gold" style={{ marginTop: 14 }} disabled={!allOk} onClick={() => { dispatch({ type: "confirmTeam", id: p.id }); notify("Team confirmed — both sides can now see it"); pick("insights"); }}><Icon n="check" size={18} />Confirm team</button>}
        </div>
        <p className="tiny muted">Invitations expire after 3 days. In the demo, colleagues reply in seconds; Alex replies from the employee app.</p>
      </section>
    </div>
  );
}

// ---------- team insights ----------
export function PInsights({ p }) {
  const { state, people, byId } = useApp();
  const ms = p.team.members.map(byId).filter(Boolean);
  const [act, setAct] = useState(null);
  if (!ms.length) return <Empty icon="sparkle" title="No team yet" action={<button className="btn btn-primary btn-sm" onClick={() => go(`m-project-${p.id}-team`)}>Open Team Builder</button>} />;
  const ins = insights(ms, p, people, state);
  const a = ins.analysis;
  return (
    <div className="stack-l">
      {p.status !== "confirmed" && <div className="note-warn"><Icon n="info" size={16} /><span className="small">Preview — this team isn't confirmed yet.</span></div>}
      <div className="dna-grid">
        <section className="card card-pad" style={{ textAlign: "center" }}><h3 style={{ textAlign: "left" }}>Collective strengths</h3><DnaFlower scores={a.cov} size={420} active={act} onActive={setAct} who={a.who} center={<text textAnchor="middle" y="8" fontSize="22" fontWeight="800" fill="#182C4D">{ms.length}</text>} /><p className="small" style={{ textAlign: "left" }}>{act ? <><strong>{P[act].name}:</strong> {a.who[act].map(firstName).join(", ") || "no one strongly"}</> : `Covers ${a.covered} of 8 perspectives and ${a.styleCount} of 4 thinking styles.`}</p></section>
        <section className="stack-m">
          <div className="card card-pad"><h3>Complementary working styles</h3><div style={{ marginTop: 10 }}><StyleMix styles={a.styles} total={ms.length} /></div>{ins.complements.length > 0 && <ul className="obs">{ins.complements.map((c, j) => <li key={j}>{c.text}</li>)}</ul>}</div>
          <div className="card card-pad"><div className="row" style={{ gap: 6 }}><h3>Potential communication challenges</h3><EvTag t="inf" /></div><ul className="obs">{(ins.watch.length ? ins.watch : ["No strong differences in how people like to communicate."]).map((w, j) => <li key={j}>{w}</li>)}</ul></div>
        </section>
      </div>
      <section className="card card-pad">
        <div className="row between"><h3>Individual contributions and suggested responsibilities</h3><AiTag text="Suggestion · adjust freely" /></div>
        <div className="resp">{responsibilities(ms).map(({ m, k, text }) => <div key={m.id} className="respc"><Face person={m} size={44} ring={m.isMe ? "#FFB638" : undefined} /><div><strong className="small">{m.name}</strong><span className="tiny muted" style={{ display: "block" }}>{m.role}</span>{k && <div style={{ marginTop: 6 }}><PChip k={k} strong /></div>}<p className="small" style={{ marginTop: 6 }}>{text}</p></div></div>)}</div>
      </section>
      <div className="dna-grid">
        <section className="card card-pad"><h3>Why this combination</h3><ul className="dlist" style={{ marginTop: 12 }}>{ins.reqSkills.map((x) => <li key={x.r} className={x.ok ? "up" : "down"}><Icon n={x.ok ? "check" : "close"} size={13} sw={3} />{x.r}{x.ok ? ` — ${x.who.map(firstName).join(", ")}` : " — not covered"}</li>)}{ins.reqPersp.map((x) => <li key={x.k} className={x.ok ? "up" : "down"}><Icon n={x.ok ? "check" : "close"} size={13} sw={3} />{P[x.k].name}{x.ok ? ` — ${x.who.map(firstName).join(", ")}` : " — not covered"}</li>)}</ul>
          <p className="small" style={{ marginTop: 12 }}><strong>{ins.diversity.target.label}</strong> · {ins.diversity.dims[0][1]} · {ins.analysis.styleCount} thinking styles{ins.overlap.some((o) => o.useful) ? ` · depth in ${ins.overlap.filter((o) => o.useful).map((o) => P[o.k].name.toLowerCase()).join(", ")}` : ""}</p></section>
        <section className="card card-pad"><h3>Suggestions for working well together</h3><ul className="obs">{teamTips(ms).slice(0, 4).map((x, i) => <li key={i}>{x}</li>)}</ul></section>
      </div>
      {p.status === "confirmed" && p.teamId && <section className="card card-pad"><div className="row between"><h3>How is the mix working?</h3><span className="chip sm">Takes 30 seconds</span></div><div style={{ marginTop: 14 }}><MixFeedback tid={p.teamId} who="manager" /></div>
        {state.teamFeedback?.[p.teamId]?.missing?.length > 0 && <p className="small" style={{ marginTop: 14 }}>Reported missing so far: <strong>{state.teamFeedback[p.teamId].missing.map((k) => P[k].name).join(", ")}</strong>. Future {p.type.toLowerCase()} projects will suggest it.</p>}</section>}
    </div>
  );
}

// ---------- team builder entry / challenges / notifications ----------
export function MBuilderHub() {
  const { state } = useApp();
  return <div><Head eyebrow="Team Builder" title="Which project are you building for?" action={<button className="btn btn-gold" onClick={() => go("m-new")}><Icon n="plus" size={18} />New project</button>} />
    <div className="stack-s" style={{ maxWidth: 820 }}>{state.projects.map((p) => <button key={p.id} className="choice" onClick={() => go(`m-project-${p.id}-team`)}><strong>{p.name}</strong><span className="small muted">{p.size} people · {p.roles.join(", ")} · <Status s={p.status} inv /></span><Icon n="chevron" /></button>)}</div></div>;
}
export function MChallenges() {
  const { state } = useApp();
  const unpublished = state.projects.filter((p) => !p.challengeId && p.status !== "confirmed");
  return <div><Head eyebrow="Challenges" title="Open challenges" />
    <div className="dna-grid"><section className="stack-s">{state.challenges.map((c) => <ChallengeRow key={c.id} c={c} />)}</section>
      <section className="card card-pad"><h3>Publish a challenge</h3><p className="small muted" style={{ marginTop: 4 }}>For a project that doesn't have one yet.</p><div className="stack-s" style={{ marginTop: 12 }}>{unpublished.map((p) => <button key={p.id} className="choice" onClick={() => go(`m-publish-${p.id}`)}><strong>{p.name}</strong><span className="small muted">{p.roles.join(", ")}</span><Icon n="chevron" /></button>)}<button className="btn btn-ghost btn-sm" onClick={() => go("m-new")}><Icon n="plus" size={15} />New project with a challenge</button></div></section></div></div>;
}
export function MChallenge({ id }) {
  const { state, byId, dispatch, notify } = useApp();
  const c = state.challenges.find((x) => x.id === id);
  if (!c) return <Empty title="Challenge not found" action={<button className="btn btn-primary btn-sm" onClick={() => go("m-challenges")}>All challenges</button>} />;
  const p = state.projects.find((x) => x.id === c.projectId);
  const as = appsOf(state, c.id);
  const cnt = (f) => as.filter(f).length;
  return <div><Head back={["m-challenges", "Challenges"]} eyebrow={p.name} title={c.title} sub={c.opportunity} action={<Status s={isClosed(c) ? "closed" : "open"} inv />} />
    <div className="kpis k4" style={{ marginBottom: 18 }}><div><strong>{c.notified}</strong><span>notified</span></div><div><strong>{cnt((a) => a.status === "interested")}</strong><span>interested</span></div><div><strong>{cnt((a) => a.status === "in_progress")}</strong><span>started</span></div><div><strong>{cnt((a) => !["interested", "in_progress", "withdrawn"].includes(a.status))}</strong><span>completed</span></div></div>
    <div className="dna-grid">
      <section className="card card-pad stack-m"><ul className="prefs"><li><span className="tiny muted">Positions</span><strong className="small">{c.positions}</strong></li><li><span className="tiny muted">Deadline</span><strong className="small">{new Date(c.deadline).toLocaleDateString(undefined, { day: "numeric", month: "short" })} · {isClosed(c) ? "closed" : daysLeft(c.deadline)}</strong></li><li><span className="tiny muted">Eligibility</span><strong className="small">{c.eligibility}</strong></li></ul>
        <div><h4 style={{ marginBottom: 8 }}>Games</h4><div className="stack-s">{c.games.map((g) => { const G = GAMES.find((x) => x.id === g); return <div key={g} className="cand"><span className="nl-ico"><Icon n="play" size={14} /></span><div style={{ flex: 1 }}><strong className="small">{G.title}</strong><span className="tiny muted" style={{ display: "block" }}>{G.duration} · reveals {gamePerspectives(g).map((k) => P[k].name.toLowerCase()).join(", ")}</span></div></div>; })}</div></div>
        <div className="row wrap" style={{ gap: 8 }}><button className="btn btn-primary" onClick={() => go(`m-project-${p.id}-apps`)}>Review applications</button>{!isClosed(c) && <button className="btn btn-ghost" onClick={() => { dispatch({ type: "closeChallenge", cid: c.id }); notify("Deadline reached — new applications are closed"); }}>Close applications now</button>}</div>
      </section>
      <section className="card card-pad"><h3>Participants</h3><ul className="feed">{as.map((a) => { const m = byId(a.personId); return m ? <li key={a.id}><Face person={m} size={34} ring={m.isMe ? "#FFB638" : undefined} /><div><p className="small"><strong>{m.name}</strong></p><span className="tiny muted"><Status s={a.status} /> {ago(a.at)}</span></div></li> : null; })}</ul></section>
    </div></div>;
}
export function MPublish({ pid }) {
  const { state, people, dispatch, notify } = useApp();
  const p = state.projects.find((x) => x.id === pid);
  const [ch, setCh] = useState(() => defaultChallenge(p));
  const [review, setReview] = useState(false);
  if (!p) return <Empty title="Project not found" action={<button className="btn btn-primary btn-sm" onClick={() => go("m-projects")}>All projects</button>} />;
  const pub = () => { const c = { ...ch, id: "c-" + p.id.slice(2), projectId: p.id, status: "open", publishedAt: Date.now() }; const sim = simulateLaunch(p, c, people, state); c.notified = sim.notified; dispatch({ type: "publish", challenge: c, sim }); if (p.method === "smart") dispatch({ type: "updateProject", id: p.id, patch: { method: "both" } }); notify(`Challenge published · ${sim.notified} employees notified`); go(`m-project-${p.id}-apps`); };
  return <div><Head back={[`m-project-${p.id}`, p.name]} eyebrow="Publish a challenge" title={p.name} />
    <section className="card card-pad wiz">{review ? <Preview pr={p} ch={ch} /> : <ChallengeForm pr={p} ch={ch} setCh={setCh} />}
      <div className="row between" style={{ marginTop: 22 }}><button className="btn btn-ghost" onClick={() => (review ? setReview(false) : go(`m-project-${p.id}`))}>Back</button>{review ? <button className="btn btn-gold" onClick={pub}>Publish and notify employees <Icon n="arrow" /></button> : <button className="btn btn-primary" onClick={() => setReview(true)} disabled={!ch.games.length}>Review <Icon n="arrow" /></button>}</div></section></div>;
}
export function MNotifs() {
  const { state, dispatch } = useApp();
  return <div><Head eyebrow="Notifications" title="Notifications" action={<button className="btn btn-ghost btn-sm" onClick={() => dispatch({ type: "read", side: "m" })}>Mark all as read</button>} />
    <section className="card card-pad" style={{ maxWidth: 820 }}>{state.notifs.m.length ? <NotifList items={state.notifs.m} onOpen={(n) => { dispatch({ type: "read", side: "m", id: n.id }); go(n.link); }} /> : <p className="small muted">Nothing yet.</p>}</section></div>;
}
