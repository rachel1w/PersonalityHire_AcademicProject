// Projects, challenges, applications, invitations and the project-aware team engine.
// All people, projects and results are fictional demo data. "AI" outputs are simulated.
import { GAMES } from "./data.js";
import { P, PK, STYLES, PREFS, SKILL_MAP, analyze, styleOf, topPerspectives, level } from "./model.js";

const D = 24 * 3600e3, H = 3600e3;
export const and = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
const lc = (x) => x.toLowerCase().replace(/\bai\b/g, "AI");
export const LEAD = { name: "Dana Mor", role: "Head of Product" };

// ---------- professional info (self-reported) ----------
export const PRO = {
  maya: { skills: ["UX research", "Prototyping", "Visual design"], years: 6, hours: 8, interests: ["Customer insight", "New products"], dept: "Design" },
  omar: { skills: ["Product strategy", "Roadmapping", "Stakeholder management"], years: 8, hours: 6, interests: ["AI", "New products"], dept: "Product" },
  sofia: { skills: ["Copywriting", "UX research", "Content design"], years: 5, hours: 10, interests: ["Customer insight", "Learning"], dept: "Design" },
  jonah: { skills: ["Front-end", "Prototyping", "Design systems"], years: 4, hours: 8, interests: ["AI", "Developer tools"], dept: "Engineering" },
  amara: { skills: ["Data analysis", "SQL", "Experimentation"], years: 5, hours: 10, interests: ["AI", "Pricing"], dept: "Data" },
  daniel: { skills: ["Backend", "Experimentation", "Data analysis"], years: 6, hours: 6, interests: ["Growth", "AI"], dept: "Engineering" },
  tamar: { skills: ["Marketing", "Copywriting", "Customer insight"], years: 7, hours: 8, interests: ["Customer insight", "Growth"], dept: "Marketing" },
  ari: { skills: ["Product strategy", "Project management", "Experimentation"], years: 6, hours: 4, interests: ["Growth", "Pricing"], dept: "Product" },
  priya: { skills: ["Backend", "Cloud infrastructure", "Security"], years: 9, hours: 4, interests: ["Developer tools"], dept: "Engineering" },
  eitan: { skills: ["Project management", "Backend", "Stakeholder management"], years: 12, hours: 4, interests: ["Learning", "Developer tools"], dept: "Engineering" },
  yuval: { skills: ["Backend", "Machine learning", "Cloud infrastructure"], years: 5, hours: 10, interests: ["AI", "Developer tools"], dept: "Engineering" },
  leah: { skills: ["Security", "Backend", "Compliance"], years: 7, hours: 6, interests: ["AI", "Developer tools"], dept: "Engineering" },
  noa: { skills: ["Customer insight", "Stakeholder management", "Project management"], years: 8, hours: 8, interests: ["Customer insight", "Learning"], dept: "Customer" },
  lior: { skills: ["Customer insight", "Support operations", "Data analysis"], years: 3, hours: 12, interests: ["Customer insight", "AI"], dept: "Customer" },
  eli: { skills: ["Sales", "Stakeholder management", "Product strategy"], years: 6, hours: 8, interests: ["Pricing", "New products"], dept: "Customer" },
  ruth: { skills: ["UX research", "Data analysis", "Project management"], years: 7, hours: 10, interests: ["Customer insight", "AI"], dept: "Operations" },
  gil: { skills: ["Finance", "Data analysis", "Pricing"], years: 9, hours: 6, interests: ["Pricing"], dept: "Finance" },
};
export const SKILLS = [...new Set(Object.values(PRO).flatMap((p) => p.skills))].sort();
export const TYPES = ["AI", "Customer insight", "Growth", "Pricing", "New products", "Developer tools", "Learning"];
export const DEV_GOALS = ["Lead a workstream", "Learn product strategy", "Work more with data", "Present to leadership", "Work with new teams", "Explore AI"];
const DEV_TO = { "Lead a workstream": { k: ["org", "sto"] }, "Learn product strategy": { skills: ["Product strategy"], types: ["New products"] }, "Work more with data": { skills: ["Data analysis"], k: ["ana"] }, "Present to leadership": { k: ["sto"] }, "Work with new teams": {}, "Explore AI": { types: ["AI"] } };
export const PRIORITIES = {
  creativity: { label: "Creativity", k: { vis: 1, sto: 0.3 } },
  execution: { label: "Execution", k: { bui: 1, org: 0.8 } },
  adaptability: { label: "Adaptability", k: { bui: 0.6, con: 0.5 } },
  communication: { label: "Communication", k: { sto: 1, con: 0.8 } },
  innovation: { label: "Innovation", k: { vis: 0.9, cha: 0.8 } },
  analytical: { label: "Analytical thinking", k: { ana: 1, eva: 0.7 } },
};
export const proOf = (person, state) => (person.isMe ? { skills: state.me.skills || [], years: state.me.years ?? 3, hours: state.me.hours ?? 8, interests: state.me.interests || [], dept: "Product", devGoals: state.me.devGoals || [] } : { devGoals: [], ...(PRO[person.id] || { skills: [], years: 0, hours: 0, interests: [] }) });

export const gamePerspectives = (gid) => { const g = GAMES.find((x) => x.id === gid); const s = {}; (g?.skills || []).forEach((sk) => Object.keys(SKILL_MAP[sk] || {}).forEach((k) => (s[k] = 1))); return Object.keys(s); };

// ---------- seed ----------
export function seed() {
  const now = Date.now();
  return {
    projects: [
      { id: "p-voice", name: "Customer Voice Hub", type: "Customer insight", desc: "A shared place where every team hears what customers say — feedback, calls and support tickets in one view.", goals: ["Bring feedback from four channels into one view", "Send every team a weekly customer digest", "Cut time-to-insight from weeks to days"], duration: "10 weeks", size: 4, roles: ["Customer insight", "Data analysis", "Front-end"], hours: 8, want: ["con", "ana", "sto"], styles: ["rel", "logic"], priorities: ["communication", "analytical"], notes: "", method: "both", status: "recruiting", challengeId: "c-voice", nature: "problem", uncertainty: "medium", team: { members: ["noa"], locked: ["noa"] }, invites: { noa: { status: "accepted", existing: true } }, createdAt: now - 4 * D },
      { id: "p-pricing", name: "Simpler pricing", type: "Pricing", desc: "Design and validate a simpler pricing model without losing revenue.", goals: ["Reduce plans from five to three", "Test with 200 customers", "Keep revenue within 2%"], duration: "8 weeks", size: 4, roles: ["Pricing", "Data analysis", "Sales"], hours: 6, want: ["ana", "eva", "cha", "sto"], styles: ["logic"], priorities: ["analytical"], notes: "", method: "smart", status: "inviting", challengeId: null, team: { members: ["amara", "gil", "eli", "ari"], locked: ["amara"] }, invites: { amara: { status: "accepted", sentAt: now - 2 * D, expiresAt: now + D }, gil: { status: "pending", sentAt: now - 2 * D, expiresAt: now + D }, eli: { status: "expired", sentAt: now - 5 * D, expiresAt: now - D }, ari: { status: "declined", sentAt: now - 2 * D, expiresAt: now + D, reason: "Already committed to the Q3 growth roadmap" } }, declinePlanned: true, createdAt: now - 7 * D },
      { id: "p-hack", name: "Innovation week", type: "New products", desc: "Five days to explore bold ideas and pitch the best one to leadership.", goals: ["Explore three new product directions", "Pitch one prototype to leadership"], duration: "1 week", size: 4, roles: ["Prototyping", "Front-end", "Product strategy"], hours: 10, want: ["vis", "cha", "bui", "sto"], styles: ["big"], priorities: ["innovation", "creativity"], notes: "", method: "open", status: "building", challengeId: "c-hack", team: { members: [], locked: [] }, invites: {}, createdAt: now - 12 * D },
      { id: "p-migr", name: "Platform migration", type: "Developer tools", desc: "Move core services to the new cloud platform with zero customer downtime.", goals: ["Migrate 14 services", "Zero customer-facing downtime"], duration: "12 weeks", size: 4, roles: ["Backend", "Cloud infrastructure", "Security"], hours: 4, want: ["eva", "org", "ana"], styles: ["logic", "struct"], priorities: ["execution", "analytical"], notes: "", method: "smart", status: "confirmed", challengeId: null, team: { members: ["priya", "yuval", "leah", "eitan"], locked: [] }, invites: { priya: { status: "accepted" }, yuval: { status: "accepted" }, leah: { status: "accepted" }, eitan: { status: "accepted" } }, teamId: "t-migr", createdAt: now - 30 * D },
    ],
    challenges: [
      { id: "c-voice", projectId: "p-voice", title: "Help build the Customer Voice Hub", opportunity: "We're looking for people who love listening to customers and turning what they hear into something every team can use.", positions: 2, deadline: now + 5 * D, minHours: 6, eligibility: "Open to every team · at least 6 hours a week", games: ["make-connection", "better-together"], status: "open", publishedAt: now - 2 * D, notified: 11 },
      { id: "c-hack", projectId: "p-hack", title: "Join the Innovation week crew", opportunity: "A week away from the roadmap to chase a bold idea with people you don't usually work with.", positions: 4, deadline: now - D, minHours: 10, eligibility: "Open to every team · full week available", games: ["think-box", "make-connection"], status: "open", publishedAt: now - 10 * D, notified: 15 },
    ],
    apps: [
      { id: "a1", challengeId: "c-voice", personId: "tamar", status: "submitted", games: { "make-connection": 1, "better-together": 1 }, at: now - 30 * H },
      { id: "a2", challengeId: "c-voice", personId: "lior", status: "submitted", games: { "make-connection": 1, "better-together": 1 }, at: now - 20 * H },
      { id: "a3", challengeId: "c-voice", personId: "ruth", status: "submitted", games: { "make-connection": 1, "better-together": 1 }, at: now - 3 * H },
      { id: "a4", challengeId: "c-voice", personId: "eli", status: "in_progress", games: { "make-connection": 1 }, at: now - 6 * H },
      { id: "a5", challengeId: "c-voice", personId: "sofia", status: "interested", games: {}, at: now - 9 * H },
      { id: "a6", challengeId: "c-hack", personId: "maya", status: "under_review", games: { "think-box": 1, "make-connection": 1 }, at: now - 6 * D },
      { id: "a7", challengeId: "c-hack", personId: "jonah", status: "under_review", games: { "think-box": 1, "make-connection": 1 }, at: now - 5 * D },
      { id: "a8", challengeId: "c-hack", personId: "daniel", status: "under_review", games: { "think-box": 1, "make-connection": 1 }, at: now - 4 * D },
      { id: "a9", challengeId: "c-hack", personId: "sofia", status: "under_review", games: { "think-box": 1, "make-connection": 1 }, at: now - 3 * D },
      { id: "a10", challengeId: "c-hack", personId: "omar", status: "withdrawn", games: { "think-box": 1 }, at: now - 3 * D },
    ],
    notifs: {
      m: [
        { id: "n1", at: now - 3 * H, text: "Ruth Ben-Ami completed the Customer Voice Hub challenge", link: "m-project-p-voice-apps", read: false },
        { id: "n2", at: now - 5 * H, text: "Ari Klein declined the invitation to Simpler pricing — alternatives are ready", link: "m-project-p-pricing-invites", read: false },
        { id: "n3", at: now - D, text: "Eli Rosen's invitation to Simpler pricing expired", link: "m-project-p-pricing-invites", read: true },
        { id: "n4", at: now - D, text: "Innovation week: the application deadline passed with 4 completed applications", link: "m-project-p-hack-apps", read: true },
      ],
      e: [
        { id: "e1", at: now - 2 * D, text: "New challenge that matches your interests: Customer Voice Hub", link: "e-ch-c-voice", read: false },
      ],
    },
    saved: [],
    feedback: {},
    teamFeedback: { "t-migr": { manager: { answers: { perspectives: "partly", covered: "yes", used: "yes", complement: "partly", styles: "yes" }, missing: ["con"], at: now - 3 * D } , missing: ["con"] } },
  };
}

// ---------- helpers ----------
export const isClosed = (c) => !c || c.status === "closed" || c.deadline < Date.now();
export const daysLeft = (t) => { const d = Math.ceil((t - Date.now()) / D); return d <= 0 ? "Closed" : d === 1 ? "1 day left" : `${d} days left`; };
export const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`; };
export const projectWeights = (pr) => {
  const w = Object.fromEntries(PK.map((k) => [k, 1]));
  pr.want.forEach((k) => (w[k] += 1.2));
  (pr.priorities || []).forEach((p) => Object.entries(PRIORITIES[p]?.k || {}).forEach(([k, v]) => (w[k] += v * 0.8)));
  (pr.styles || []).forEach((s) => STYLES[s].from.forEach((k) => (w[k] += 0.4)));
  return w;
};
// how much diversity is relevant for this project
export function diversityTarget(pr) {
  if (pr.nature === "innovation" || pr.nature === "problem" || pr.uncertainty === "high" || pr.clarity === "open") return { k: "wide", label: "A wide mix", why: "An open, exploratory project gains from very different approaches." };
  if (pr.nature === "execution" || pr.clarity === "clear" || pr.uncertainty === "low" || (pr.priorities || []).includes("execution") && !(pr.priorities || []).includes("innovation")) return { k: "focused", label: "A focused mix", why: "A well-defined project benefits from shared strengths and close alignment." };
  return { k: "balanced", label: "A balanced mix", why: "Some different views, with enough in common to move together." };
}
// overlap is useful when the perspective is central to the project
export const usefulOverlap = (k, pr, a) => pr.want.includes(k) && a.strong[k] <= 3;

export const STATUS_E = { saved: "Saved", interested: "In progress", in_progress: "In progress", submitted: "Submitted", under_review: "Under review", invited: "Invited", accepted: "On the team", not_selected: "Not selected", withdrawn: "Withdrawn" };
export const STATUS_M = { interested: "Interested", in_progress: "Started", submitted: "Completed", under_review: "Completed", invited: "Invited", accepted: "On the team", not_selected: "Not selected", withdrawn: "Withdrawn" };

// AI: which games reveal what this project needs
export function recommendGames(pr) {
  const w = projectWeights(pr);
  return GAMES.map((g) => { const ks = gamePerspectives(g.id); const s = ks.reduce((t, k) => t + w[k] - 1, 0) / Math.sqrt(ks.length); const hits = ks.filter((k) => pr.want.includes(k) || w[k] > 1.6); return { g, s, hits, why: hits.length ? `Shows ${and(hits.map((k) => P[k].name.toLowerCase()))} behaviour you asked for` : `Adds a wider view of how people ${P[ks[0]].short.toLowerCase()}` }; }).sort((a, b) => b.s - a.s);
}

// demonstrated perspectives from a specific set of games
export function demonstrated(person, games) {
  const ks = [...new Set(games.flatMap(gamePerspectives))];
  return ks.filter((k) => person.p[k] != null).sort((a, b) => person.p[b] - person.p[a]).map((k) => ({ k, v: person.p[k] }));
}

// AI: how relevant is an opportunity for this person (employee side)
export function relevance(person, pro, pr, ch, teamMs = []) {
  const reasons = [];
  let s = 0;
  const tops = topPerspectives(person, 3);
  const team = teamMs.filter((m) => m.id !== person.id);
  if (team.length && tops.length) {
    const ta = analyze(team);
    const has = PK.filter((k) => ta.strong[k] > 0).sort((x, y) => ta.cov[y] - ta.cov[x]);
    const fresh = tops.filter((k) => ta.strong[k] === 0);
    const k = fresh.find((x) => pr.want.includes(x)) || fresh[0];
    if (k && has.length) { s += pr.want.includes(k) ? 45 : 25; reasons.push({ tag: "inf", text: `The team is already strong in ${and(has.slice(0, 2).map((x) => P[x].name.toLowerCase()))}. Your ${P[k].name.toLowerCase()} side could help ${CONTRIB[k]}.` }); }
    else if (has.length) { s -= 10; reasons.push({ tag: "inf", text: `The team already has a lot of ${P[tops[0]].name.toLowerCase()} — you'd add depth rather than something new.` }); }
  }
  const hitK = tops.filter((k) => pr.want.includes(k));
  if (hitK.length) { s += 30 * hitK.length; reasons.push({ tag: "demo", text: `The project needs ${and(hitK.map((k) => P[k].name.toLowerCase()))} — your games show it` }); }
  const hitS = pro.skills.filter((x) => pr.roles.includes(x));
  if (hitS.length) { s += 25 * hitS.length; reasons.push({ tag: "self", text: `It needs ${and(hitS)} — you listed it` }); }
  if (pro.interests.includes(pr.type)) { s += 20; reasons.push({ tag: "self", text: `Matches your interest in ${lc(pr.type)}` }); }
  const dev = (pro.devGoals || []).filter((g) => { const m = DEV_TO[g] || {}; return (m.k || []).some((k) => pr.want.includes(k)) || (m.skills || []).some((x) => pr.roles.includes(x)) || (m.types || []).includes(pr.type) || g === "Work with new teams"; });
  const devR = dev.length ? { tag: "self", text: `Also helps you ${lc(dev[0])}` } : null; if (dev.length) s += 6;
  if (pro.hours < (ch?.minHours || pr.hours)) { s -= 30; reasons.push({ tag: "warn", text: `Needs ${ch?.minHours || pr.hours} h/week — you have ${pro.hours}` }); }
  if (devR) reasons.push(devR);
  if (!reasons.length) reasons.push({ tag: "inf", text: "A chance to show what you'd add to a team" });
  return { s, reasons };
}

// ---------- project-aware team engine ----------
const VARIANTS = {
  balanced: { label: "Balanced and complementary", blurb: "The widest spread of perspectives with the least overlap.", boost: {} },
  innovation: { label: "Innovation-focused", blurb: "Leans into new ideas, challenge and storytelling.", boost: { vis: 1.6, cha: 1.4, sto: 1.1 } },
  execution: { label: "Execution-focused", blurb: "Leans into structure, delivery and risk control.", boost: { org: 1.6, bui: 1.5, eva: 1.2 } },
};
export function poolFor(pr, people, state) {
  const ch = state.challenges.find((c) => c.id === pr.challengeId);
  const applicants = new Set(state.apps.filter((a) => a.challengeId === ch?.id && ["submitted", "under_review", "invited", "accepted"].includes(a.status)).map((a) => a.personId));
  const declined = Object.entries(pr.invites || {}).filter(([, v]) => v.status === "declined" || v.status === "expired").map(([id]) => id);
  let pool = people.filter((p) => !declined.includes(p.id) && ((p.assessed || 0) >= 3 || applicants.has(p.id)));
  if (pr.method === "open") pool = pool.filter((p) => applicants.has(p.id) || pr.team.locked.includes(p.id));
  return { pool, applicants, declined };
}
function teamScore(ms, pr, w, state, applicants) {
  const a = analyze(ms);
  let s = 0;
  for (const k of PK) s += w[k] * Math.min(a.cov[k], 92);
  const skills = new Set(ms.flatMap((m) => proOf(m, state).skills));
  pr.roles.forEach((r) => { if (skills.has(r)) s += 140; });
  ms.forEach((m) => { if (proOf(m, state).hours < pr.hours) s -= 45; if (applicants.has(m.id)) s += 18; if (state.feedback?.[m.id] < 0) s -= 35; });
  const dt = diversityTarget(pr);
  s += a.styleCount * { wide: 35, balanced: 25, focused: 12 }[dt.k];
  s += new Set(ms.map((m) => proOf(m, state).dept)).size * { wide: 18, balanced: 10, focused: 4 }[dt.k];
  s -= a.overlaps.reduce((t, k) => t + (usefulOverlap(k, pr, a) ? -8 : (a.strong[k] - 2) * 22), 0);
  return s;
}
export function recommend(pr, people, state, variants = ["balanced", "innovation", "execution"]) {
  const { pool, applicants } = poolFor(pr, people, state);
  const size = pr.size;
  const locked = pr.team.locked.map((id) => people.find((p) => p.id === id)).filter(Boolean);
  const base = projectWeights(pr);
  const out = [];
  const used = {};
  for (const v of variants) {
    const div = (c) => (used[c.id] || 0) * -70;
    const w = { ...base }; Object.entries(VARIANTS[v].boost).forEach(([k, b]) => (w[k] *= b));
    let team = [...locked];
    while (team.length < size) {
      let best = null, bs = -Infinity;
      for (const c of pool) { if (team.includes(c)) continue; const s = teamScore([...team, c], pr, w, state, applicants) + div(c); if (s > bs) { bs = s; best = c; } }
      if (!best) break; team.push(best);
    }
    for (let it = 0; it < 2; it++) for (let i = 0; i < team.length; i++) {
      if (pr.team.locked.includes(team[i].id)) continue;
      for (const c of pool) { if (team.includes(c)) continue; const alt = team.slice(); alt[i] = c; if (teamScore(alt, pr, w, state, applicants) + div(c) > teamScore(team, pr, w, state, applicants) + div(team[i]) + 1) team = alt; }
    }
    team.forEach((m) => { if (!pr.team.locked.includes(m.id)) used[m.id] = (used[m.id] || 0) + 1; });
    const key = team.map((m) => m.id).sort().join();
    if (team.length && !out.some((o) => o.key === key)) out.push({ key, v, ...VARIANTS[v], members: team });
  }
  return out.map((o) => ({ ...o, ...insights(o.members, pr, people, state, applicants) })).map((o, i, all) => ({ ...o, tradeoffs: tradeoffs(o, all) }));
}

const CONTRIB = { vis: "open up new directions", cha: "question assumptions before big calls", ana: "ground decisions in evidence", eva: "spot risks early", org: "turn plans into structure and follow-through", bui: "turn ideas into working results", con: "keep the team connected and heard", sto: "explain the work and align people around it" };
// full explanation of any composition
export function insights(ms, pr, people, state, applicants) {
  applicants = applicants || poolFor(pr, people, state).applicants;
  const a = analyze(ms);
  const proMap = Object.fromEntries(ms.map((m) => [m.id, proOf(m, state)]));
  const skillsHave = new Set(ms.flatMap((m) => proMap[m.id].skills));
  const reqSkills = pr.roles.map((r) => ({ r, ok: skillsHave.has(r), who: ms.filter((m) => proMap[m.id].skills.includes(r)) }));
  const reqPersp = pr.want.map((k) => ({ k, ok: a.strong[k] > 0, who: a.who[k] }));
  const ids = new Set(ms.map((m) => m.id));
  const { pool } = poolFor(pr, people, state);
  const outside = pool.filter((p) => !ids.has(p.id));
  const members = ms.map((m) => {
    const pro = proMap[m.id];
    const tops = topPerspectives(m, 2);
    const uniqueK = PK.filter((k) => a.who[k].length === 1 && a.who[k][0] === m);
    const skillHits = pro.skills.filter((x) => pr.roles.includes(x));
    const ev = [];
    if (tops.length) ev.push({ tag: "demo", text: `${and(tops.map((k) => P[k].name))}${applicants.has(m.id) ? " in this challenge" : " in games"}` });
    if (skillHits.length) ev.push({ tag: "self", text: `${and(skillHits)}` });
    if (uniqueK.length) ev.push({ tag: "inf", text: `Only strong ${and(uniqueK.map((k) => P[k].name.toLowerCase()))} here` });
    if (pro.hours < pr.hours) ev.push({ tag: "warn", text: `${pro.hours} of ${pr.hours} h/week` });
    if (applicants.has(m.id)) ev.push({ tag: "self", text: "Applied" });
    const contributes = tops[0] ? `Likely to ${CONTRIB[tops[0]]}` : "Profile still forming — fewer than 3 challenges";
    const ctx = personContext(m, ms, pr, state);
    return { m, pro, ev, contributes, ctx, source: applicants.has(m.id) ? "Applied" : "Profile match" };
  });
  // complements: people who cover what another person is light on
  const complements = [];
  for (const x of ms) for (const y of ms) {
    if (x === y || complements.length >= 3) continue;
    const tx = topPerspectives(x, 1)[0], ty = topPerspectives(y, 1)[0];
    if (!tx || !ty || tx === ty) continue;
    if ((x.p[ty] || 0) < 55 && (y.p[tx] || 0) < 55 && !complements.some((c) => c.ids.includes(x.id) && c.ids.includes(y.id))) complements.push({ ids: [x.id, y.id], text: `${nm(x)}'s ${P[tx].name.toLowerCase()} view balances ${nm(y)}'s ${P[ty].name.toLowerCase()} view — each covers what the other is lighter on.` });
  }
  // gaps with alternatives
  const gaps = [];
  reqSkills.filter((s) => !s.ok).forEach((s) => gaps.push({ kind: "skill", label: s.r, text: `No one lists ${s.r}.`, alts: outside.filter((p) => proOf(p, state).skills.includes(s.r)).slice(0, 3) }));
  [...a.gaps, ...a.thin].filter((k) => pr.want.includes(k) || a.gaps.includes(k)).slice(0, 2).forEach((k) => gaps.push({ kind: "persp", label: P[k].name, text: `No strong ${P[k].name.toLowerCase()} — someone who ${P[k].does}.`, alts: outside.filter((p) => (p.p[k] || 0) >= 72).sort((u, v) => v.p[k] - u.p[k]).slice(0, 3) }));
  // collaboration challenges (inferred)
  const watch = [];
  a.overlaps.filter((k) => !usefulOverlap(k, pr, a)).forEach((k) => watch.push(`${a.strong[k]} people lean ${P[k].name.toLowerCase()} — not central here, so the team may lean one way.`));
  const pv = (key) => ms.map((m) => m.prefs?.[key]).filter(Boolean);
  if (pv("decide").includes("reflect") && pv("decide").includes("room")) watch.push("Some reflect before deciding, others decide in the room — send a short pre-read before decisions.");
  if (pv("feedback").includes("direct") && pv("feedback").includes("gentle")) watch.push("Feedback styles differ — agree early on how critique is given.");
  if (pv("comm").includes("async") && pv("comm").includes("live")) watch.push("Mixed written and live communicators — follow every meeting with a written summary.");
  const short = ms.filter((m) => proMap[m.id].hours < pr.hours);
  if (short.length) watch.push(`${short.map(nm).join(", ")} ${short.length > 1 ? "have" : "has"} less time than the project asks for — plan workload with them.`);
  const overlap = a.overlaps.map((k) => ({ k, n: a.strong[k], useful: usefulOverlap(k, pr, a) }));
  const dt = diversityTarget(pr);
  const depts = [...new Set(ms.map((m) => proMap[m.id].dept))];
  const comm = new Set(ms.map((m) => m.prefs?.comm).filter(Boolean)).size;
  const diversity = { target: dt, dims: [["Backgrounds", `${depts.length} department${depts.length === 1 ? "" : "s"}`, depts.length >= Math.min(3, ms.length) ? "good" : dt.k === "focused" ? "good" : "low"], ["Skills", `${reqSkills.filter((x) => x.ok).length}/${reqSkills.length} required + ${Math.max(0, skillsHave.size - reqSkills.filter((x) => x.ok).length)} more`, reqSkills.every((x) => x.ok) ? "good" : "low"], ["Thinking styles", `${a.styleCount} of 4`, a.styleCount >= ({ wide: 3, balanced: 2, focused: 1 }[dt.k]) ? "good" : "low"], ["Communication", comm > 1 ? "Mixed" : "Similar", dt.k === "focused" || comm > 1 ? "good" : "low"]] };
  return { analysis: a, rows: members, overlap, diversity, reqSkills, reqPersp, complements, gaps, watch: watch.slice(0, 4), covered: reqSkills.filter((s) => s.ok).length + reqPersp.filter((s) => s.ok).length, reqTotal: reqSkills.length + reqPersp.length };
}
// what one person means for this specific team
export function personContext(m, ms, pr, state) {
  const rest = ms.filter((x) => x.id !== m.id);
  const ra = analyze(rest), all = analyze(ms);
  const tops = topPerspectives(m, 3);
  const shares = tops.filter((k) => ra.strong[k] > 0);
  const adds = tops.filter((k) => ra.strong[k] === 0 && all.strong[k] > 0);
  const restSkills = new Set(rest.flatMap((x) => proOf(x, state).skills));
  const fillsSkills = proOf(m, state).skills.filter((x) => pr.roles.includes(x) && !restSkills.has(x));
  const fillsK = adds.filter((k) => pr.want.includes(k));
  let pair = null;
  for (const o of rest) { const to = topPerspectives(o, 1)[0]; const tm = tops[0]; if (to && tm && to !== tm && (m.p[to] || 0) < 55 && (o.p[tm] || 0) < 55) { pair = { o, k: tm, ko: to }; break; } }
  const lost = [...adds.map((k) => P[k].name), ...fillsSkills];
  return {
    shares: shares.length ? `Shares ${and(shares.map((k) => P[k].name.toLowerCase()))} with the team` : null,
    adds: adds.length ? `Adds ${and(adds.map((k) => P[k].name.toLowerCase()))}` : null,
    fills: fillsK.length || fillsSkills.length ? `Fills ${and([...fillsK.map((k) => P[k].name.toLowerCase()), ...fillsSkills])}` : null,
    pair: pair ? `Balances ${nm(pair.o)}: ${P[pair.k].name.toLowerCase()} next to ${P[pair.ko].name.toLowerCase()}` : null,
    effect: lost.length ? `Without ${nm(m)}: no ${and(lost)}` : `Without ${nm(m)}: the mix stays similar`,
  };
}
// what changes between two compositions
export function compareTeams(prev, next, pr, state) {
  const A = analyze(prev), B = analyze(next);
  const sk = (ms) => new Set(ms.flatMap((m) => proOf(m, state).skills).filter((x) => pr.roles.includes(x)));
  const sa = sk(prev), sb = sk(next);
  const out = [];
  const gained = PK.filter((k) => A.strong[k] === 0 && B.strong[k] > 0), lost = PK.filter((k) => A.strong[k] > 0 && B.strong[k] === 0);
  gained.forEach((k) => out.push({ good: true, text: `${P[k].name} now covered${pr.want.includes(k) ? " — the project needs it" : ""}` }));
  lost.forEach((k) => out.push({ good: false, text: `No ${P[k].name.toLowerCase()} anymore${pr.want.includes(k) ? " — the project needs it" : ""}` }));
  [...sb].filter((x) => !sa.has(x)).forEach((x) => out.push({ good: true, text: `${x} covered` }));
  [...sa].filter((x) => !sb.has(x)).forEach((x) => out.push({ good: false, text: `${x} no longer covered` }));
  if (B.styleCount !== A.styleCount) out.push({ good: B.styleCount > A.styleCount, text: `Thinking styles ${A.styleCount} → ${B.styleCount}` });
  B.overlaps.filter((k) => !A.overlaps.includes(k)).forEach((k) => out.push({ good: usefulOverlap(k, pr, B), text: usefulOverlap(k, pr, B) ? `More depth in ${P[k].name.toLowerCase()} — central to this project` : `${B.strong[k]} people now lean ${P[k].name.toLowerCase()}` }));
  if (!out.length) out.push({ good: true, text: "Similar mix — a like-for-like change" });
  return out.slice(0, 5);
}
// what past teams said was missing, per project type
export function learnedFor(type, state) {
  const out = {};
  for (const [tid, fb] of Object.entries(state.teamFeedback || {})) { const t = state.teams.find((x) => x.id === tid); const p = t && state.projects.find((x) => x.id === t.projectId); if (!p || p.type !== type) continue; (fb.missing || []).forEach((k) => (out[k] = { k, from: p.name })); }
  return Object.values(out);
}
const nm = (p) => (p.isMe ? (p.name || "You").split(" ")[0] : p.name.split(" ")[0]);
function tradeoffs(o, all) {
  const t = [];
  for (const other of all) {
    if (other === o) continue;
    const better = PK.filter((k) => o.analysis.strong[k] > other.analysis.strong[k]).slice(0, 2);
    const worse = PK.filter((k) => o.analysis.strong[k] < other.analysis.strong[k]).slice(0, 2);
    if (better.length || worse.length) t.push(`Compared with "${other.label}": ${better.length ? `more ${and(better.map((k) => P[k].name.toLowerCase()))}` : "similar strengths"}${worse.length ? `, less ${and(worse.map((k) => P[k].name.toLowerCase()))}` : ""}.`);
  }
  return t.slice(0, 2);
}

// replacements for one slot, best first
export function replacements(ms, slotId, pr, people, state) {
  const { pool, applicants } = poolFor(pr, people, state);
  const rest = ms.filter((m) => m.id !== slotId);
  const w = projectWeights(pr);
  const baseS = teamScore(rest, pr, w, state, applicants);
  return pool.filter((p) => !ms.some((m) => m.id === p.id)).map((c) => {
    const after = analyze([...rest, c]); const before = analyze(rest);
    const adds = PK.filter((k) => before.strong[k] === 0 && after.strong[k] > 0);
    const skills = proOf(c, state).skills.filter((x) => pr.roles.includes(x) && !rest.some((m) => proOf(m, state).skills.includes(x)));
    const lost = pr.roles.filter((x) => !rest.some((m) => proOf(m, state).skills.includes(x)) && !proOf(c, state).skills.includes(x) && ms.some((m) => m.id === slotId && proOf(m, state).skills.includes(x)));
    const why = [adds.length ? `Adds ${and(adds.map((k) => P[k].name.toLowerCase()))}` : null, skills.length ? `covers ${skills.join(", ")}` : null, applicants.has(c.id) ? "applied" : null, lost.length ? `no one would list ${lost.join(", ")}` : null].filter(Boolean).join(" · ") || "Similar strengths to the current team";
    return { p: c, s: teamScore([...rest, c], pr, w, state, applicants) - baseS, why, applied: applicants.has(c.id) };
  }).sort((a, b) => b.s - a.s);
}

// responsibilities by perspective (simulated suggestion)
const ROLE_BY_K = { vis: "Shapes direction and the bold options", cha: "Runs assumption reviews before big calls", ana: "Owns metrics and evidence", eva: "Keeps the risk log and quality checks", org: "Owns the plan, timeline and follow-ups", bui: "Drives prototypes and delivery", con: "Keeps stakeholders and the team in sync", sto: "Leads updates and the final presentation" };
export function responsibilities(ms) {
  const used = new Set();
  return ms.map((m) => { const k = topPerspectives(m, 3).find((x) => !used.has(x)) || topPerspectives(m, 1)[0]; if (k) used.add(k); return { m, k, text: k ? ROLE_BY_K[k] : "Shares delivery while the profile forms" }; });
}
export const growthAreas = (person) => PK.filter((k) => person.p[k] != null).sort((a, b) => person.p[a] - person.p[b]).slice(0, 2);
export { level, styleOf };

// ---------- AI: what to look for, from the project brief (simulated) ----------
const CUES = {
  vis: ["new", "idea", "explore", "innovat", "bold", "concept", "vision", "future", "imagin", "direction"],
  cha: ["validate", "test", "assumption", "rethink", "simpl", "challenge", "question", "without losing"],
  ana: ["data", "metric", "measure", "analy", "insight", "evidence", "revenue", "time-to", "reduce", "tickets"],
  eva: ["risk", "secur", "complian", "downtime", "safe", "migrat", "quality", "losing", "stable"],
  org: ["plan", "timeline", "migrat", "roll", "coordinat", "deadline", "weeks", "phase", "process"],
  bui: ["ship", "build", "prototype", "pilot", "deliver", "launch", "first version", "mvp", "working"],
  con: ["customer", "team", "stakeholder", "feedback", "support", "onboard", "people", "user", "every team", "help"],
  sto: ["pitch", "present", "leadership", "communicat", "story", "digest", "explain", "align", "guide"],
};
const TYPE_K = { AI: ["vis", "ana"], "Customer insight": ["con", "ana"], Growth: ["bui", "ana"], Pricing: ["ana", "eva", "cha"], "New products": ["vis", "bui"], "Developer tools": ["eva", "org"], Learning: ["sto", "con"] };
const SKILL_K = { "UX research": "con", "Data analysis": "ana", SQL: "ana", "Machine learning": "ana", Security: "eva", Compliance: "eva", "Project management": "org", Roadmapping: "org", "Product strategy": "vis", "Front-end": "bui", Backend: "bui", Prototyping: "bui", "Design systems": "bui", "Cloud infrastructure": "eva", Copywriting: "sto", Marketing: "sto", Sales: "sto", "Content design": "sto", "Customer insight": "con", "Stakeholder management": "con", Finance: "eva", Pricing: "ana", Experimentation: "cha", "Support operations": "con", "Visual design": "vis" };
const K_PRIORITY = { vis: "innovation", cha: "innovation", ana: "analytical", eva: "analytical", org: "execution", bui: "execution", con: "communication", sto: "communication" };
export function suggestBrief(f) {
  const text = `${f.name} ${f.desc} ${f.goals}`.toLowerCase();
  const score = Object.fromEntries(PK.map((k) => [k, 0])); const why = Object.fromEntries(PK.map((k) => [k, []]));
  for (const k of PK) for (const cue of CUES[k]) if (text.includes(cue)) { score[k] += 1; if (why[k].length < 2) why[k].push(`“${cue.replace(/[^a-z %-]/g, "")}”`); }
  (TYPE_K[f.type] || []).forEach((k) => { score[k] += 0.8; });
  (f.roles || []).forEach((r) => { const k = SKILL_K[r]; if (k) { score[k] += 0.6; } });
  const top = PK.filter((k) => score[k] > 0.5).sort((a, b) => score[b] - score[a]).slice(0, 3);
  const reason = (k) => { const bits = []; if (why[k].length) bits.push(`you wrote ${why[k].join(" and ")}`); if ((TYPE_K[f.type] || []).includes(k)) bits.push(`${lc(f.type)} project`); const sk = (f.roles || []).filter((r) => SKILL_K[r] === k); if (sk.length) bits.push(`needs ${sk[0]}`); return bits.slice(0, 2).join(" · "); };
  const styles = [...new Set(top.map((k) => Object.keys(STYLES).find((s) => STYLES[s].from.includes(k))))].slice(0, 2);
  const priorities = [...new Set(top.map((k) => K_PRIORITY[k]))].slice(0, 2);
  return { want: top.map((k) => ({ k, why: reason(k) })), styles, priorities };
}

// ---------- AI-guided project analysis (simulated) ----------
export const DEPTS = [...new Set(Object.values(PRO).map((p) => p.dept))].concat(["Product"]).filter((v, i, a) => a.indexOf(v) === i).sort();
export const QUESTIONS = {
  nature: { q: "What kind of project is it?", opts: { innovation: "Something new", execution: "Delivering a plan", optimization: "Improving what exists", problem: "A complex problem" } },
  clarity: { q: "How clear is the solution?", opts: { clear: "Clear", partly: "Partly", open: "Still open" } },
  uncertainty: { q: "How much uncertainty?", opts: { low: "Low", medium: "Medium", high: "High" } },
  pace: { q: "What's the pace?", opts: { steady: "Steady", fast: "Fast", tight: "Very tight" } },
  cross: { q: "How many teams are involved?", opts: { one: "One team", few: "A few teams", many: "Many teams" } },
};
const SYN = { "machine learning": "Machine learning", " ml ": "Machine learning", "ux research": "UX research", "user research": "UX research", research: "UX research", "data analysis": "Data analysis", analytics: "Data analysis", data: "Data analysis", sql: "SQL", "front-end": "Front-end", frontend: "Front-end", backend: "Backend", "back-end": "Backend", security: "Security", compliance: "Compliance", prototyp: "Prototyping", "visual design": "Visual design", copy: "Copywriting", marketing: "Marketing", sales: "Sales", pricing: "Pricing", finance: "Finance", cloud: "Cloud infrastructure", "project manag": "Project management", roadmap: "Roadmapping", strategy: "Product strategy", "customer insight": "Customer insight", experiment: "Experimentation", "design system": "Design systems", "support operations": "Support operations", stakeholder: "Stakeholder management" };
const has = (t, ws) => ws.some((w) => t.includes(w));
export function extractBrief(text) {
  const t = " " + text.toLowerCase().replace(/\s+/g, " ") + " ";
  const sent = text.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);
  const x = {};
  if (has(t, [" ai ", "assistant", "machine learning", " ml ", "model"])) x.type = "AI"; else if (has(t, ["pricing", "price", "plans"])) x.type = "Pricing"; else if (has(t, ["customer", "feedback", "support"])) x.type = "Customer insight"; else if (has(t, ["growth", "conversion", "signup"])) x.type = "Growth"; else if (has(t, ["migrat", "infrastructure", "platform", "api"])) x.type = "Developer tools"; else if (has(t, ["training", "learning", "course"])) x.type = "Learning"; else if (has(t, ["new product", "launch", "idea"])) x.type = "New products";
  if (has(t, ["new ", "build an", "create", "invent", "explore", "idea"])) x.nature = "innovation"; if (has(t, ["improve", "optimi", "reduce", "faster", "cut "])) x.nature = x.nature || "optimization"; if (has(t, ["migrat", "roll out", "deliver the", "implement"])) x.nature = "execution"; if (has(t, ["complex", "root cause", "figure out why", "untangle"])) x.nature = "problem";
  if (has(t, ["not sure", "unclear", "don't know", "no idea", "something else", "figure out", "still open"])) { x.clarity = "open"; x.uncertainty = "high"; } else if (has(t, ["spec", "defined", "already designed", "known"])) { x.clarity = "clear"; x.uncertainty = "low"; }
  const wk = t.match(/(\d+)\s*(weeks?|wks?)/); if (wk) { x.duration = `${wk[1]} weeks`; x.pace = +wk[1] <= 6 ? "tight" : +wk[1] <= 10 ? "fast" : "steady"; } else { const mo = t.match(/(\d+)\s*months?/); if (mo) { x.duration = `${mo[1]} months`; x.pace = "steady"; } }
  if (has(t, ["asap", "tight", "urgent", "quickly"])) x.pace = "tight";
  const teamsN = (text.match(/\b(Support|Design|Engineering|Marketing|Sales|Data|Finance|Product|Legal|Operations|Customer)\b/g) || []).length;
  if (teamsN >= 3 || has(t, ["across teams", "departments", "cross-functional", "many teams"])) x.cross = "many"; else if (teamsN === 2 || has(t, ["with the", "together with"])) x.cross = "few";
  const sz = t.match(/(?:team of|about|around)\s*(\d)\s*(?:people|person)?/) || t.match(/(\d)\s*people/); if (sz) x.size = +sz[1];
  const hr = t.match(/(\d+)\s*(?:h|hours?)\s*(?:a|per|\/)\s*week/); if (hr) x.hours = +hr[1];
  x.skills = [...new Set(Object.entries(SYN).filter(([k]) => t.includes(k)).map(([, v]) => v))].filter((v, i, a) => !(v === "Data analysis" && a.includes("Machine learning") && !t.includes("data analys") && !t.includes("analytics"))).slice(0, 5);
  x.roles = x.skills; delete x.skills;
  const clause = (s, re) => { const m = s.match(re); if (!m) return null; let c = s.slice(m.index).split(/[,;—]| in \d| by /)[0].replace(/[.!?]$/, "").trim(); return c.charAt(0).toUpperCase() + c.slice(1); };
  x.deliverables = [...sent.map((s) => clause(s, /\b(launch|pilot|deliver|ship|release)\w*/i)), ...sent.map((s) => clause(s, /\b(build|prototype|migrat)\w*/i))].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).slice(0, 2);
  x.challenges = sent.filter((s) => /risk|challenge|hard|difficult|problem|stalled|failed|ticket|complain/i.test(s) && !/last time|previous|before/i.test(s)).slice(0, 2);
  x.lessons = sent.filter((s) => /last time|previous|before|stalled|lesson/i.test(s)).slice(0, 1).join(" ");
  x.goals = x.deliverables.length ? x.deliverables : sent.slice(0, 2);
  return x;
}
const NEED_FROM = {
  nature: { innovation: { vis: "New ideas are the point of this project", cha: "Bold ideas need someone to test them", sto: "New ideas need to be explained to win support" }, execution: { org: "A plan to deliver needs structure", bui: "Execution needs people who get things working", eva: "Delivery goes better when risks are caught early" }, optimization: { ana: "Improving means measuring what changes", eva: "Changes to what works carry risk", cha: "Improvement starts by questioning how it's done now" }, problem: { ana: "Complex problems need evidence", cha: "Hard problems need someone to question the obvious", vis: "Stuck problems benefit from new angles" } },
  clarity: { open: { vis: "The solution isn't defined yet", cha: "Open solutions need early testing" }, partly: { cha: "Parts of the solution still need testing" }, clear: { bui: "The solution is clear — focus on building it" } },
  uncertainty: { high: { cha: "High uncertainty: test assumptions early", bui: "Learn fast by building small" }, low: { org: "Low uncertainty rewards a steady plan" } },
  pace: { tight: { org: "A tight timeline needs someone owning the plan", bui: "Short time favours people who ship" }, fast: { org: "A fast pace needs clear follow-through" } },
  cross: { many: { con: "Many teams involved — someone keeps everyone aligned", sto: "Several audiences need clear updates" }, few: { con: "A few teams need to stay in sync" } },
};
const K_ROLE = { vis: "opens new options", cha: "tests assumptions", ana: "brings evidence", eva: "spots risks early", org: "owns the plan", bui: "gets things working", con: "keeps people aligned", sto: "explains the work" };
const LESSON_K = [[/own(ed|er)?|decision|nobody/i, "org", "Last time no one owned decisions"], [/late|slow|delay/i, "org", "Last time it ran late"], [/risk|bug|broke|outage/i, "eva", "Last time risks were missed"], [/align|stakeholder|silo|communicat/i, "con", "Last time teams weren't aligned"], [/data|evidence|guess/i, "ana", "Last time decisions lacked evidence"]];
export function analyzeNeeds(b, people) {
  const score = Object.fromEntries(PK.map((k) => [k, 0])); const why = Object.fromEntries(PK.map((k) => [k, []]));
  const add = (k, w, r) => { score[k] += w; if (r && !why[k].includes(r)) why[k].push(r); };
  LESSON_K.forEach(([re, k, r]) => { if (b.lessons && re.test(b.lessons)) add(k, 1.2, r); });
  (b.learned || []).filter((l) => PK.includes(l.k)).forEach((l) => add(l.k, 1.1, `${l.from}'s team said ${P[l.k].name.toLowerCase()} was missing`));
  Object.entries(NEED_FROM).forEach(([field, map]) => Object.entries(map[b[field]] || {}).forEach(([k, r]) => add(k, 1, r)));
  (TYPE_K[b.type] || []).forEach((k) => add(k, 0.4));
  (b.roles || []).forEach((r) => { const k = SKILL_K[r]; if (k) add(k, 0.3); });
  const existing = (b.existing || []).map((id) => people.find((p) => p.id === id)).filter(Boolean);
  const ex = existing.length ? analyze(existing) : null;
  const ranked = PK.filter((k) => score[k] > 0.35).sort((a, c) => score[c] - score[a]);
  const covered = ex ? ranked.filter((k) => ex.strong[k] > 0) : [];
  const needs = ranked.filter((k) => !covered.includes(k)).slice(0, 4).map((k) => ({ k, why: why[k][0] || `Fits a ${lc(b.type || "")} project`.replace(/ a {2}/, " a "), level: score[k] >= 1.8 ? "Important" : "Helpful" }));
  const styles = [...new Set([...needs.map((n) => n.k), ...covered].map((k) => Object.keys(STYLES).find((s) => STYLES[s].from.includes(k))))].slice(0, 3);
  const contributions = needs.map((n) => `One person who ${K_ROLE[n.k]}`);
  const watch = [];
  if (b.uncertainty === "high" && (b.pace === "tight" || b.pace === "fast")) watch.push("Exploring and moving fast pull against each other — agree when to stop exploring.");
  if (b.cross === "many") watch.push("Many teams means many opinions — name one decision owner early.");
  if (needs.some((n) => n.k === "cha") && needs.some((n) => n.k === "org")) watch.push("Challengers and organizers can clash on changes of plan — set a time for open debate.");
  if (needs.some((n) => n.k === "vis") && needs.some((n) => n.k === "eva")) watch.push("Big ideas and risk checks need balance — review risks at set points, not every idea.");
  if (!watch.length) watch.push("Agree early on how decisions get made.");
  const priorities = [...new Set(needs.map((n) => K_PRIORITY[n.k]))].slice(0, 3);
  return { needs, covered: covered.map((k) => ({ k, who: ex.who[k] })), existingMs: existing, styles, contributions, watch: watch.slice(0, 3), priorities };
}
export function gamePlan(needKs, broad = true) {
  const left = new Set(needKs); const out = [];
  const w = (k) => 4 - needKs.indexOf(k);
  while (out.length < (broad ? 4 : 3) && (left.size || out.length < (broad ? 4 : 2))) {
    let best = null, bs = 0;
    for (const g of GAMES) { if (out.some((o) => o.id === g.id)) continue; const ks = gamePerspectives(g.id); const covered = new Set(out.flatMap((o) => gamePerspectives(o.id))); const sc = ks.filter((k) => left.has(k)).reduce((t, k) => t + w(k) * 2, 0) + ks.filter((k) => needKs.includes(k)).length * 0.5 + (broad ? ks.filter((k) => !covered.has(k)).length * 0.3 : 0); if (sc > bs) { bs = sc; best = g; } }
    if (!best) break;
    const ks = gamePerspectives(best.id); const fresh = ks.filter((k) => left.has(k));
    const ex = ks.filter((k) => needKs.includes(k));
    out.push({ id: best.id, explores: (ex.length ? ex : ks.slice(0, 2)).map((k) => P[k].name), need: fresh.length && out.length < 2 ? "Necessary" : "Optional" });
    fresh.forEach((k) => left.delete(k));
  }
  return out;
}

// ---------- "what feels missing?" → who could fill it (simulated) ----------
const GAP_CUES = { org: ["organi", "structure", "deadline", "plan", "follow", "own", "order", "process"], cha: ["push back", "pushes back", "pushback", "devil", "critic", "question", "challeng", "yes-men", "agree", "disagree", "comfortable"], vis: ["idea", "creativ", "vision", "bold", "imagin", "new direction"], ana: ["data", "number", "evidence", "analy", "metric", "logic"], eva: ["risk", "quality", "detail", "careful", "safety", "mistake"], bui: ["hands-on", "build", "ship", "execut", "deliver", "get things done", "prototype"], con: ["connect", "communicat", "stakeholder", "harmony", "conflict", "listen", "people"], sto: ["present", "story", "pitch", "explain", "leadership", "persua"] };
export function parseGap(text) {
  const t = " " + text.toLowerCase() + " ";
  const named = PK.find((k) => t.includes(P[k].name.toLowerCase()));
  let k = named || null;
  if (!k) { let best = 0; for (const [kk, ws] of Object.entries(GAP_CUES)) { const n = ws.filter((w) => t.includes(w)).reduce((x, w) => x + (w.includes(" ") || w.length > 8 ? 2 : 1), 0); if (n > best) { best = n; k = kk; } } }
  const skill = SKILLS.find((x) => t.includes(x.toLowerCase())) || Object.entries(SYN).find(([w]) => w.length > 4 && t.includes(w))?.[1] || null;
  return { k, skill };
}
export function fillGap(gap, ms, pr, people, state) {
  const { pool } = poolFor({ ...pr, method: "both" }, people, state);
  const ids = new Set(ms.map((m) => m.id));
  return pool.filter((c) => !ids.has(c.id)).map((c) => {
    const hasK = gap.k ? (c.p[gap.k] || 0) : 0; const hasS = gap.skill ? proOf(c, state).skills.includes(gap.skill) : false;
    const fit = (gap.k ? hasK : 0) + (hasS ? 80 : 0);
    const fills = [gap.k && hasK >= 50 ? `${level(hasK)} ${P[gap.k].name.toLowerCase()}` : null, hasS ? `lists ${gap.skill}` : null].filter(Boolean).join(" · ");
    return { c, fit, fills, ok: (gap.k ? hasK >= 65 : true) && (gap.skill ? hasS : true) || (gap.k && gap.skill && (hasK >= 65 || hasS)), changes: compareTeams(ms, [...ms, c], pr, state), ctx: personContext(c, [...ms, c], pr, state) };
  }).filter((x) => x.ok).sort((a, b) => b.fit - a.fit).slice(0, 3);
}
