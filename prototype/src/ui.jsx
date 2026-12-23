import React, { useEffect, useRef, useState } from "react";
import { Icon, Confetti, Sparkle } from "./art.jsx";
import { Avatar } from "./avatar.jsx";

export function Modal({ onClose, children, label, wide }) {
  const ref = useRef();
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", k); ref.current?.focus();
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className="modal fade-up" role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} ref={ref} style={wide ? { maxWidth: 920 } : null}>
        {onClose && <button className="btn btn-icon btn-soft modal-close" onClick={onClose} aria-label="Close"><Icon n="close" /></button>}
        {children}
      </div>
    </div>
  );
}

export function Bar({ value, tone = "", label, style }) {
  return <div className={`bar ${tone}`} role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={label} style={style}><i style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} /></div>;
}

// countdown that pauses
export function useCountdown(seconds, running, onEnd) {
  const [left, setLeft] = useState(seconds);
  const endRef = useRef(onEnd); endRef.current = onEnd;
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((l) => { if (l <= 1) { clearInterval(t); setTimeout(() => endRef.current?.(), 0); return 0; } return l - 1; }), 1000);
    return () => clearInterval(t);
  }, [running]);
  return [left, setLeft];
}
export const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

// shared frame for every game: intro → play → complete
export function GameShell({ game, avatar, phase, onStart, onExit, progress, progressLabel, timeLeft, say, children, onSeeResults, completeText, paused, onPause }) {
  return (
    <div className="game-wrap">
      <div className="game-top">
        <button className="btn btn-icon btn-soft" onClick={onExit} aria-label="Leave challenge"><Icon n="close" /></button>
        <div className="game-title"><span className="tiny muted">{game.company ? `${game.company.name} · company challenge` : game.category}</span><strong>{game.title}</strong></div>
        {phase === "play" && <div className="game-prog"><Bar value={progress} label="Challenge progress" /><span className="tiny" style={{ fontWeight: 700 }}>{progressLabel}</span></div>}
        {phase === "play" && timeLeft != null && <div className={`timer ${timeLeft <= 10 ? "low" : ""}`} aria-live="off"><Icon n="clock" size={16} />{fmt(timeLeft)}</div>}
        {phase === "play" && onPause && <button className="btn btn-icon btn-soft" onClick={onPause} aria-label={paused ? "Resume" : "Pause"}><Icon n={paused ? "play" : "pause"} /></button>}
      </div>
      {phase === "play" && (
        <div className="companion" aria-live="polite">
          <Avatar a={{ ...avatar, bg: "plain" }} size={48} className="floaty" />
          {say && <div className="speech fade-up" key={say}>{say}</div>}
        </div>
      )}
      <div className="game-stage">
        {children}
        {phase === "intro" && (
          <div className="game-overlay">
            <div className="intro-card fade-up">
              {game.company && <div className="co-banner" style={{ background: game.company.color }}><span className="co-mark" style={{ width: 34, height: 34, background: "rgba(255,255,255,.18)", fontSize: 13 }}>{game.company.name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase()}</span><div style={{ lineHeight: 1.25 }}><strong className="small">Designed by {game.company.name}</strong><span className="tiny" style={{ display: "block", opacity: 0.85 }}>{game.role ? `For ${game.role} candidates · ` : ""}built on {game.baseTitle}</span></div></div>}
              <div className="row" style={{ gap: 16, alignItems: "flex-end" }}>
                <Avatar a={avatar} size={96} className="floaty" />
                <div><span className="chip chip-gold"><Icon n="clock" size={14} />{game.duration}</span><h2 style={{ marginTop: 10 }}>{game.title}</h2></div>
              </div>
              <p className="muted" style={{ marginTop: 14 }}>{game.long}</p>
              {game.values?.length > 0 && <div className="row wrap" style={{ gap: 6, marginTop: 12 }}><span className="tiny muted" style={{ fontWeight: 700 }}>What they value:</span>{game.values.map((v) => <span key={v} className="chip chip-gold">{v}</span>)}</div>}
              <ol className="how">{game.how.map((h, i) => <li key={i}><span>{i + 1}</span>{h}</li>)}</ol>
              <p className="tiny muted" style={{ marginTop: 12 }}>{game.company ? `Your results stay private. You decide afterwards whether ${game.company.name} sees them. ` : ""}This is a challenge, not a test. There are no wrong answers — we look at how you play, not whether you're "right".</p>
              <div className="row wrap" style={{ marginTop: 20 }}>
                <button className="btn btn-gold" onClick={onStart} autoFocus>Let's go <Icon n="arrow" /></button>
                <button className="btn btn-ghost" onClick={onExit}>Maybe later</button>
              </div>
            </div>
          </div>
        )}
        {paused && phase === "play" && (
          <div className="game-overlay"><div className="intro-card fade-up" style={{ textAlign: "center", maxWidth: 380 }}><h3>Paused</h3><p className="muted small" style={{ margin: "8px 0 16px" }}>Take your time. The clock is stopped.</p><button className="btn btn-primary" onClick={onPause}>Resume</button></div></div>
        )}
        {phase === "done" && (
          <div className="game-overlay">
            <Confetti />
            <div className="intro-card fade-up done-card" style={{ textAlign: "center" }}>
              <div className="done-ring"><Avatar a={{ ...avatar, eyes: "happy", mouth: "grin" }} size={130} className="pop" /><Sparkle size={34} className="spark s1" /><Sparkle size={22} className="spark s2" /></div>
              <h2>Challenge complete</h2>
              <p className="muted" style={{ margin: "8px auto 20px", maxWidth: 360 }}>{completeText || "Nice work. Let's see what you discovered."}</p>
              <button className="btn btn-gold" onClick={onSeeResults} autoFocus>See what you discovered <Icon n="arrow" /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function Empty({ title, text, action }) {
  return <div className="card card-pad" style={{ textAlign: "center", padding: 32 }}><Sparkle size={30} /><h3 style={{ marginTop: 8 }}>{title}</h3><p className="muted small" style={{ margin: "6px auto 16px", maxWidth: 360 }}>{text}</p>{action}</div>;
}
