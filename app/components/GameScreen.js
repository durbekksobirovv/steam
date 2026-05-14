"use client";
import { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";

const gameComponents = {
  cs16:       dynamic(() => import("../games/CS16Game"),       { ssr: false }),
  blur:       dynamic(() => import("../games/BlurGame"),       { ssr: false }),
  blockblast: dynamic(() => import("../games/BlockBlastGame"), { ssr: false }),
  snake:      dynamic(() => import("../games/SnakeGame"),      { ssr: false }),
  pong:       dynamic(() => import("../games/PongGame"),       { ssr: false }),
  paint:      dynamic(() => import("../games/PaintGame"),      { ssr: false }),
};

export default function GameScreen({ game, onExit }) {
  const [room, setRoom] = useState("room1");
  const [connected, setConnected] = useState(false);
  const [playerNum, setPlayerNum] = useState(1);
  const [channel, setChannel] = useState(null);
  const [msg, setMsg] = useState("");

  const GameComp = gameComponents[game.id];

  const joinRoom = () => {
    if (channel) channel.close();
    const ch = new BroadcastChannel(`steamuz_${game.id}_${room}`);
    const pNum = Math.floor(Math.random() * 9000) + 1000;
    setPlayerNum(pNum);
    setChannel(ch);
    setConnected(true);
    setMsg(`✅ "${room}" xonasiga ulandi (Karta #${pNum})`);
    ch.postMessage({ type: "join", player: pNum });
    setTimeout(() => setMsg(""), 3000);
  };

  const leaveRoom = () => {
    if (channel) { channel.close(); setChannel(null); }
    setConnected(false);
    setMsg("");
  };

  useEffect(() => () => { if (channel) channel.close(); }, []);

  return (
    <div style={{
      position:"fixed", inset:0, background:"var(--bg)", zIndex:200,
      display:"flex", flexDirection:"column",
    }}>
      {/* Top bar */}
      <div style={{
        display:"flex", alignItems:"center", gap:12, padding:"0 16px",
        height:48, background:"rgba(5,8,16,.97)", borderBottom:"1px solid var(--border)",
        flexShrink:0,
      }}>
        <button onClick={() => { leaveRoom(); onExit(); }} style={{
          padding:"5px 12px", borderRadius:6,
          border:"1px solid var(--border)", background:"transparent",
          color:"var(--muted)", cursor:"pointer",
          fontFamily:"'Exo 2',sans-serif", fontSize:12,
          transition:"all .2s",
        }}
          onMouseEnter={e => { e.target.style.borderColor="var(--accent)"; e.target.style.color="var(--accent)"; }}
          onMouseLeave={e => { e.target.style.borderColor="var(--border)"; e.target.style.color="var(--muted)"; }}
        >← Orqaga</button>

        <div style={{ fontFamily:"'Orbitron',monospace", fontSize:13, color:"var(--accent)", fontWeight:700 }}>
          {game.icon} {game.title}
        </div>

        {game.mp && (
          <div style={{ display:"flex", alignItems:"center", gap:8, marginLeft:8 }}>
            <input value={room} onChange={e => setRoom(e.target.value)} style={{
              background:"var(--bg3)", border:"1px solid var(--border)", borderRadius:6,
              color:"var(--text)", fontSize:12, padding:"4px 8px", width:90,
              fontFamily:"'Exo 2',sans-serif",
            }} placeholder="xona nomi" />
            {!connected
              ? <button onClick={joinRoom} style={{
                  padding:"4px 10px", borderRadius:6, border:"1px solid var(--accent)",
                  background:"transparent", color:"var(--accent)", cursor:"pointer",
                  fontSize:11, fontWeight:700, fontFamily:"'Exo 2',sans-serif",
                }}>Ulash</button>
              : <button onClick={leaveRoom} style={{
                  padding:"4px 10px", borderRadius:6, border:"1px solid var(--red)",
                  background:"transparent", color:"var(--red)", cursor:"pointer",
                  fontSize:11, fontWeight:700, fontFamily:"'Exo 2',sans-serif",
                }}>Uzish</button>
            }
            {msg && <span style={{ fontSize:11, color:"var(--green)" }}>{msg}</span>}
          </div>
        )}

        <div style={{ marginLeft:"auto" }}>
          <span style={{
            padding:"3px 10px", borderRadius:4, fontSize:10, fontWeight:700,
            background: connected ? "rgba(16,185,129,.18)" : "rgba(100,116,139,.12)",
            color: connected ? "var(--green)" : "var(--muted)",
            border: `1px solid ${connected ? "rgba(16,185,129,.3)" : "rgba(100,116,139,.2)"}`,
          }}>
            {connected ? "● Online" : "● Offline"}
          </span>
        </div>
      </div>

      {/* Game area */}
      <div style={{ flex:1, position:"relative", overflow:"hidden" }}>
        {GameComp && (
          <GameComp
            channel={channel}
            playerNum={playerNum}
            connected={connected}
          />
        )}
      </div>
    </div>
  );
}
