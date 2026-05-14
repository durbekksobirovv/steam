"use client";
export default function Notification({ message }) {
  return (
    <div style={{
      position:"fixed", top:16, right:16, zIndex:9999,
      background:"var(--green)", color:"#000",
      padding:"10px 18px", borderRadius:8,
      fontSize:13, fontWeight:700,
      fontFamily:"'Exo 2',sans-serif",
      transition:"all .3s",
      transform: message ? "translateX(0)" : "translateX(220px)",
      opacity: message ? 1 : 0,
      pointerEvents:"none",
    }}>
      {message || ""}
    </div>
  );
}
