import { useState, useEffect, useCallback, useRef } from 'react';

export default function ActionChoice({ song, onPlay, onDemo, onBack }) {
  const hasVideo = !!(song.youtubeUrl || song.videoFile);
  const actions = hasVideo
    ? [
        { id: 'play',  label: 'SPELA SPEL', icon: '🎮' },
        { id: 'video', label: 'SE VIDEO',   icon: '📺' },
      ]
    : [{ id: 'play', label: 'SPELA SPEL', icon: '🎮' }];

  const [cursor, setCursor] = useState(0);

  const confirm = useCallback((idx) => {
    if (actions[idx].id === 'play') onPlay(song);
    else onDemo(song);
  }, [actions, song, onPlay, onDemo]);

  // Refs so gamepad loop stays stable
  const cursorRef    = useRef(0);
  const confirmRef   = useRef(confirm);
  const onBackRef    = useRef(onBack);
  const actionsLen   = useRef(actions.length);

  useEffect(() => { cursorRef.current  = cursor;        }, [cursor]);
  useEffect(() => { confirmRef.current = confirm;       }, [confirm]);
  useEffect(() => { onBackRef.current  = onBack;        }, [onBack]);
  useEffect(() => { actionsLen.current = actions.length;}, [actions.length]);

  // Keyboard navigation
  const handleKey = useCallback((e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setCursor((c) => (c > 0 ? c - 1 : actions.length - 1));
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      setCursor((c) => (c < actions.length - 1 ? c + 1 : 0));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      confirm(cursor);
    } else if (e.key === 'Escape' || e.key === 'Backspace') {
      e.preventDefault();
      onBack();
    }
  }, [cursor, actions.length, confirm, onBack]);

  useEffect(() => {
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleKey]);

  // Gamepad polling — runs once, reads state via refs
  // Key-repeat for navigation; A/B are edge-triggered only
  const HOLD_DELAY  = 350;
  const REPEAT_RATE = 80;

  const gpState = useRef({
    lastUp: false, lastDown: false, lastA: false, lastB: false,
    holdDir: null, holdStart: 0, lastRepeat: 0,
  });

  useEffect(() => {
    // Seed lastA/lastB from current hardware state so a button held
    // from the song-list selection doesn't immediately fire here.
    const initGp = navigator.getGamepads?.()[0];
    if (initGp) {
      gpState.current.lastA = !!(initGp.buttons[0]?.pressed);
      gpState.current.lastB = !!(initGp.buttons[1]?.pressed);
    }

    let animId;
    function poll() {
      const gp = navigator.getGamepads?.()[0];
      if (gp) {
        const now = Date.now();
        const st   = gpState.current;
        const up   = gp.buttons[12]?.pressed || gp.axes[1] < -0.5;
        const down = gp.buttons[13]?.pressed || gp.axes[1] > 0.5;
        const a    = gp.buttons[0]?.pressed;
        const b    = gp.buttons[1]?.pressed;

        // Rising edge — move immediately
        if (up && !st.lastUp) {
          st.holdDir = 'up'; st.holdStart = now; st.lastRepeat = now;
          setCursor((c) => (c > 0 ? c - 1 : actionsLen.current - 1));
        } else if (down && !st.lastDown) {
          st.holdDir = 'down'; st.holdStart = now; st.lastRepeat = now;
          setCursor((c) => (c < actionsLen.current - 1 ? c + 1 : 0));
        } else if (!up && !down) {
          st.holdDir = null;
        }

        // Held repeat
        if (st.holdDir === 'up' && up &&
            now - st.holdStart > HOLD_DELAY && now - st.lastRepeat > REPEAT_RATE) {
          st.lastRepeat = now;
          setCursor((c) => (c > 0 ? c - 1 : actionsLen.current - 1));
        } else if (st.holdDir === 'down' && down &&
            now - st.holdStart > HOLD_DELAY && now - st.lastRepeat > REPEAT_RATE) {
          st.lastRepeat = now;
          setCursor((c) => (c < actionsLen.current - 1 ? c + 1 : 0));
        }

        if (a && !st.lastA) confirmRef.current(cursorRef.current);
        if (b && !st.lastB) onBackRef.current();

        st.lastUp = up;
        st.lastDown = down;
        st.lastA = a;
        st.lastB = b;
      }
      animId = requestAnimationFrame(poll);
    }
    animId = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(animId);
  }, []); // empty deps — all state via refs

  return (
    <div className="action-overlay" onClick={onBack}>
      <div className="action-box" onClick={(e) => e.stopPropagation()}>
        <div className="action-box-header">VÄLJ ALTERNATIV</div>

        <div className="action-song-info">
          <div className="action-song-game">{song.game}</div>
          <div className="action-song-stage">{song.stage}</div>
        </div>

        <ul className="action-list">
          {actions.map((action, i) => (
            <li
              key={action.id}
              className={`action-item${i === cursor ? ' action-item--active' : ''}`}
              onClick={() => confirm(i)}
            >
              <span className="action-cursor">{i === cursor ? '▶' : '\u00a0'}</span>
              <span className="action-icon">{action.icon}</span>
              <span className="action-label">{action.label}</span>
            </li>
          ))}
        </ul>

        <button className="action-back-btn" onClick={onBack}>← TILLBAKA</button>
        <div className="action-hint">ENTER Bekräfta · ESC / B Tillbaka</div>
      </div>
    </div>
  );
}
