export default function TvFrame({ children, label, onBack, badge }) {
  return (
    <div className="tv-outer">
      <div className="tv-bezel">
        <div className="tv-top-bar">
          {onBack && (
            <button className="tv-back-btn" onClick={onBack}>← Tillbaka</button>
          )}
          <div className="tv-brand">Tennis for six</div>
          <div className="tv-top-right">
            {badge && <span className="tv-badge">{badge}</span>}
            <div className="tv-indicator" />
          </div>
        </div>
        <div className="tv-screen-wrap">
          <div className="tv-screen">
            {children}
          </div>
        </div>
        <div className="tv-bottom-bar">
          <div className="tv-knobs">
            <span className="tv-knob" />
            <span className="tv-knob" />
            <span className="tv-knob tv-knob--large" />
          </div>
          {label && <div className="tv-channel-label">{label}</div>}
          <div className="tv-speaker-grille">
            {Array.from({ length: 8 }).map((_, i) => (
              <span key={i} className="tv-speaker-dot" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
