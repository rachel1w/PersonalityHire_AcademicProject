import React, { useState } from "react";
import { PERSPECTIVES, P, PK, STYLES, STYLE_KEYS, styleOf, level } from "./model.js";
import { Avatar, NAVY } from "./avatar.jsx";
import { Icon } from "./art.jsx";

// ---------- perspective coverage (tiles + compact dots) ----------
const tone = (v) => (v == null ? "none" : v >= 65 ? "strong" : v >= 50 ? "some" : "light");
export function DnaFlower({ scores, size = 360, active, onActive, labels = true, who, empty, own }) {
  const covered = PERSPECTIVES.filter((p) => tone(scores[p.k]) === "strong").length;
  const aria = `Perspectives: ${PERSPECTIVES.map((p) => `${p.name} ${level(scores[p.k])}`).join(", ")}`;
  if (!labels || size < 200) return null;
  if (empty && PERSPECTIVES.every((p) => scores[p.k] == null || (own && scores[p.k] < 50))) return (
    <div className="empty-b"><span className="nl-ico" style={{ margin: "0 auto 10px" }}><Icon n="sparkle" size={18} /></span><strong>{empty.title}</strong>{empty.action && <div style={{ marginTop: 12 }}>{empty.action}</div>}</div>
  );
  return (
    <div className="ptiles" role="list" aria-label={aria}>
      {(own ? PERSPECTIVES.filter((p) => scores[p.k] >= 50).sort((x, y) => scores[y.k] - scores[x.k]) : PERSPECTIVES).map((p) => { const v = scores[p.k], t = tone(v); const n = who?.[p.k]?.length; return (
        <button key={p.k} role="listitem" className={`ptile pt-${t} ${active === p.k ? "on" : ""} ${active && active !== p.k ? "dim" : ""}`} style={{ "--c": p.color }} onClick={() => onActive?.(active === p.k ? null : p.k)} disabled={!onActive} aria-pressed={onActive ? active === p.k : undefined}>
          <i />
          <span><strong>{p.name}</strong><small>{v == null ? "Not yet" : level(v)}{n ? ` · ${n}` : ""}</small></span>
        </button>
      ); })}
    </div>
  );
}

export function PerspectiveBars({ person, compact }) {
  return (
    <div className="pbars">
      {PERSPECTIVES.map((p) => {
        const v = person.p[p.k];
        return (
          <div key={p.k} className="pbar">
            <span className="pdot" style={{ background: p.color }} />
            <span className="pname">{p.name}{!compact && <small>{p.short}</small>}</span>
            <span className="ptrack">{v == null ? <em>Not yet observed</em> : <i style={{ width: `${v}%`, background: p.color }} />}</span>
            <span className="plevel">{v == null ? "" : level(v)}</span>
          </div>
        );
      })}
    </div>
  );
}

export function StyleMix({ styles, total }) {
  return (
    <div>
      <div className="smix" role="img" aria-label={`Thinking styles: ${STYLE_KEYS.map((k) => `${STYLES[k].name} ${styles[k]}`).join(", ")}`}>
        {STYLE_KEYS.map((k) => styles[k] > 0 && <i key={k} style={{ flex: styles[k], background: STYLES[k].color }} title={`${STYLES[k].name}: ${styles[k]}`} />)}
        {!total && <i style={{ flex: 1, background: "rgba(24,44,77,.1)" }} />}
      </div>
      <div className="slegend">{STYLE_KEYS.map((k) => <span key={k} className={styles[k] ? "" : "off"}><b style={{ background: STYLES[k].color }} />{STYLES[k].name} <strong>{styles[k]}</strong></span>)}</div>
    </div>
  );
}

export function StyleBadge({ person }) {
  const s = styleOf(person);
  if (!s.primary) return null;
  return <span className="chip" style={{ background: STYLES[s.primary].color + "33", color: NAVY, whiteSpace: "normal", flexShrink: 1 }}><b className="sdot" style={{ background: STYLES[s.primary].color }} />{STYLES[s.primary].name} thinker</span>;
}

export function PChip({ k, strong }) {
  const p = P[k];
  return <span className="pchip" style={{ background: strong ? p.color : p.color + "2E", color: strong ? p.ink : NAVY }}><b style={{ background: strong ? p.ink : p.color }} />{p.name}</span>;
}

export function Face({ person, size = 44, ring }) {
  return <span className="face" style={{ width: size, height: size, boxShadow: ring ? `0 0 0 3px ${ring}` : undefined }}><Avatar a={{ ...(person.avatar || {}), bg: "plain" }} size={size} title={person.name} /></span>;
}
