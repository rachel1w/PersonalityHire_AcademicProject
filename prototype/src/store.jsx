import React, { createContext, useContext, useEffect, useMemo, useReducer, useState, useCallback } from "react";
import { PEOPLE, TEAMS, meProfile } from "./model.js";
import { DEFAULT_AVATAR } from "./avatar.jsx";
import { seed } from "./hub.js";

const KEY = "personality-hire-hub.v2";
const base = () => ({
  me: { name: "", role: "Product researcher", avatar: { ...DEFAULT_AVATAR }, motivations: [], prefs: {}, games: {}, onboarded: false, skills: [], years: 3, hours: 8, interests: [], devGoals: [] },
  teams: JSON.parse(JSON.stringify(TEAMS)).concat([{ id: "t-migr", name: "Platform migration", goal: "Migrate 14 services with zero downtime", members: ["priya", "yuval", "leah", "eitan"], projectId: "p-migr" }]),
  activity: [],
  settings: { reduceMotion: false },
  ...seed(),
});
function load() { try { const r = localStorage.getItem(KEY); if (r) { const s = JSON.parse(r); return { ...base(), ...s, me: { ...base().me, ...s.me } }; } } catch (e) {} return base(); }

let nid = Date.now();
const note = (s, side, text, link) => ({ ...s, notifs: { ...s.notifs, [side]: [{ id: "n" + nid++, at: Date.now(), text, link, read: false }, ...s.notifs[side]].slice(0, 40) } });
const meName = (s) => s.me.name || "Alex Rivera";
const proj = (s, id) => s.projects.find((p) => p.id === id);
const chal = (s, id) => s.challenges.find((c) => c.id === id);
const setProj = (s, id, patch) => ({ ...s, projects: s.projects.map((p) => (p.id === id ? { ...p, ...(typeof patch === "function" ? patch(p) : patch) } : p)) });
const setApp = (s, cid, pid, patch) => {
  const ex = s.apps.find((a) => a.challengeId === cid && a.personId === pid);
  if (ex) return { ...s, apps: s.apps.map((a) => (a === ex ? { ...a, ...patch, at: Date.now() } : a)) };
  return { ...s, apps: [...s.apps, { id: "a" + nid++, challengeId: cid, personId: pid, status: "interested", games: {}, at: Date.now(), ...patch }] };
};
const myApp = (s, cid) => s.apps.find((a) => a.challengeId === cid && a.personId === "me");

function publish(s, ch, sim) {
  s = { ...s, challenges: [...s.challenges.filter((c) => c.id !== ch.id), ch] };
  s = setProj(s, ch.projectId, { challengeId: ch.id, status: "recruiting" });
  for (const a of sim.apps) s = setApp(s, ch.id, a.personId, { status: a.status, games: a.games });
  if (sim.notifyMe) s = note(s, "e", `New challenge for you: ${proj(s, ch.projectId).name}${sim.meWhy ? ` — ${sim.meWhy}` : ""}`, `e-ch-${ch.id}`);
  s = note(s, "m", `"${ch.title}" is live. ${ch.notified} eligible employees were notified.`, `m-challenge-${ch.id}`);
  return s;
}

function reducer(s, a) {
  switch (a.type) {
    case "me": return { ...s, me: { ...s.me, ...a.patch } };
    case "avatar": return { ...s, me: { ...s.me, avatar: { ...s.me.avatar, ...a.patch } } };
    case "game": {
      let n = { ...s, me: { ...s.me, games: { ...s.me.games, [a.id]: { ...a.result, at: Date.now() } } } };
      if (a.cid) {
        const ap = myApp(n, a.cid); const first = !ap || !Object.keys(ap.games || {}).length;
        n = setApp(n, a.cid, "me", { status: "in_progress", games: { ...(ap?.games || {}), [a.id]: 1 } });
        if (first) n = note(n, "m", `${meName(n)} started the ${proj(n, chal(n, a.cid).projectId).name} challenge`, `m-project-${chal(n, a.cid).projectId}-apps`);
      }
      return n;
    }
    case "save": return { ...s, saved: s.saved.includes(a.cid) ? s.saved.filter((x) => x !== a.cid) : [...s.saved, a.cid] };
    case "interest": { let n = setApp(s, a.cid, "me", { status: "interested" }); return note(n, "m", `${meName(n)} is interested in ${proj(n, chal(n, a.cid).projectId).name}`, `m-project-${chal(n, a.cid).projectId}-apps`); }
    case "submit": { let n = setApp(s, a.cid, "me", { status: "submitted" }); const c = chal(n, a.cid); n = note(n, "m", `${meName(n)} completed the ${proj(n, c.projectId).name} challenge — the application is ready to review`, `m-project-${c.projectId}-apps`); return note(n, "e", `Application submitted to ${proj(n, c.projectId).name}`, `e-app-${a.cid}`); }
    case "withdraw": { let n = setApp(s, a.cid, "me", { status: "withdrawn" }); return note(n, "m", `${meName(n)} withdrew from ${proj(n, chal(n, a.cid).projectId).name}`, `m-project-${chal(n, a.cid).projectId}-apps`); }
    case "createProject": { let n = { ...s, projects: [{ ...a.project, createdAt: Date.now() }, ...s.projects] }; n = note(n, "m", `Project "${a.project.name}" created`, `m-project-${a.project.id}`); return a.challenge ? publish(n, a.challenge, a.sim) : n; }
    case "publish": return publish(s, a.challenge, a.sim);
    case "updateProject": return setProj(s, a.id, a.patch);
    case "setTeam": return setProj(s, a.id, (p) => ({ team: { ...p.team, ...a.team }, status: p.status === "confirmed" ? p.status : p.status === "inviting" ? "inviting" : "building" }));
    case "review": { let n = s; s.apps.filter((x) => x.challengeId === a.cid && x.status === "submitted").forEach((x) => { n = setApp(n, a.cid, x.personId, { status: "under_review" }); if (x.personId === "me") n = note(n, "e", `Your application to ${proj(n, chal(n, a.cid).projectId).name} is being reviewed`, `e-app-${a.cid}`); }); return n; }
    case "closeChallenge": { const c = chal(s, a.cid); let n = { ...s, challenges: s.challenges.map((x) => (x.id === a.cid ? { ...x, status: "closed", deadline: Math.min(x.deadline, Date.now() - 1000) } : x)) }; n = note(n, "m", `Applications for "${c.title}" are closed`, `m-challenge-${a.cid}`); if (myApp(n, a.cid) && ["interested", "in_progress"].includes(myApp(n, a.cid).status)) n = note(n, "e", `The ${proj(n, c.projectId).name} challenge closed before you finished`, `e-app-${a.cid}`); return n; }
    case "sendInvites": {
      const p = proj(s, a.id); const inv = { ...p.invites };
      a.ids.forEach((id) => { if (!inv[id] || inv[id].status === "expired") inv[id] = { status: "pending", sentAt: Date.now(), expiresAt: Date.now() + 3 * 24 * 3600e3, plan: a.plan[id] }; });
      let n = setProj(s, a.id, { invites: inv, status: "inviting", declinePlanned: p.declinePlanned || a.declinePlanned });
      if (a.ids.includes("me")) { if (p.challengeId && myApp(n, p.challengeId)) n = setApp(n, p.challengeId, "me", { status: "invited" }); n = note(n, "e", `You're invited to join ${p.name}`, `e-invite-${p.id}`); }
      a.ids.filter((id) => id !== "me").forEach((id) => { if (p.challengeId && n.apps.find((x) => x.challengeId === p.challengeId && x.personId === id)) n = setApp(n, p.challengeId, id, { status: "invited" }); });
      return note(n, "m", `Invitations sent to ${a.ids.length} ${a.ids.length === 1 ? "person" : "people"} for ${p.name}`, `m-project-${p.id}-invites`);
    }
    case "resolveInvite": {
      const p = proj(s, a.id); if (!p.invites[a.pid] || p.invites[a.pid].status !== "pending") return s;
      let n = setProj(s, a.id, { invites: { ...p.invites, [a.pid]: { ...p.invites[a.pid], status: a.status, reason: a.reason, at: Date.now() } } });
      const who = a.pid === "me" ? meName(n) : a.name;
      if (p.challengeId && n.apps.find((x) => x.challengeId === p.challengeId && x.personId === a.pid)) n = setApp(n, p.challengeId, a.pid, { status: a.status === "accepted" ? "accepted" : a.status === "declined" ? "withdrawn" : "not_selected" });
      if (a.status === "declined") n = note(n, "m", `${who} declined the invitation to ${p.name} — alternatives are ready`, `m-project-${p.id}-invites`);
      else if (a.status === "accepted") n = note(n, "m", `${who} accepted the invitation to ${p.name}`, `m-project-${p.id}-invites`);
      else n = note(n, "m", `${who}'s invitation to ${p.name} expired`, `m-project-${p.id}-invites`);
      if (a.pid === "me" && a.status === "accepted") n = note(n, "e", `You've joined ${p.name}. The team will be confirmed once everyone has replied.`, `e-invite-${p.id}`);
      return n;
    }
    case "confirmTeam": {
      const p = proj(s, a.id); const tid = "t-" + p.id;
      let n = setProj(s, a.id, { status: "confirmed", teamId: tid });
      n = { ...n, teams: [...n.teams.filter((t) => t.id !== tid), { id: tid, name: p.name, goal: p.goals[0] || p.desc, members: p.team.members, projectId: p.id }] };
      if (p.challengeId) {
        n = { ...n, challenges: n.challenges.map((c) => (c.id === p.challengeId ? { ...c, status: "closed" } : c)) };
        n.apps.filter((x) => x.challengeId === p.challengeId && ["submitted", "under_review", "invited", "interested", "in_progress"].includes(x.status) && !p.team.members.includes(x.personId)).forEach((x) => { n = setApp(n, p.challengeId, x.personId, { status: "not_selected" }); if (x.personId === "me") n = note(n, "e", `${p.name} has formed its team. You weren't selected this time — here's what you showed and what to try next.`, `e-app-${p.challengeId}`); });
      }
      if (p.team.members.includes("me")) n = note(n, "e", `Your team for ${p.name} is confirmed. Meet your teammates.`, `e-team-${tid}`);
      return note(n, "m", `${p.name} team confirmed — team insights are ready`, `m-project-${p.id}-insights`);
    }
    case "read": return { ...s, notifs: { ...s.notifs, [a.side]: s.notifs[a.side].map((x) => (a.id == null || x.id === a.id ? { ...x, read: true } : x)) } };
    case "teamFeedback": { const cur = s.teamFeedback?.[a.tid] || {}; const missing = [...new Set([...(cur.missing || []), ...(a.missing || [])])]; let n = { ...s, teamFeedback: { ...s.teamFeedback, [a.tid]: { ...cur, [a.who]: { answers: a.answers, missing: a.missing, at: Date.now() }, missing } } }; if (a.who === "me") n = note(n, "m", `A team member shared feedback on the ${n.teams.find((t) => t.id === a.tid)?.name} mix`, `m-dash`); return n; }
    case "feedback": return { ...s, feedback: { ...s.feedback, [a.pid]: a.v } };
    case "settings": return { ...s, settings: { ...s.settings, ...a.patch } };
    case "demoMe": return { ...s, me: { ...s.me, ...a.me } };
    case "reset": return base();
    default: return s;
  }
}

const Ctx = createContext(null);
export function Provider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }, [state]);
  useEffect(() => { document.documentElement.classList.toggle("reduce-motion", !!state.settings.reduceMotion); }, [state.settings.reduceMotion]);
  const [toast, setToast] = useState(null);
  const notify = useCallback((msg) => setToast({ msg, k: Date.now() }), []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 2800); return () => clearTimeout(t); }, [toast]);
  const me = useMemo(() => meProfile(state.me), [state.me]);
  const people = useMemo(() => [...PEOPLE, me], [me]);
  const byId = useCallback((id) => people.find((p) => p.id === id), [people]);
  // simulated colleagues reply to invitations after a few seconds; unanswered invitations expire
  useEffect(() => {
    const t = setInterval(() => {
      const now = Date.now();
      for (const p of state.projects) for (const [pid, inv] of Object.entries(p.invites || {})) {
        if (inv.status !== "pending") continue;
        if (inv.plan && inv.plan.at <= now) dispatch({ type: "resolveInvite", id: p.id, pid, status: inv.plan.outcome, reason: inv.plan.reason, name: PEOPLE.find((x) => x.id === pid)?.name });
        else if (inv.expiresAt && inv.expiresAt < now) dispatch({ type: "resolveInvite", id: p.id, pid, status: "expired", name: PEOPLE.find((x) => x.id === pid)?.name || state.me.name });
      }
    }, 1000);
    return () => clearInterval(t);
  }, [state.projects]);
  return <Ctx.Provider value={{ state, dispatch, notify, me, people, byId, toast }}>{children}</Ctx.Provider>;
}
export const useApp = () => useContext(Ctx);

export function useRoute() {
  const get = () => (location.hash || "").replace(/^#/, "");
  const [r, setR] = useState(get);
  useEffect(() => { const f = () => { setR(get()); document.getElementById("screen")?.scrollTo({ top: 0 }); document.getElementById("mmain")?.scrollTo({ top: 0 }); window.scrollTo({ top: 0 }); }; window.addEventListener("hashchange", f); return () => window.removeEventListener("hashchange", f); }, []);
  return r;
}
export const go = (r) => { if (location.hash === "#" + r) window.dispatchEvent(new HashChangeEvent("hashchange")); else location.hash = r; };
export const firstName = (p) => (p?.isMe ? (p.name || "You").split(" ")[0] : (p?.name || "").split(" ")[0]);

export function ToastHost() { const { toast } = useApp(); return toast ? <div className="toast" role="status" key={toast.k}>{toast.msg}</div> : null; }
