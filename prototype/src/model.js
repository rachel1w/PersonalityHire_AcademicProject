// Team model: perspectives, people, teams, scoring, suggestions and collaboration guidance.
// Everything here is illustrative demo data for a prototype.

export const PERSPECTIVES = [
  { k: "vis", name: "Visionary", short: "Imagines new directions", does: "imagines where things could go and opens new options", you: "imagine where things could go and open new options", color: "#F5A623", ink: "#182C4D" },
  { k: "cha", name: "Challenger", short: "Questions assumptions", does: "questions assumptions and brings constructive disagreement", you: "question assumptions and bring constructive disagreement", color: "#E07A5F", ink: "#FFFFFF" },
  { k: "ana", name: "Analyst", short: "Grounds ideas in evidence", does: "grounds ideas in data and logic", you: "ground ideas in data and logic", color: "#24649B", ink: "#FFFFFF" },
  { k: "eva", name: "Risk spotter", short: "Spots risks early", does: "evaluates risks and finds weak points before they cost anything", you: "evaluate risks and find weak points before they cost anything", color: "#182C4D", ink: "#FFFFFF" },
  { k: "org", name: "Organizer", short: "Turns plans into structure", does: "turns plans into structure, timelines and follow-through", you: "turn plans into structure, timelines and follow-through", color: "#6FA3E8", ink: "#182C4D" },
  { k: "bui", name: "Builder", short: "Gets things moving", does: "gets things moving and turns ideas into working results", you: "get things moving and turn ideas into working results", color: "#7FA77A", ink: "#182C4D" },
  { k: "con", name: "Connector", short: "Keeps people heard", does: "keeps the team connected, heard and working well together", you: "keep the team connected, heard and working well together", color: "#9C93E0", ink: "#182C4D" },
  { k: "sto", name: "Storyteller", short: "Explains and aligns", does: "explains, persuades and aligns people around a shared story", you: "explain, persuade and align people around a shared story", color: "#D9A066", ink: "#182C4D" },
];
export const P = Object.fromEntries(PERSPECTIVES.map((p) => [p.k, p]));
export const PK = PERSPECTIVES.map((p) => p.k);

export const STYLES = {
  big: { name: "Big-picture", icon: "sparkle", desc: "Starts from possibilities and the 'why'", from: ["vis", "cha"], color: "#F5A623" },
  logic: { name: "Logical", icon: "target", desc: "Starts from evidence and how things work", from: ["ana", "eva"], color: "#24649B" },
  struct: { name: "Structured", icon: "journey", desc: "Starts from steps, order and getting it done", from: ["org", "bui"], color: "#7FA77A" },
  rel: { name: "Relational", icon: "people", desc: "Starts from people and how they'll feel", from: ["con", "sto"], color: "#9C93E0" },
};
export const STYLE_KEYS = Object.keys(STYLES);

export const MOTIVATIONS = ["Autonomy", "Mastery", "Impact", "Belonging", "Recognition", "Variety", "Stability", "Purpose"];
export const PREFS = {
  comm: { label: "Communication", a: ["async", "Written, async updates"], b: ["live", "Talking it through live"] },
  decide: { label: "Decisions", a: ["reflect", "Reflects before deciding"], b: ["room", "Decides in the room"] },
  feedback: { label: "Feedback", a: ["direct", "Direct and quick"], b: ["gentle", "Thoughtful and private"] },
  rhythm: { label: "Work rhythm", a: ["focus", "Long focus blocks"], b: ["bursts", "Collaborative bursts"] },
};

// skill (from game results) -> perspective weights
export const SKILL_MAP = {
  Creativity: { vis: 1 }, "Problem-solving": { bui: 0.6, ana: 0.4 }, "Cognitive flexibility": { vis: 0.6, cha: 0.4 },
  Adaptability: { bui: 0.7, con: 0.3 }, Prioritization: { org: 1 }, "Decision-making": { bui: 0.6, cha: 0.4 },
  "Attention to detail": { eva: 1 }, "Logical reasoning": { ana: 1 }, Curiosity: { cha: 0.6, vis: 0.4 }, "Critical thinking": { cha: 0.6, eva: 0.4 },
  "Strategic thinking": { vis: 0.5, org: 0.5 }, Planning: { org: 1 }, "Resource management": { org: 0.6, eva: 0.4 }, "Systems thinking": { ana: 0.7, eva: 0.3 },
  Collaboration: { con: 1 }, Delegation: { org: 0.5, sto: 0.5 }, Leadership: { sto: 0.7, bui: 0.3 }, "Awareness of strengths": { con: 0.8, sto: 0.2 },
  "Associative thinking": { vis: 0.6, sto: 0.4 }, Originality: { vis: 1 }, "Divergent thinking": { vis: 0.5, cha: 0.5 },
};

const A = (shape, color, eyes, mouth, head, acc, item, pack) => ({ shape, color, eyes, mouth, head, acc, item, pack, bg: "plain", cheeks: true });
// fictional colleagues at a fictional company
export const PEOPLE = [
  { id: "maya", name: "Maya Goldberg", role: "Product designer", team: "discovery", avatar: A("blob", "#B3ACEB", "happy", "smile", "beret", "none", "brush", "none"),
    p: { vis: 88, cha: 40, ana: 38, eva: 30, org: 45, bui: 58, con: 70, sto: 82 }, strengths: ["Creativity", "Storytelling", "Empathy", "Visual thinking", "Originality"], motivations: ["Impact", "Variety", "Recognition"], prefs: { comm: "live", decide: "room", feedback: "gentle", rhythm: "bursts" }, assessed: 6 },
  { id: "omar", name: "Omar Haddad", role: "Product manager", team: "discovery", avatar: A("pebble", "#5B8FD6", "focus", "smile", "cap", "none", "compass", "backpack"),
    p: { vis: 80, cha: 45, ana: 50, eva: 35, org: 62, bui: 78, con: 55, sto: 70 }, strengths: ["Strategic thinking", "Decision-making", "Leadership", "Adaptability", "Creativity"], motivations: ["Impact", "Autonomy", "Purpose"], prefs: { comm: "live", decide: "room", feedback: "direct", rhythm: "bursts" }, assessed: 6 },
  { id: "sofia", name: "Sofia Marino", role: "UX writer", team: "discovery", avatar: A("cloud", "#F4A98C", "happy", "grin", "none", "headphones", "notebook", "none"),
    p: { vis: 72, cha: 35, ana: 40, eva: 42, org: 50, bui: 48, con: 84, sto: 88 }, strengths: ["Clear communication", "Empathy", "Collaboration", "Creativity", "Awareness of strengths"], motivations: ["Belonging", "Purpose", "Mastery"], prefs: { comm: "async", decide: "reflect", feedback: "gentle", rhythm: "focus" }, assessed: 6 },
  { id: "jonah", name: "Jonah Weiss", role: "Front-end engineer", team: "discovery", avatar: A("star", "#FFB638", "wide", "grin", "none", "none", "brush", "none"),
    p: { vis: 84, cha: 52, ana: 55, eva: 30, org: 35, bui: 80, con: 62, sto: 50 }, strengths: ["Creativity", "Problem-solving", "Divergent thinking", "Adaptability", "Curiosity"], motivations: ["Variety", "Mastery", "Autonomy"], prefs: { comm: "async", decide: "room", feedback: "direct", rhythm: "focus" }, assessed: 5 },

  { id: "amara", name: "Amara Okafor", role: "Data analyst", team: "growth", avatar: A("hex", "#A3C49A", "focus", "none", "none", "square", "notebook", "none"),
    p: { vis: 42, cha: 66, ana: 92, eva: 84, org: 64, bui: 50, con: 40, sto: 38 }, strengths: ["Logical reasoning", "Attention to detail", "Systems thinking", "Critical thinking", "Curiosity"], motivations: ["Mastery", "Autonomy", "Impact"], prefs: { comm: "async", decide: "reflect", feedback: "direct", rhythm: "focus" }, assessed: 6 },
  { id: "daniel", name: "Daniel Park", role: "Growth engineer", team: "growth", avatar: A("pebble", "#E9D2AE", "focus", "smile", "bucket", "none", "compass", "satchel"),
    p: { vis: 55, cha: 88, ana: 70, eva: 66, org: 40, bui: 72, con: 35, sto: 48 }, strengths: ["Critical thinking", "Decision-making", "Problem-solving", "Logical reasoning", "Curiosity"], motivations: ["Impact", "Mastery", "Autonomy"], prefs: { comm: "live", decide: "room", feedback: "direct", rhythm: "bursts" }, assessed: 6 },
  { id: "tamar", name: "Tamar Azoulay", role: "Lifecycle marketer", team: "growth", avatar: A("blob", "#F4A98C", "happy", "smile", "none", "scarf", "camera", "none"),
    p: { vis: 66, cha: 40, ana: 48, eva: 38, org: 58, bui: 62, con: 78, sto: 86 }, strengths: ["Clear communication", "Collaboration", "Creativity", "Adaptability", "Empathy"], motivations: ["Recognition", "Belonging", "Impact"], prefs: { comm: "live", decide: "room", feedback: "gentle", rhythm: "bursts" }, assessed: 6 },
  { id: "ari", name: "Ari Klein", role: "Growth PM", team: "growth", avatar: A("star", "#5B8FD6", "dots", "grin", "cap", "none", "none", "backpack"),
    p: { vis: 70, cha: 58, ana: 60, eva: 45, org: 72, bui: 76, con: 50, sto: 64 }, strengths: ["Prioritization", "Decision-making", "Planning", "Leadership", "Adaptability"], motivations: ["Impact", "Recognition", "Variety"], prefs: { comm: "async", decide: "room", feedback: "direct", rhythm: "bursts" }, assessed: 6 },

  { id: "priya", name: "Priya Nair", role: "Site reliability engineer", team: "platform", avatar: A("hex", "#96BDF5", "dots", "none", "beanie", "glasses", "none", "none"),
    p: { vis: 35, cha: 60, ana: 86, eva: 90, org: 78, bui: 70, con: 42, sto: 30 }, strengths: ["Attention to detail", "Systems thinking", "Planning", "Logical reasoning", "Resource management"], motivations: ["Stability", "Mastery", "Autonomy"], prefs: { comm: "async", decide: "reflect", feedback: "direct", rhythm: "focus" }, assessed: 6 },
  { id: "eitan", name: "Eitan Levi", role: "Engineering manager", team: "platform", avatar: A("pebble", "#A3C49A", "happy", "smile", "none", "none", "notebook", "none"),
    p: { vis: 52, cha: 50, ana: 62, eva: 70, org: 88, bui: 74, con: 76, sto: 60 }, strengths: ["Planning", "Delegation", "Collaboration", "Prioritization", "Leadership"], motivations: ["Belonging", "Stability", "Purpose"], prefs: { comm: "live", decide: "reflect", feedback: "gentle", rhythm: "bursts" }, assessed: 6 },
  { id: "yuval", name: "Yuval Katz", role: "Backend engineer", team: "platform", avatar: A("cloud", "#5B8FD6", "sleepy", "none", "none", "headphones", "none", "none"),
    p: { vis: 40, cha: 46, ana: 80, eva: 76, org: 66, bui: 84, con: 36, sto: 28 }, strengths: ["Problem-solving", "Logical reasoning", "Attention to detail", "Systems thinking", "Adaptability"], motivations: ["Mastery", "Autonomy", "Stability"], prefs: { comm: "async", decide: "reflect", feedback: "direct", rhythm: "focus" }, assessed: 4 },
  { id: "leah", name: "Leah Mizrahi", role: "Security engineer", team: "platform", avatar: A("star", "#E9D2AE", "focus", "none", "none", "square", "compass", "none"),
    p: { vis: 38, cha: 74, ana: 78, eva: 92, org: 70, bui: 60, con: 34, sto: 40 }, strengths: ["Critical thinking", "Attention to detail", "Logical reasoning", "Planning", "Systems thinking"], motivations: ["Purpose", "Mastery", "Stability"], prefs: { comm: "async", decide: "reflect", feedback: "direct", rhythm: "focus" }, assessed: 6 },

  { id: "noa", name: "Noa Ben-David", role: "Customer success lead", team: "cx", avatar: A("blob", "#FFB638", "happy", "grin", "sprout", "none", "plant", "none"),
    p: { vis: 50, cha: 44, ana: 46, eva: 52, org: 70, bui: 66, con: 92, sto: 80 }, strengths: ["Collaboration", "Empathy", "Clear communication", "Prioritization", "Adaptability"], motivations: ["Belonging", "Purpose", "Impact"], prefs: { comm: "live", decide: "room", feedback: "gentle", rhythm: "bursts" }, assessed: 6 },
  { id: "lior", name: "Lior Shapira", role: "Support specialist", team: "cx", avatar: A("pebble", "#F4A98C", "dots", "smile", "beanie", "none", "none", "none"),
    p: { vis: 40, cha: 38, ana: 54, eva: 66, org: 76, bui: 70, con: 86, sto: 58 }, strengths: ["Prioritization", "Collaboration", "Attention to detail", "Adaptability", "Planning"], motivations: ["Stability", "Belonging", "Recognition"], prefs: { comm: "async", decide: "reflect", feedback: "gentle", rhythm: "bursts" }, assessed: 5 },
  { id: "eli", name: "Eli Rosen", role: "Solutions consultant", team: "cx", avatar: A("hex", "#B3ACEB", "wide", "smile", "cap", "none", "camera", "none"),
    p: { vis: 62, cha: 70, ana: 58, eva: 48, org: 50, bui: 64, con: 72, sto: 84 }, strengths: ["Clear communication", "Critical thinking", "Leadership", "Curiosity", "Adaptability"], motivations: ["Variety", "Recognition", "Impact"], prefs: { comm: "live", decide: "room", feedback: "direct", rhythm: "bursts" }, assessed: 6 },

  { id: "ruth", name: "Ruth Ben-Ami", role: "Research operations", team: null, avatar: A("cloud", "#A3C49A", "focus", "smile", "bucket", "glasses", "notebook", "none"),
    p: { vis: 48, cha: 82, ana: 80, eva: 78, org: 74, bui: 52, con: 50, sto: 46 }, strengths: ["Critical thinking", "Logical reasoning", "Attention to detail", "Planning", "Curiosity"], motivations: ["Purpose", "Mastery", "Autonomy"], prefs: { comm: "async", decide: "reflect", feedback: "direct", rhythm: "focus" }, assessed: 6 },
  { id: "gil", name: "Gil Cohen", role: "Finance partner", team: null, avatar: A("hex", "#E9D2AE", "dots", "none", "none", "square", "none", "satchel"),
    p: { vis: 36, cha: 62, ana: 88, eva: 86, org: 82, bui: 50, con: 40, sto: 36 }, strengths: ["Resource management", "Logical reasoning", "Attention to detail", "Planning", "Critical thinking"], motivations: ["Stability", "Mastery", "Recognition"], prefs: { comm: "async", decide: "reflect", feedback: "direct", rhythm: "focus" }, assessed: 6 },
];

export const TEAMS = [
  { id: "discovery", name: "Product Discovery", goal: "Find and shape the next product bets", members: ["maya", "omar", "sofia", "jonah", "me"] },
  { id: "growth", name: "Growth Squad", goal: "Grow activation and retention", members: ["amara", "daniel", "tamar", "ari"] },
  { id: "platform", name: "Platform Reliability", goal: "Keep the platform fast, safe and stable", members: ["priya", "eitan", "yuval", "leah"] },
  { id: "cx", name: "Customer Experience", goal: "Make every customer feel looked after", members: ["noa", "lior", "eli"] },
];

export const PROJECTS = [
  { id: "ai-onboarding", name: "AI onboarding assistant", objective: "Ship a first version of an AI helper that guides new customers through setup.", size: 5, want: ["vis", "ana", "eva", "sto"] },
  { id: "churn", name: "Reduce churn in Q3", objective: "Understand why customers leave and test three retention ideas.", size: 4, want: ["ana", "con", "bui"] },
  { id: "pricing", name: "New pricing model", objective: "Design and validate a simpler pricing model without losing revenue.", size: 4, want: ["ana", "eva", "cha", "sto"] },
  { id: "hackweek", name: "Innovation week", objective: "Explore bold ideas for a week and pitch the best one to leadership.", size: 5, want: ["vis", "cha", "bui", "sto"] },
];

// ---------- derive the current employee ("me") from game results ----------
export function meProfile(me) {
  const games = me?.games || {};
  const acc = {}, w = {};
  const skills = {};
  for (const r of Object.values(games)) {
    for (const [skill, v] of Object.entries(r.scores || {})) {
      skills[skill] = skills[skill] ? Math.round((skills[skill] + v) / 2) : v;
      for (const [k, wt] of Object.entries(SKILL_MAP[skill] || {})) { acc[k] = (acc[k] || 0) + v * wt; w[k] = (w[k] || 0) + wt; }
    }
  }
  const p = {};
  for (const k of PK) p[k] = w[k] ? Math.round(acc[k] / w[k]) : null;
  const strengths = Object.entries(skills).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([s]) => s);
  return {
    id: "me", name: me?.name || "Alex Rivera", role: me?.role || "Product researcher", team: "discovery", avatar: me?.avatar,
    p, strengths, motivations: me?.motivations || [], prefs: me?.prefs || {}, assessed: Object.keys(games).length, isMe: true, skills,
  };
}

export const styleOf = (person) => {
  const s = {};
  for (const [k, st] of Object.entries(STYLES)) { const v = st.from.map((x) => person.p[x]).filter((x) => x != null); s[k] = v.length ? v.reduce((a, b) => a + b, 0) / st.from.length : null; }
  const ranked = Object.entries(s).filter(([, v]) => v != null).sort((a, b) => b[1] - a[1]);
  return { primary: ranked[0]?.[0] || null, secondary: ranked[1]?.[0] || null, scores: s };
};
export const topPerspectives = (person, n = 2) => PK.filter((k) => person.p[k] != null).sort((a, b) => person.p[b] - person.p[a]).slice(0, n);
export const level = (v) => (v == null ? "Not yet observed" : v >= 80 ? "Strong" : v >= 65 ? "Clear" : v >= 50 ? "Some" : "Light");

// ---------- team analysis ----------
const STRONG = 68, GAP = 55;
export function analyze(members) {
  const cov = {}, strong = {}, who = {};
  for (const k of PK) {
    const vals = members.map((m) => ({ m, v: m.p[k] })).filter((x) => x.v != null);
    cov[k] = vals.length ? Math.max(...vals.map((x) => x.v)) : 0;
    who[k] = vals.filter((x) => x.v >= STRONG).sort((a, b) => b.v - a.v).map((x) => x.m);
    strong[k] = who[k].length;
  }
  const gaps = PK.filter((k) => cov[k] < GAP);
  const thin = PK.filter((k) => cov[k] >= GAP && strong[k] === 0);
  const overlapMin = members.length >= 4 ? 3 : 2;
  const overlaps = PK.filter((k) => strong[k] >= overlapMin);
  const covered = PK.filter((k) => strong[k] > 0).length;
  const styles = { big: 0, logic: 0, struct: 0, rel: 0 };
  members.forEach((m) => { const s = styleOf(m).primary; if (s) styles[s]++; });
  const styleCount = Object.values(styles).filter((x) => x > 0).length;
  const pending = members.filter((m) => (m.assessed || 0) < 3);
  return { cov, strong, who, gaps, thin, overlaps, covered, styles, styleCount, pending };
}

export function missingPerspectives(members, pool) {
  const a = analyze(members);
  const lacking = [...a.gaps, ...a.thin];
  const top = PK.filter((k) => a.strong[k] > 0).sort((x, y) => a.strong[y] - a.strong[x]).slice(0, 2);
  const ids = new Set(members.map((m) => m.id));
  return lacking.map((k) => {
    const cands = pool.filter((p) => !ids.has(p.id) && (p.p[k] || 0) >= 72).sort((x, y) => y.p[k] - x.p[k]).slice(0, 3);
    const lead = top.length ? `A team strong in ${top.map((t) => P[t].name.toLowerCase()).join(" and ")} perspectives` : "This team";
    return { k, severity: a.cov[k] < GAP ? "gap" : "thin", why: `${lead} might benefit from someone who ${P[k].does}.`, cands };
  });
}

// ---------- smart team builder ----------
function score(members, want, n) {
  const a = analyze(members);
  let s = 0;
  for (const k of PK) { const wt = want.includes(k) ? 2.2 : 1; s += wt * Math.min(a.cov[k], 92); }
  s += a.styleCount * 25;
  s -= a.overlaps.reduce((t, k) => t + (a.strong[k] - (n >= 4 ? 2 : 1)) * 18, 0);
  return s;
}
export function buildOptions({ size, want, must = [], exclude = [] }, people) {
  const pool = people.filter((p) => !exclude.includes(p.id) && (p.assessed || 0) >= 3);
  const mustP = must.map((id) => people.find((p) => p.id === id)).filter(Boolean);
  const greedy = (seedBias, banned = []) => {
    let team = [...mustP];
    while (team.length < size) {
      let best = null, bs = -Infinity;
      for (const c of pool) {
        if (team.includes(c) || banned.includes(c.id)) continue;
        const s = score([...team, c], want, size) + seedBias(c);
        if (s > bs) { bs = s; best = c; }
      }
      if (!best) break;
      team.push(best);
    }
    // local swap improvement
    for (let it = 0; it < 2; it++) for (let i = 0; i < team.length; i++) {
      if (must.includes(team[i].id)) continue;
      for (const c of pool) {
        if (team.includes(c) || banned.includes(c.id)) continue;
        const alt = team.slice(); alt[i] = c;
        if (score(alt, want, size) + seedBias(c) > score(team, want, size) + seedBias(team[i]) + 1) team = alt;
      }
    }
    return team;
  };
  const a = greedy(() => 0);
  const b = greedy((c) => want.reduce((t, k) => t + (c.p[k] || 0) * 0.6, 0), a.filter((m) => !must.includes(m.id)).slice(0, 1).map((m) => m.id));
  const teamsOf = new Set();
  const c = greedy((c) => { const t = c.team || "none"; return teamsOf.has(t) ? -40 : 20; }, [...a, ...b].filter((m) => !must.includes(m.id)).slice(0, 2).map((m) => m.id));
  const uniq = [];
  for (const [label, t, blurb] of [["Balanced mix", a, "Covers the widest range of perspectives with the least overlap."], ["Goal-focused", b, "Leans hardest into the qualities you asked for."], ["Fresh connections", c, "Brings together people who don't usually work together."]]) {
    const key = t.map((m) => m.id).sort().join();
    if (!uniq.some((u) => u.key === key) && t.length) uniq.push({ key, label, blurb, members: t });
  }
  return uniq.map((o) => ({ ...o, ...explain(o.members, want) }));
}
export function explain(members, want) {
  const a = analyze(members);
  const reasons = members.map((m) => {
    const tops = topPerspectives(m, 2);
    const hits = tops.filter((k) => want.includes(k));
    const unique = tops.filter((k) => a.who[k].length === 1 && a.who[k][0] === m);
    const nm = P[tops[0]].name.toLowerCase(); let why = `Brings ${/^[aeiou]/.test(nm) ? "an" : "a"} ${nm} perspective`;
    if (hits.length) why = `Covers what you asked for: ${hits.map((k) => P[k].name.toLowerCase()).join(" and ")}`;
    if (unique.length) why += `. The only strong ${P[unique[0]].name.toLowerCase()} in this group`;
    return { m, why };
  });
  const wantCovered = want.filter((k) => a.strong[k] > 0);
  const watch = [];
  a.overlaps.forEach((k) => watch.push(`${a.strong[k]} people lean ${P[k].name.toLowerCase()} — make room for other voices.`));
  [...a.gaps, ...a.thin].forEach((k) => watch.push(`No one strongly ${P[k].short.toLowerCase().replace(/^\w/, (c) => c)} — ${P[k].name} is light.`));
  const summary = `Covers ${a.covered} of 8 perspectives and ${a.styleCount} of 4 thinking styles${want.length ? `, including ${wantCovered.length} of ${want.length} qualities you asked for` : ""}.`;
  return { analysis: a, reasons, watch: watch.slice(0, 3), summary, wantCovered };
}

// ---------- simulator deltas ----------
export function compareTeams(before, after) {
  const A = analyze(before), B = analyze(after);
  const notes = [];
  for (const k of PK) {
    if (A.strong[k] === 0 && B.strong[k] > 0) notes.push({ tone: "good", text: `${P[k].name} perspective now covered` });
    if (A.strong[k] > 0 && B.strong[k] === 0) notes.push({ tone: "warn", text: `${P[k].name} perspective no longer covered` });
    const ov = after.length >= 4 ? 3 : 2;
    if (A.strong[k] < ov && B.strong[k] >= ov) notes.push({ tone: "warn", text: `More overlap in ${P[k].name.toLowerCase()} (${B.strong[k]} people)` });
  }
  if (B.styleCount > A.styleCount) notes.push({ tone: "good", text: `Thinking styles: ${A.styleCount} → ${B.styleCount} of 4` });
  if (B.styleCount < A.styleCount) notes.push({ tone: "warn", text: `Thinking styles: ${A.styleCount} → ${B.styleCount} of 4` });
  return { A, B, notes };
}

// ---------- collaboration guide ----------
const STYLE_TIPS = {
  "big|big": ["You'll spark off each other. Name one person to capture decisions so ideas turn into next steps.", "Before committing, invite a sceptical view from outside the pair."],
  "big|logic": ["One sees possibilities, the other asks for proof. Agree upfront what evidence would be 'enough' to move forward.", "Big-picture: bring one concrete example. Logical: say what would change your mind."],
  "big|struct": ["Ideas meet plans. Let ideas run for a set time, then switch to turning the best one into steps together.", "Big-picture: flag which details are open. Structured: protect space for exploring before locking the plan."],
  "big|rel": ["Energy and people meet. Check that new ideas include who's affected and how they'll hear about it.", "Use each other: one opens the vision, the other brings the team along."],
  "logic|logic": ["Rigorous pair. Set a decision deadline so analysis doesn't become the work.", "Ask a people-focused colleague how a decision will land."],
  "logic|struct": ["Reliable pair. Write down the plan and the assumptions behind it, then review both on a fixed rhythm.", "Leave room for a wild idea now and then — schedule it."],
  "logic|rel": ["Facts meet feelings. Share the data and the human impact side by side.", "Logical: soften critique with context. Relational: say directly what you need."],
  "struct|struct": ["Things get done. Step back regularly to ask whether you're still building the right thing.", "Invite a challenger before big milestones."],
  "struct|rel": ["Steady and warm. Agree on owners and dates, and on how you'll check in with people affected.", "Structured: share the 'why' behind deadlines. Relational: raise concerns early, not at the deadline."],
  "rel|rel": ["Great team climate. Make sure disagreements are said out loud rather than smoothed over.", "Bring in evidence or a risk check before big decisions."],
};
const PREF_TIPS = {
  comm: (a, b) => `${a.first} prefers ${a.prefs.comm === "async" ? "written updates" : "talking live"} and ${b.first} ${b.prefs.comm === "async" ? "written updates" : "talking live"}. Use a short written summary after live conversations so both are covered.`,
  decide: (a, b) => { const r = a.prefs.decide === "reflect" ? a : b, q = r === a ? b : a; return `${r.first} likes to reflect before deciding, ${q.first} decides in the room. Share options a day ahead and agree when the decision will be made.`; },
  feedback: (a, b) => { const d = a.prefs.feedback === "direct" ? a : b, g = d === a ? b : a; return `${d.first} gives direct feedback; ${g.first} prefers it thoughtful and private. ${d.first}: start with what's working. ${g.first}: ask for the one thing to change.`; },
  rhythm: (a, b) => { const f = a.prefs.rhythm === "focus" ? a : b, br = f === a ? b : a; return `${f.first} works best in long focus blocks, ${br.first} in collaborative bursts. Agree on two shared working windows and protect the rest.`; },
};
const first = (p) => (p.isMe ? "You" : p.name.split(" ")[0]);
export function pairGuide(x, y) {
  const a = { ...x, first: first(x) }, b = { ...y, first: first(y) };
  const sa = styleOf(a).primary, sb = styleOf(b).primary;
  const tips = [];
  if (sa && sb) { const key = [sa, sb].sort((m, n) => STYLE_KEYS.indexOf(m) - STYLE_KEYS.indexOf(n)).join("|"); tips.push(...(STYLE_TIPS[key] || [])); }
  for (const k of Object.keys(PREFS)) if (a.prefs?.[k] && b.prefs?.[k] && a.prefs[k] !== b.prefs[k]) tips.push(PREF_TIPS[k](a, b));
  const ta = topPerspectives(a, 1)[0], tb = topPerspectives(b, 1)[0];
  const leverage = ta && tb && ta !== tb ? `${a.first} brings the ${P[ta].name.toLowerCase()} view, ${b.first} the ${P[tb].name.toLowerCase()} view. Ask each other for it on purpose.` : ta && tb ? `You share a ${P[ta].name.toLowerCase()} lean. Together, invite someone who sees it differently.` : null;
  return { sa, sb, tips: tips.slice(0, 4), leverage };
}
export const STYLE_GUIDE = {
  big: { when: "Working with big-picture thinkers", do: ["Start with the why and the possibility", "Give room to explore before narrowing", "Help capture ideas as next steps"], avoid: "Opening with constraints and details" },
  logic: { when: "Working with logical thinkers", do: ["Bring evidence and your reasoning", "Expect good questions — they're care, not doubt", "Be clear about what's assumption and what's fact"], avoid: "Asking for a decision without the data" },
  struct: { when: "Working with structured thinkers", do: ["Share timelines, owners and next steps", "Give notice before changing plans", "Agree what 'done' looks like"], avoid: "Last-minute changes without context" },
  rel: { when: "Working with relational thinkers", do: ["Ask how people will be affected", "Make space for everyone to speak", "Acknowledge effort, not only results"], avoid: "Skipping the human side to save time" },
};
