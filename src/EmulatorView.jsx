import { useState } from 'react';
import ControlsOverlay from './ControlsOverlay';
import TvFrame from './TvFrame';

export default function EmulatorView({ song, onBack }) {
  const [phase, setPhase] = useState('controls');

  const params = new URLSearchParams({
    core: song.system,
    gameUrl: song.rom,
    ...(song.saveState ? { loadStateURL: song.saveState } : {}),
  });
  const iframeSrc = `/emulator.html?${params.toString()}`;

  if (phase === 'controls') {
    return (
      <div className="emulator-tv-wrap">
        <ControlsOverlay song={song} onBack={onBack} onDone={() => setPhase('playing')} />
      </div>
    );
  }

  return (
    <div className="emulator-tv-wrap">
      <TvFrame
        label={`${song.game} · ${song.stage}`}
        onBack={onBack}
        badge="🎵 Live"
      >
        <iframe
          src={iframeSrc}
          title={song.stage}
          allow="autoplay"
          className="emulator-iframe"
        />
      </TvFrame>
    </div>
  );
}
