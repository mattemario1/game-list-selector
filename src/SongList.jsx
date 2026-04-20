import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import songs from './songs.json';

const SYSTEM_LABELS = {
  nes: 'NES',
  snes: 'SNES',
  segaMD: 'GEN',
  gba: 'GBA',
  gb: 'GB',
};

const SYSTEM_COLORS = {
  nes: '#ff3333',
  snes: '#aa44ff',
  segaMD: '#3399ff',
  gba: '#33cc66',
  gb: '#aaccaa',
};

function StarField() {
  const stars = useMemo(() =>
    Array.from({ length: 90 }, (_, i) => ({
      id: i,
      x: (i * 137.5) % 100,
      y: (i * 73.1) % 100,
      size: (i % 3) + 1,
      delay: (i * 0.37) % 4,
      dur: 2 + (i % 3),
    })), []);

  return (
    <div className="starfield" aria-hidden="true">
      {stars.map((s) => (
        <span
          key={s.id}
          className="star"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.dur}s`,
          }}
        />
      ))}
    </div>
  );
}

export default function SongList({ onSelect, disabled }) {
  const [cursor, setCursor] = useState(0);

  // Refs so gamepad loop never needs to restart on state changes
  const cursorRef = useRef(0);
  const onSelectRef = useRef(onSelect);
  const disabledRef = useRef(disabled);

  useEffect(() => { cursorRef.current = cursor; }, [cursor]);
  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);
  useEffect(() => { disabledRef.current = disabled; }, [disabled]);

  // Keyboard navigation
  const handleKey = useCallback((e) => {
    if (disabledRef.current) return;
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => (c > 0 ? c - 1 : songs.length - 1));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => (c < songs.length - 1 ? c + 1 : 0));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectRef.current(songs[cursorRef.current]);
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleKey]);

  // Gamepad polling — runs once, reads current values via refs
  // Key-repeat: instant on press, then repeat after HOLD_DELAY at REPEAT_RATE
  const HOLD_DELAY  = 350; // ms before repeat kicks in
  const REPEAT_RATE = 80;  // ms between repeats while held

  const gpState = useRef({
    lastUp: false, lastDown: false, lastA: false,
    holdDir: null, holdStart: 0, lastRepeat: 0,
  });

  useEffect(() => {
    let animId;
    function poll() {
      const gp = navigator.getGamepads?.()[0];
      if (gp && !disabledRef.current) {
        const now = Date.now();
        const st   = gpState.current;
        const up   = gp.buttons[12]?.pressed || gp.axes[1] < -0.5;
        const down = gp.buttons[13]?.pressed || gp.axes[1] > 0.5;
        const a    = gp.buttons[0]?.pressed || gp.buttons[1]?.pressed;

        // Rising edge — move immediately
        if (up && !st.lastUp) {
          st.holdDir = 'up'; st.holdStart = now; st.lastRepeat = now;
          setCursor((c) => (c > 0 ? c - 1 : songs.length - 1));
        } else if (down && !st.lastDown) {
          st.holdDir = 'down'; st.holdStart = now; st.lastRepeat = now;
          setCursor((c) => (c < songs.length - 1 ? c + 1 : 0));
        } else if (!up && !down) {
          st.holdDir = null;
        }

        // Held repeat
        if (st.holdDir === 'up' && up &&
            now - st.holdStart > HOLD_DELAY && now - st.lastRepeat > REPEAT_RATE) {
          st.lastRepeat = now;
          setCursor((c) => (c > 0 ? c - 1 : songs.length - 1));
        } else if (st.holdDir === 'down' && down &&
            now - st.holdStart > HOLD_DELAY && now - st.lastRepeat > REPEAT_RATE) {
          st.lastRepeat = now;
          setCursor((c) => (c < songs.length - 1 ? c + 1 : 0));
        }

        if (a && !st.lastA && !disabledRef.current) {
          onSelectRef.current(songs[cursorRef.current]);
        }
        st.lastUp = up;
        st.lastDown = down;
        st.lastA = a;
      }
      animId = requestAnimationFrame(poll);
    }
    animId = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(animId);
  }, []); // empty deps — all state accessed via refs

  const selected = songs[cursor];

  return (
    <div className={`song-list-page${disabled ? ' song-list-page--disabled' : ''}`}>
      <StarField />

      <header className="site-header">
        <div className="site-title-wrap">
          <span className="title-star">★</span>
          <h1 className="site-title">Tennis for six</h1>
          <span className="title-star">★</span>
        </div>
        <p className="site-subtitle">Välj ett spel att spela live</p>
      </header>

      <div className="song-list-layout">
        <div className="menu-box song-list-box">
          <div className="menu-box-header">SPELVAL</div>
          <ul className="song-list" role="listbox">
            {songs.map((song, i) => (
              <li
                key={song.id}
                role="option"
                aria-selected={i === cursor}
                className={`song-list-item${i === cursor ? ' song-list-item--active' : ''}`}
                onClick={() => { if (!disabled) { setCursor(i); onSelect(song); } }}
              >
                <span className="item-cursor">{i === cursor ? '▶' : '\u00a0'}</span>
                <span className="item-info">
                  <span className="item-game">{song.game}</span>
                  <span className="item-stage">{song.stage}</span>
                </span>
                <span
                  className="item-badge"
                  style={{
                    color: SYSTEM_COLORS[song.system] ?? '#fff',
                    borderColor: SYSTEM_COLORS[song.system] ?? '#fff',
                  }}
                >
                  {SYSTEM_LABELS[song.system] ?? song.system}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="menu-box song-detail-box">
          <div className="menu-box-header">DETALJER</div>
          {selected && (
            <div className="song-detail-content">
              <div
                className="detail-badge"
                style={{
                  color: SYSTEM_COLORS[selected.system],
                  borderColor: SYSTEM_COLORS[selected.system],
                }}
              >
                {SYSTEM_LABELS[selected.system] ?? selected.system}
              </div>
              <div className="detail-game">{selected.game}</div>
              <div className="detail-stage">{selected.stage}</div>
              <div className="detail-divider" />
              <div className="detail-hint-line">
                <span className="detail-key">ENTER</span>
                <span className="detail-key-desc">Välj spel</span>
              </div>
              {(selected.youtubeUrl || selected.videoFile) && (
                <div className="detail-hint-line">
                  <span className="detail-key">VIDEO</span>
                  <span className="detail-key-desc">Tillgänglig</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="nav-hints">
        <span className="nav-hint">↑↓ Navigera</span>
        <span className="nav-hint-sep">·</span>
        <span className="nav-hint">ENTER Välj</span>
      </div>
    </div>
  );
}
