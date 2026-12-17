import { useState } from 'react';
import { createGame } from './game/engine/createGame';
import { useGame } from './hooks/useGame';
import { CreateArtist } from './pages/CreateArtist';
import { Dashboard } from './pages/Dashboard';
import { Start } from './pages/Start';
import type { SlotId } from './services/saveRepository';

export default function App() {
  const { slots, game, error, commit, remove, open, play, close } = useGame();
  const [creatingIn, setCreatingIn] = useState<SlotId | null>(null);

  return (
    <>
      {error && <p role="alert" className="bg-magenta p-3 text-center text-white">{error}</p>}
      {game ? <Dashboard game={game} onPlay={play} onExit={close} />
        : creatingIn ? (
          <CreateArtist onBack={() => setCreatingIn(null)}
            onCreate={(artist) => { void commit(creatingIn, createGame(artist)); setCreatingIn(null); }} />
        ) : (
          <Start slots={slots} onNew={setCreatingIn} onRemove={(id) => void remove(id)} onLoad={open} />
        )}
    </>
  );
}
