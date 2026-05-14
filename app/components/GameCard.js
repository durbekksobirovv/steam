"use client";
import { useState } from "react";

export default function GameCard({ game, inLibrary, onPlay, onAdd }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background:"var(--card)", border:`1px solid ${hovered ? game.color : "var(--border)"}`,
        borderRadius:12, overflow:"hidden", cursor:"pointer",
        transition:"all .25s",
        transform: hovered ? "translateY(-4px)" : "none",
        boxShadow: hovered ? `0 10px 32px ${game.color}18` : "none",
      }}
    >
      {/* Top */}
      <div style={{
        height:100, display:"flex", alignItems:"center", justifyContent:"center",
        position:"relative",
        background:`radial-gradient(circle, ${game.color}18, transparent)`,
      }}>
        <span style={{ fontSize:46, transition:"transform .25s", transform: hovered ? "scale(1.12)" : "scale(1)" }}>
          {game.icon}
        </span>
        <span style={{
          position:"absolute", top:8, left:8, padding:"2px 7px", borderRadius:4,
          fontSize:9, fontWeight:700, letterSpacing:.8,
          background:game.tagColor, color:game.tagTxt,
        }}>{game.tag}</span>
        <span style={{ position:"absolute", top:8, right:8, fontSize:10, color:"var(--accent3)", fontWeight:700 }}>
          ⭐{game.rating}
        </span>
        <span style={{ position:"absolute", bottom:6, right:8, fontSize:14 }}>
          {game.screens.join(" ")}
        </span>
      </div>

      {/* Body */}
      <div style={{ padding:10 }}>
        <div style={{ fontWeight:700, fontSize:13, marginBottom:2, color:game.color }}>{game.title}</div>
        <div style={{ fontSize:10, color:"var(--muted)", marginBottom:8 }}>
          {game.genre} • {game.players} kishi
        </div>
        <div style={{ display:"flex", gap:6 }}>
          <button onClick={() => onPlay(game.id)} style={{
            flex:1, padding:"7px 0", borderRadius:6, border:"none",
            background:game.color, color:"#000",
            fontFamily:"'Exo 2',sans-serif", fontSize:11, fontWeight:700, cursor:"pointer",
            transition:"opacity .2s",
          }}>▶ O'yna</button>
          <button onClick={() => onAdd(game)} style={{
            padding:"7px 10px", borderRadius:6,
            border:"1px solid var(--border)", background:"transparent",
            color:"var(--muted)", cursor:"pointer", fontSize:11,
            transition:"all .2s",
          }}>{inLibrary ? "✅" : "+ Qo'sh"}</button>
        </div>
      </div>
    </div>
  );
}
