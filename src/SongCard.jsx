const SYSTEM_LABELS = {
  nes: 'NES',
  snes: 'SNES',
  segaMD: 'GEN',
  gba: 'GBA',
  gb: 'GB',
};

export default function SongCard({ song, onPlay, onDemo }) {
  const hasDemo = song.youtubeUrl || song.videoFile;

  return (
    <div className={`song-card system-${song.system}`}>
      <div className="song-card-badge">{SYSTEM_LABELS[song.system] ?? song.system}</div>
      {song.image ? (
        <img className="song-card-image" src={song.image} alt={song.game} />
      ) : (
        <div className="song-card-image song-card-image--placeholder" />
      )}
      <div className="song-card-info">
        <div className="song-card-game">{song.game}</div>
        <div className="song-card-stage">{song.stage}</div>
      </div>
      <div className="song-card-actions">
        {hasDemo && (
          <button className="btn btn-demo" onClick={() => onDemo(song)}>
            Demo
          </button>
        )}
        <button className="btn btn-play" onClick={() => onPlay(song)}>
          Play
        </button>
      </div>
    </div>
  );
}
