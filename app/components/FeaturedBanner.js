"use client";

export default function FeaturedBanner({ game, featIdx, total, setFeatIdx, onPlay }) {
  return (
    <div style={{
      position:"relative", borderRadius:14, overflow:"hidden",
      marginBottom:16, height:175,
      background:`radial-gradient(circle at 25% 50%, ${game.color}15, transparent 55%),
                  radial-gradient(circle at 75% 50%, var(--accent2)10, transparent 55%),
                  linear-gradient(135deg,#0a0f1e,#1a0533 50%,#0a1a2e)`,
      border:"1px solid var(--border)", display:"flex", alignItems:"center",
      cursor:"pointer",
    }} onClick={() => onPlay(game.id)}>

      {/* Dot pattern */}
      <div style={{
        position:"absolute", inset:0, opacity:.05,
        backgroundImage:"radial-gradient(circle at 20% 50%, white 1px, transparent 1px)",
        backgroundSize:"28px 28px", pointerEvents:"none",
      }} />

      <div style={{ fontSize:72, padding:"0 28px", position:"relative", zIndex:1, flexShrink:0 }}>
        {game.icon}
      </div>

      <div style={{ flex:1, position:"relative", zIndex:1 }}>
        <div style={{
          display:"inline-block", padding:"2px 9px", borderRadius:4,
          fontSize:10, fontWeight:700, letterSpacing:1,
          marginBottom:8, background:game.tagColor, color:game.tagTxt,
        }}>{game.tag}</div>
        <div style={{
          fontFamily:"'Orbitron',monospace", fontSize:22, fontWeight:900,
          marginBottom:4, color:game.color,
        }}>{game.title}</div>
        <div style={{ color:"var(--muted)", fontSize:12, marginBottom:10 }}>
          {game.sub} • {game.genre}
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <button onClick={e => { e.stopPropagation(); onPlay(game.id); }} style={{
            padding:"7px 18px", borderRadius:7, border:"none",
            background:game.color, color:"#000",
            fontFamily:"'Exo 2',sans-serif", fontSize:12, fontWeight:700,
            cursor:"pointer", transition:"all .2s",
          }}>▶ Hozir O'yna</button>
          <button onClick={e => e.stopPropagation()} style={{
            padding:"7px 18px", borderRadius:7,
            background:"rgba(255,255,255,.08)", color:"var(--text)",
            border:"1px solid rgba(255,255,255,.12)",
            fontFamily:"'Exo 2',sans-serif", fontSize:12, fontWeight:700, cursor:"pointer",
          }}>+ Kutubxona</button>
        </div>
      </div>

      {/* Dots */}
      <div style={{ display:"flex", gap:6, position:"absolute", right:20, bottom:14 }}>
        {Array.from({ length: total }).map((_, i) => (
          <div key={i} onClick={e => { e.stopPropagation(); setFeatIdx(i); }} style={{
            width: i === featIdx ? 18 : 6, height:6,
            borderRadius:3, cursor:"pointer", transition:"all .3s",
            background: i === featIdx ? "var(--accent)" : "rgba(255,255,255,.25)",
          }} />
        ))}
      </div>
    </div>
  );
}
