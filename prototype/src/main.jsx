import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import "./screens.css";
import "./team.css";
import "./hub.css";
import { Provider, useApp, useRoute, go, ToastHost } from "./store.jsx";
import { Icon, Logo, HeroLandscape } from "./art.jsx";
import { EOnboard, EPlay, EGame, EResult, EMe } from "./employee.jsx";
import { EShell, EHome, EExplore, EChallenge, ECGame, ESubmitted, EApps, EApp, EInvite, ETeams, ETeam, ENotifs, EStart, ESGame, EReveal } from "./emp.jsx";
import { MTeam, MPeople, MPerson } from "./manager.jsx";
import { MShell, MDash, MProjects, MNew, MProject, MBuilderHub, MChallenges, MChallenge, MPublish, MNotifs } from "./mgr.jsx";

function Switcher({ mode }) {
  const { state } = useApp();
  const ue = state.notifs.e.filter((n) => !n.read).length, um = state.notifs.m.filter((n) => !n.read).length;
  return (
    <div className="vswitch" role="tablist" aria-label="Switch role">
      <button role="tab" aria-selected={mode === "e"} onClick={() => go("e-home")}><Icon n="user" size={16} />Team member{mode !== "e" && ue > 0 && <span className="sw-dot">{ue}</span>}</button>
      <button role="tab" aria-selected={mode === "m"} onClick={() => go("m-dash")}><Icon n="people" size={16} />Team builder{mode !== "m" && um > 0 && <span className="sw-dot">{um}</span>}</button>
    </div>
  );
}

function Phone({ children }) {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setTime(new Date()), 30000); return () => clearInterval(t); }, []);
  return (
    <div className="stage-bg">
      <aside className="stage-copy">
        <Switcher mode="e" />
        <h1 style={{ marginTop: 10 }}>Team member app</h1>
        <p className="muted">Discover your strengths, find internal projects, apply by playing, and join teams where you add something different.</p>
        <ul><li>Challenges a manager publishes appear here with a notification</li><li>Starting and finishing a challenge shows up on the manager's side</li><li>Invitations and team spaces are shared by both sides</li></ul>
        <button className="linkish small" onClick={() => go("home")}>Demo guide</button>
      </aside>
      <div className="phone">
        <div className="statusbar" aria-hidden="true"><span>{time.getHours()}:{String(time.getMinutes()).padStart(2, "0")}</span><span className="notch" /><span className="icons"><svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" fill="#182C4D" /><rect x="5" y="5" width="3" height="7" rx="1" fill="#182C4D" /><rect x="10" y="2" width="3" height="10" rx="1" fill="#182C4D" /><rect x="15" y="0" width="3" height="12" rx="1" fill="#182C4D" /></svg><svg width="26" height="12" viewBox="0 0 26 12"><rect x="0.5" y="0.5" width="22" height="11" rx="3" fill="none" stroke="#182C4D" /><rect x="2" y="2" width="16" height="8" rx="2" fill="#182C4D" /><rect x="24" y="4" width="2" height="4" rx="1" fill="#182C4D" /></svg></span></div>
        <div className="screen" id="screen">{children}</div>
        <ToastHost />
        <div className="home-ind" aria-hidden="true" />
      </div>
    </div>
  );
}

const SCENARIO = [
  ["e", "Sign up, create a character and play the first 3 games", "e-home", "Reset demo data first to start fresh"],
  ["m", "Create a new project and define its requirements", "m-new", "Use “Fill with an example” to go fast"],
  ["m", "Choose Smart Matching + Open Challenge and publish", null, "AI suggests the games"],
  ["e", "Get the notification and explore the opportunity", "e-notifs", null],
  ["e", "Play the games (or Quick demo) and submit", null, null],
  ["m", "See the application arrive and review applicants", "m-dash", null],
  ["m", "Compare AI team options, lock, replace, recalculate", null, "Team Builder tab"],
  ["m", "Send invitations — one colleague declines, swap in a replacement", null, null],
  ["e", "Accept your invitation", "e-teams", null],
  ["m", "Confirm the team and open team insights", null, null],
  ["e", "Open the confirmed team space", "e-teams", null],
];
function Landing() {
  const { dispatch, notify } = useApp();
  return (
    <div className="landing">
      <header className="land-top"><span className="brand" style={{ padding: 0 }}><Logo /><span className="wordmark">Personality<b>Hire</b></span></span><span className="chip chip-navy">Team-building platform · prototype</span></header>
      <section className="land-hero">
        <div className="land-art"><HeroLandscape /></div>
        <div className="land-copy">
          <h1>Not the best individuals.<br />The best combination.</h1>
          <p>Managers define projects and get explainable team options. Employees discover their strengths, find internal opportunities and apply by playing. Both sides share one system.</p>
        </div>
      </section>
      <section className="land-cards">
        <button className="land-card card" onClick={() => go("e-home")}>
          <span className="lc-ico"><Icon n="user" size={26} /></span><span className="chip chip-gold">Mobile-first</span>
          <h2>Team member</h2><p className="muted">Profile, opportunities, challenges, applications, invitations and teams.</p>
          <span className="lc-go">Open the employee app <Icon n="arrow" /></span>
        </button>
        <button className="land-card card" onClick={() => go("m-dash")}>
          <span className="lc-ico navy"><Icon n="people" size={26} /></span><span className="chip chip-blue">Desktop-first</span>
          <h2>Team builder</h2><p className="muted">Projects, people, Smart Matching, open challenges, invitations and team insights.</p>
          <span className="lc-go">Open the manager dashboard <Icon n="arrow" /></span>
        </button>
      </section>
      <section className="scen card card-pad">
        <div className="row between wrap" style={{ gap: 10 }}><div><span className="eyebrow">Demo guide</span><h2 style={{ marginTop: 4 }}>The full journey, end to end</h2></div><button className="btn btn-ghost btn-sm" onClick={() => { dispatch({ type: "reset" }); notify("Demo data reset"); }}><Icon n="reset" size={15} />Reset demo data</button></div>
        <ol className="scen-list">{SCENARIO.map(([side, t, link, hint], i) => <li key={i}><span className={`scen-n ${side}`}>{i + 1}</span><div><strong className="small">{t}</strong><span className="tiny muted" style={{ display: "block" }}>{side === "m" ? "Team builder" : "Team member"}{hint ? ` · ${hint}` : ""}</span></div>{link && <button className="linkish small" onClick={() => go(link)}>Go</button>}</li>)}</ol>
        <p className="tiny muted" style={{ marginTop: 10 }}>Fictional people and simulated AI. Use the switch at the top of each view to change roles at any time.</p>
      </section>
    </div>
  );
}

function App() {
  const { state } = useApp();
  const r = useRoute();
  if (!r || r === "home") return <Landing />;
  if (r.startsWith("m-")) {
    let body; let m;
    if (r === "m-dash") body = <MDash />;
    else if (r === "m-projects") body = <MProjects />;
    else if (r === "m-new") body = <MNew />;
    else if ((m = r.match(/^m-project-(.+?)(?:-(overview|apps|team|invites|insights))?$/))) body = <MProject id={m[1]} tab={m[2]} key={m[1]} />;
    else if (r.startsWith("m-publish-")) body = <MPublish pid={r.slice(10)} key={r} />;
    else if (r === "m-builder") body = <MBuilderHub />;
    else if (r === "m-challenges") body = <MChallenges />;
    else if (r.startsWith("m-challenge-")) body = <MChallenge id={r.slice(12)} key={r} />;
    else if (r === "m-notifs") body = <MNotifs />;
    else if (r === "m-people") body = <MPeople />;
    else if (r.startsWith("m-person-")) body = <MPerson id={r.slice(9)} key={r} />;
    else if (r.startsWith("m-team-")) body = <MTeam id={r.slice(7)} key={r} />;
    else body = <MDash />;
    return <MShell route={r} top={<Switcher mode="m" />}>{body}</MShell>;
  }
  if (!state.me.onboarded) return <Phone><EOnboard /></Phone>;
  if (r.startsWith("e-cgame-")) { const [cid, gid] = r.slice(8).split("~"); return <Phone><ECGame cid={cid} gid={gid} /></Phone>; }
  if (r.startsWith("e-game-")) return <Phone><EGame id={r.slice(7)} /></Phone>;
  if (r.startsWith("e-sgame-")) return <Phone><ESGame gid={r.slice(8)} /></Phone>;
  let body;
  if (r === "e-explore") body = <EExplore />;
  else if (r.startsWith("e-ch-")) body = <EChallenge id={r.slice(5)} key={r} />;
  else if (r.startsWith("e-sub-")) body = <ESubmitted id={r.slice(6)} />;
  else if (r === "e-apps") body = <EApps />;
  else if (r.startsWith("e-app-")) body = <EApp id={r.slice(6)} key={r} />;
  else if (r.startsWith("e-invite-")) body = <EInvite id={r.slice(9)} key={r} />;
  else if (r === "e-teams" || r === "e-team") body = <ETeams />;
  else if (r.startsWith("e-team-")) body = <ETeam id={r.slice(7)} key={r} />;
  else if (r === "e-notifs") body = <ENotifs />;
  else if (r === "e-start") body = <EStart />;
  else if (r === "e-reveal") body = <EReveal />;
  else if (r === "e-me") body = <EMe />;
  else if (r === "e-play") body = <EPlay />;
  else if (r.startsWith("e-result-")) { const [gid, cid] = r.slice(9).split("~"); body = <EResult id={gid} cid={cid} />; }
  else body = <EHome />;
  return <Phone><EShell route={r}>{body}</EShell></Phone>;
}

createRoot(document.getElementById("root")).render(<Provider><App /></Provider>);
