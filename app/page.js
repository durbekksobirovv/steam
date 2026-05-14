"use client";
import { useState, useEffect, useRef } from "react";
import Navbar from "./components/Navbar";
import StoreTab from "./components/StoreTab";
import LibraryTab from "./components/LibraryTab";
import CommunityTab from "./components/CommunityTab";
import Notification from "./components/Notification";
import GameScreen from "./components/GameScreen";
import GAMES from "./games/gamesData";

export default function Home() {
  const [tab, setTab] = useState("store");
  const [search, setSearch] = useState("");
  const [library, setLibrary] = useState(GAMES.map(g => g.id));
  const [activeGame, setActiveGame] = useState(null);
  const [featIdx, setFeatIdx] = useState(0);
  const [notif, setNotif] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => setFeatIdx(i => (i + 1) % GAMES.length), 3800);
    return () => clearInterval(timerRef.current);
  }, []);

  const showNotif = (msg) => {
    setNotif(msg);
    setTimeout(() => setNotif(null), 2500);
  };

  const addToLib = (game) => {
    if (!library.includes(game.id)) {
      setLibrary(l => [...l, game.id]);
      showNotif(`✅ ${game.title} kutubxonaga qo'shildi!`);
    } else {
      showNotif(`📚 Allaqachon kutubxonangizda!`);
    }
  };

  return (
    <div style={{ width:"100vw", height:"100vh", display:"flex", flexDirection:"column", background:"var(--bg)", overflow:"hidden", position:"relative" }}>
      <Notification message={notif} />

      {/* Full-screen game overlay */}
      {activeGame && (
        <GameScreen
          game={GAMES.find(g => g.id === activeGame)}
          onExit={() => setActiveGame(null)}
        />
      )}

      {/* Normal UI (hidden when game open) */}
      <div style={{ display: activeGame ? "none" : "flex", flexDirection:"column", width:"100%", height:"100%", overflow:"hidden" }}>
        <Navbar
          tab={tab} setTab={setTab}
          search={search} setSearch={setSearch}
        />
        <div style={{ flex:1, overflow:"hidden", position:"relative" }}>
          {tab === "store" && (
            <StoreTab
              games={GAMES} search={search} library={library}
              onPlay={setActiveGame} onAdd={addToLib}
              featIdx={featIdx} setFeatIdx={setFeatIdx}
            />
          )}
          {tab === "library" && (
            <LibraryTab games={GAMES} library={library} onPlay={setActiveGame} />
          )}
          {tab === "community" && <CommunityTab />}
        </div>
      </div>
    </div>
  );
}
