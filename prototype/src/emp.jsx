import React, { useMemo, useState } from "react";
import { useApp, go, firstName } from "./store.jsx";
import { Avatar } from "./avatar.jsx";
import { Icon, Logo, GameArt } from "./art.jsx";
import { Bar, Modal } from "./ui.jsx";
import { GAMES } from "./data.js";
import { P, PK, STYLES, analyze, styleOf, topPerspectives, pairGuide, level } from "./model.js";
import { DnaFlower, PChip, Face, StyleBadge } from "./viz.jsx";
import { GAME_COMP, STARTER } from "./employee.jsx";
import { and, LEAD, TYPES, SKILLS, proOf, isClosed, daysLeft, ago, relevance, demonstrated, gamePerspectives, responsibilities, insights, growthAreas, STATUS_E } from "./hub.js";
import { EvTag, EvList, AiTag, Status, Empty, NotifList } from "./shared.jsx";
import { teamTips } from "./manager.jsx";
import { MixFeedback, teamOf, AddMost } from "./feedback.jsx";

const NAV = [["e-home", "Home", "home"], ["e-explore", "Explore", "explore"], ["e-apps", "Applied", "briefcase"], ["e-teams", "Teams", "people"], ["e-me", "Profile", "user"]];
export function EShell({ route, children }) {
  const { me, state } = useApp();
  const unread = state.notifs.e.filter((n) => !n.read).length;
  const cur = route.startsWith("e-ch") || route.startsWith("e-sub") ? "e-explore" : route.startsWith("e-app") ? "e-apps" : route.startsWith("e-team") || route.startsWith("e-invite") ? "e-teams" : route.startsWith("e-result") || route === "e-play" ? "e-me" : route;
  return (
    <div className="eshell">
      <div className="etop"><span className="brand" style={{ padding: 0, fontSize: 17 }}><Logo size={28} /><span className="wordmark">Personality<b>Hire</b></span></span>
        <div className="row" style={{ gap: 6 }}><button className="btn btn-icon btn-soft bellbtn" onClick={() => go("e-notifs")} aria-label={`Notifications${unread ? `, ${unread} new` : ""}`}><Icon n="bell" size={20} />{unread > 0 && <span className="bdot">{unread}</span>}</button><button className="btn btn-icon btn-soft" onClick={() => go("e-me")} aria-label="My profile"><Avatar a={{ ...me.avatar, bg: "plain" }} size={34} /></button></div></div>
      <div className="emain fade-in" key={route}>{children}</div>
      <nav className="botnav" aria-label="Employee app">{NAV.map(([r, l, i]) => <button key={r} aria-current={cur === r ? "page" : undefined} onClick={() => go(r)}><Icon n={i} size={22} />{l}</button>)}</nav>
    </div>
  );
}

const projOf = (state, c) => state.projects.find((p) => p.id === c.projectId);
const myApp = (state, cid) => state.apps.find((a) => a.challengeId === cid && a.personId === "me");
const myInvites = (state) => state.projects.filter((p) => p.invites.me).map((p) => ({ p, inv: p.invites.me }));
function useOpps() {
  const { state, me, byId } = useApp();
  const pro = proOf(me, state);
  return useMemo(() => state.challenges.map((c) => { const pr = projOf(state, c); const team = teamOf(pr, byId); return { c, pr, team, rel: relevance(me, pro, pr, c, team), app: myApp(state, c.id), saved: state.saved.includes(c.id), closed: isClosed(c) }; }).sort((a, b) => b.rel.s - a.rel.s), [state.challenges, state.apps, state.saved, state.me, state.projects]);
}

// ---------- home ----------
export function EHome() {
  const { me, state, byId } = useApp();
  const opps = useOpps().filter((o) => !o.closed && (!o.app || o.app.status === "withdrawn"));
  const ongoing = state.apps.filter((a) => a.personId === "me" && !["withdrawn", "not_selected", "accepted"].includes(a.status));
  const invites = myInvites(state).filter((x) => x.inv.status === "pending");
  const teams = state.teams.filter((t) => t.members.includes("me"));
  const fresh = state.notifs.e.find((n) => !n.read);
  const tops = topPerspectives(me, 2);
  return (
    <div className="stack-l">
      <section className="ehero">
        <Avatar a={{ ...me.avatar, bg: "plain" }} size={92} className="floaty" />
        <div><span className="eyebrow">Hi {firstName(me)}</span><h1 style={{ fontSize: 26, marginTop: 4 }}>Find your next project</h1></div>
      </section>
      {(invites.length > 0 || fresh) && <div className="stack-s">
        {invites.map(({ p }) => <button key={p.id} className="invite-banner" onClick={() => go(`e-invite-${p.id}`)}><span className="nl-ico gold"><Icon n="mail" size={18} /></span><span><strong>Invitation: {p.name}</strong><span className="tiny" style={{ display: "block" }}>Tap to see why you</span></span><Icon n="arrow" size={18} /></button>)}
        {fresh && !invites.length && <button className="row-card" onClick={() => go(fresh.link)}><span className="nl-ico"><Icon n="bell" size={16} /></span><span className="rc-text"><strong>{fresh.text.split(" — ")[0]}</strong><small>{ago(fresh.at)}</small></span><Icon n="chevron" size={18} /></button>}
      </div>}
      <Section title="For you" link={["Explore", "e-explore"]}>
        {opps.slice(0, 2).map((o) => <OppCard key={o.c.id} o={o} />)}
        {!opps.length && <Empty title="Nothing new for you" action={<button className="btn btn-primary btn-sm" onClick={() => go("e-explore")}>Browse all projects</button>} />}
      </Section>
      {ongoing.length > 0 && <Section title="In progress" link={["All", "e-apps"]}>
        {ongoing.slice(0, 3).map((a) => <AppRow key={a.id} a={a} />)}
      </Section>}
      {me.assessed === 0 && <button className="start-card" onClick={() => go("e-start")}><span className="nl-ico gold"><Icon n="play" size={18} /></span><span className="rc-text"><strong>Find what you bring</strong><small>3 short games · about 5 minutes</small></span><Icon n="arrow" size={18} /></button>}
      <Section title="Your profile">
        <button className="row-card" onClick={() => go("e-me")}><span className="nl-ico"><Icon n="user" size={16} /></span><span className="rc-text"><strong>{tops.length ? `${P[tops[0]].name}${tops[1] ? ` & ${P[tops[1]].name}` : ""}` : "Play your first game"}</strong><small>{me.assessed} game{me.assessed === 1 ? "" : "s"} played</small></span><Icon n="chevron" size={18} /></button>
      </Section>
      {teams.length > 0 && <Section title="Your teams" link={["All", "e-teams"]}>
        {teams.slice(0, 2).map((t) => <button key={t.id} className="row-card" onClick={() => go(`e-team-${t.id}`)}><span className="faces tight">{t.members.slice(0, 3).map(byId).filter(Boolean).map((m) => <Face key={m.id} person={m} size={30} />)}</span><span className="rc-text"><strong>{t.name}</strong><small>{t.members.length} people</small></span><Icon n="chevron" size={18} /></button>)}
      </Section>}
    </div>
  );
}

function Section({ title, link, children }) {
  return <section><div className="sec-head"><h2 className="eh2">{title}</h2>{link && <button className="linkish small" onClick={() => go(link[1])}>{link[0]}</button>}</div><div className="stack-s">{children}</div></section>;
}
function AppRow({ a }) {
  const { state } = useApp();
  const c = state.challenges.find((x) => x.id === a.challengeId); const pr = projOf(state, c);
  return <button className="row-card" onClick={() => go(a.status === "saved" ? `e-ch-${c.id}` : `e-app-${c.id}`)}><span className="nl-ico"><Icon n={a.status === "saved" ? "bookmark" : "briefcase"} size={16} /></span><span className="rc-text"><strong>{pr.name}</strong><span className="rc-meta"><Status s={a.status} side="e" /><small>{a.status === "saved" ? (isClosed(c) ? "Closed" : daysLeft(c.deadline)) : `${Object.keys(a.games).length}/${c.games.length} games`}</small></span></span><Icon n="chevron" size={18} /></button>;
}

function OppCard({ o }) {
  const { dispatch, notify } = useApp();
  const top = o.rel.reasons.find((r) => r.tag !== "warn") || o.rel.reasons[0];
  return (
    <article className="card opp">
      <button className="opp-main" onClick={() => go(`e-ch-${o.c.id}`)}>
        <span className="eyebrow">{o.pr.type}</span>
        <strong>{o.pr.name}</strong>
        <small className="opp-meta">{o.closed ? "Closed" : daysLeft(o.c.deadline)} · {o.c.positions} spots · {o.pr.hours} h/week</small>
        {o.app && o.app.status !== "withdrawn" ? <span style={{ display: "block", marginTop: 10 }}><Status s={o.app.status} side="e" /></span> : top && <span className="opp-why"><Icon n="sparkle" size={14} />{top.text}</span>}
      </button>
      <button className="btn btn-icon btn-soft sm savebtn" aria-pressed={o.saved} aria-label={o.saved ? "Remove from saved" : "Save"} onClick={() => { dispatch({ type: "save", cid: o.c.id }); notify(o.saved ? "Removed from saved" : "Saved"); }}><Icon n="bookmark" size={17} /></button>
    </article>
  );
}

// ---------- explore ----------
export function EExplore() {
  const { state, me } = useApp();
  const pro = proOf(me, state);
  const all = useOpps();
  const [tab, setTab] = useState("rec");
  const [q, setQ] = useState("");
  const [f, setF] = useState({ type: null, skill: null, fits: false, grow: false });
  const [sheet, setSheet] = useState(false);
  let list = all.filter((o) => (tab === "saved" ? o.saved : tab === "rec" ? !o.closed && o.rel.s > 0 : true));
  if (q) list = list.filter((o) => (o.pr.name + o.c.title + o.pr.desc).toLowerCase().includes(q.toLowerCase()));
  if (f.type) list = list.filter((o) => o.pr.type === f.type);
  if (f.skill) list = list.filter((o) => o.pr.roles.includes(f.skill));
  if (f.fits) list = list.filter((o) => o.c.minHours <= pro.hours);
  if (f.grow) list = list.filter((o) => o.rel.reasons.some((r) => r.text.startsWith("Helps you")));
  const active = [f.type && ["type", f.type], f.skill && ["skill", f.skill], f.fits && ["fits", `Up to ${pro.hours} h/week`], f.grow && ["grow", "Helps me grow"]].filter(Boolean);
  const skillsUsed = [...new Set(state.projects.flatMap((p) => p.roles))].sort();
  return (
    <div className="stack-l">
      <h1 className="eh1">Explore</h1>
      <div className="stack-s">
        <div className="seg">{[["rec", "For you"], ["all", "All"], ["saved", "Saved"]].map(([k, l]) => <button key={k} aria-selected={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>
        <div className="row" style={{ gap: 8 }}>
          <label className="search" style={{ marginTop: 0, flex: 1 }}><Icon n="explore" size={18} /><input className="input" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <button className="btn btn-icon btn-soft fbtn" aria-label={`Filters${active.length ? `, ${active.length} on` : ""}`} onClick={() => setSheet(true)}><Icon n="filter" size={19} />{active.length > 0 && <span className="bdot">{active.length}</span>}</button>
        </div>
        {active.length > 0 && <div className="row wrap" style={{ gap: 6 }}>{active.map(([k, l]) => <button key={k} className="chip chip-navy chip-x" onClick={() => setF({ ...f, [k]: k === "fits" || k === "grow" ? false : null })}>{l}<Icon n="close" size={12} sw={3} /></button>)}</div>}
      </div>
      <div className="stack-s">{list.map((o) => <OppCard key={o.c.id} o={o} />)}{!list.length && <Empty icon="filter" title={tab === "saved" ? "Nothing saved yet" : "No matches"} action={<button className="btn btn-primary btn-sm" onClick={() => { setTab("all"); setF({ type: null, skill: null, fits: false, grow: false }); setQ(""); }}>{tab === "saved" ? "Browse all" : "Clear filters"}</button>} />}</div>
      {sheet && <Modal onClose={() => setSheet(false)} label="Filters">
        <h2>Filters</h2>
        <div className="fgroup"><h4>Project type</h4><div className="row wrap" style={{ gap: 6 }}>{TYPES.map((t) => <button key={t} className="pill-toggle sm" aria-pressed={f.type === t} onClick={() => setF({ ...f, type: f.type === t ? null : t })}>{t}</button>)}</div></div>
        <div className="fgroup"><h4>Skills</h4><div className="row wrap" style={{ gap: 6 }}>{skillsUsed.map((t) => <button key={t} className="pill-toggle sm" aria-pressed={f.skill === t} onClick={() => setF({ ...f, skill: f.skill === t ? null : t })}>{t}</button>)}</div></div>
        <div className="fgroup"><h4>More</h4><div className="row wrap" style={{ gap: 6 }}><button className="pill-toggle sm" aria-pressed={f.fits} onClick={() => setF({ ...f, fits: !f.fits })}><Icon n="clock" size={14} />Fits my time</button><button className="pill-toggle sm" aria-pressed={f.grow} onClick={() => setF({ ...f, grow: !f.grow })}><Icon n="leaf" size={14} />Helps me grow</button></div></div>
        <div className="row" style={{ gap: 8, marginTop: 22 }}><button className="btn btn-primary" style={{ flex: 1 }} onClick={() => setSheet(false)}>Show {list.length}</button><button className="btn btn-ghost" onClick={() => setF({ type: null, skill: null, fits: false, grow: false })}>Clear</button></div>
      </Modal>}
    </div>
  );
}

// ---------- challenge detail ----------
const sampleFor = (g) => { const scores = Object.fromEntries(g.skills.map((s, i) => [s, 88 - i * 5])); return { scores, metrics: {}, headline: `In ${g.title}, you showed ${g.skills[0].toLowerCase()} and ${g.skills[1].toLowerCase()}.`, observations: [`You tried more than one approach before settling.`, `You adjusted when things changed instead of starting over.`, `You explained your thinking clearly.`], stats: [], score: 80, demo: true }; };
export function EChallenge({ id }) {
  const { state, me, byId, dispatch, notify } = useApp();
  const c = state.challenges.find((x) => x.id === id);
  if (!c) return <Empty title="Project not found" action={<button className="btn btn-primary btn-sm" onClick={() => go("e-explore")}>Back to Explore</button>} />;
  const pr = projOf(state, c);
  const app = myApp(state, id);
  const pro = proOf(me, state);
  const team = teamOf(pr, byId);
  const rel = relevance(me, pro, pr, c, team);
  const closed = isClosed(c);
  const st = app?.status;
  const active = st === "interested" || st === "in_progress";
  const done = c.games.filter((g) => app?.games?.[g]).length;
  const all = done === c.games.length;
  const eligible = pro.hours >= c.minHours;
  const applied = ["submitted", "under_review", "invited", "accepted", "not_selected"].includes(st);
  return (
    <div className="stack-l">
      <BackLink to="e-explore" label="Explore" />
      <section className="ch-hero">
        <span className="eyebrow">{pr.type}</span>
        <h1 style={{ fontSize: 27, marginTop: 4 }}>{pr.name}</h1>
        <p className="small" style={{ marginTop: 8 }}>{c.opportunity}</p>
        <span className="tiny muted" style={{ marginTop: 10 }}>Led by {LEAD.name}</span>
      </section>
      <div className="facts">
        <div><strong>{c.positions}</strong><small>spots</small></div>
        <div><strong>{pr.hours}h</strong><small>a week</small></div>
        <div><strong>{closed ? "—" : Math.max(1, Math.ceil((c.deadline - Date.now()) / 864e5))}</strong><small>{closed ? "closed" : "days left"}</small></div>
      </div>
      {st && <div className="row" style={{ gap: 8 }}><Status s={st} side="e" />{active && <span className="tiny muted">{done}/{c.games.length} games done</span>}</div>}
      <section className="card card-pad">
        <h3>What you'd add</h3>
        {team.length > 0 && <div className="row" style={{ gap: 10, marginTop: 12 }}><span className="faces tight">{team.map((m) => <Face key={m.id} person={m} size={32} />)}</span><span className="small muted">Already on the team: {team.map((m) => firstName(m)).join(", ")}</span></div>}
        <EvList items={rel.reasons.slice(0, 3)} />
      </section>
      <section className="card card-pad stack-m">
        <div><h3>The work</h3><ul className="obs">{pr.goals.map((g) => <li key={g}>{g}</li>)}</ul></div>
        <div><h4>Skills</h4><div className="row wrap" style={{ gap: 6, marginTop: 8 }}>{pr.roles.map((r) => <span key={r} className={`chip ${pro.skills.includes(r) ? "chip-blue" : ""}`}>{pro.skills.includes(r) && <Icon n="check" size={13} sw={3} />}{r}</span>)}</div></div>
        <div><h4>Strengths</h4><div className="row wrap" style={{ gap: 6, marginTop: 8 }}>{pr.want.map((k) => <PChip key={k} k={k} />)}</div></div>
      </section>
      <section className="card card-pad">
        <h3>Games</h3>
        <p className="tiny muted" style={{ marginTop: 4 }}>No right or wrong answers.</p>
        <div className="stack-m" style={{ marginTop: 14 }}>{c.games.map((gid) => { const g = GAMES.find((x) => x.id === gid); const d = app?.games?.[gid]; return (
          <div key={gid} className="cgame">
            <div className="cg-art"><GameArt id={gid} />{d && <span className="gcard-done"><Icon n="check" size={12} />Done</span>}</div>
            <div className="cg-text"><strong className="small">{g.title}</strong><small className="cg-meta">{g.duration}</small></div>
            {active && !closed && !d && <div className="cg-actions"><button className="btn btn-primary btn-sm" onClick={() => go(`e-cgame-${id}~${gid}`)}><Icon n="play" size={14} />Play</button><button className="btn btn-ghost btn-sm" onClick={() => { dispatch({ type: "game", id: gid, cid: id, result: sampleFor(g), title: g.title }); notify(`${g.title} done (demo)`); }}>Demo</button></div>}
          </div>
        ); })}</div>
      </section>
      <div className="actions">
        {closed && !applied && <div className="note-warn"><Icon n="clock" size={16} /><span className="small">Applications are closed.</span></div>}
        {!closed && (!st || st === "withdrawn") && (eligible ? <button className="btn btn-gold" onClick={() => { dispatch({ type: "interest", cid: id }); notify("Interest sent — now play the games"); }}>I'm interested <Icon n="arrow" /></button> : <div className="note-warn"><Icon n="info" size={16} /><span className="small">Needs {c.minHours} h/week. Update your time in Profile.</span></div>)}
        {!closed && active && <button className="btn btn-gold" disabled={!all} onClick={() => { dispatch({ type: "submit", cid: id }); go(`e-sub-${id}`); }}>{all ? "Submit application" : `${c.games.length - done} game${c.games.length - done > 1 ? "s" : ""} left to apply`}</button>}
        {applied && <button className="btn btn-primary" onClick={() => go(`e-app-${id}`)}>Track application</button>}
        {(!st || st === "withdrawn") && !closed && <button className="btn btn-ghost" onClick={() => { dispatch({ type: "save", cid: id }); notify(state.saved.includes(id) ? "Removed from saved" : "Saved"); }}><Icon n="bookmark" size={16} />{state.saved.includes(id) ? "Saved" : "Save"}</button>}
        {st && ["interested", "in_progress", "submitted", "under_review"].includes(st) && <button className="linkish small" style={{ alignSelf: "center", marginTop: 6 }} onClick={() => { dispatch({ type: "withdraw", cid: id }); notify("Withdrawn"); }}>Withdraw</button>}
      </div>
    </div>
  );
}
const BackLink = ({ to, label }) => <button className="linkish small backlink" onClick={() => go(to)}><Icon n="back" size={14} />{label}</button>;

export function ECGame({ cid, gid }) {
  const { state, dispatch } = useApp();
  const G = GAME_COMP[gid]; const g = GAMES.find((x) => x.id === gid);
  if (!G) return <p>Game not found.</p>;
  return <div className="game-page"><G key={gid + (state.me.games[gid]?.at || 0)} game={g} avatar={state.me.avatar} onExit={() => go(`e-ch-${cid}`)} onComplete={(result) => { dispatch({ type: "game", id: gid, cid, result, title: g.title }); go(`e-result-${gid}~${cid}`); }} /></div>;
}

// ---------- submitted ----------
export function ESubmitted({ id }) {
  const { state, me } = useApp();
  const c = state.challenges.find((x) => x.id === id); const pr = projOf(state, c);
  const dem = demonstrated(me, c.games);
  return (
    <div className="stack-l">
      <section className="done-hero">
        <Avatar a={{ ...me.avatar, eyes: "happy", mouth: "grin", bg: "plain" }} size={116} className="pop" />
        <span className="eyebrow" style={{ marginTop: 10 }}>Application sent</span>
        <h1 style={{ fontSize: 26, marginTop: 4 }}>You're in for {pr.name}</h1>
      </section>
      <section className="card card-pad">
        <div className="row between"><h3>What you showed</h3><EvTag t="demo" /></div>
        <div className="ptiles">{dem.slice(0, 4).map(({ k, v }) => <div key={k} className={`ptile pt-${v >= 65 ? "strong" : "some"}`} style={{ "--c": P[k].color }}><i /><span><strong>{P[k].name}</strong><small>{level(v)}</small></span></div>)}</div>
      </section>
      <p className="small muted center">Added to your profile — yours whatever happens.</p>
      <div className="stack-s"><button className="btn btn-primary" onClick={() => go(`e-app-${id}`)}>Track application</button><button className="btn btn-ghost" onClick={() => go("e-explore")}>Explore more</button></div>
    </div>
  );
}

// ---------- applications ----------
const FLOW = ["Interested", "Submitted", "Under review", "Invited"];
const inGroup = (k, a) => k === "all" || (k === "progress" ? ["interested", "in_progress"].includes(a.status) : k === "invited" ? ["invited", "accepted"].includes(a.status) : a.status === k);
export function EApps() {
  const { state } = useApp();
  const [f, setF] = useState("all");
  const apps = state.apps.filter((a) => a.personId === "me");
  const savedOnly = state.saved.filter((cid) => !apps.some((a) => a.challengeId === cid)).map((cid) => ({ id: "s-" + cid, challengeId: cid, status: "saved", games: {} }));
  const rows = [...apps, ...savedOnly].sort((a, b) => (b.at || 0) - (a.at || 0));
  const filters = [["all", "All"], ["saved", "Saved"], ["progress", "In progress"], ["submitted", "Submitted"], ["under_review", "Under review"], ["invited", "Invited"], ["not_selected", "Not selected"], ["withdrawn", "Withdrawn"]].filter(([k]) => k === "all" || rows.some((a) => inGroup(k, a)));
  const list = rows.filter((a) => inGroup(f, a));
  return (
    <div className="stack-l">
      <h1 className="eh1">Applications</h1>
      {rows.length > 0 && <div className="hscroll">{filters.map(([k, l]) => <button key={k} className="pill-toggle sm" aria-pressed={f === k} onClick={() => setF(k)}>{l}</button>)}</div>}
      <div className="stack-s">{list.map((a) => <AppRow key={a.id} a={a} />)}{!list.length && <Empty icon="briefcase" title="No applications yet" action={<button className="btn btn-primary btn-sm" onClick={() => go("e-explore")}>Explore</button>} />}</div>
    </div>
  );
}
export function EApp({ id }) {
  const { state, me, dispatch, notify } = useApp();
  const c = state.challenges.find((x) => x.id === id); const pr = projOf(state, c);
  const a = myApp(state, id);
  const opps = useOpps().filter((o) => o.c.id !== id && !o.closed && !o.app);
  if (!a) return <Empty title="No application" action={<button className="btn btn-primary btn-sm" onClick={() => go(`e-ch-${id}`)}>See the project</button>} />;
  const at = { interested: 0, in_progress: 0, submitted: 1, under_review: 2, invited: 3, accepted: 3 }[a.status] ?? -1;
  const dem = demonstrated(me, Object.keys(a.games));
  const grow = growthAreas(me).filter((k) => pr.want.includes(k));
  const tryGame = grow[0] && GAMES.find((g) => gamePerspectives(g.id).includes(grow[0]));
  return (
    <div className="stack-l">
      <BackLink to="e-apps" label="Applications" />
      <div><span className="eyebrow">{pr.type}</span><h1 className="eh1" style={{ marginTop: 4 }}>{pr.name}</h1><div style={{ marginTop: 10 }}><Status s={a.status} side="e" /></div></div>
      {at >= 0 && <section className="card card-pad"><ol className="vsteps">{FLOW.map((x, i) => <li key={x} className={i < at ? "done" : i === at ? "now" : ""}><span>{i < at ? <Icon n="check" size={12} sw={3} /> : null}</span>{x}</li>)}</ol></section>}
      {(a.status === "invited" || a.status === "accepted") && pr.invites.me && <button className="invite-banner" onClick={() => go(`e-invite-${pr.id}`)}><span className="nl-ico gold"><Icon n="mail" size={18} /></span><span><strong>{a.status === "accepted" ? "You accepted" : "You're invited"}</strong><span className="tiny" style={{ display: "block" }}>Open the invitation</span></span><Icon n="arrow" size={18} /></button>}
      {["interested", "in_progress"].includes(a.status) && <button className="btn btn-primary" onClick={() => go(`e-ch-${id}`)}>{isClosed(c) ? "See the project" : "Continue the games"}</button>}
      {a.status === "not_selected" && <>
        <section className="card card-pad"><h3>Not this time</h3><p className="small" style={{ marginTop: 6 }}>The team needed a specific mix for this project. What you showed stays on your profile.</p></section>
        {dem.length > 0 && <section className="card card-pad"><div className="row between"><h3>Your strengths here</h3><EvTag t="demo" /></div><div className="row wrap" style={{ gap: 6, marginTop: 12 }}>{dem.slice(0, 3).map(({ k }) => <PChip key={k} k={k} strong />)}</div>
          {tryGame && <p className="small" style={{ marginTop: 12 }}>To grow your {P[grow[0]].name.toLowerCase()} side, try <strong>{tryGame.title}</strong>.</p>}</section>}
        {opps.length > 0 && <Section title="Try these instead">{opps.slice(0, 2).map((o) => <OppCard key={o.c.id} o={o} />)}</Section>}
        <p className="tiny muted center">Other applicants' results are never shown to you, and yours aren't shown to them.</p>
      </>}
      {a.status !== "not_selected" && dem.length > 0 && <section className="card card-pad"><div className="row between"><h3>What you showed</h3><EvTag t="demo" /></div><div className="row wrap" style={{ gap: 6, marginTop: 12 }}>{dem.slice(0, 4).map(({ k, v }) => <PChip key={k} k={k} strong={v >= 68} />)}</div></section>}
      {["interested", "in_progress", "submitted", "under_review"].includes(a.status) && <button className="linkish small" style={{ alignSelf: "center" }} onClick={() => { dispatch({ type: "withdraw", cid: id }); notify("Withdrawn"); }}>Withdraw</button>}
    </div>
  );
}

// ---------- invitation ----------
export function EInvite({ id }) {
  const { state, me, people, byId, dispatch, notify } = useApp();
  const p = state.projects.find((x) => x.id === id);
  const [decline, setDecline] = useState(false);
  const [reason, setReason] = useState("");
  if (!p || !p.invites.me) return <Empty title="No invitation" action={<button className="btn btn-primary btn-sm" onClick={() => go("e-teams")}>Back to Teams</button>} />;
  const inv = p.invites.me;
  const ms = p.team.members.map(byId).filter(Boolean);
  const ins = insights(ms, p, people, state);
  const mine = ins.rows.find((r) => r.m.isMe);
  const resp = responsibilities(ms).find((r) => r.m.isMe);
  return (
    <div className="stack-l">
      <section className="ch-hero invite">
        <span className="eyebrow" style={{ color: "#6A4300" }}>Invitation from {LEAD.name}</span>
        <h1 style={{ fontSize: 27, marginTop: 4 }}>Join {p.name}?</h1>
        <p className="small" style={{ marginTop: 8 }}>{p.desc}</p>
      </section>
      <div className="facts">
        <div><strong>{p.hours}h</strong><small>a week</small></div>
        <div><strong>{p.duration.split(" ")[0]}</strong><small>{p.duration.split(" ").slice(1).join(" ")}</small></div>
        <div><strong>{ms.length}</strong><small>people</small></div>
      </div>
      <section className="card card-pad"><h3>Why you</h3><EvList items={mine ? mine.ev.filter((e) => e.tag !== "warn").slice(0, 3) : []} /></section>
      {resp && <section className="card card-pad"><h3>Your focus</h3><p className="small" style={{ marginTop: 6 }}>{resp.text}</p></section>}
      <section className="card card-pad"><h3>The team</h3><div className="stack-s" style={{ marginTop: 12 }}>{ms.map((m) => <div key={m.id} className="row" style={{ gap: 10 }}><Face person={m} size={36} ring={m.isMe ? "#FFB638" : undefined} /><span className="rc-text"><strong>{m.isMe ? "You" : m.name}</strong><small>{m.role}</small></span></div>)}</div></section>
      {inv.status === "pending" ? <div className="stack-s"><button className="btn btn-gold" onClick={() => { dispatch({ type: "resolveInvite", id: p.id, pid: "me", status: "accepted" }); notify("Accepted"); }}><Icon n="check" size={18} />Accept</button><button className="btn btn-ghost" onClick={() => setDecline(true)}>Decline</button></div>
        : inv.status === "accepted" ? <div className="note-good"><Icon n="check" size={16} /><span className="small">{p.status === "confirmed" ? "Team confirmed" : "Accepted · waiting for the others"}</span>{p.status === "confirmed" && <button className="linkish small" style={{ marginLeft: "auto" }} onClick={() => go(`e-team-${p.teamId}`)}>Open team</button>}</div>
        : <div className="note-warn"><Icon n="info" size={16} /><span className="small">You {inv.status} this invitation.</span></div>}
      {decline && <Modal onClose={() => setDecline(false)} label="Decline invitation"><h2>Decline?</h2><p className="small muted" style={{ marginTop: 6 }}>A reason is optional and won't count against you.</p><textarea className="input" rows={3} style={{ marginTop: 14 }} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. I'm at capacity this quarter" /><div className="row" style={{ gap: 8, marginTop: 16 }}><button className="btn btn-primary" onClick={() => { dispatch({ type: "resolveInvite", id: p.id, pid: "me", status: "declined", reason: reason || undefined }); setDecline(false); notify("Declined"); }}>Decline</button><button className="btn btn-ghost" onClick={() => setDecline(false)}>Cancel</button></div></Modal>}
    </div>
  );
}

// ---------- teams ----------
export function ETeams() {
  const { state, byId } = useApp();
  const teams = state.teams.filter((t) => t.members.includes("me"));
  const pend = myInvites(state).filter((x) => x.inv.status === "pending" || (x.inv.status === "accepted" && x.p.status !== "confirmed"));
  return (
    <div className="stack-l">
      <h1 className="eh1">Teams</h1>
      {pend.length > 0 && <div className="stack-s">{pend.map(({ p, inv }) => <button key={p.id} className="invite-banner" onClick={() => go(`e-invite-${p.id}`)}><span className="nl-ico gold"><Icon n="mail" size={18} /></span><span><strong>{p.name}</strong><span className="tiny" style={{ display: "block" }}>{inv.status === "pending" ? "Waiting for your reply" : "Accepted · not confirmed yet"}</span></span><Icon n="arrow" size={18} /></button>)}</div>}
      <div className="stack-s">{teams.map((t) => { const ms = t.members.map(byId).filter(Boolean); const a = analyze(ms); return (
        <button key={t.id} className="card team-row" onClick={() => go(`e-team-${t.id}`)}>
          <div className="row between" style={{ alignItems: "flex-start" }}><span className="rc-text"><strong>{t.name}</strong><small>{t.projectId ? "Project team" : "Your team"} · {ms.length} people</small></span><Icon n="chevron" size={18} /></div>
          <div className="row between" style={{ marginTop: 12 }}><span className="faces tight">{ms.map((m) => <Face key={m.id} person={m} size={30} ring={m.isMe ? "#FFB638" : undefined} />)}</span><DnaFlower scores={a.cov} labels={false} /></div>
        </button>
      ); })}{!teams.length && <Empty icon="people" title="No teams yet" action={<button className="btn btn-primary btn-sm" onClick={() => go("e-explore")}>Explore projects</button>} />}</div>
    </div>
  );
}
export function ETeam({ id }) {
  const { state, me, byId, people } = useApp();
  const t = state.teams.find((x) => x.id === id);
  const [pair, setPair] = useState(null);
  const [act, setAct] = useState(null);
  const [fb, setFb] = useState(false);
  if (!t) return <Empty title="Team not found" action={<button className="btn btn-primary btn-sm" onClick={() => go("e-teams")}>Back to Teams</button>} />;
  const ms = t.members.map(byId).filter(Boolean);
  const a = analyze(ms);
  const others = analyze(ms.filter((m) => !m.isMe));
  const added = PK.filter((k) => others.strong[k] === 0 && a.strong[k] > 0);
  const pr = t.projectId && state.projects.find((p) => p.id === t.projectId);
  const resp = responsibilities(ms).find((r) => r.m.isMe);
  const grow = growthAreas(me);
  const coach = grow.map((k) => { const m = ms.find((x) => !x.isMe && (x.p[k] || 0) >= 72); return m && { k, m }; }).filter(Boolean).slice(0, 1);
  const pg = pair && pairGuide(me, pair);
  const whyMix = [];
  if (pr) { const ins = insights(ms, pr, people, state); const sk = ins.reqSkills.filter((x) => x.ok).map((x) => x.r); if (sk.length) whyMix.push(`Covers ${and(sk)}`); const pk = ins.reqPersp.filter((x) => x.ok).map((x) => P[x.k].name.toLowerCase()); if (pk.length) whyMix.push(`Brings the ${and(pk)} the project needs`); ins.complements.slice(0, 1).forEach((c) => whyMix.push(c.text)); }
  else { whyMix.push(`${a.covered} of 8 perspectives and ${a.styleCount} thinking styles`); }
  if (added.length) whyMix.push(`You add ${and(added.map((k) => P[k].name.toLowerCase()))}`);
  const useDiff = [];
  const byTop = ms.map((m) => [m, topPerspectives(m, 1)[0]]).filter(([, k]) => k);
  const find = (k) => byTop.find(([, x]) => x === k)?.[0];
  [["vis", "cha", (x, y) => `Let ${x} open options, then ${y} tests them.`], ["ana", "sto", (x, y) => `${x} brings the evidence, ${y} turns it into the story.`], ["org", "bui", (x, y) => `${x} sets the plan, ${y} gets the first version working.`], ["con", "cha", (x, y) => `${y} pushes back; ${x} keeps the debate safe.`], ["vis", "eva", (x, y) => `${x} dreams big; ${y} checks the risks at set points.`]].forEach(([k1, k2, f]) => { const x = find(k1), y = find(k2); if (x && y && x !== y && useDiff.length < 3) useDiff.push(f(x.isMe ? "you" : firstName(x), y.isMe ? "you" : firstName(y)).replace(/\b(you|You) (tests|checks|turns|gets|pushes|keeps|sets|brings|dreams)\b/g, (_, w, v) => `${w} ${v.endsWith("shes") ? v.slice(0, -2) : v.slice(0, -1)}`).replace(/^you/, "You")); });
  return (
    <div className="stack-l">
      <BackLink to="e-teams" label="Teams" />
      <div><span className="eyebrow">{pr ? "Project team" : "Your team"}</span><h1 className="eh1" style={{ marginTop: 4 }}>{t.name}</h1><p className="small muted" style={{ marginTop: 6 }}>{t.goal}</p></div>
      <section className="card card-pad you-add">
        <h3>Your part</h3>
        {resp && <p className="small" style={{ marginTop: 6 }}>{resp.text}</p>}
        {added.length > 0 && <div className="row wrap" style={{ gap: 6, marginTop: 12 }}><span className="tiny muted">Only you bring</span>{added.map((k) => <PChip key={k} k={k} strong />)}</div>}
      </section>
      {pr && <section className="card card-pad"><h3>Goals</h3><ul className="obs">{pr.goals.map((g) => <li key={g}>{g}</li>)}</ul></section>}
      <section className="card card-pad">
        <h3>Team strengths</h3>
        <DnaFlower scores={a.cov} active={act} onActive={setAct} who={a.who} />
        {act && <p className="small" style={{ marginTop: 10 }}><strong>{P[act].name}:</strong> {a.who[act].length ? a.who[act].map((m) => (m.isMe ? "you" : firstName(m))).join(", ") : "no one strongly yet"}</p>}
      </section>
      <section className="card card-pad"><h3>Why this mix</h3>
        <ul className="dlist" style={{ marginTop: 12 }}>{whyMix.map((t, i) => <li key={i} className="up"><Icon n="check" size={13} sw={3} />{t}</li>)}</ul></section>
      <Section title="Teammates">
        {ms.filter((m) => !m.isMe).map((m) => { const k = topPerspectives(m, 1)[0]; return <button key={m.id} className="row-card" onClick={() => setPair(m)}><Face person={m} size={40} /><span className="rc-text"><strong>{m.name}</strong><small>{[k && P[k].name, styleOf(m).primary && `${STYLES[styleOf(m).primary].name.toLowerCase()} thinker`].filter(Boolean).join(" · ") || m.role}</small></span><Icon n="chevron" size={18} /></button>; })}
      </Section>
      <section className="card card-pad"><h3>Working well together</h3><ul className="obs">{[...useDiff, ...teamTips(ms)].slice(0, 3).map((x, i) => <li key={i}>{x}</li>)}</ul></section>
      {state.teamFeedback?.[t.id]?.me ? <div className="note-good"><Icon n="check" size={16} /><span className="small">Thanks for your feedback on the mix.</span></div> : <button className="row-card" onClick={() => setFb(true)}><span className="nl-ico"><Icon n="thumb" size={16} /></span><span className="rc-text"><strong>How is the mix working?</strong><small>5 quick questions · about the mix, not people</small></span><Icon n="chevron" size={18} /></button>}
      {fb && <Modal onClose={() => setFb(false)} label="How is the mix working?"><h2>How is the mix working?</h2><div style={{ marginTop: 16 }}><MixFeedback tid={t.id} who="me" /></div></Modal>}
      {coach.map(({ k, m }) => <section key={k} className="card card-pad res-note"><Icon n="leaf" size={20} style={{ color: "#24649B", flex: "none" }} /><p className="small">Grow your {P[k].name.toLowerCase()} side by pairing with {firstName(m)}.</p></section>)}
      {pair && <Modal onClose={() => setPair(null)} label={`Working with ${pair.name}`}>
        <div className="row" style={{ gap: 10 }}><Face person={me} size={48} ring="#FFB638" /><Icon n="plus" /><Face person={pair} size={48} /></div>
        <h2 style={{ marginTop: 12 }}>You & {firstName(pair)}</h2>
        {pg.leverage && <p className="small" style={{ marginTop: 8 }}>{pg.leverage}</p>}
        {me.assessed ? <ul className="obs big">{pg.tips.slice(0, 3).map((x, i) => <li key={i}>{x}</li>)}</ul> : <p className="small muted" style={{ marginTop: 10 }}>Play a game to personalise this.</p>}
      </Modal>}
    </div>
  );
}

export function ENotifs() {
  const { state, dispatch } = useApp();
  return <div className="stack-l"><div className="row between"><h1 className="eh1">Updates</h1>{state.notifs.e.some((n) => !n.read) && <button className="linkish small" onClick={() => dispatch({ type: "read", side: "e" })}>Mark all read</button>}</div>
    {state.notifs.e.length ? <NotifList items={state.notifs.e} onOpen={(n) => { dispatch({ type: "read", side: "e", id: n.id }); go(n.link); }} /> : <Empty icon="bell" title="No updates yet" action={<button className="btn btn-primary btn-sm" onClick={() => go("e-explore")}>Explore projects</button>} />}</div>;
}

// ---------- first run: starter games → reveal ----------
export function EStart() {
  const { state, me, dispatch, notify } = useApp();
  const done = STARTER.filter((g) => state.me.games[g]).length;
  const next = STARTER.find((g) => !state.me.games[g]);
  return (
    <div className="stack-l">
      <section className="start-hero">
        <Avatar a={{ ...me.avatar, bg: "plain" }} size={112} className="floaty" />
        <span className="eyebrow" style={{ marginTop: 10 }}>Step {Math.min(done + 1, 3)} of 3</span>
        <h1 style={{ fontSize: 27, marginTop: 4 }}>Let's find what you bring</h1>
        <p className="small muted" style={{ marginTop: 6 }}>Short games · no right or wrong answers</p>
        <div className="sdots">{STARTER.map((g, i) => <i key={g} className={state.me.games[g] ? "on" : i === done ? "now" : ""} />)}</div>
      </section>
      <div className="stack-s">{STARTER.map((gid) => { const g = GAMES.find((x) => x.id === gid); const d = state.me.games[gid]; const isNext = gid === next; return (
        <div key={gid} className={`start-game ${isNext ? "next" : ""}`}>
          <div className="cg-art"><GameArt id={gid} />{d && <span className="gcard-done"><Icon n="check" size={12} />Done</span>}</div>
          <div className="cg-text"><strong className="small">{g.title}</strong><small className="cg-meta">{g.duration}</small></div>
          {isNext && <div className="cg-actions"><button className="btn btn-primary btn-sm" onClick={() => go(`e-sgame-${gid}`)}><Icon n="play" size={14} />Play</button><button className="btn btn-ghost btn-sm" onClick={() => { dispatch({ type: "game", id: gid, result: sampleFor(g), title: g.title }); notify(`${g.title} done (demo)`); }}>Demo</button></div>}
        </div>
      ); })}</div>
      {!next ? <button className="btn btn-gold" onClick={() => go("e-reveal")}>See what you bring <Icon n="arrow" /></button> : <button className="linkish small" onClick={() => go("e-home")}>I'll do this later</button>}
    </div>
  );
}
export function ESGame({ gid }) {
  const { state, dispatch } = useApp();
  const G = GAME_COMP[gid]; const g = GAMES.find((x) => x.id === gid);
  if (!G) return <p>Game not found.</p>;
  return <div className="game-page"><G key={gid} game={g} avatar={state.me.avatar} onExit={() => go("e-start")} onComplete={(result) => { dispatch({ type: "game", id: gid, result, title: g.title }); go(`e-result-${gid}~start`); }} /></div>;
}
export function EReveal() {
  const { me } = useApp();
  const tops = topPerspectives(me, 2);
  return (
    <div className="stack-l">
      <section className="done-hero">
        <Avatar a={{ ...me.avatar, eyes: "happy", mouth: "grin", bg: "plain" }} size={124} className="pop" />
        <span className="eyebrow" style={{ marginTop: 10 }}>Your profile is ready</span>
        <h1 style={{ fontSize: 26, marginTop: 4 }}>{tops.length ? `You ${P[tops[0]].you.split(" and ")[0]}` : "Here's what you bring"}</h1>
      </section>
      <section className="card card-pad"><h3>What you bring to a team</h3><DnaFlower scores={me.p} own /></section>
      <AddMost />
      <div className="stack-s"><button className="btn btn-primary" onClick={() => go("e-explore")}>Explore projects</button><button className="btn btn-ghost" onClick={() => go("e-home")}>Go home</button></div>
      <p className="tiny muted center">Your profile keeps growing with every game you play.</p>
    </div>
  );
}
