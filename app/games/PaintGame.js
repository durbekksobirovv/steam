"use client";
import { useEffect, useRef, useState } from "react";

const COLORS=["#000000","#ffffff","#ef4444","#f97316","#f59e0b","#22c55e","#06b6d4","#3b82f6","#8b5cf6","#ec4899","#84cc16","#14b8a6","#f43f5e","#6366f1","#fbbf24","#34d399","#60a5fa","#e879f9","#fb923c","#4ade80","#a78bfa","#38bdf8"];
const TOOLS=[
  {id:"pen",icon:"✏️",label:"Qalam"},
  {id:"brush",icon:"🖌️",label:"Mo'yqalam"},
  {id:"spray",icon:"💨",label:"Sprey"},
  {id:"marker",icon:"🖊️",label:"Marker"},
  {id:"line",icon:"📏",label:"Chiziq"},
  {id:"rect",icon:"⬜",label:"To'rtburchak"},
  {id:"circle",icon:"⭕",label:"Doira"},
  {id:"fill",icon:"🪣",label:"To'ldirish"},
  {id:"eraser",icon:"🧹",label:"O'chirg'ich"},
];

export default function PaintGame({ channel, playerNum, connected }) {
  const canvasRef=useRef(null);
  const [tool,setToolState]=useState("pen");
  const [color,setColor]=useState("#000000");
  const [size,setSize]=useState(8);
  const [opacity,setOpacity]=useState(100);
  const [users,setUsers]=useState(1);
  const toolRef=useRef("pen");
  const colorRef=useRef("#000000");
  const sizeRef=useRef(8);
  const opacityRef=useRef(1);
  const isDrawing=useRef(false);
  const lastPos=useRef({x:0,y:0});
  const snapPos=useRef({x:0,y:0});

  const setTool=v=>{setToolState(v);toolRef.current=v;};
  const setCol=v=>{setColor(v);colorRef.current=v;};
  const setSz=v=>{setSize(v);sizeRef.current=v;};
  const setOp=v=>{setOpacity(v);opacityRef.current=v/100;};

  useEffect(()=>{
    const canvas=canvasRef.current;
    const resize=()=>{
      const old=canvas.toDataURL();
      canvas.width=canvas.parentElement.clientWidth;
      canvas.height=canvas.parentElement.clientHeight;
      const ctx=canvas.getContext("2d");
      ctx.fillStyle="#ffffff"; ctx.fillRect(0,0,canvas.width,canvas.height);
      const img=new Image(); img.onload=()=>ctx.drawImage(img,0,0); img.src=old;
    };
    canvas.width=canvas.parentElement.clientWidth;
    canvas.height=canvas.parentElement.clientHeight;
    const ctx=canvas.getContext("2d");
    ctx.fillStyle="#ffffff"; ctx.fillRect(0,0,canvas.width,canvas.height);
    window.addEventListener("resize",resize);

    if(channel){
      channel.onmessage=e=>{
        const d=e.data;
        if(d.player===playerNum)return;
        if(d.type==="draw"){
          applyDraw(ctx,canvas,d.x1*canvas.width,d.y1*canvas.height,d.x2*canvas.width,d.y2*canvas.height,d.tool,d.color,d.size*Math.min(canvas.width,canvas.height),d.opacity);
        }
        if(d.type==="clear"){ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);}
        if(d.type==="join"){setUsers(u=>u+1);}
      };
    }

    const getPos=e=>{
      const rect=canvas.getBoundingClientRect();
      const src=e.touches?e.touches[0]:e;
      return{x:(src.clientX-rect.left)*(canvas.width/rect.width),y:(src.clientY-rect.top)*(canvas.height/rect.height)};
    };

    const startDraw=e=>{
      e.preventDefault();
      const pos=getPos(e);
      isDrawing.current=true;
      lastPos.current=pos; snapPos.current=pos;
      if(toolRef.current==="fill"){
        floodFill(ctx,canvas,Math.round(pos.x),Math.round(pos.y),colorRef.current);
      }
    };
    const moveDraw=e=>{
      e.preventDefault();
      if(!isDrawing.current)return;
      const pos=getPos(e);
      if(toolRef.current==="pen"||toolRef.current==="brush"||toolRef.current==="spray"||toolRef.current==="marker"||toolRef.current==="eraser"){
        applyDraw(ctx,canvas,lastPos.current.x,lastPos.current.y,pos.x,pos.y,toolRef.current,colorRef.current,sizeRef.current,opacityRef.current);
        if(channel&&connected) channel.postMessage({type:"draw",x1:lastPos.current.x/canvas.width,y1:lastPos.current.y/canvas.height,x2:pos.x/canvas.width,y2:pos.y/canvas.height,tool:toolRef.current,color:colorRef.current,size:sizeRef.current/Math.min(canvas.width,canvas.height),opacity:opacityRef.current,player:playerNum});
      }
      lastPos.current=pos;
    };
    const endDraw=e=>{
      if(!isDrawing.current)return;
      isDrawing.current=false;
      if(["line","rect","circle"].includes(toolRef.current)){
        const pos=lastPos.current;
        applyShape(ctx,snapPos.current.x,snapPos.current.y,pos.x,pos.y,toolRef.current,colorRef.current,sizeRef.current,opacityRef.current);
        if(channel&&connected) channel.postMessage({type:"draw",x1:snapPos.current.x/canvas.width,y1:snapPos.current.y/canvas.height,x2:pos.x/canvas.width,y2:pos.y/canvas.height,tool:toolRef.current,color:colorRef.current,size:sizeRef.current/Math.min(canvas.width,canvas.height),opacity:opacityRef.current,player:playerNum});
      }
    };

    canvas.addEventListener("mousedown",startDraw);
    canvas.addEventListener("mousemove",moveDraw);
    canvas.addEventListener("mouseup",endDraw);
    canvas.addEventListener("mouseleave",endDraw);
    canvas.addEventListener("touchstart",startDraw,{passive:false});
    canvas.addEventListener("touchmove",moveDraw,{passive:false});
    canvas.addEventListener("touchend",endDraw);

    return()=>{
      window.removeEventListener("resize",resize);
      canvas.removeEventListener("mousedown",startDraw);
      canvas.removeEventListener("mousemove",moveDraw);
      canvas.removeEventListener("mouseup",endDraw);
      canvas.removeEventListener("mouseleave",endDraw);
    };
  },[channel,connected,playerNum]);

  function applyDraw(ctx,canvas,x1,y1,x2,y2,t,col,sz,op){
    ctx.globalAlpha=op;
    ctx.lineCap="round"; ctx.lineJoin="round";
    if(t==="pen"){ctx.strokeStyle=col;ctx.lineWidth=sz;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
    else if(t==="brush"){ctx.strokeStyle=col;ctx.lineWidth=sz*2.5;ctx.globalAlpha=op*.3;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.lineWidth=sz;ctx.globalAlpha=op;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
    else if(t==="spray"){for(let i=0;i<25;i++){const a=Math.random()*Math.PI*2,r=Math.random()*sz*2;ctx.fillStyle=col;ctx.globalAlpha=Math.random()*op*.4;ctx.fillRect(x2+Math.cos(a)*r,y2+Math.sin(a)*r,1.5,1.5);}ctx.globalAlpha=1;}
    else if(t==="marker"){ctx.strokeStyle=col;ctx.lineWidth=sz*3;ctx.globalAlpha=op*.55;ctx.lineCap="square";ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
    else if(t==="eraser"){ctx.strokeStyle="#ffffff";ctx.lineWidth=sz*2.5;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
    else if(["line","rect","circle"].includes(t)){applyShape(ctx,x1,y1,x2,y2,t,col,sz,op);}
    ctx.globalAlpha=1;
  }

  function applyShape(ctx,x1,y1,x2,y2,t,col,sz,op){
    ctx.globalAlpha=op; ctx.strokeStyle=col; ctx.lineWidth=sz; ctx.lineCap="round";
    if(t==="line"){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
    else if(t==="rect"){ctx.strokeRect(x1,y1,x2-x1,y2-y1);}
    else if(t==="circle"){ctx.beginPath();ctx.ellipse((x1+x2)/2,(y1+y2)/2,Math.abs(x2-x1)/2,Math.abs(y2-y1)/2,0,0,Math.PI*2);ctx.stroke();}
    ctx.globalAlpha=1;
  }

  function floodFill(ctx,canvas,x,y,fillColor){
    const img=ctx.getImageData(0,0,canvas.width,canvas.height);
    const data=img.data;
    const idx=(y*canvas.width+x)*4;
    const sr=data[idx],sg=data[idx+1],sb=data[idx+2];
    const fc=parseInt(fillColor.slice(1),16);
    const fr=(fc>>16)&255,fg=(fc>>8)&255,fb=fc&255;
    if(sr===fr&&sg===fg&&sb===fb)return;
    const stack=[[x,y]];
    while(stack.length){
      const[cx,cy]=stack.pop();
      const i=(cy*canvas.width+cx)*4;
      if(cx<0||cx>=canvas.width||cy<0||cy>=canvas.height)continue;
      if(data[i]!==sr||data[i+1]!==sg||data[i+2]!==sb)continue;
      data[i]=fr;data[i+1]=fg;data[i+2]=fb;data[i+3]=255;
      stack.push([cx+1,cy],[cx-1,cy],[cx,cy+1],[cx,cy-1]);
    }
    ctx.putImageData(img,0,0);
  }

  const clear=()=>{
    const ctx=canvasRef.current.getContext("2d");
    ctx.fillStyle="#fff"; ctx.fillRect(0,0,canvasRef.current.width,canvasRef.current.height);
    if(channel&&connected) channel.postMessage({type:"clear",player:playerNum});
  };

  const save=()=>{
    const a=document.createElement("a");
    a.href=canvasRef.current.toDataURL("image/png");
    a.download=`rasm_${Date.now()}.png`; a.click();
  };

  const TB={display:"flex",alignItems:"center",gap:2,padding:"6px 12px",
    background:"rgba(5,8,16,.97)",borderBottom:"1px solid #1e2d4a",
    flexWrap:"wrap",flexShrink:0,zIndex:10,position:"relative"};

  return (
    <div style={{width:"100%",height:"100%",display:"flex",flexDirection:"column",overflow:"hidden"}}>
      {/* Toolbar */}
      <div style={TB}>
        {/* Tools */}
        {TOOLS.map(t=>(
          <button key={t.id} onClick={()=>setTool(t.id)} title={t.label} style={{
            width:30,height:30,borderRadius:6,border:`1px solid ${tool===t.id?"#00d4ff":"#1e2d4a"}`,
            background:tool===t.id?"rgba(0,212,255,.15)":"transparent",
            cursor:"pointer",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center",
            color:tool===t.id?"#00d4ff":"#64748b",transition:"all .2s",flexShrink:0,
          }}>{t.icon}</button>
        ))}

        <div style={{width:1,height:22,background:"#1e2d4a",margin:"0 4px",flexShrink:0}}/>

        {/* Colors */}
        <div style={{display:"flex",gap:3,flexWrap:"wrap",maxWidth:220,flexShrink:0}}>
          {COLORS.map(c=>(
            <div key={c} onClick={()=>setCol(c)} style={{
              width:20,height:20,borderRadius:"50%",cursor:"pointer",
              background:c,flexShrink:0,
              border:color===c?"2.5px solid #fff":"2px solid transparent",
              transform:color===c?"scale(1.2)":"scale(1)",
              transition:"all .15s",
              outline:c==="#ffffff"?"1px solid rgba(255,255,255,.3)":"none",
            }}/>
          ))}
          <input type="color" value={color} onChange={e=>setCol(e.target.value)}
            style={{width:22,height:22,borderRadius:6,border:"1px solid #1e2d4a",cursor:"pointer",padding:1}}/>
        </div>

        <div style={{width:1,height:22,background:"#1e2d4a",margin:"0 4px",flexShrink:0}}/>

        <span style={{fontSize:10,color:"#64748b",whiteSpace:"nowrap"}}>Hajm:</span>
        <input type="range" min={1} max={60} value={size} onChange={e=>setSz(+e.target.value)}
          style={{width:80,accentColor:"#00d4ff"}}/>
        <span style={{fontSize:11,color:"#00d4ff",minWidth:20}}>{size}</span>

        <div style={{width:1,height:22,background:"#1e2d4a",margin:"0 4px",flexShrink:0}}/>

        <span style={{fontSize:10,color:"#64748b",whiteSpace:"nowrap"}}>Shaffoflik:</span>
        <input type="range" min={5} max={100} value={opacity} onChange={e=>setOp(+e.target.value)}
          style={{width:70,accentColor:"#7c3aed"}}/>
        <span style={{fontSize:11,color:"#a78bfa",minWidth:32}}>{opacity}%</span>

        <div style={{width:1,height:22,background:"#1e2d4a",margin:"0 4px",flexShrink:0}}/>

        <button onClick={clear} style={{padding:"4px 10px",borderRadius:6,border:"1px solid #ef4444",background:"transparent",color:"#ef4444",cursor:"pointer",fontSize:11,fontWeight:700,fontFamily:"'Exo 2',sans-serif"}}>🗑 Tozala</button>
        <button onClick={save} style={{padding:"4px 10px",borderRadius:6,border:"1px solid #10b981",background:"transparent",color:"#10b981",cursor:"pointer",fontSize:11,fontWeight:700,fontFamily:"'Exo 2',sans-serif"}}>💾 Saqlash</button>

        {connected&&<span style={{fontSize:11,color:"#10b981",marginLeft:6}}>🟢 {users} kishi ulangan</span>}
      </div>

      {/* Canvas */}
      <div style={{flex:1,position:"relative",overflow:"hidden"}}>
        <canvas ref={canvasRef} style={{display:"block",width:"100%",height:"100%",cursor:"crosshair",touchAction:"none"}}/>
      </div>
    </div>
  );
}
