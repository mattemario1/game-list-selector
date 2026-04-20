import { useState } from 'react';
import SongList from './SongList';
import ActionChoice from './ActionChoice';
import DemoModal from './DemoModal';
import EmulatorView from './EmulatorView';

export default function App() {
  const [activeSong, setActiveSong] = useState(null);
  const [actionSong, setActionSong] = useState(null);
  const [demoSong, setDemoSong] = useState(null);

  if (activeSong) {
    return <EmulatorView song={activeSong} onBack={() => setActiveSong(null)} />;
  }

  return (
    <>
      <SongList onSelect={setActionSong} disabled={!!actionSong || !!demoSong} />
      {actionSong && (
        <ActionChoice
          song={actionSong}
          onPlay={(song) => { setActionSong(null); setActiveSong(song); }}
          onDemo={(song) => { setActionSong(null); setDemoSong(song); }}
          onBack={() => setActionSong(null)}
        />
      )}
      {demoSong && <DemoModal song={demoSong} onClose={() => setDemoSong(null)} />}
    </>
  );
}
