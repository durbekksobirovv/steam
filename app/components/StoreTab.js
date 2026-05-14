"use client";
import FeaturedBanner from "./FeaturedBanner";
import GameCard from "./GameCard";

export default function StoreTab({ games, search, library, onPlay, onAdd, featIdx, setFeatIdx }) {
  const filtered = games.filter(g =>
    !search ||
    g.title.toLowerCase().includes(search.toLowerCase()) ||
    g.genre.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ height:"100%", overflowY:"auto", padding:"14px 18px" }}>
      <FeaturedBanner
        game={games[featIdx]}
        featIdx={featIdx}
        total={games.length}
        setFeatIdx={setFeatIdx}
        onPlay={onPlay}
      />

      <div style={{
        fontSize:12, fontWeight:700, color:"var(--muted)",
        letterSpacing:1, textTransform:"uppercase", marginBottom:12,
      }}>
        {search ? `"${search}" — ${filtered.length} ta natija` : "🔥 Mashhur O'yinlar"}
      </div>

      <div style={{
        display:"grid",
        gridTemplateColumns:"repeat(auto-fill, minmax(170px, 1fr))",
        gap:12,
      }}>
        {filtered.map(game => (
          <GameCard
            key={game.id}
            game={game}
            inLibrary={library.includes(game.id)}
            onPlay={onPlay}
            onAdd={onAdd}
          />
        ))}
      </div>
    </div>
  );
}
