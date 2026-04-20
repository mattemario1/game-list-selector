import { useEffect, useState } from 'react';
import TvFrame from './TvFrame';

const CONTROLS = {
  nes: {
    dpad: true, ab: true, xy: false, lr: false,
    buttons: [
      { key: 'Z', label: 'B' }, { key: 'X', label: 'A' },
    ],
  },
  snes: {
    dpad: true, ab: true, xy: true, lr: true,
    buttons: [
      { key: 'Z', label: 'B' }, { key: 'X', label: 'A' },
      { key: 'A', label: 'Y' }, { key: 'S', label: 'X' },
    ],
  },
  segaMD: {
    dpad: true, ab: true, xy: false, lr: false,
    buttons: [
      { key: 'Z', label: 'A' }, { key: 'X', label: 'B' }, { key: 'C', label: 'C' },
    ],
  },
  gb: {
    dpad: true, ab: true, xy: false, lr: false,
    buttons: [
      { key: 'Z', label: 'B' }, { key: 'X', label: 'A' },
    ],
  },
  gba: {
    dpad: true, ab: true, xy: false, lr: true,
    buttons: [
      { key: 'Z', label: 'B' }, { key: 'X', label: 'A' },
    ],
  },
};

const COUNTDOWN_FROM = 5;

export default function ControlsOverlay({ song, onDone, onBack }) {
  const [count, setCount] = useState(COUNTDOWN_FROM);
  const [go, setGo] = useState(false);

  useEffect(() => {
    const tick = setInterval(() => {
      setCount((c) => {
        if (c <= 1) {
          clearInterval(tick);
          setGo(true);
          setTimeout(onDone, 900);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(tick);
  }, [onDone]);

  const ctrl = CONTROLS[song.system] ?? CONTROLS.nes;

  return (
    <TvFrame label={`${song.game} · ${song.stage}`} onBack={onBack} badge="🎮 Ready">
      <div className="controls-screen">
        <div className="controls-title">{song.game}</div>
        <div className="controls-stage">{song.stage}</div>

        <div className="controls-layout">
          <div className="ctrl-section">
            <div className="ctrl-label">D-PAD</div>
            <div className="ctrl-dpad">
              <div className="dpad-row"><span className="key">↑</span></div>
              <div className="dpad-row">
                <span className="key">←</span>
                <span className="key dpad-center" />
                <span className="key">→</span>
              </div>
              <div className="dpad-row"><span className="key">↓</span></div>
            </div>
          </div>

          <div className="ctrl-section ctrl-meta">
            <div className="ctrl-label">SYSTEM</div>
            <div className="ctrl-meta-btns">
              <div className="ctrl-meta-row">
                <span className="key">SHIFT</span><span className="key-desc">SELECT</span>
              </div>
              <div className="ctrl-meta-row">
                <span className="key">ENTER</span><span className="key-desc">START</span>
              </div>
            </div>
          </div>

          <div className="ctrl-section">
            <div className="ctrl-label">KNAPPAR</div>
            <div className="ctrl-buttons">
              {ctrl.buttons.map(({ key, label }) => (
                <div key={key} className="ctrl-btn-row">
                  <span className="key">{key}</span>
                  <span className="key-desc">{label}</span>
                </div>
              ))}
              {ctrl.lr && (
                <>
                  <div className="ctrl-btn-row">
                    <span className="key">Q</span><span className="key-desc">L</span>
                  </div>
                  <div className="ctrl-btn-row">
                    <span className="key">W</span><span className="key-desc">R</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className={`controls-countdown ${go ? 'go' : ''}`}>
          {go ? 'KÖR!' : count}
        </div>
        <div className="controls-hint">Gör dig redo — bandet stämmer instrument</div>
      </div>
    </TvFrame>
  );
}
