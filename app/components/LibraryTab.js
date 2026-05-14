"use client";

export default function LibraryTab({ games, library, onPlay }) {
  const myGames = games.filter(g => library.includes(g.id));
  return (
    <div style={{ height:"100%", overflowY:"auto", padding:"18px" }}>
      <div style={{ fontSize:12, fontWeight:700, color:"var(--muted)", letterSpacing:1, textTransform:"uppercase", marginBottom:14 }}>
        📚 Mening Kutubxonam ({myGames.length} ta o'yin)
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))", gap:10 }}>
        {myGames.map(game => (
          <div key={game.id} style={{
            display:"flex", alignItems:"center", gap:12,
            background:"var(--card)", border:"1px solid var(--border)",
            borderRadius:10, padding:"12px 14px", cursor:"pointer",
            transition:"border-color .2s",
          }}
            onMouseEnter={e => e.currentTarget.style.borderColor = game.color}
            onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}
          >
            <span style={{ fontSize:36 }}>{game.icon}</span>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:700, fontSize:14, color:game.color }}>{game.title}</div>
              <div style={{ fontSize:11, color:"var(--muted)" }}>{game.genre} • ⭐{game.rating}</div>
            </div>
            <button onClick={() => onPlay(game.id)} style={{
              padding:"6px 14px", borderRadius:6, border:"none",
              background:game.color, color:"#000",
              fontFamily:"'Exo 2',sans-serif", fontSize:11, fontWeight:700, cursor:"pointer",
            }}>▶ O'yna</button>
          </div>
        ))}
      </div>
    </div>
  );
}
