import React, { useEffect, useRef, useState } from "react";
import { GameShell, useCountdown, Modal } from "../ui.jsx";
import { Avatar, CREW, NAVY } from "../avatar.jsx";
import { Icon } from "../art.jsx";

const MENU = {
  espresso: { label: "Espresso", t: 2, milk: false, c: "#6B4A2F" },
  latte: { label: "Latte", t: 3, milk: true, c: "#E9D2AE" },
  cappuccino: { label: "Cappuccino", t: 3, milk: true, c: "#F3E2C8" },
  tea: { label: "Tea", t: 2, milk: false, c: "#9DBF8E" },
  croissant: { label: "Croissant", t: 2, milk: false, c: "#FFB638" },
};
const NAMES = ["Dana", "Omer", "Lia", "Ben", "Maya", "Tom", "Noa", "Eli", "Ruth", "Gil", "Shir", "Yoni", "Ava", "Sam", "Ido", "Tal"];
const EVENTS = [
  { at: 18, id: "milk", title: "The milk ran out", text: "The morning delivery is late and the fridge is empty. Lattes and cappuccinos are on half the menu.",
    opts: [["oat", "Offer oat milk instead", "Milk drinks continue. Some customers may decline."], ["restock", "Send Noa to the shop", "One barista away for 10 seconds, then milk is back."], ["drop", "Pause milk drinks", "Simpler orders for now. Waiting milk orders will need a swap."]] },
  { at: 44, id: "staff", title: "Sam has to leave early", text: "A family matter came up. You'll have one barista for the rest of the shift.",
    opts: [["simplify", "Simplify the menu", "Quick items only from now on."], ["patience", "Let customers know", "Everyone waiting gets a bit more patience."], ["push", "Keep going as is", "Same menu, one barista."]] },
  { at: 66, id: "big", title: "A big order just came in", text: "An office upstairs wants six drinks for a meeting in ten minutes. It's worth a lot.",
    opts: [["now", "Take it as one big order", "High value, ties up your barista for a while."], ["split", "Split it into batches", "Three smaller orders you can fit between regulars."], ["decline", "Politely decline", "Keep serving the people already here."]] },
];
let oid = 0;
const mkOrder = (opts = {}) => {
  const pool = Object.keys(MENU).filter((k) => !(opts.noMilk && MENU[k].milk) && !(opts.simple && MENU[k].t > 2));
  const n = Math.random() < 0.35 ? 2 : 1;
  const items = Array.from({ length: n }).map(() => pool[Math.floor(Math.random() * pool.length)]);
  const patience = (opts.patience || 24) + Math.round(Math.random() * 6);
  return { id: ++oid, name: NAMES[oid % NAMES.length], items, patience, max: patience, value: items.length * 4, ...opts.extra };
};

export default function Cafe({ game, avatar, onComplete, onExit }) {
  const [phase, setPhase] = useState("intro");
  const [paused, setPaused] = useState(false);
  const [orders, setOrders] = useState([]);
  const [baristas, setBaristas] = useState([{ id: "noa", name: "Noa", a: CREW[3], order: null, prog: 0, away: 0, gone: false }, { id: "sam", name: "Sam", a: CREW[4], order: null, prog: 0, away: 0, gone: false }]);
  const [stats, setStats] = useState({ served: 0, lost: 0, earned: 0, declined: 0 });
  const [flags, setFlags] = useState({ milk: true, oat: false, simple: false, noMilk: false });
  const [event, setEvent] = useState(null);
  const [say, setSay] = useState("Tap an order to hand it to a free barista.");
  const [selected, setSelected] = useState(null);
  const log = useRef({ assigns: 0, urgentPicks: 0, decisions: [], eventShownAt: 0, servedBefore: 0, servedAfter: 0 });
  const elapsed = useRef(0);
  const nextSpawn = useRef(2);
  const evIdx = useRef(0);
  const st = useRef({}); st.current = { orders, baristas, flags };

  const running = phase === "play" && !paused && !event;
  const finish = () => setPhase("done");
  const [left] = useCountdown(game.seconds, running, finish);

  // simulation tick
  useEffect(() => {
    if (!running) return;
    const T = 0.25;
    const t = setInterval(() => {
      elapsed.current += T;
      const e = elapsed.current;
      // events
      const ev = EVENTS[evIdx.current];
      if (ev && e >= ev.at) { evIdx.current++; log.current.eventShownAt = Date.now(); setEvent(ev); return; }
      // spawn
      if (e >= nextSpawn.current) {
        const { flags: f } = st.current;
        setOrders((o) => (o.length >= 6 ? o : [...o, mkOrder({ noMilk: f.noMilk || (!f.milk && !f.oat), simple: f.simple, patience: f.patienceBoost ? 30 : 24 })]));
        nextSpawn.current = e + Math.max(3.2, 6 - e / 30) + Math.random() * 1.5;
      }
      // patience
      const cur = st.current;
      let lost = 0;
      const keep = [];
      for (const o of cur.orders) { const p = o.patience - T; if (p <= 0) lost++; else keep.push({ ...o, patience: p }); }
      setOrders((os) => os.filter((o) => keep.find((k) => k.id === o.id) || !cur.orders.find((c) => c.id === o.id)).map((o) => keep.find((k) => k.id === o.id) || o));
      if (lost) setSay(lost > 1 ? "A few customers gave up waiting." : "One customer couldn't wait any longer. It happens.");
      // baristas
      let served = 0, earned = 0, milkBack = false;
      const nb = cur.baristas.map((b) => {
        if (b.gone) return b;
        if (b.away > 0) { const away = b.away - T; if (away <= 0) milkBack = true; return { ...b, away: Math.max(0, away) }; }
        if (!b.order) return b;
        const total = b.order.items.reduce((s, i) => s + MENU[i].t, 0);
        const prog = b.prog + T / total;
        if (prog >= 1) { served++; earned += b.order.value; if (evIdx.current >= 2) log.current.servedAfter++; else log.current.servedBefore++; return { ...b, order: null, prog: 0 }; }
        return { ...b, prog };
      });
      setBaristas(nb);
      if (served || lost) setStats((s) => ({ ...s, served: s.served + served, earned: s.earned + earned, lost: s.lost + lost }));
      if (milkBack) { setFlags((f) => ({ ...f, milk: true })); setSay("Noa's back with milk. Full menu again!"); }
    }, 250);
    return () => clearInterval(t);
  }, [running]);

  const blocked = (o) => o.items.some((i) => MENU[i].milk) && !flags.milk && !flags.oat;
  const assign = (order, bid) => {
    const free = baristas.filter((b) => !b.gone && !b.order && b.away <= 0);
    const target = bid ? free.find((b) => b.id === bid) : free[0];
    if (!target) { setSay("Both hands are full. Pick the next order when someone's free."); setSelected(order.id); return; }
    if (blocked(order)) { setSay("No milk right now — that order can't be made yet."); return; }
    if (flags.oat && order.items.some((i) => MENU[i].milk) && Math.random() < 0.3) {
      setOrders((os) => os.filter((o) => o.id !== order.id)); setStats((s) => ({ ...s, declined: s.declined + 1 }));
      setSay(`${order.name} preferred to skip oat milk today. Fair enough.`); return;
    }
    const mostUrgent = [...orders].filter((o) => !blocked(o)).sort((a, b) => a.patience - b.patience)[0];
    log.current.assigns++; if (mostUrgent && mostUrgent.id === order.id) log.current.urgentPicks++;
    setOrders((os) => os.filter((o) => o.id !== order.id));
    setBaristas((bs) => bs.map((b) => (b.id === target.id ? { ...b, order, prog: 0 } : b)));
    setSelected(null);
    if (order.big) setSay("Big order underway. Keep an eye on the queue!");
  };

  const choose = (ev, opt) => {
    log.current.decisions.push({ ev: ev.id, opt, ms: Date.now() - log.current.eventShownAt });
    if (ev.id === "milk") {
      if (opt === "oat") { setFlags((f) => ({ ...f, milk: false, oat: true })); setSay("Oat milk it is. Let's see who's up for it."); }
      if (opt === "restock") { setFlags((f) => ({ ...f, milk: false })); setBaristas((bs) => bs.map((b) => (b.id === "noa" ? { ...b, away: 10, order: null, prog: 0 } : b))); const noa = baristas.find((b) => b.id === "noa"); if (noa.order) setOrders((o) => [noa.order, ...o]); setSay("Noa's off to the shop. Sam's holding the counter."); }
      if (opt === "drop") { setFlags((f) => ({ ...f, milk: false, noMilk: true })); setSay("Milk drinks paused. Simpler orders for now."); }
    }
    if (ev.id === "staff") {
      const sam = baristas.find((b) => b.id === "sam");
      if (sam.order) setOrders((o) => [sam.order, ...o]);
      setBaristas((bs) => bs.map((b) => (b.id === "sam" ? { ...b, gone: true, order: null, prog: 0 } : b)));
      if (opt === "simplify") { setFlags((f) => ({ ...f, simple: true })); setSay("Quick menu from now on. Lean and steady."); }
      if (opt === "patience") { setFlags((f) => ({ ...f, patienceBoost: true })); setOrders((os) => os.map((o) => ({ ...o, patience: o.patience + 8, max: o.max + 8 }))); setSay("Customers appreciate the heads-up."); }
      if (opt === "push") setSay("Same menu, one barista. Let's go!");
    }
    if (ev.id === "big") {
      const f = st.current.flags; const pool = f.simple ? ["espresso", "tea"] : f.noMilk || (!f.milk && !f.oat) ? ["espresso", "tea", "croissant"] : ["latte", "espresso", "cappuccino", "tea"];
      if (opt === "now") { setOrders((o) => [{ id: ++oid, name: "Office order", big: true, items: Array.from({ length: 6 }).map((_, i) => pool[i % pool.length]), patience: 40, max: 40, value: 36 }, ...o]); setSay("Six drinks! Prioritise wisely."); }
      if (opt === "split") { setOrders((o) => [...[0, 1, 2].map((i) => ({ id: ++oid, name: `Office batch ${i + 1}`, big: true, items: [pool[i % pool.length], pool[(i + 1) % pool.length]], patience: 34, max: 34, value: 12 })), ...o]); setSay("Three batches. Weave them between regulars."); }
      if (opt === "decline") setSay("Declined politely. Focus on the room.");
    }
    setEvent(null);
  };

  const result = () => {
    const L = log.current;
    const served = stats.served, lost = stats.lost;
    const rate = served / Math.max(1, served + lost);
    const urgent = L.urgentPicks / Math.max(1, L.assigns);
    const avgMs = L.decisions.reduce((s, d) => s + d.ms, 0) / Math.max(1, L.decisions.length);
    const kept = L.servedAfter >= Math.max(1, L.servedBefore * 0.4);
    const adapt = Math.min(96, Math.round(45 + rate * 30 + (kept ? 12 : 0) + (L.decisions.length >= 3 ? 8 : 0)));
    const prio = Math.min(95, Math.round(40 + urgent * 45 + (L.assigns > 8 ? 6 : 0)));
    const decide = Math.min(94, Math.round(50 + (avgMs < 6000 ? 22 : avgMs < 12000 ? 14 : 6) + rate * 18));
    const obs = [];
    obs.push(`You served ${served} customer${served === 1 ? "" : "s"} across a shift with three unexpected changes.`);
    if (urgent > 0.55) obs.push("When choosing the next order, you usually picked the customer who'd been waiting longest.");
    else obs.push("You often picked orders by what was quickest to make, keeping the counter moving.");
    const d = Object.fromEntries(L.decisions.map((x) => [x.ev, x.opt]));
    if (d.milk === "restock") obs.push("When milk ran out, you invested short-term capacity to restore the full menu.");
    if (d.milk === "oat") obs.push("When milk ran out, you looked for a substitute and kept the menu open.");
    if (d.milk === "drop") obs.push("When milk ran out, you simplified to protect speed.");
    if (d.big === "split") obs.push("You broke the big order into batches so regulars wouldn't be left waiting.");
    if (d.big === "decline") obs.push("You protected the customers already in the room over a bigger payout.");
    if (d.big === "now") obs.push("You committed to the big order as a single push.");
    obs.push(`You made each call in about ${Math.max(1, Math.round(avgMs / 1000))} seconds on average.`);
    return {
      score: Math.round((adapt + prio + decide) / 3),
      scores: { Adaptability: adapt, Prioritization: prio, "Decision-making": decide },
      metrics: { served, lost, decisions: L.decisions.length },
      headline: kept ? "You kept service going as the plan changed around you." : "You stayed in the game as the plan kept changing.",
      observations: obs.slice(0, 5),
      stats: [[served, "customers served"], [`${Math.round(rate * 100)}%`, "served before leaving"], [`${Math.max(1, Math.round(avgMs / 1000))}s`, "avg. decision time"]],
    };
  };

  const e = elapsed.current;
  return (
    <GameShell game={game} avatar={avatar} phase={phase} paused={paused && !event} onPause={() => setPaused((p) => !p)}
      onStart={() => setPhase("play")} onExit={onExit}
      progress={1 - left / game.seconds} progressLabel={`Changes ${Math.min(evIdx.current, 3)}/3`} timeLeft={left} say={say}
      completeText={`Shift over! ${stats.served} customers served.`} onSeeResults={() => onComplete(result())}>
      <div className="cafe">
        <div className="cafe-head">
          <div className="cafe-awning" aria-hidden="true">{Array.from({ length: 12 }).map((_, i) => <i key={i} />)}</div>
          <div className="row wrap cafe-stats">
            <span className="chip"><Icon n="check" size={14} />{stats.served} served</span>
            <span className="chip chip-gold">₪ {stats.earned}</span>
            <span className="chip chip-outline">{stats.lost} left</span>
            <span className={`chip ${flags.milk ? "chip-blue" : "chip-navy"}`}>{flags.milk ? "Milk in stock" : flags.oat ? "Oat milk only" : "No milk"}</span>
            {flags.simple && <span className="chip chip-blue">Quick menu</span>}
          </div>
        </div>
        <div className="cafe-body">
          <section aria-label="Order queue">
            <h4 style={{ marginBottom: 10 }}>Orders waiting <span className="muted tiny">· tap to start</span></h4>
            <div className="orders">
              {orders.length === 0 && <div className="empty-q muted small">No one's waiting. Enjoy the calm.</div>}
              {orders.map((o) => {
                const pct = o.patience / o.max; const bl = blocked(o);
                return (
                  <button key={o.id} className={`order ${o.big ? "big" : ""} ${pct < 0.3 ? "urgent" : ""} ${bl ? "blocked" : ""} ${selected === o.id ? "sel" : ""}`} onClick={() => assign(o)} aria-label={`${o.name}: ${o.items.map((i) => MENU[i].label).join(", ")}`}>
                    <div className="row between"><strong className="small">{o.name}</strong>{o.big && <span className="chip chip-gold" style={{ padding: "2px 8px" }}>Big</span>}</div>
                    <div className="cups">{o.items.map((i, k) => <span key={k} className="cup" title={MENU[i].label}><i style={{ background: MENU[i].c }} />{MENU[i].label}</span>)}</div>
                    <div className="patience"><i style={{ width: `${pct * 100}%` }} /></div>
                  </button>
                );
              })}
            </div>
          </section>
          <section aria-label="Baristas">
            <h4 style={{ marginBottom: 10 }}>Your team</h4>
            <div className="baristas">
              {baristas.map((b) => (
                <div key={b.id} className={`barista ${b.gone ? "gone" : ""}`}>
                  <Avatar a={b.a} size={68} />
                  <div style={{ flex: 1 }}>
                    <strong>{b.name}</strong>
                    <div className="tiny muted">{b.gone ? "Went home early" : b.away > 0 ? `At the shop · ${Math.ceil(b.away)}s` : b.order ? `Making ${b.order.name}'s order` : "Free"}</div>
                    {b.order && <div className="bar blue" style={{ marginTop: 8, height: 8 }}><i style={{ width: `${b.prog * 100}%`, transition: "width .25s linear" }} /></div>}
                    {selected && !b.order && !b.gone && b.away <= 0 && <button className="btn btn-sm btn-gold" style={{ marginTop: 8 }} onClick={() => { const o = orders.find((x) => x.id === selected); if (o) assign(o, b.id); }}>Give selected order</button>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
      {event && (
        <Modal label={event.title}>
          <span className="chip chip-gold"><Icon n="bolt" size={14} />Change of plans</span>
          <h2 style={{ marginTop: 12 }}>{event.title}</h2>
          <p className="muted" style={{ margin: "8px 0 18px" }}>{event.text}</p>
          <div className="stack-s">
            {event.opts.map(([id, label, sub]) => (
              <button key={id} className="choice" onClick={() => choose(event, id)}><strong>{label}</strong><span className="small muted">{sub}</span><Icon n="chevron" /></button>
            ))}
          </div>
          <p className="tiny muted" style={{ marginTop: 12 }}>The clock is paused while you decide. Every option is a reasonable call.</p>
        </Modal>
      )}
    </GameShell>
  );
}
