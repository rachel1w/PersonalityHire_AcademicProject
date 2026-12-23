export const GAMES = [
  {
    id: "think-box", n: "01", title: "Think Outside the Box", category: "Problem-solving",
    short: "Get across the gap to the flag. There's more than one way — find as many as you can.",
    long: "You get a handful of everyday objects and one goal: reach the flag on the floating island. Combine objects, test ideas, and discover different routes. There's no single right answer.",
    skills: ["Creativity", "Problem-solving", "Cognitive flexibility"], duration: "60–90 sec", seconds: 75, badge: "problem-solver",
    how: ["Pick one or two objects from your kit.", "Press Try it to see what happens.", "Every new working route counts. Unusual ideas are welcome."],
  },
  {
    id: "change-plans", n: "02", title: "Change of Plans", category: "Adaptability",
    short: "Run a small café while the day keeps surprising you.",
    long: "Customers keep arriving and your two baristas can only do so much. Then the day changes: an ingredient runs out, someone has to leave, a big order lands. Adjust as you go.",
    skills: ["Adaptability", "Prioritization", "Decision-making"], duration: "90–120 sec", seconds: 95, badge: "adaptable-mind",
    how: ["Tap an order, then a free barista, to start it.", "Watch each customer's patience.", "When something changes, choose how to respond."],
  },
  {
    id: "missing-piece", n: "03", title: "The Missing Piece", category: "Attention to detail",
    short: "The lighthouse went dark last night. Find out why.",
    long: "A short mystery with clues, evidence and a few distractions. Decide what to look into, connect what matters, and reach a conclusion you can explain.",
    skills: ["Critical thinking", "Curiosity", "Attention to detail", "Logical reasoning"], duration: "90 sec", seconds: 90, badge: "detail-detective",
    how: ["Tap a clue card to investigate it.", "Select two clues to link them if they fit together.", "When you're ready, choose your explanation."],
  },
  {
    id: "build-island", n: "04", title: "Build Your Island", category: "Strategic thinking",
    short: "A small island, a limited budget, and residents who all need something different.",
    long: "Place homes, farms, wells, workshops and parks over four seasons. Residents need food, water, homes, work and joy. Neighbours matter, money is tight, and every choice is a trade-off.",
    skills: ["Strategic thinking", "Planning", "Resource management", "Systems thinking"], duration: "2–3 min", seconds: 180, badge: "strategic-thinker",
    how: ["Pick a building, then tap an empty tile.", "End the season to collect income and grow.", "Balance every need. Some buildings help their neighbours."],
  },
  {
    id: "better-together", n: "05", title: "Better Together", category: "Collaboration",
    short: "Lead a five-person expedition. Everyone brings something different.",
    long: "Each traveller has strengths, limits and needs. Assign them to roles, set off, and adjust when the trail changes. The summit is a team result.",
    skills: ["Collaboration", "Delegation", "Leadership", "Awareness of strengths"], duration: "2 min", seconds: 120, badge: "collaborator",
    how: ["Read each traveller's card.", "Assign them to a role for the next stage of the trail.", "Check in between stages. Energy and needs change."],
  },
  {
    id: "make-connection", n: "06", title: "Make a Connection", category: "Creativity",
    short: "Eight unrelated objects. How many connections can you draw between them?",
    long: "Link objects into a night-sky constellation. For each link, say what connects them: a shared trait, a new invention, or an unexpected use.",
    skills: ["Associative thinking", "Originality", "Creativity", "Divergent thinking"], duration: "60–90 sec", seconds: 80, badge: "creative-explorer",
    how: ["Tap two stars to link their objects.", "Name the connection and choose what kind it is.", "Aim for variety. Every link lights up the sky."],
  },
];
export const COMING_SOON = [
  { id: "say-it-simply", title: "Say It Simply", category: "Communication", short: "Explain a tricky idea to three very different listeners.", duration: "90 sec", badge: "clear-communicator" },
];
export const CATEGORIES = ["All", "Problem-solving", "Adaptability", "Creativity", "Collaboration", "Decision-making", "Communication", "Strategic thinking", "Attention to detail"];
// games that also count for categories beyond their primary one
export const ALSO = { "change-plans": ["Decision-making"], "missing-piece": ["Problem-solving"], "build-island": ["Decision-making"], "make-connection": [], "think-box": ["Creativity"], "better-together": ["Communication"] };

export const BADGES = [
  { id: "problem-solver", name: "The Problem Solver", represents: "Working through obstacles by testing ideas and finding routes that work.", earn: "Complete Think Outside the Box and find at least one working route.", from: ["think-box"] },
  { id: "strategic-thinker", name: "The Strategic Thinker", represents: "Planning ahead, weighing trade-offs and using a system's connections.", earn: "Complete Build Your Island with a community that holds steady.", from: ["build-island"] },
  { id: "creative-explorer", name: "The Creative Explorer", represents: "Making original connections and seeing more than one use in things.", earn: "Complete Make a Connection with four or more links.", from: ["make-connection"] },
  { id: "collaborator", name: "The Collaborator", represents: "Matching people to roles and paying attention to the team's needs.", earn: "Complete Better Together and reach the summit.", from: ["better-together"] },
  { id: "adaptable-mind", name: "The Adaptable Mind", represents: "Adjusting plans when circumstances change.", earn: "Complete Change of Plans and respond to every surprise.", from: ["change-plans"] },
  { id: "detail-detective", name: "The Detail Detective", represents: "Separating meaningful clues from noise and connecting evidence.", earn: "Complete The Missing Piece and connect at least two clues.", from: ["missing-piece"] },
  { id: "decision-maker", name: "The Decision Maker", represents: "Committing to choices under time pressure and with incomplete information.", earn: "Complete both Change of Plans and The Missing Piece.", from: ["change-plans", "missing-piece"] },
  { id: "clear-communicator", name: "The Clear Communicator", represents: "Adapting a message so different people understand it.", earn: "Unlocks with the upcoming Say It Simply challenge.", from: ["say-it-simply"] },
];

export const REFLECT = [
  { key: "feel", q: "What feels most like you?", opts: [["explore", "Exploring something unfamiliar"], ["solve", "Finding a solution to a challenge"], ["create", "Creating something original"], ["connect", "Connecting with other people"]] },
  { key: "env", q: "Which environment inspires you most?", opts: [["mountains", "Open mountains"], ["forest", "A quiet forest"], ["city", "A vibrant city"], ["island", "An unexplored island"]] },
  { key: "approach", q: "How do you usually approach a new challenge?", opts: [["plan", "I plan before I begin"], ["experiment", "I experiment and learn along the way"], ["ask", "I ask others for their perspective"], ["curious", "I follow my curiosity"]] },
];
const REC = { explore: "missing-piece", solve: "think-box", create: "make-connection", connect: "better-together", plan: "build-island", experiment: "think-box", ask: "better-together", curious: "missing-piece" };
const WHY = { explore: "you enjoy exploring the unfamiliar", solve: "you like finding solutions", create: "you like creating original things", connect: "you value connecting with people", plan: "you like to plan first", experiment: "you learn by experimenting", ask: "you seek other perspectives", curious: "you follow your curiosity" };
export function recommendations(answers = {}, games = {}) {
  const out = [];
  for (const k of ["feel", "approach"]) {
    const v = answers[k]; if (!v) continue;
    const id = REC[v];
    if (!out.find((o) => o.id === id)) out.push({ id, why: `Because ${WHY[v]}` });
  }
  for (const g of GAMES) if (!out.find((o) => o.id === g.id)) out.push({ id: g.id, why: g.category });
  return out.sort((a, b) => (games[a.id] ? 1 : 0) - (games[b.id] ? 1 : 0));
}
export const SELF_LABEL = { explore: "Drawn to the unfamiliar", solve: "Enjoys solving challenges", create: "Likes making original things", connect: "Energised by people", mountains: "Inspired by open mountains", forest: "Inspired by quiet forests", city: "Inspired by vibrant cities", island: "Inspired by unexplored islands", plan: "Plans before beginning", experiment: "Learns by experimenting", ask: "Seeks other perspectives", curious: "Follows curiosity" };

export const STAGES = ["Student", "Recent graduate", "Early career (0–3 yrs)", "Experienced, exploring a change"];
export const INTERESTS = ["Design", "Product", "Engineering", "Data", "Marketing", "Operations", "People & HR", "Finance", "Research", "Education", "Sustainability", "Healthcare"];

export const DEMO_PROFILE = {
  headline: "Recent graduate · curious about product, research and people",
  about: "I like turning messy problems into things people can use. Most of my best work starts with a question I can't stop thinking about.",
  location: "",
  education: [{ id: "e1", title: "B.A., Behavioral Science & Design", org: "University", years: "2022 – 2026" }],
  experience: [{ id: "x1", title: "Design intern", org: "Small product studio", years: "Summer 2025" }, { id: "x2", title: "Team lead, campus volunteer program", org: "Student union", years: "2024 – present" }],
  links: [{ id: "l1", label: "Portfolio", url: "https://example.com/portfolio" }],
};

export function skillTotals(games) {
  const t = {};
  for (const [id, g] of Object.entries(games || {})) {
    if (!g?.last?.scores) continue;
    for (const [k, v] of Object.entries(g.last.scores)) { t[k] = t[k] || { sum: 0, n: 0, from: [] }; t[k].sum += v; t[k].n++; t[k].from.push(id); }
  }
  return Object.entries(t).map(([k, v]) => ({ skill: k, score: Math.round(v.sum / v.n), from: v.from })).sort((a, b) => b.score - a.score);
}
export const gameById = (id) => GAMES.find((g) => g.id === id) || COMING_SOON.find((g) => g.id === id);
export const badgeById = (id) => BADGES.find((b) => b.id === id);

// ---------- company challenges ----------
export const VALUE_OPTIONS = ["Customer first", "Ownership", "Curiosity", "Teamwork", "Inclusion", "Craft & quality", "Speed", "Growth mindset", "Sustainability", "Integrity", "Resilience", "Clear communication"];
export const CO_COLORS = ["#24649B", "#182C4D", "#2E7D6B", "#B5562E", "#6A4FB3", "#C98A12"];
export const SAMPLE_CO = [
  { id: "lumen-ship", company: { name: "Lumen Labs", industry: "Cloud software", color: "#24649B" }, base: "better-together", title: "Ship It Together", role: "Associate Product Manager",
    scenario: "Your squad has three days to ship a feature. Engineers, a designer and a researcher each bring different strengths — and some of them need support along the way. Assign the work and keep the team healthy all the way to launch.", values: ["Teamwork", "Inclusion", "Growth mindset"], sample: true },
  { id: "harbor-rush", company: { name: "Harbor Coffee Co.", industry: "Hospitality", color: "#B5562E" }, base: "change-plans", title: "The Monday Rush", role: "Shift Lead",
    scenario: "It's opening week at our new harbourfront branch. Commuters want speed, regulars want their usual, and the day won't go to plan. Show us how you keep guests happy when things change.", values: ["Customer first", "Ownership", "Resilience"], sample: true },
  { id: "fieldwork-remix", company: { name: "Fieldwork Studio", industry: "Design agency", color: "#2E7D6B" }, base: "make-connection", title: "Brief Remix", role: "Junior Designer",
    scenario: "A client dropped off eight random props for a campaign shoot and asked for “something nobody's seen before”. Connect them into concepts our creative team could build on.", values: ["Curiosity", "Craft & quality"], sample: true },
  { id: "northstar-grid", company: { name: "Northstar Energy", industry: "Renewable energy", color: "#6A4FB3" }, base: "build-island", title: "Grid of Tomorrow", role: "Graduate Analyst",
    scenario: "A small island community is moving to clean energy on a tight budget. Plan what to build, season by season, so every household is looked after.", values: ["Sustainability", "Integrity", "Ownership"], sample: true },
];
