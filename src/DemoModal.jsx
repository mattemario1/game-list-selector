import { useEffect, useState } from 'react';
import TvFrame from './TvFrame';

const COUNTDOWN_FROM = 5;

function extractYoutubeId(url) {
  const match = url.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

export default function DemoModal({ song, onClose }) {
  const [count, setCount] = useState(COUNTDOWN_FROM);
  const [go, setGo] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  useEffect(() => {
    const tick = setInterval(() => {
      setCount((c) => {
        if (c <= 1) {
          clearInterval(tick);
          setGo(true);
          setTimeout(() => setPlaying(true), 900);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(tick);
  }, []);

  const youtubeId = song.youtubeUrl ? extractYoutubeId(song.youtubeUrl) : null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <TvFrame label={`${song.game} · ${song.stage}`} onBack={onClose}>
          {playing ? (
            <div className="modal-video">
              {youtubeId ? (
                <iframe
                  src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1`}
                  allow="autoplay; encrypted-media"
                  allowFullScreen
                  title={song.stage}
                />
              ) : song.videoFile ? (
                <video src={song.videoFile} autoPlay controls />
              ) : null}
            </div>
          ) : (
            <div className="demo-countdown-screen">
              <div className="demo-countdown-game">{song.game}</div>
              <div className="demo-countdown-stage">{song.stage}</div>
              <div className={`controls-countdown ${go ? 'go' : ''}`}>
                {go ? 'KÖR!' : count}
              </div>
              <div className="controls-hint">Bandet ställer in</div>
            </div>
          )}
        </TvFrame>
      </div>
    </div>
  );
}
