"use client";
import { useEffect, useRef } from "react";

export default function BlurGame({ channel, playerNum, connected }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const resize = () => { canvas.width=canvas.parentElement.clientWidth; canvas.height=canvas.parentElement.clientHeight; };
    resize(); window.addEventListener("resize", resize);
    const ctx = canvas.getContext("2d");
    const W=()=>canvas.width, H=()=>canvas.height;

    const g = {car:{x:0,y:0},speed:0,obstacles:[],coins:[],remoteObs:[],score:0,dead:false,t:0,roadOff:0,keys:{}};

    const reset=()=>{g.car={x:W()/2,y:H()*.8};g.speed=0;g.obstacles=[];g.coins=[];g.score=0;g.dead=false;g.t=0;};
    reset();

    const kd=e=>{g.keys[e.key.toLowerCase()]=true;if(["arrowup","arrowdown","arrowleft","arrowright"].includes(e.key.toLowerCase()))e.preventDefault();if(e.key.toLowerCase()==="r"&&g.dead)reset();};
    const ku=e=>{g.keys[e.key.toLowerCase()]=false;};
    window.addEventListener("keydown",kd); window.addEventListener("keyup",ku);

    if(channel) channel.onmessage=e=>{const d=e.data;if(d.player===playerNum)return;if(d.type==="obs")g.remoteObs.push({...d.item,y:d.item.y*H()});};

    function loop(){
      g.t++;
      const w=W(),h=H();
      const RL=w*.18,RR=w*.82;
      if(!g.dead){
        if(g.keys["arrowleft"]||g.keys["a"])g.car.x-=4;
        if(g.keys["arrowright"]||g.keys["d"])g.car.x+=4;
        if(g.keys["arrowup"]||g.keys["w"])g.speed=Math.min(g.speed+.4,14);
        else g.speed=Math.max(g.speed-.15,2);
        g.car.x=Math.max(RL+24,Math.min(RR-24,g.car.x));
        g.roadOff=(g.roadOff+g.speed)%80; g.score+=Math.round(g.speed*.08);
        if(g.t%55===0){
          const obs={x:RL+30+Math.random()*(RR-RL-60),y:-60,color:["#ef4444","#1d4ed8","#f59e0b"][Math.floor(Math.random()*3)]};
          g.obstacles.push(obs);
          if(channel&&connected) channel.postMessage({type:"obs",item:{...obs,y:obs.y/h},player:playerNum});
        }
        if(g.t%40===0)g.coins.push({x:RL+30+Math.random()*(RR-RL-60),y:-25});
        g.obstacles.forEach(o=>o.y+=g.speed); g.coins.forEach(c=>c.y+=g.speed);
        g.remoteObs.forEach(o=>o.y+=g.speed*.5);
        g.obstacles=g.obstacles.filter(o=>o.y<h+80); g.coins=g.coins.filter(c=>c.y<h+40); g.remoteObs=g.remoteObs.filter(o=>o.y<h+80);
        g.obstacles.forEach(o=>{if(Math.abs(o.x-g.car.x)<36&&Math.abs(o.y-g.car.y)<42)g.dead=true;});
        g.coins=g.coins.filter(c=>{if(Math.abs(c.x-g.car.x)<28&&Math.abs(c.y-g.car.y)<28){g.score+=200;return false;}return true;});
      }
      // Draw sky
      const sky=ctx.createLinearGradient(0,0,0,h*.36);
      sky.addColorStop(0,"#050810"); sky.addColorStop(1,"#0d1a3a");
      ctx.fillStyle=sky; ctx.fillRect(0,0,w,h*.36);
      for(let i=0;i<40;i++){const sx=(i*173+g.t*.04)%w,sy=(i*61)%(h*.3);ctx.fillStyle="rgba(255,255,255,.5)";ctx.fillRect(sx,sy,1.5,1.5);}
      ctx.fillStyle="#0d2b0d"; ctx.fillRect(0,h*.36,w,h);
      // Road
      const road=ctx.createLinearGradient(RL,0,RR,0);
      road.addColorStop(0,"#1a1a2e"); road.addColorStop(.5,"#252540"); road.addColorStop(1,"#1a1a2e");
      ctx.fillStyle=road; ctx.fillRect(RL,h*.36,RR-RL,h);
      ctx.strokeStyle="rgba(255,220,0,.7)"; ctx.lineWidth=3; ctx.setLineDash([50,40]); ctx.lineDashOffset=-g.roadOff*2;
      ctx.beginPath(); ctx.moveTo(w/2,h*.36); ctx.lineTo(w/2,h); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle="rgba(255,255,255,.6)"; ctx.lineWidth=4;
      ctx.beginPath(); ctx.moveTo(RL,h*.36); ctx.lineTo(RL,h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(RR,h*.36); ctx.lineTo(RR,h); ctx.stroke();
      // Coins
      g.coins.forEach(c=>{ctx.fillStyle="#ffd700";ctx.shadowColor="#ffd700";ctx.shadowBlur=10;ctx.beginPath();ctx.arc(c.x,c.y,10,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;});
      // Remote obstacles (dimmer)
      g.remoteObs.forEach(o=>{ctx.globalAlpha=.5;ctx.fillStyle=o.color;ctx.beginPath();ctx.roundRect(o.x-22,o.y-36,44,72,6);ctx.fill();ctx.globalAlpha=1;});
      // Obstacles
      g.obstacles.forEach(o=>{
        ctx.fillStyle=o.color; ctx.beginPath(); ctx.roundRect(o.x-22,o.y-36,44,72,6); ctx.fill();
        ctx.fillStyle="rgba(150,220,255,.6)"; ctx.fillRect(o.x-15,o.y-28,30,18);
        ctx.fillStyle="#111"; [[-26,-30],[-26,16],[18,-30],[18,16]].forEach(([dx,dy])=>ctx.fillRect(o.x+dx,o.y+dy,8,14));
      });
      // Player car
      ctx.fillStyle="#ec4899"; ctx.shadowColor="#ec4899"; ctx.shadowBlur=24;
      ctx.beginPath(); ctx.roundRect(g.car.x-22,g.car.y-38,44,76,6); ctx.fill(); ctx.shadowBlur=0;
      ctx.fillStyle="rgba(179,229,252,.7)"; ctx.fillRect(g.car.x-15,g.car.y-28,30,18);
      ctx.fillStyle="#111"; [[-26,-32],[-26,16],[18,-32],[18,16]].forEach(([dx,dy])=>ctx.fillRect(g.car.x+dx,g.car.y+dy,8,14));
      ctx.fillStyle="#ffd740"; ctx.fillRect(g.car.x-16,g.car.y-42,10,4); ctx.fillRect(g.car.x+6,g.car.y-42,10,4);
      // HUD
      ctx.fillStyle="rgba(5,8,16,.88)"; ctx.fillRect(0,h-44,w,44);
      ctx.fillStyle="#ec4899"; ctx.font="bold 13px 'Exo 2',sans-serif"; ctx.textAlign="left";
      ctx.fillText(`🏎 ${Math.round(g.speed*18)} km/h`,16,h-14);
      ctx.fillStyle="#ffd700"; ctx.fillText(`★ ${g.score}`,w*.35,h-14);
      ctx.fillStyle="#94a3b8"; ctx.textAlign="center"; ctx.fillText("← → Boshqar | ↑ Tezlat | R Restart",w/2,h-14); ctx.textAlign="left";
      if(g.dead){
        ctx.fillStyle="rgba(0,0,0,.82)"; ctx.fillRect(0,0,w,h);
        ctx.fillStyle="#ec4899"; ctx.font=`bold ${Math.min(56,w*.09)}px Orbitron,sans-serif`; ctx.textAlign="center";
        ctx.fillText("CRASH!",w/2,h/2-20);
        ctx.fillStyle="#ffd700"; ctx.font="20px 'Exo 2',sans-serif"; ctx.fillText(`Ball: ${g.score}`,w/2,h/2+16);
        ctx.fillStyle="#94a3b8"; ctx.font="14px 'Exo 2',sans-serif"; ctx.fillText("R — Qayta boshlash",w/2,h/2+46);
        ctx.textAlign="left";
      }
      rafRef.current=requestAnimationFrame(loop);
    }
    rafRef.current=requestAnimationFrame(loop);
    return()=>{cancelAnimationFrame(rafRef.current);window.removeEventListener("keydown",kd);window.removeEventListener("keyup",ku);window.removeEventListener("resize",resize);};
  },[channel,connected,playerNum]);

  return <canvas ref={canvasRef} style={{display:"block",width:"100%",height:"100%"}} />;
}
