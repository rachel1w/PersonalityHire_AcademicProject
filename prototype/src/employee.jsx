import React, { useState } from "react";
import { useApp, go, firstName } from "./store.jsx";
import { Avatar, AVATAR_OPTIONS, AvatarScene, randomAvatar, CREW } from "./avatar.jsx";
import { Icon, Logo, GameArt, Sparkle, HeroLandscape } from "./art.jsx";
import { Bar, Modal } from "./ui.jsx";
import { GAMES } from "./data.js";
import { SKILLS, TYPES, DEV_GOALS, proOf, growthAreas } from "./hub.js";
import { EvTag } from "./shared.jsx";
import { AddMost } from "./feedback.jsx";
import { PERSPECTIVES, P, PK, STYLES, STYLE_KEYS, MOTIVATIONS, PREFS, SKILL_MAP, styleOf, topPerspectives, level, analyze, pairGuide, STYLE_GUIDE } from "./model.js";
import { DnaFlower, PerspectiveBars, StyleBadge, PChip, Face } from "./viz.jsx";
import ThinkBox from "./games/ThinkBox.jsx";
import Cafe from "./games/Cafe.jsx";
import MissingPiece from "./games/MissingPiece.jsx";
import Island from "./games/Island.jsx";
import Together from "./games/Together.jsx";
import Connect from "./games/Connect.jsx";

export const STARTER = ["think-box", "change-plans", "better-together"];
export const GAME_COMP = { "think-box": ThinkBox, "change-plans": Cafe, "missing-piece": MissingPiece, "build-island": Island, "better-together": Together, "make-connection": Connect };
export const gamePerspectives = (gid) => { const g = GAMES.find((x) => x.id === gid); const s = {}; g.skills.forEach((sk) => Object.keys(SKILL_MAP[sk] || {}).forEach((k) => (s[k] = 1))); return Object.keys(s); };
export const SAMPLE_GAME = { scores: { "Attention to detail": 84, "Logical reasoning": 82, Curiosity: 74, "Critical thinking": 86 }, metrics: { looks: 6, links: 3, wrong: 1, correct: true }, headline: "You built your answer by connecting evidence, not guessing.", observations: ["You opened 6 of 8 clues and skipped the one that turned out to be noise.", "You checked alternative explanations before focusing on one.", "You connected 3 pairs of evidence into a chain of reasoning."], stats: [["6/8", "clues opened"], [3, "connections made"], ["Solved", "case"]], score: 81, demo: true };

// ---------- onboarding ----------
export function EOnboard() {
  const { state, dispatch } = useApp();
  const me = state.me;
  const [step, setStep] = useState(0);
  const [tab, setTab] = useState("shape");
  const [name, setName] = useState(me.name || "");
  const [err, setErr] = useState("");
  const steps = ["Welcome", "You", "Character", "Motivations", "Working style", "Work and growth"];
  const next = () => setStep((s) => s + 1);
  const finish = () => { dispatch({ type: "me", patch: { onboarded: true } }); go("e-start"); };
  const sample = () => {
    dispatch({ type: "demoMe", me: { name: "Alex Rivera", role: "Product researcher", avatar: { shape: "pebble", color: "#FBF1E3", eyes: "dots", mouth: "smile", head: "cap", acc: "none", item: "compass", pack: "backpack", bg: "mountains", cheeks: true }, motivations: ["Mastery", "Purpose", "Autonomy"], prefs: { comm: "async", decide: "reflect", feedback: "direct", rhythm: "focus" }, skills: ["UX research", "Data analysis"], years: 3, hours: 8, interests: ["AI", "Customer insight"], devGoals: ["Explore AI", "Lead a workstream"], onboarded: true } });
    go("e-home");
  };
  return (
    <div className="onb eon">
      {step === 0 ? (
        <div className="eon-welcome">
          <div className="wel-art" style={{ position: "relative", aspectRatio: "1000/620", width: "122%", margin: "0 -11%", WebkitMaskImage: "linear-gradient(to bottom,transparent 0,#000 16%,#000 74%,transparent 100%)", maskImage: "linear-gradient(to bottom,transparent 0,#000 16%,#000 74%,transparent 100%)" }}><HeroLandscape avatar={me.avatar} /></div>
          <div style={{ padding: "0 20px 28px" }}>
            <span className="chip chip-blue">Lumen Labs · Product Discovery</span>
            <h1 style={{ fontSize: 38, marginTop: 12 }}>Different people.<br />Stronger teams.</h1>
            <p className="muted" style={{ marginTop: 10 }}>Play a few short challenges and discover what you bring to your team — and how to work well with people who think differently.</p>
            <div className="stack-s" style={{ marginTop: 20 }}>
              <button className="btn btn-primary" style={{ width: "100%" }} onClick={next}>Let's begin <Icon n="arrow" /></button>
              <button className="btn btn-ghost" style={{ width: "100%" }} onClick={sample}>Skip — use a sample profile</button>
            </div>
          </div>
        </div>
      ) : (
        <div className="eon-step">
          <div className="row between"><button className="btn btn-icon btn-soft" onClick={() => setStep(step - 1)} aria-label="Back"><Icon n="back" /></button><span className="small muted">Step {step} of 5</span></div>
          <Bar value={step / 5} style={{ margin: "14px 0 20px" }} />
          {step === 1 && (
            <div className="stack-m fade-up">
              <h2>What should we call you?</h2>
              <div className="field"><label htmlFor="en">Your name</label><input id="en" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Rivera" autoFocus /></div>
              <div className="field"><label htmlFor="er">Your role</label><input id="er" className="input" value={me.role} onChange={(e) => dispatch({ type: "me", patch: { role: e.target.value } })} /></div>
              {err && <p className="small" style={{ color: "#B3541E", fontWeight: 700 }}>{err}</p>}
              <button className="btn btn-primary" onClick={() => { if (!name.trim()) return setErr("Add your name to continue."); dispatch({ type: "me", patch: { name: name.trim() } }); setErr(""); next(); }}>Continue <Icon n="arrow" /></button>
            </div>
          )}
          {step === 2 && (
            <div className="fade-up">
              <h2>Let's make it yours.</h2>
              <p className="muted small" style={{ margin: "4px 0 14px" }}>Your character goes everywhere with you — including your team's map.</p>
              <div className="eav-stage"><svg viewBox="0 0 200 200" className="av-bg" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><AvatarScene bg={me.avatar.bg} /></svg><Avatar a={{ ...me.avatar, bg: "plain" }} size={170} key={JSON.stringify(me.avatar)} className="pop" /></div>
              <div className="row" style={{ justifyContent: "center", gap: 8, margin: "10px 0" }}><button className="btn btn-soft btn-sm" onClick={() => dispatch({ type: "avatar", patch: randomAvatar() })}><Icon n="shuffle" size={16} />Randomize</button></div>
              <div className="av-tabs" role="tablist">{[["shape", "Shape"], ["color", "Colour"], ["eyes", "Eyes"], ["head", "Hat"], ["acc", "Extras"], ["item", "Item"], ["bg", "World"]].map(([k, l]) => <button key={k} role="tab" className="av-tab" aria-selected={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>
              <div style={{ marginTop: 12 }}>
                {tab === "color" ? <div className="row wrap" style={{ gap: 10 }}>{AVATAR_OPTIONS.color.map((o) => <button key={o.id} className="swatch" style={{ background: o.id }} aria-pressed={me.avatar.color === o.id} aria-label={o.label} onClick={() => dispatch({ type: "avatar", patch: { color: o.id } })} />)}</div>
                  : <div className="opt-grid">{AVATAR_OPTIONS[tab].map((o) => <button key={o.id} className="opt" aria-pressed={me.avatar[tab] === o.id} onClick={() => dispatch({ type: "avatar", patch: { [tab]: o.id } })}>{tab === "bg" ? <svg viewBox="0 0 200 200" width="56" height="56" style={{ borderRadius: 12 }}><AvatarScene bg={o.id} /></svg> : <Avatar a={{ ...me.avatar, [tab]: o.id, bg: "plain" }} size={56} />}<span>{o.label}</span></button>)}</div>}
              </div>
              <button className="btn btn-primary" style={{ width: "100%", marginTop: 18 }} onClick={next}>Next <Icon n="arrow" /></button>
            </div>
          )}
          {step === 3 && (
            <div className="stack-m fade-up">
              <div><span className="chip chip-gold">Self-described</span><h2 style={{ marginTop: 10 }}>What energises you at work?</h2><p className="muted small">Pick up to three. Your manager sees these as your own words.</p></div>
              <div className="grid g2" style={{ gap: 8 }}>{MOTIVATIONS.map((m) => { const on = me.motivations.includes(m); return <button key={m} className={`reflect-opt ${on ? "on" : ""}`} disabled={!on && me.motivations.length >= 3} onClick={() => dispatch({ type: "me", patch: { motivations: on ? me.motivations.filter((x) => x !== m) : [...me.motivations, m] } })}><span>{m}</span>{on && <Icon n="check" size={18} />}</button>; })}</div>
              <button className="btn btn-primary" onClick={next}>Next <Icon n="arrow" /></button>
            </div>
          )}
          {step === 4 && (
            <div className="stack-m fade-up">
              <div><span className="chip chip-gold">Self-described</span><h2 style={{ marginTop: 10 }}>How do you like to work with others?</h2></div>
              {Object.entries(PREFS).map(([k, pr]) => (
                <div key={k}><h4 style={{ marginBottom: 8 }}>{pr.label}</h4><div className="grid g2" style={{ gap: 8 }}>{[pr.a, pr.b].map(([v, l]) => <button key={v} className={`reflect-opt ${me.prefs[k] === v ? "on" : ""}`} onClick={() => dispatch({ type: "me", patch: { prefs: { ...me.prefs, [k]: v } } })}><span className="small">{l}</span></button>)}</div></div>
              ))}
              <button className="btn btn-primary" onClick={next}>Next <Icon n="arrow" /></button>
            </div>
          )}
          {step === 5 && (
            <div className="stack-m fade-up">
              <div><span className="chip chip-gold">Self-reported</span><h2 style={{ marginTop: 10 }}>Your work and where you want to grow</h2><p className="muted small">Used to suggest projects. Your games show strengths that a job title might not.</p></div>
              <div><h4 style={{ marginBottom: 8 }}>Professional skills · up to 5</h4><div className="row wrap" style={{ gap: 6 }}>{SKILLS.map((x) => { const on = me.skills.includes(x); return <button key={x} className="pill-toggle sm" aria-pressed={on} disabled={!on && me.skills.length >= 5} onClick={() => dispatch({ type: "me", patch: { skills: on ? me.skills.filter((y) => y !== x) : [...me.skills, x] } })}>{x}</button>; })}</div></div>
              <div className="field"><label htmlFor="yrs">Experience · {me.years} years</label><input id="yrs" type="range" min="0" max="20" value={me.years} onChange={(e) => dispatch({ type: "me", patch: { years: +e.target.value } })} /></div>
              <div className="field"><label htmlFor="hrs">Time for projects · {me.hours} h/week</label><input id="hrs" type="range" min="0" max="20" value={me.hours} onChange={(e) => dispatch({ type: "me", patch: { hours: +e.target.value } })} /></div>
              <div><h4 style={{ marginBottom: 8 }}>Interests</h4><div className="row wrap" style={{ gap: 6 }}>{TYPES.map((x) => { const on = me.interests.includes(x); return <button key={x} className="pill-toggle sm" aria-pressed={on} onClick={() => dispatch({ type: "me", patch: { interests: on ? me.interests.filter((y) => y !== x) : [...me.interests, x] } })}>{x}</button>; })}</div></div>
              <div><h4 style={{ marginBottom: 8 }}>Development goals</h4><div className="row wrap" style={{ gap: 6 }}>{DEV_GOALS.map((x) => { const on = me.devGoals.includes(x); return <button key={x} className="pill-toggle sm" aria-pressed={on} onClick={() => dispatch({ type: "me", patch: { devGoals: on ? me.devGoals.filter((y) => y !== x) : [...me.devGoals, x] } })}>{x}</button>; })}</div></div>
              <button className="btn btn-gold" onClick={finish}>Start discovering <Icon n="arrow" /></button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ---------- shell ----------
const NAV = [["e-home", "Home", "home"], ["e-play", "Play", "play"], ["e-me", "Me", "user"], ["e-team", "Team", "people"], ["e-guide", "Guide", "journey"]];
export function EShell({ route, children }) {
  const { me } = useApp();
  const cur = route.startsWith("e-result") ? "e-play" : route;
  return (
    <div className="eshell">
      <div className="etop"><span className="brand" style={{ padding: 0, fontSize: 17 }}><Logo size={28} /><span className="wordmark">Personality<b>Hire</b></span></span><button className="btn btn-icon btn-soft" onClick={() => go("e-me")} aria-label="My profile"><Avatar a={{ ...me.avatar, bg: "plain" }} size={34} /></button></div>
      <div className="emain fade-in" key={route}>{children}</div>
      <nav className="botnav" aria-label="Employee app">{NAV.map(([r, l, i]) => <button key={r} aria-current={cur === r ? "page" : undefined} onClick={() => go(r)}><Icon n={i} size={22} />{l}</button>)}</nav>
    </div>
  );
}

// ---------- home ----------
export function EHome() {
  const { me, state, byId } = useApp();
  const done = me.assessed;
  const nextG = GAMES.find((g) => !state.me.games[g.id]);
  const tops = topPerspectives(me, 2);
  const team = state.teams.find((t) => t.members.includes("me"));
  return (
    <div className="stack-l">
      <section className="ehero">
        <Avatar a={{ ...me.avatar, bg: "plain" }} size={112} className="floaty" />
        <div><span className="eyebrow">Hi {firstName(me)}</span><h1 style={{ fontSize: 28, marginTop: 4 }}>What will you discover today?</h1></div>
      </section>
      <section>
        <div className="row between"><strong className="small">Your team profile</strong><span className="small muted">{done} of 6 challenges</span></div>
        <Bar value={done / 6} style={{ margin: "10px 0 14px" }} />
        {nextG ? <button className="next-card card" style={{ padding: 14, width: "100%" }} onClick={() => go(`e-game-${nextG.id}`)}><span className="nl-ico"><Icon n="play" size={16} /></span><span><strong className="small">{done ? "Next" : "Start"}: {nextG.title}</strong><span className="tiny muted" style={{ display: "block" }}>{nextG.duration} · reveals {gamePerspectives(nextG.id).slice(0, 3).map((k) => P[k].name.toLowerCase()).join(", ")}</span></span><Icon n="arrow" size={18} /></button> : <p className="small">You've played every challenge. Replay any to add more evidence.</p>}
      </section>
      <section className="card card-pad">
        <h3>What you bring</h3>
        {tops.length ? <><p className="small muted" style={{ marginTop: 4 }}>So far your play shows a lean towards:</p><div className="row wrap" style={{ gap: 6, marginTop: 10 }}>{tops.map((k) => <PChip key={k} k={k} strong />)}</div><button className="linkish small" style={{ marginTop: 12 }} onClick={() => go("e-me")}>See your Human Profile</button></>
          : <p className="small muted" style={{ marginTop: 6 }}>Play your first challenge to start seeing the perspectives you bring.</p>}
      </section>
      {team && <section className="card card-pad">
        <div className="row between"><h3>{team.name}</h3><button className="linkish small" onClick={() => go("e-team")}>Open</button></div>
        <div className="faces" style={{ marginTop: 10 }}>{team.members.map((id) => byId(id)).filter(Boolean).map((p) => <Face key={p.id} person={p} size={46} ring={p.isMe ? "#FFB638" : undefined} />)}</div>
        <p className="tiny muted" style={{ marginTop: 8 }}>{team.goal}</p>
      </section>}
    </div>
  );
}

// ---------- play ----------
export function EPlay() {
  const { state } = useApp();
  return (
    <div>
      <button className="linkish small backlink" onClick={() => go("e-me")}><Icon n="back" size={14} />Profile</button>
      <h1 className="eh1" style={{ marginTop: 16 }}>Games</h1>
      <p className="small muted" style={{ marginTop: 6 }}>No right or wrong answers.</p>
      <div className="stack-m" style={{ marginTop: 16 }}>
        {GAMES.map((g) => { const d = state.me.games[g.id]; return (
          <button key={g.id} className="egame card" onClick={() => go(`e-game-${g.id}`)}>
            <div className="egame-art"><GameArt id={g.id} />{d && <span className="gcard-done"><Icon n="check" size={13} />Done</span>}</div>
            <div className="egame-body"><div className="row between"><strong>{g.title}</strong><span className="tiny muted">{g.duration}</span></div><p className="tiny muted">{g.short}</p><div className="row wrap" style={{ gap: 4, marginTop: 6 }}>{gamePerspectives(g.id).map((k) => <PChip key={k} k={k} />)}</div></div>
          </button>
        ); })}
      </div>
    </div>
  );
}

export function EGame({ id }) {
  const { state, dispatch } = useApp();
  const G = GAME_COMP[id]; const g = GAMES.find((x) => x.id === id);
  if (!G) return <p>Challenge not found.</p>;
  return <div className="game-page"><G key={id + (state.me.games[id]?.at || 0)} game={g} avatar={state.me.avatar} onExit={() => go("e-play")} onComplete={(result) => { dispatch({ type: "game", id, result, title: g.title }); go(`e-result-${id}`); }} /></div>;
}

export function EResult({ id, cid }) {
  const { state, me } = useApp();
  const r = state.me.games[id]; const g = GAMES.find((x) => x.id === id);
  if (!r) return <p>No result yet.</p>;
  const ks = gamePerspectives(id);
  return (
    <div className="stack-l">
      <section className="res-hero" style={{ padding: 22 }}>
        <div className="res-avatar"><Avatar a={{ ...me.avatar, eyes: "happy", mouth: "smile", bg: "plain" }} size={130} className="pop" /></div>
        <div className="res-copy"><span className="eyebrow">{g.title} · done</span><h1 style={{ fontSize: 30, marginTop: 6 }}>Look what you've discovered.</h1><p className="res-headline" style={{ fontSize: 17 }}>“{r.headline}”</p></div>
      </section>
      <section className="card card-pad">
        <h3>Added to your team profile</h3>
        <p className="tiny muted" style={{ marginTop: 2 }}>Based on all challenges so far · descriptive, not a verdict</p>
        <div className="stack-m" style={{ marginTop: 14 }}>{ks.map((k) => <div key={k}><div className="row between small"><strong><span className="pdot" style={{ background: P[k].color, marginRight: 8 }} />{P[k].name}</strong><span className="tiny muted">{level(me.p[k])}</span></div><Bar value={(me.p[k] || 0) / 100} style={{ marginTop: 6 }} /></div>)}</div>
      </section>
      <section className="card card-pad"><h3>What we noticed</h3><ul className="obs">{r.observations.slice(0, 3).map((o, i) => <li key={i}>{o}</li>)}</ul></section>
      <p className="small muted center">Managers see perspectives, never raw scores.</p>
      {cid === "start" ? <div className="stack-s">{STARTER.every((g) => state.me.games[g]) ? <button className="btn btn-gold" onClick={() => go("e-reveal")}>See what you bring <Icon n="arrow" /></button> : <button className="btn btn-primary" onClick={() => go("e-start")}>Next game <Icon n="arrow" /></button>}</div> : cid ? <div className="stack-s"><button className="btn btn-primary" onClick={() => go(`e-ch-${cid}`)}>Back to the opportunity <Icon n="arrow" /></button></div> : <div className="stack-s"><button className="btn btn-primary" onClick={() => go("e-me")}>See my profile</button><button className="btn btn-ghost" onClick={() => go("e-play")}>Play another game</button></div>}
    </div>
  );
}

// ---------- human profile ----------
export function EMe() {
  const { me, state, dispatch, notify } = useApp();
  const st = styleOf(me);
  const tops = topPerspectives(me, 2);
  const [edit, setEdit] = useState(false);
  const [editPro, setEditPro] = useState(false);
  return (
    <div className="stack-l">
      <section className="hp-hero">
        <div className="hp-scene"><svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><AvatarScene bg={state.me.avatar.bg} /></svg><Avatar a={{ ...me.avatar, bg: "plain" }} size={150} /></div>
        <h1 style={{ fontSize: 28, marginTop: 12 }}>{me.name}</h1>
        <p className="small muted">{me.role} · Product Discovery</p>
        <div style={{ marginTop: 10 }}><StyleBadge person={me} /></div>
      </section>
      <section className="card card-pad">
        <h3>What you bring</h3>
        {tops.length > 0 && <p className="hp-bring">You {P[tops[0]].you.split(" and ")[0]}{tops[1] ? `, and ${P[tops[1]].you.split(" and ")[0]}` : ""}.</p>}
        <DnaFlower scores={me.p} own empty={{ title: "No strengths yet", action: <button className="btn btn-primary btn-sm" onClick={() => go("e-play")}>Play a game</button> }} />
        {me.assessed > 0 && <p className="tiny muted" style={{ marginTop: 10 }}>From {me.assessed} game{me.assessed > 1 ? "s" : ""}</p>}
      </section>
      <AddMost />
      {me.strengths.length > 0 && <section className="card card-pad">
        <h3>Top strengths</h3>
        <ol className="strengths">{me.strengths.map((s, i) => <li key={s}><span>{i + 1}</span>{s}</li>)}</ol>
      </section>}
      <section className="card card-pad">
        <div className="row between"><h3>In your words <EvTag t="self" /></h3><button className="btn btn-ghost btn-sm" onClick={() => setEdit(true)}><Icon n="edit" size={15} />Edit</button></div>
        <h4 style={{ marginTop: 12 }}>Motivated by</h4><div className="row wrap" style={{ gap: 6, marginTop: 6 }}>{me.motivations.length ? me.motivations.map((m) => <span key={m} className="chip">{m}</span>) : <span className="small muted">Not set</span>}</div>
        <h4 style={{ marginTop: 14 }}>How I like to collaborate</h4>
        <ul className="prefs">{Object.entries(PREFS).map(([k, pr]) => { const v = me.prefs[k]; const l = v ? (pr.a[0] === v ? pr.a[1] : pr.b[1]) : "Not set"; return <li key={k}><span className="tiny muted">{pr.label}</span><strong className="small">{l}</strong></li>; })}</ul>
      </section>
      <ProExtras me={me} state={state} onEdit={() => setEditPro(true)} />
      <section className="card card-pad">
        <h3>Settings</h3>
        <ul className="vis-list"><li><span className="small"><strong>Reduce motion</strong></span><button className="switch-btn" role="switch" aria-checked={!!state.settings.reduceMotion} aria-label="Reduce motion" onClick={() => dispatch({ type: "settings", patch: { reduceMotion: !state.settings.reduceMotion } })}><span className={`switch ${state.settings.reduceMotion ? "on" : ""}`} /></button></li></ul>
        <div className="stack-s" style={{ marginTop: 10 }}>
          <button className="choice" onClick={() => go("m-dash")}><strong>Open the manager view</strong><Icon n="chevron" /></button>
          {!me.assessed && <button className="choice" onClick={() => { dispatch({ type: "game", id: "missing-piece", result: SAMPLE_GAME, title: "The Missing Piece" }); notify("Sample result added"); }}><strong>Add a demo result</strong><Icon n="sparkle" /></button>}
        </div>
      </section>
      {editPro && (
        <Modal onClose={() => setEditPro(false)} label="Edit work and growth">
          <h2>Work and growth</h2>
          {[["skills", "Professional skills", SKILLS], ["interests", "Interests", TYPES], ["devGoals", "Development goals", DEV_GOALS]].map(([k, l, opts]) => <div key={k} style={{ marginTop: 14 }}><h4 style={{ marginBottom: 8 }}>{l}</h4><div className="row wrap" style={{ gap: 6 }}>{opts.map((x) => { const on = state.me[k].includes(x); return <button key={x} className="pill-toggle sm" aria-pressed={on} onClick={() => dispatch({ type: "me", patch: { [k]: on ? state.me[k].filter((y) => y !== x) : [...state.me[k], x] } })}>{x}</button>; })}</div></div>)}
          <div className="field" style={{ marginTop: 14 }}><label htmlFor="hrs2">Time for projects · {state.me.hours} h/week</label><input id="hrs2" type="range" min="0" max="20" value={state.me.hours} onChange={(e) => dispatch({ type: "me", patch: { hours: +e.target.value } })} /></div>
          <button className="btn btn-primary" style={{ marginTop: 18 }} onClick={() => setEditPro(false)}>Done</button>
        </Modal>
      )}
      {edit && (
        <Modal onClose={() => setEdit(false)} label="Edit">
          <h2>In your own words</h2>
          <h4 style={{ margin: "14px 0 8px" }}>Motivated by · up to 3</h4>
          <div className="row wrap" style={{ gap: 6 }}>{MOTIVATIONS.map((m) => { const on = state.me.motivations.includes(m); return <button key={m} className="pill-toggle" style={{ minHeight: 38, fontSize: 14 }} aria-pressed={on} disabled={!on && state.me.motivations.length >= 3} onClick={() => dispatch({ type: "me", patch: { motivations: on ? state.me.motivations.filter((x) => x !== m) : [...state.me.motivations, m] } })}>{m}</button>; })}</div>
          {Object.entries(PREFS).map(([k, pr]) => <div key={k} style={{ marginTop: 14 }}><h4 style={{ marginBottom: 8 }}>{pr.label}</h4><div className="row wrap" style={{ gap: 6 }}>{[pr.a, pr.b].map(([v, l]) => <button key={v} className="pill-toggle" style={{ minHeight: 38, fontSize: 14 }} aria-pressed={state.me.prefs[k] === v} onClick={() => dispatch({ type: "me", patch: { prefs: { ...state.me.prefs, [k]: v } } })}>{l}</button>)}</div></div>)}
          <button className="btn btn-primary" style={{ marginTop: 18 }} onClick={() => setEdit(false)}>Done</button>
        </Modal>
      )}
    </div>
  );
}

function ProExtras({ me, state, onEdit }) {
  const pro = proOf(me, state);
  const st = styleOf(me);
  const grow = growthAreas(me);
  return (
    <>
      <section className="card card-pad">
        <div className="row between"><h3>Work and growth <EvTag t="self" /></h3><button className="btn btn-ghost btn-sm" onClick={onEdit}><Icon n="edit" size={15} />Edit</button></div>
        <div className="row wrap" style={{ gap: 6, marginTop: 12 }}>{pro.skills.length ? pro.skills.map((x) => <span key={x} className="chip">{x}</span>) : <span className="small muted">No skills added</span>}</div>
        <ul className="prefs" style={{ marginTop: 12 }}><li><span className="tiny muted">Experience</span><strong className="small">{pro.years} years</strong></li><li><span className="tiny muted">Time</span><strong className="small">{pro.hours} h/week</strong></li><li><span className="tiny muted">Interests</span><strong className="small">{pro.interests.join(", ") || "—"}</strong></li><li><span className="tiny muted">Goals</span><strong className="small">{pro.devGoals.join(", ") || "—"}</strong></li></ul>
      </section>
      {me.assessed > 0 && <section className="card card-pad">
        <h3>How you work <EvTag t="inf" /></h3>
        <ul className="prefs" style={{ marginTop: 12 }}><li><span className="tiny muted">Approach</span><strong className="small">{st.primary ? STYLES[st.primary].desc : "—"}</strong></li><li><span className="tiny muted">Room to grow</span><strong className="small">{grow.map((k) => P[k].name).join(", ")}</strong></li></ul>
        <button className="btn btn-ghost btn-sm" style={{ marginTop: 14 }} onClick={() => go("e-play")}><Icon n="play" size={14} />Play more games</button>
      </section>}
    </>
  );
}

// ---------- my team ----------
export function ETeam() {
  const { state, byId, me } = useApp();
  const team = state.teams.find((t) => t.members.includes("me"));
  const [pair, setPair] = useState(null);
  const [act, setAct] = useState(null);
  if (!team) return <p>You're not on a team yet.</p>;
  const members = team.members.map(byId).filter(Boolean);
  const a = analyze(members);
  const others = analyze(members.filter((m) => !m.isMe));
  const added = PK.filter((k) => others.strong[k] === 0 && a.strong[k] > 0);
  const pg = pair && pairGuide(me, pair);
  return (
    <div className="stack-l">
      <div><span className="eyebrow">Your team</span><h1 style={{ fontSize: 30, marginTop: 4 }}>{team.name}</h1><p className="small muted">{team.goal}</p></div>
      <section className="card card-pad" style={{ textAlign: "center" }}>
        <h3 style={{ textAlign: "left" }}>Team DNA</h3>
        <DnaFlower scores={a.cov} size={310} active={act} onActive={setAct} who={a.who} center={<text textAnchor="middle" y="8" fontSize="22" fontWeight="800" fill="#182C4D">{members.length}</text>} />
        {act ? <p className="small" style={{ textAlign: "left" }}><strong>{P[act].name}:</strong> {a.who[act].length ? a.who[act].map((m) => firstName(m)).join(", ") : "no one strongly yet"}</p> : <p className="tiny muted">Tap a perspective to see who brings it</p>}
      </section>
      <section className="card card-pad you-add">
        <h3>What you add</h3>
        {added.length ? <><p className="small" style={{ marginTop: 6 }}>Without you, the team would be light on:</p><div className="row wrap" style={{ gap: 6, marginTop: 10 }}>{added.map((k) => <PChip key={k} k={k} strong />)}</div></> : me.assessed ? <p className="small muted" style={{ marginTop: 6 }}>You strengthen perspectives others also bring. Play more challenges to reveal more.</p> : <p className="small muted" style={{ marginTop: 6 }}>Play a challenge to see what you add.</p>}
      </section>
      <section>
        <h2 style={{ fontSize: 22, marginBottom: 10 }}>Working with your teammates</h2>
        <div className="stack-s">{members.filter((m) => !m.isMe).map((m) => (
          <button key={m.id} className="next-card card" style={{ padding: 12, width: "100%" }} onClick={() => setPair(m)}><Face person={m} size={46} /><span><strong className="small">{m.name}</strong><span className="tiny muted" style={{ display: "block" }}>{m.role} · {styleOf(m).primary ? STYLES[styleOf(m).primary].name : ""} thinker</span></span><Icon n="chevron" size={18} /></button>
        ))}</div>
      </section>
      {pair && (
        <Modal onClose={() => setPair(null)} label={`Working with ${pair.name}`}>
          <div className="row" style={{ gap: 10 }}><Face person={me} size={52} ring="#FFB638" /><Icon n="plus" /><Face person={pair} size={52} /></div>
          <h2 style={{ marginTop: 12 }}>You & {firstName(pair)}</h2>
          {pg.leverage && <p className="small" style={{ marginTop: 6 }}>{pg.leverage}</p>}
          {me.assessed ? <ul className="obs big">{pg.tips.map((t, i) => <li key={i}>{t}</li>)}</ul> : <p className="small muted" style={{ marginTop: 10 }}>Play a challenge so we can tailor these tips to how you think.</p>}
          <p className="tiny muted" style={{ marginTop: 10 }}>Suggestions based on both of your profiles. Every person is more than a type.</p>
        </Modal>
      )}
    </div>
  );
}

// ---------- guide ----------
export function EGuide() {
  const { me, byId, state } = useApp();
  const mine = styleOf(me).primary;
  const team = state.teams.find((t) => t.members.includes("me"));
  const mates = team ? team.members.filter((id) => id !== "me").map(byId) : [];
  return (
    <div className="stack-l">
      <div><span className="eyebrow">Collaboration guide</span><h1 style={{ fontSize: 30, marginTop: 4 }}>Working with different minds</h1>
        <p className="small muted" style={{ marginTop: 6 }}>{mine ? <>You lean <strong>{STYLES[mine].name.toLowerCase()}</strong> — {STYLES[mine].desc.toLowerCase()}. Here's how to meet other styles halfway.</> : "Play a challenge to personalise this guide."}</p></div>
      {STYLE_KEYS.map((k) => { const g = STYLE_GUIDE[k]; const who = mates.filter((m) => styleOf(m).primary === k); return (
        <section key={k} className="card card-pad sg">
          <div className="row between"><h3><span className="pdot" style={{ background: STYLES[k].color, width: 14, height: 14, marginRight: 8 }} />{g.when}</h3>{k === mine && <span className="chip chip-gold">Your style</span>}</div>
          <p className="tiny muted">{STYLES[k].desc}</p>
          <ul className="obs">{g.do.map((d) => <li key={d}>{d}</li>)}</ul>
          <p className="small" style={{ marginTop: 10 }}><strong>Try to avoid:</strong> {g.avoid.toLowerCase()}</p>
          {who.length > 0 && <div className="row" style={{ gap: 6, marginTop: 10 }}><span className="tiny muted">On your team:</span>{who.map((m) => <Face key={m.id} person={m} size={30} />)}<span className="tiny">{who.map(firstName).join(", ")}</span></div>}
        </section>
      ); })}
    </div>
  );
}
