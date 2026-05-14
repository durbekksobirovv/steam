"use client";
import { useEffect, useRef } from "react";

export default function PongGame({ channel, playerNum, connected }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const resize = () => { canvas.width=canvas.parentElement.clientWidth; canvas.height=canvas.parentElement.clientHeight; };
    resize(); window.addEventListener("resize", resize);
    const ctx = canvas.getContext("2d");
    const W=()=>canvas.width, H=()=>canvas.height;

    const g={ball:{x:0,y:0,dx:5,dy:3},p1:{y:0,score:0},p2:{y:0,score:0},keys:{},remoteY:0};
    const reset=()=>{const w=W(),h=H();g.ball={x:w/2,y:h/2,dx:5,dy:3};g.p1.y=h/2-60;g.p2.y=h/2-60;g.remoteY=h/2-60;};
    reset();

    const kd=e=>{g.keys[e.key.toLowerCase()]=true;};
    const ku=e=>{g.keys[e.key.toLowerCase()]=false;};
    window.addEventListener("keydown",kd); window.addEventListener("keyup",ku);

    if(channel) {
      channel.onmessage=e=>{
        const d=e.data;
        if(d.player===playerNum)return;
        if(d.type==="paddle")g.remoteY=d.y*H();
      };
    }

    function loop(){
      const w=W(),h=H(),PH=Math.min(100,h*.15),PW=14,SPD=5.5;
      // Move p1
      if(g.keys["w"]||g.keys["arrowup"])g.p1.y=Math.max(0,g.p1.y-SPD);
      if(g.keys["s"]||g.keys["arrowdown"])g.p1.y=Math.min(h-PH,g.p1.y+SPD);
      // Send p1 pos
      if(channel&&connected) channel.postMessage({type:"paddle",y:g.p1.y/h,player:playerNum});
      // p2: remote or AI
      if(connected)g.p2.y=Math.max(0,Math.min(h-PH,g.remoteY));
      else{if(g.ball.y>g.p2.y+PH/2)g.p2.y=Math.min(h-PH,g.p2.y+4);else g.p2.y=Math.max(0,g.p2.y-4);}
      // Ball
      g.ball.x+=g.ball.dx; g.ball.y+=g.ball.dy;
      if(g.ball.y<=0||g.ball.y>=h)g.ball.dy*=-1;
      if(g.ball.x<=32+PW&&g.ball.y>=g.p1.y&&g.ball.y<=g.p1.y+PH&&g.ball.dx<0){g.ball.dx*=-1.06;g.ball.dy+=(Math.random()-.5)*2;}
      if(g.ball.x>=w-32-PW&&g.ball.y>=g.p2.y&&g.ball.y<=g.p2.y+PH&&g.ball.dx>0){g.ball.dx*=-1.06;g.ball.dy+=(Math.random()-.5)*2;}
      g.ball.dx=Math.max(-14,Math.min(14,g.ball.dx));
      g.ball.dy=Math.max(-10,Math.min(10,g.ball.dy));
      if(g.ball.x<0){g.p2.score++;reset();}
      if(g.ball.x>w){g.p1.score++;reset();}

      // Draw
      ctx.fillStyle="#050810"; ctx.fillRect(0,0,w,h);
      ctx.strokeStyle="rgba(0,212,255,.03)"; ctx.lineWidth=1;
      for(let x=0;x<w;x+=60){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
      for(let y=0;y<h;y+=60){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
      ctx.setLineDash([20,16]); ctx.strokeStyle="rgba(255,255,255,.08)"; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(w/2,0); ctx.lineTo(w/2,h); ctx.stroke(); ctx.setLineDash([]);
      // Center circle
      ctx.strokeStyle="rgba(255,255,255,.05)"; ctx.lineWidth=1;
      ctx.beginPath(); ctx.arc(w/2,h/2,60,0,Math.PI*2); ctx.stroke();
      // Paddles
      ctx.fillStyle="#00d4ff"; ctx.shadowColor="#00d4ff"; ctx.shadowBlur=22;
      ctx.beginPath(); ctx.roundRect(28,g.p1.y,PW,PH,4); ctx.fill(); ctx.shadowBlur=0;
      const p2color=connected?"#a78bfa":"#ec4899";
      ctx.fillStyle=p2color; ctx.shadowColor=p2color; ctx.shadowBlur=22;
      ctx.beginPath(); ctx.roundRect(w-28-PW,g.p2.y,PW,PH,4); ctx.fill(); ctx.shadowBlur=0;
      // Ball
      ctx.fillStyle="#ffd700"; ctx.shadowColor="#ffd700"; ctx.shadowBlur=24;
      ctx.beginPath(); ctx.arc(g.ball.x,g.ball.y,11,0,Math.PI*2); ctx.fill(); ctx.shadowBlur=0;
      // Score
      ctx.textAlign="center";
      ctx.fillStyle="rgba(0,212,255,.55)"; ctx.font=`bold ${Math.min(72,h*.1)}px Orbitron,sans-serif`;
      ctx.fillText(g.p1.score,w/4,Math.min(88,h*.13));
      ctx.fillStyle=`${p2color}99`; ctx.fillText(g.p2.score,3*w/4,Math.min(88,h*.13));
      ctx.fillStyle="rgba(100,116,139,.6)"; ctx.font="12px 'Exo 2',sans-serif";
      ctx.fillText("SEN (W/S ↑↓)",w/4,Math.min(108,h*.16));
      ctx.fillText(connected?"DO'ST (P2)":"AI",3*w/4,Math.min(108,h*.16));
      ctx.textAlign="left";
      rafRef.current=requestAnimationFrame(loop);
    }
    rafRef.current=requestAnimationFrame(loop);
    return()=>{cancelAnimationFrame(rafRef.current);window.removeEventListener("keydown",kd);window.removeEventListener("keyup",ku);window.removeEventListener("resize",resize);};
  },[channel,connected,playerNum]);

  return <canvas ref={canvasRef} style={{display:"block",width:"100%",height:"100%"}} />;
}
