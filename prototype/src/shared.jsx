import React from "react";
import { Icon, Sparkle } from "./art.jsx";
import { STATUS_E, STATUS_M } from "./hub.js";

export const EV = { demo: ["Demonstrated", "ev-demo"], self: ["Self-reported", "ev-self"], inf: ["Inferred", "ev-inf"], warn: ["Check", "ev-warn"] };
export const EvTag = ({ t }) => <span className={`ev ${EV[t][1]}`}>{EV[t][0]}</span>;
export function EvList({ items }) {
  return <ul className="evlist">{items.map((e, i) => <li key={i}><EvTag t={e.tag} /><span>{e.text}</span></li>)}</ul>;
}
export const AiTag = ({ text = "AI suggestion" }) => <span className="ai-tag"><Sparkle size={14} color="#182C4D" />{text}</span>;
const TONE = { saved: "", interested: "chip-outline", in_progress: "chip-outline", submitted: "chip-blue", under_review: "chip-blue", invited: "chip-gold", accepted: "chip-navy", not_selected: "", withdrawn: "chip-outline", pending: "chip-gold", declined: "st-bad", expired: "chip-outline", open: "chip-blue", closed: "", draft: "chip-outline", recruiting: "chip-blue", building: "chip-gold", inviting: "chip-gold", confirmed: "chip-navy" };
const LABEL = { pending: "Pending", accepted: "Accepted", declined: "Declined", expired: "Expired", open: "Open", closed: "Closed", draft: "Draft", recruiting: "Recruiting", building: "Building team", inviting: "Inviting", confirmed: "Team confirmed" };
export function Status({ s, side = "m", inv }) {
  const label = inv ? LABEL[s] : (side === "e" ? STATUS_E[s] : STATUS_M[s]) || LABEL[s] || s;
  return <span className={`chip ${TONE[s] || ""}`}>{label}</span>;
}
export function Empty({ icon = "info", title, text, action }) {
  return <div className="empty-b"><span className="nl-ico" style={{ margin: "0 auto 10px" }}><Icon n={icon} size={18} /></span><strong>{title}</strong>{text && <p className="small muted" style={{ marginTop: 4 }}>{text}</p>}{action && <div style={{ marginTop: 12 }}>{action}</div>}</div>;
}
export function Steps({ steps, at }) {
  return <ol className="psteps">{steps.map((s, i) => <li key={s} className={i < at ? "done" : i === at ? "now" : ""}><span>{i < at ? <Icon n="check" size={13} sw={3} /> : i + 1}</span>{s}</li>)}</ol>;
}
export function NotifList({ items, onOpen }) {
  return <ul className="nlist">{items.map((n) => <li key={n.id}><button className={n.read ? "" : "unread"} onClick={() => onOpen(n)}><span className="ndot" /><span><span className="small">{n.text}</span><span className="tiny muted" style={{ display: "block" }}>{ago(n.at)}</span></span><Icon n="chevron" size={16} /></button></li>)}</ul>;
}
const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`; };
export const Toggle = ({ on, children, onClick, disabled }) => <button className="pill-toggle sm" aria-pressed={on} onClick={onClick} disabled={disabled}>{children}</button>;
