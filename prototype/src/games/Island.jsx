import React, { useMemo, useState } from "react";
import { GameShell, useCountdown, Bar } from "../ui.jsx";
import { NAVY } from "../avatar.jsx";
import { Icon } from "../art.jsx";

const MASK = ["011110", "111111", "111111", "111110", "011100"];
const COLS = 6;
const B = {
  home: { label: "Home", cost: 10, note: "Houses 4 residents", c: "#FAF3EB" },
  farm: { label: "Farm", cost: 8, note: "Food +5 · +2 next to a well", c: "#E9D2AE" },
  well: { label: "Well", cost: 5, note: "Water +6", c: "#DCE9FC" },
  workshop: { label: "Workshop", cost: 14, note: "4 jobs · +5 coins each season", c: "#F3E2C8" },
  park: { label: "Park", cost: 6, note: "Joy +3 · +1 per neighbouring home", c: "#CFE3C4" },
};
const NEEDS = [["housing", "Homes"], ["food", "Food"], ["water", "Water"], ["jobs", "Work"], ["joy", "Joy"]];

const neighbours = (i) => { const r = Math.floor(i / COLS), c = i % COLS; return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([y, x]) => y >= 0 && y < 5 && x >= 0 && x < COLS).map(([y, x]) => y * COLS + x); };
function compute(grid, pop) {
  const s = { housing: 0, food: 0, water: 0, jobs: 0, joy: 0, income: 0, adj: 0 };
  grid.forEach((b, i) => {
    if (!b) return;
    const nb = neighbours(i).map((j) => grid[j]);
    if (b === "home") s.housing += 4;
    if (b === "farm") { s.food += 5; if (nb.includes("well")) { s.food += 2; s.adj++; } }
    if (b === "well") s.water += 6;
    if (b === "workshop") { s.jobs += 4; s.income += 5; }
    if (b === "park") { const h = nb.filter((x) => x === "home").length; s.joy += 3 + h; s.adj += h; }
  });
  const d = { housing: pop, food: pop, water: pop, jobs: Math.ceil(pop / 2), joy: Math.ceil(pop / 2) };
  return { s, d };
}

function Building({ type }) {
  const st = { stroke: NAVY, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" };
  const g = {
    home: <g {...st}><rect x="12" y="24" width="24" height="18" rx="3" fill="#FAF3EB" /><path d="M8 26 24 11l16 15Z" fill="#24649B" /><rect x="21" y="32" width="7" height="10" rx="2" fill="#FFB638" /></g>,
    farm: <g {...st}><path d="M6 38c6-8 30-8 36 0" fill="#E9D2AE" /><path d="M10 34c4-4 8-4 12 0M22 34c4-4 8-4 12 0" fill="none" stroke="#7FA77A" strokeWidth="3.5" /><path d="M24 30V16" /><path d="M24 20c-6-6-6-10 0-12 6 2 6 6 0 12Z" fill="#FFB638" /></g>,
    well: <g {...st}><ellipse cx="24" cy="34" rx="13" ry="6" fill="#96BDF5" /><path d="M11 34v-6h26v6" fill="#E9D2AE" /><path d="M13 28V14h22v14M10 14h28" fill="none" /><path d="M24 14v8" /></g>,
    workshop: <g {...st}><rect x="9" y="20" width="30" height="22" rx="3" fill="#F3E2C8" /><path d="M9 20l8-8v8l8-8v8l8-8v8" fill="#FFB638" /><circle cx="24" cy="31" r="5" fill="#24649B" /></g>,
    park: <g {...st}><circle cx="18" cy="22" r="9" fill="#7FA77A" /><circle cx="31" cy="26" r="7" fill="#9DBF8E" /><path d="M18 31v9M31 33v7M8 42h32" /></g>,
  }[type];
  return <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">{g}</svg>;
}

export default function Island({ game, avatar, onComplete, onExit }) {
  const [phase, setPhase] = useState("intro");
  const [paused, setPaused] = useState(false);
  const [grid, setGrid] = useState(Array(30).fill(null));
  const [tool, setTool] = useState("home");
  const [coins, setCoins] = useState(50);
  const [pop, setPop] = useState(4);
  const [season, setSeason] = useState(1);
  const [report, setReport] = useState(null);
  const [hist, setHist] = useState([]);
  const [demos, setDemos] = useState(0);
  const [spent, setSpent] = useState(0);
  const [say, setSay] = useState("Four residents just arrived. What do they need first?");
  const { s, d } = useMemo(() => compute(grid, pop), [grid, pop]);
  const finishNow = () => setPhase("done");
  const [left] = useCountdown(game.seconds, phase === "play" && !paused, () => { setSay("Time's up — the island settles here."); finishNow(); });

  const place = (i) => {
    if (MASK[Math.floor(i / COLS)][i % COLS] !== "1") return;
    if (tool === "clear") {
      if (!grid[i]) return;
      const refund = Math.floor(B[grid[i]].cost / 2);
      setCoins((c) => c + refund); setDemos((x) => x + 1);
      setGrid((g) => g.map((v, j) => (j === i ? null : v))); setSay(`Cleared. ${refund} coins back.`); return;
    }
    if (grid[i]) { setSay("That spot's taken. Use Clear to rethink it."); return; }
    const cost = B[tool].cost;
    if (coins < cost) { setSay(`Not enough coins for a ${B[tool].label.toLowerCase()}. End the season to earn more.`); return; }
    const ng = grid.map((v, j) => (j === i ? tool : v));
    setGrid(ng); setCoins((c) => c - cost); setSpent((x) => x + cost);
    const nb = neighbours(i).map((j) => ng[j]);
    if (tool === "farm" && nb.includes("well")) setSay("Nice — the well waters the farm. Bonus food!");
    else if (tool === "park" && nb.includes("home")) setSay("Neighbours love a park next door.");
    else if (tool === "well" && nb.includes("farm")) setSay("That well also boosts the farm next to it.");
    else setSay(`${B[tool].label} placed.`);
  };

  const endSeason = () => {
    const ratios = NEEDS.map(([k]) => Math.min(1.5, s[k] / Math.max(1, d[k])));
    const allMet = ratios.every((r) => r >= 1), anyLow = ratios.some((r) => r < 0.7);
    const growth = allMet ? 4 : anyLow ? -1 : 2;
    const income = 8 + s.income + pop;
    const unmet = NEEDS.filter(([k]) => s[k] < d[k]).map(([, l]) => l.toLowerCase());
    const rep = { season, growth, income, allMet, unmet, ratios };
    setHist((h) => [...h, rep]);
    setReport(rep);
    setPop((p) => Math.max(2, p + growth)); setCoins((c) => c + income);
    setSay(allMet ? "Everyone's needs were met. The island is growing!" : `Residents are asking for more ${unmet.join(", ")}.`);
    if (season >= 4) setTimeout(() => setPhase("done"), 1200);
    else setSeason((x) => x + 1);
  };

  const result = () => {
    const H = hist.length ? hist : [{ ratios: NEEDS.map(([k]) => Math.min(1.5, s[k] / Math.max(1, d[k]))), allMet: false, growth: 0 }];
    const met = H.filter((h) => h.allMet).length;
    const avgMin = H.reduce((a, h) => a + Math.min(...h.ratios), 0) / H.length;
    const builds = grid.filter(Boolean).length;
    const kinds = new Set(grid.filter(Boolean)).size;
    const strategic = Math.min(96, Math.round(40 + avgMin * 32 + Math.max(0, pop - 4) * 2));
    const planning = Math.min(95, Math.round(42 + met * 11 + (hist.length >= 4 ? 6 : 0)));
    const resource = Math.min(94, Math.round(44 + met * 7 + (coins <= 30 ? 8 : 2) + (demos <= 2 ? 6 : 0) + Math.min(builds, 10)));
    const systems = Math.min(96, Math.round(40 + s.adj * 7 + kinds * 4 + (avgMin >= 0.9 ? 8 : 0)));
    const obs = [];
    obs.push(`Your island grew from 4 to ${pop} residents over ${hist.length} season${hist.length === 1 ? "" : "s"}.`);
    if (met >= 2) obs.push(`In ${met} season${met > 1 ? "s" : ""}, every resident need was covered at once.`);
    else obs.push("You worked to balance several needs at once, with some trade-offs along the way.");
    if (s.adj >= 2) obs.push(`You placed buildings to help each other, earning ${s.adj} neighbour bonuses.`);
    else obs.push("You built each need separately; placement bonuses were left for another time.");
    if (demos) obs.push(`You revised your plan ${demos} time${demos > 1 ? "s" : ""} by clearing and rebuilding.`);
    if (kinds >= 5) obs.push("You used every type of building rather than over-investing in one.");
    return {
      score: Math.round((strategic + planning + resource + systems) / 4),
      scores: { "Strategic thinking": strategic, Planning: planning, "Resource management": resource, "Systems thinking": systems },
      metrics: { seasons: hist.length, pop, met, adj: s.adj, demos },
      headline: met >= 2 ? "You kept a whole community in balance, not just one number." : "You made trade-offs between competing needs as the island grew.",
      observations: obs.slice(0, 5),
      stats: [[pop, "residents"], [`${met}/${Math.max(1, hist.length)}`, "seasons fully met"], [s.adj, "neighbour bonuses"]],
    };
  };

  return (
    <GameShell game={game} avatar={avatar} phase={phase} paused={paused} onPause={() => setPaused((p) => !p)} onStart={() => setPhase("play")} onExit={onExit}
      progress={(hist.length) / 4} progressLabel={`Season ${Math.min(season, 4)}/4`} timeLeft={left} say={say}
      completeText={`A community of ${pop} is calling your island home.`} onSeeResults={() => onComplete(result())}>
      <div className="isl">
        <div className="isl-map">
          <div className="isl-grid" style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0,1fr))` }}>
            {grid.map((b, i) => {
              const land = MASK[Math.floor(i / COLS)][i % COLS] === "1";
              return <button key={i} className={`tile ${land ? "land" : "water"} ${b ? "built" : ""}`} disabled={!land} onClick={() => place(i)} aria-label={land ? (b ? `${B[b].label}. ${tool === "clear" ? "Clear it" : "Occupied"}` : `Empty land. Place ${tool === "clear" ? "nothing" : B[tool].label}`) : "Water"} style={b ? { background: B[b].c } : null}>{b && <Building type={b} />}</button>;
            })}
          </div>
        </div>
        <div className="isl-side">
          <div className="row between"><div><span className="eyebrow">Season {Math.min(season, 4)} of 4</span><h3>{pop} residents</h3></div><div className="coins"><span className="coin" />{coins}</div></div>
          <div className="needs">
            {NEEDS.map(([k, l]) => { const r = s[k] / Math.max(1, d[k]); return (
              <div key={k} className="need"><span className="small" style={{ fontWeight: 700 }}>{l}</span><Bar value={Math.min(1, r)} tone={r >= 1 ? "blue" : ""} label={`${l} ${s[k]} of ${d[k]}`} /><span className={`tiny ${r >= 1 ? "" : "warn"}`}>{s[k]}/{d[k]}</span></div>
            ); })}
          </div>
          <div className="palette">
            {Object.entries(B).map(([k, v]) => (
              <button key={k} className="pal" aria-pressed={tool === k} onClick={() => setTool(k)} disabled={coins < v.cost && tool !== k}>
                <span className="pal-ico"><Building type={k} /></span><span><strong className="small">{v.label}</strong><span className="tiny muted" style={{ display: "block" }}>{v.note}</span></span><span className="pal-cost"><span className="coin sm" />{v.cost}</span>
              </button>
            ))}
            <button className="pal" aria-pressed={tool === "clear"} onClick={() => setTool("clear")}><span className="pal-ico" style={{ display: "grid", placeItems: "center" }}><Icon n="reset" /></span><span><strong className="small">Clear</strong><span className="tiny muted" style={{ display: "block" }}>Remove a building · half refund</span></span></button>
          </div>
          {report && <div className="report fade-up" key={report.season}><strong className="small">Season {report.season} report</strong><p className="tiny muted">{report.allMet ? `All needs met: +${report.growth} residents.` : report.growth < 0 ? "A resident moved away." : `+${report.growth} residents.`} +{report.income} coins earned.</p></div>}
          <button className="btn btn-primary" style={{ width: "100%" }} onClick={endSeason} disabled={phase !== "play" || hist.length >= 4}>{season >= 4 && hist.length < 4 ? "Finish final season" : "End season"} <Icon n="arrow" /></button>
        </div>
      </div>
    </GameShell>
  );
}
