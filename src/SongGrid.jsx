import songs from './songs.json';
import SongCard from './SongCard';

export default function SongGrid({ onPlay, onDemo }) {
  return (
    <div className="song-grid-page">
      <header className="site-header">
        <h1 className="site-title">BARAKOD</h1>
        <p className="site-subtitle">Select a game — we'll play it live</p>
      </header>
      <div className="song-grid">
        {songs.map((song) => (
          <SongCard key={song.id} song={song} onPlay={onPlay} onDemo={onDemo} />
        ))}
      </div>
    </div>
  );
}
