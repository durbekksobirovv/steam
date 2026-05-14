"use client";
import { useState, useCallback, useEffect } from "react";

const ROWS=8,COLS=8;
const COLORS=["#ef4444","#3b82f6","#22c55e","#f97316","#a855f7","#06b6d4","#f59e0b","#ec4899"];
const PIECES=[[[1,1],[1,1]],[[1,1,1]],[[1],[1],[1]],[[1,0],[1,1]],[[0,1],[1,1]],[[1,1,1],[0,1,0]],[[1]],[[1,1]]];
const makeGrid=()=>Array.from({length:ROWS},()=>Array(COLS).fill(null));
const rndPiece=()=>({shape:PIECES[Math.floor(Math.random()*PIECES.length)],color:COLORS[Math.floor(Math.random()*COLORS.length)]});

export default function BlockBlastGame({ channel, playerNum, connected }) {
  const [grid,setGrid]=useState(makeGrid);
  const [queue,setQueue]=useState([rndPiece(),rndPiece(),rndPiece()]);
  const [sel,setSel]=useState(0);
  const [score,setScore]=useState(0);
  const [combo,setCombo]=useState(0);
  const [over,setOver]=useState(false);
  const [hl,setHl]=useState(null);
  const [cell,setCell]=useState(60);

  useEffect(()=>{
    const resize=()=>{const c=Math.min(Math.floor(Math.min(window.innerWidth,window.innerHeight-120)/9),68);setCell(c);};
    resize(); window.addEventListener("resize",resize); return()=>window.removeEventListener("resize",resize);
  },[]);

  const canPlace=useCallback((g,piece,r,c)=>{
    for(let dr=0;dr<piece.shape.length;dr++)
      for(let dc=0;dc<piece.shape[dr].length;dc++)
        if(piece.shape[dr][dc]){const nr=r+dr,nc=c+dc;if(nr<0||nr>=ROWS||nc<0||nc>=COLS||g[nr][nc])return false;}
    return true;
  },[]);

  const place=useCallback((r,c)=>{
    const piece=queue[sel];
    if(!canPlace(grid,piece,r,c))return;
    const ng=grid.map(row=>[...row]);
    for(let dr=0;dr<piece.shape.length;dr++)
      for(let dc=0;dc<piece.shape[dr].length;dc++)
        if(piece.shape[dr][dc])ng[r+dr][c+dc]=piece.color;
    const rC=[],cC=[];
    for(let row=0;row<ROWS;row++)if(ng[row].every(c=>c))rC.push(row);
    for(let col=0;col<COLS;col++)if(ng.every(row=>row[col]))cC.push(col);
    rC.forEach(r=>ng[r].fill(null));
    cC.forEach(col=>ng.forEach(row=>row[col]=null));
    const cleared=rC.length+cC.length;
    const nc=cleared>0?combo+1:0;
    const pts=piece.shape.flat().filter(Boolean).length*10+cleared*150*(nc+1);
    setScore(s=>s+pts); setCombo(nc); setGrid(ng); setHl(null);
    const nq=[...queue]; nq[sel]=rndPiece(); setQueue(nq);
    if(channel&&connected) channel.postMessage({type:"place",r,c,piece,player:playerNum});
    const has=nq.some(p=>Array.from({length:ROWS},(_,r)=>Array.from({length:COLS},(_,c)=>({r,c}))).flat().some(({r,c})=>canPlace(ng,p,r,c)));
    if(!has)setOver(true);
  },[grid,queue,sel,combo,canPlace,channel,connected,playerNum]);

  const hover=(r,c)=>{
    const piece=queue[sel];
    if(canPlace(grid,piece,r,c)){
      const cells=[];
      for(let dr=0;dr<piece.shape.length;dr++)
        for(let dc=0;dc<piece.shape[dr].length;dc++)
          if(piece.shape[dr][dc])cells.push([r+dr,c+dc]);
      setHl({cells,color:piece.color});
    } else setHl(null);
  };

  const restart=()=>{setGrid(makeGrid());setScore(0);setCombo(0);setQueue([rndPiece(),rndPiece(),rndPiece()]);setOver(false);setSel(0);};

  return (
    <div style={{width:"100%",height:"100%",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:"#050810",gap:12,overflow:"hidden",padding:12}}>
      <div style={{display:"flex",alignItems:"center",gap:16}}>
        <div style={{fontFamily:"'Orbitron',monospace",fontSize:14,color:"#00d4ff",fontWeight:700}}>★ {score}</div>
        {combo>1&&<div style={{color:"#f59e0b",fontWeight:700,fontSize:13,animation:"pulse 1s infinite"}}>x{combo} COMBO!</div>}
        {over&&<button onClick={restart} style={{padding:"6px 14px",borderRadius:6,border:"1px solid #f59e0b",background:"transparent",color:"#f59e0b",cursor:"pointer",fontFamily:"'Exo 2',sans-serif",fontSize:12,fontWeight:700}}>Qayta boshlash</button>}
      </div>

      <div style={{display:"flex",gap:16,alignItems:"flex-start"}}>
        {/* Grid */}
        <div onMouseLeave={()=>setHl(null)} style={{display:"grid",gridTemplateColumns:`repeat(${COLS},${cell}px)`,gap:2,background:"#111827",padding:8,borderRadius:12,border:"1px solid rgba(0,212,255,.2)"}}>
          {grid.map((row,r)=>row.map((c,ci)=>{
            const isHL=hl?.cells.some(([hr,hc])=>hr===r&&hc===ci);
            return(
              <div key={`${r}-${ci}`} onClick={()=>place(r,ci)} onMouseEnter={()=>hover(r,ci)}
                style={{width:cell,height:cell,borderRadius:6,cursor:"pointer",transition:"all .08s",
                  background:c?c:isHL?hl.color+"55":"rgba(255,255,255,.03)",
                  border:`1px solid ${c?c+"66":isHL?hl.color:"rgba(255,255,255,.06)"}`,
                  boxShadow:c?`0 0 8px ${c}55`:"none",
                  transform:isHL?"scale(.94)":"scale(1)",
                }}
              />
            );
          }))}
        </div>

        {/* Queue */}
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          <div style={{fontSize:11,color:"var(--muted)",textAlign:"center"}}>Parcha tanlang</div>
          {queue.map((piece,idx)=>(
            <div key={idx} onClick={()=>setSel(idx)} style={{
              cursor:"pointer",padding:10,borderRadius:10,transition:"all .2s",
              background:sel===idx?"rgba(0,212,255,.08)":"#111827",
              border:`${sel===idx?2:1}px solid ${sel===idx?"rgba(0,212,255,.6)":"rgba(255,255,255,.1)"}`,
              boxShadow:sel===idx?`0 0 14px rgba(0,212,255,.2)`:"none",
            }}>
              <div style={{display:"grid",gridTemplateColumns:`repeat(${piece.shape[0].length},${Math.min(cell*.45,26)}px)`,gap:2}}>
                {piece.shape.map((row,r)=>row.map((c,ci)=>(
                  <div key={`${r}-${ci}`} style={{
                    width:Math.min(cell*.45,26),height:Math.min(cell*.45,26),borderRadius:4,
                    background:c?piece.color:"transparent",
                    boxShadow:c?`0 0 5px ${piece.color}`:"none",
                  }}/>
                )))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {over&&(
        <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,.85)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:16}}>
          <div style={{fontSize:48}}>💥</div>
          <div style={{fontFamily:"'Orbitron',monospace",fontSize:24,color:"#f59e0b",fontWeight:900}}>O'YIN TUGADI</div>
          <div style={{color:"#e2e8f0",fontSize:18}}>Ball: {score}</div>
          <button onClick={restart} style={{padding:"10px 24px",borderRadius:8,border:"none",background:"#f59e0b",color:"#000",fontFamily:"'Exo 2',sans-serif",fontSize:14,fontWeight:700,cursor:"pointer"}}>Qayta O'yna</button>
        </div>
      )}
    </div>
  );
}
