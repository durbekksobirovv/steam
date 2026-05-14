"use client";

export default function Navbar({ tab, setTab, search, setSearch }) {
  const tabs = [
    { key: "store", label: "🏪 Do'kon" },
    { key: "library", label: "📚 Kutubxona" },
    { key: "community", label: "👥 Jamiyat" },
  ];

  return (
    <nav style={{
      display:"flex", alignItems:"center", gap:10, padding:"0 16px",
      height:52, background:"rgba(5,8,16,.97)", borderBottom:"1px solid var(--border)",
      backdropFilter:"blur(12px)", flexShrink:0, zIndex:100,
    }}>
      <div style={{
        fontFamily:"'Orbitron',monospace", fontWeight:900, fontSize:17,
        color:"var(--accent)", letterSpacing:2,
        textShadow:"0 0 20px #00d4ff44", flexShrink:0,
      }}>
        ⚡ STEAM·UZ
      </div>

      <div style={{ display:"flex", gap:4, flexShrink:0 }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            padding:"5px 13px", borderRadius:6, border:"none",
            background: tab === t.key ? "rgba(0,212,255,.15)" : "transparent",
            color: tab === t.key ? "var(--accent)" : "var(--muted)",
            cursor:"pointer", fontFamily:"'Exo 2',sans-serif",
            fontSize:13, fontWeight:600, transition:"all .2s",
            whiteSpace:"nowrap",
          }}>
            {t.label}
          </button>
        ))}
      </div>

      <input
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="🔍 O'yinlarni qidiring..."
        style={{
          flex:1, maxWidth:260, padding:"6px 12px",
          background:"var(--bg3)", border:"1px solid var(--border)",
          borderRadius:8, color:"var(--text)", fontSize:13,
          fontFamily:"'Exo 2',sans-serif", outline:"none",
        }}
      />

      <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:10 }}>
        <div style={{
          background:"var(--accent2)", color:"#fff", borderRadius:999,
          padding:"2px 9px", fontSize:11, fontWeight:700,
        }}>0</div>
        <div style={{
          width:32, height:32, borderRadius:"50%",
          background:"linear-gradient(135deg,var(--accent),var(--accent2))",
          display:"flex", alignItems:"center", justifyContent:"center",
          fontWeight:700, fontSize:13, cursor:"pointer",
        }}>U</div>
      </div>
    </nav>
  );
}
