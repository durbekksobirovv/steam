"use client";
export default function CommunityTab() {
  return (
    <div style={{ height:"100%", overflowY:"auto", display:"flex", flexDirection:"column", alignItems:"center", paddingTop:40 }}>
      <div style={{ fontSize:52, marginBottom:12 }}>👥</div>
      <div style={{ fontFamily:"'Orbitron',monospace", fontSize:20, fontWeight:900, color:"var(--accent)", marginBottom:6 }}>JAMIYAT</div>
      <div style={{ color:"var(--muted)", fontSize:13, marginBottom:28 }}>Tez kunda multiplayer va forum ishga tushadi!</div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, maxWidth:540 }}>
        {[
          { icon:"🏆", title:"Reyting", desc:"Global leaderboard" },
          { icon:"👫", title:"Do'stlar", desc:"Birga o'ynash" },
          { icon:"💬", title:"Forum", desc:"Muloqot qiling" },
        ].map((c, i) => (
          <div key={i} style={{ background:"var(--card)", border:"1px solid var(--border)", borderRadius:12, padding:20, textAlign:"center" }}>
            <div style={{ fontSize:30, marginBottom:8 }}>{c.icon}</div>
            <div style={{ fontWeight:700, fontSize:14, marginBottom:4 }}>{c.title}</div>
            <div style={{ fontSize:12, color:"var(--muted)" }}>{c.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
