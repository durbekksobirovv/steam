"use client";
import { useEffect, useRef, useState } from "react";

export default function CS16Game({ channel, playerNum, connected }) {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const rafRef = useRef(null);
  const [score, setScore] = useState(0);
  const [hp, setHp] = useState(100);
  const [ammo, setAmmo] = useState(30);

  useEffect(() => {
    const canvas = canvasRef.current;
    const resize = () => {
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const ctx = canvas.getContext("2d");
    const W = () => canvas.width, H = () => canvas.height;

    const g = stateRef.current = {
      player: { x: 0, y: 0, angle: 0, hp: 100 },
      enemies: [], bullets: [], remoteBullets: [],
      score: 0, ammo: 30, keys: {},
      mx: 0, my: 0, dead: false, spawnT: 0, t: 0,
    };

    const WALLS = () => {
      const w = W(), h = H();
      return [
        [w*.1,h*.15,w*.08,h*.12],[w*.3,h*.08,w*.1,h*.1],
        [w*.6,h*.12,w*.1,h*.1],[w*.1,h*.55,w*.08,h*.12],
        [w*.35,h*.3,w*.12,h*.15],[w*.62,h*.55,w*.1,h*.12],
        [w*.22,h*.22,w*.07,h*.09],[w*.52,h*.4,w*.07,h*.09],
      ];
    };

    function spawnEnemy() {
      const side = Math.floor(Math.random()*4);
      const w = W(), h = H();
      let x, y;
      if(side===0){x=Math.random()*w;y=0;}
      else if(side===1){x=w;y=Math.random()*h;}
      else if(side===2){x=Math.random()*w;y=h;}
      else{x=0;y=Math.random()*h;}
      g.enemies.push({x,y,hp:3});
    }

    function resetGame() {
      g.player={x:W()/2,y:H()/2,angle:0,hp:100};
      g.enemies=[];g.bullets=[];g.score=0;g.ammo=30;g.dead=false;g.spawnT=0;
    }
    resetGame();

    const kd = e => {
      g.keys[e.key.toLowerCase()]=true;
      if(e.key.toLowerCase()==="r"&&g.dead) resetGame();
    };
    const ku = e => { g.keys[e.key.toLowerCase()]=false; };
    const mm = e => {
      const r=canvas.getBoundingClientRect();
      g.mx=(e.clientX-r.left)*(canvas.width/r.width);
      g.my=(e.clientY-r.top)*(canvas.height/r.height);
    };
    const mc = e => {
      if(g.dead||g.ammo<=0)return;
      const r=canvas.getBoundingClientRect();
      const mx=(e.clientX-r.left)*(canvas.width/r.width);
      const my=(e.clientY-r.top)*(canvas.height/r.height);
      const dx=mx-g.player.x,dy=my-g.player.y,dist=Math.hypot(dx,dy);
      if(dist===0)return;
      const bul={x:g.player.x,y:g.player.y,dx:dx/dist*12,dy:dy/dist*12,life:80};
      g.bullets.push(bul);
      g.ammo--;
      if(channel&&connected) channel.postMessage({type:"bullet",x:bul.x/W(),y:bul.y/H(),dx:dx/dist,dy:dy/dist,player:playerNum});
    };

    window.addEventListener("keydown",kd);
    window.addEventListener("keyup",ku);
    canvas.addEventListener("mousemove",mm);
    canvas.addEventListener("click",mc);

    if(channel) {
      channel.onmessage = e => {
        const d=e.data;
        if(d.player===playerNum)return;
        if(d.type==="bullet") g.remoteBullets.push({x:d.x*W(),y:d.y*H(),dx:d.dx*12,dy:d.dy*12,life:80});
        if(d.type==="join") console.log("Player joined");
      };
    }

    function loop() {
      g.t++; g.spawnT++;
      const w=W(), h=H();
      if(g.spawnT>80&&g.enemies.length<10){spawnEnemy();g.spawnT=0;}
      if(!g.dead){
        const spd=3.5;
        if(g.keys["w"]||g.keys["arrowup"])g.player.y-=spd;
        if(g.keys["s"]||g.keys["arrowdown"])g.player.y+=spd;
        if(g.keys["a"]||g.keys["arrowleft"])g.player.x-=spd;
        if(g.keys["d"]||g.keys["arrowright"])g.player.x+=spd;
        g.player.x=Math.max(20,Math.min(w-20,g.player.x));
        g.player.y=Math.max(20,Math.min(h-20,g.player.y));
        g.player.angle=Math.atan2(g.my-g.player.y,g.mx-g.player.x);
        if(g.ammo<30&&g.t%120===0)g.ammo=Math.min(30,g.ammo+5);
        g.enemies.forEach(e=>{
          const dx=g.player.x-e.x,dy=g.player.y-e.y,dist=Math.hypot(dx,dy);
          if(dist>18){e.x+=dx/dist*1.6;e.y+=dy/dist*1.6;}
          if(dist<18){g.player.hp-=0.22;if(g.player.hp<=0)g.dead=true;}
        });
        g.bullets=g.bullets.filter(b=>b.life>0);
        g.bullets.forEach(b=>{b.x+=b.dx;b.y+=b.dy;b.life--;});
        g.remoteBullets=g.remoteBullets.filter(b=>b.life>0);
        g.remoteBullets.forEach(b=>{b.x+=b.dx;b.y+=b.dy;b.life--;});
        // Remote bullets also kill enemies
        [...g.bullets,...g.remoteBullets].forEach((b,bi,arr)=>{
          g.enemies.forEach((e,ei)=>{
            if(Math.hypot(b.x-e.x,b.y-e.y)<16){e.hp--;b.life=0;if(e.hp<=0){g.enemies.splice(ei,1);g.score+=100;}}
          });
        });
        setScore(g.score); setHp(Math.round(g.player.hp)); setAmmo(g.ammo);
      }

      ctx.fillStyle="#050b1a"; ctx.fillRect(0,0,w,h);
      // Grid
      ctx.strokeStyle="rgba(0,212,255,.04)"; ctx.lineWidth=1;
      for(let x=0;x<w;x+=44){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
      for(let y=0;y<h;y+=44){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
      // Walls
      WALLS().forEach(([wx,wy,ww,wh])=>{
        const grad=ctx.createLinearGradient(wx,wy,wx,wy+wh);
        grad.addColorStop(0,"#1a3a2a"); grad.addColorStop(1,"#0f2318");
        ctx.fillStyle=grad; ctx.fillRect(wx,wy,ww,wh);
        ctx.strokeStyle="rgba(0,212,255,.3)"; ctx.lineWidth=1.5; ctx.strokeRect(wx,wy,ww,wh);
      });
      // Remote bullets (purple)
      g.remoteBullets.forEach(b=>{
        ctx.fillStyle="#a78bfa"; ctx.shadowColor="#a78bfa"; ctx.shadowBlur=8;
        ctx.beginPath(); ctx.arc(b.x,b.y,3,0,Math.PI*2); ctx.fill(); ctx.shadowBlur=0;
      });
      // Bullets
      g.bullets.forEach(b=>{
        ctx.fillStyle="#ffd700"; ctx.shadowColor="#ffd700"; ctx.shadowBlur=8;
        ctx.beginPath(); ctx.arc(b.x,b.y,3,0,Math.PI*2); ctx.fill(); ctx.shadowBlur=0;
      });
      // Enemies
      g.enemies.forEach(e=>{
        ctx.fillStyle="#ef4444"; ctx.shadowColor="#ef4444"; ctx.shadowBlur=14;
        ctx.beginPath(); ctx.arc(e.x,e.y,13,0,Math.PI*2); ctx.fill(); ctx.shadowBlur=0;
        ctx.fillStyle="#333"; ctx.fillRect(e.x-18,e.y-20,36,4);
        ctx.fillStyle="#ef4444"; ctx.fillRect(e.x-18,e.y-20,(e.hp/3)*36,4);
        ctx.fillStyle="rgba(255,255,255,.8)"; ctx.fillRect(e.x-5,e.y-3,4,4); ctx.fillRect(e.x+1,e.y-3,4,4);
        ctx.fillStyle="#000"; ctx.fillRect(e.x-4,e.y-2,2,2); ctx.fillRect(e.x+2,e.y-2,2,2);
      });
      // Player
      const{x,y,angle}=g.player;
      ctx.save(); ctx.translate(x,y); ctx.rotate(angle);
      ctx.fillStyle="#00d4ff"; ctx.shadowColor="#00d4ff"; ctx.shadowBlur=18;
      ctx.beginPath(); ctx.arc(0,0,14,0,Math.PI*2); ctx.fill(); ctx.shadowBlur=0;
      ctx.fillStyle="rgba(255,255,255,.15)"; ctx.beginPath(); ctx.arc(0,0,14,0,Math.PI*2); ctx.fill();
      ctx.fillStyle="#888"; ctx.fillRect(8,-3,22,6);
      ctx.fillStyle="#00d4ff"; ctx.fillRect(8,-2,22,2);
      ctx.restore();
      // Crosshair
      ctx.strokeStyle="rgba(0,212,255,.7)"; ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(g.mx-10,g.my);ctx.lineTo(g.mx+10,g.my);ctx.stroke();
      ctx.beginPath();ctx.moveTo(g.mx,g.my-10);ctx.lineTo(g.mx,g.my+10);ctx.stroke();
      ctx.beginPath();ctx.arc(g.mx,g.my,5,0,Math.PI*2);ctx.stroke();
      // HUD bottom
      ctx.fillStyle="rgba(5,8,16,.88)"; ctx.fillRect(0,h-46,w,46);
      ctx.strokeStyle="rgba(0,212,255,.15)"; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(0,h-46); ctx.lineTo(w,h-46); ctx.stroke();
      const hpW=Math.min(180,w*.28);
      ctx.fillStyle="rgba(255,255,255,.1)"; ctx.fillRect(16,h-30,hpW,10);
      const hpC=g.player.hp>60?"#10b981":g.player.hp>30?"#f59e0b":"#ef4444";
      ctx.fillStyle=hpC; ctx.shadowColor=hpC; ctx.shadowBlur=6;
      ctx.fillRect(16,h-30,(g.player.hp/100)*hpW,10); ctx.shadowBlur=0;
      ctx.fillStyle="#e2e8f0"; ctx.font="bold 12px 'Exo 2',sans-serif";
      ctx.fillText(`❤ ${Math.round(g.player.hp)}`,16,h-14);
      ctx.fillStyle="#f59e0b"; ctx.fillText(`★ ${g.score}`,hpW+32,h-14);
      ctx.fillStyle="#94a3b8"; ctx.fillText(`🔫 ${g.ammo}/30`,hpW+120,h-14);
      if(connected) { ctx.fillStyle="#a78bfa"; ctx.fillText("🟣 Multiplayer",w-180,h-14); }
      // Title
      ctx.fillStyle="rgba(5,8,16,.75)"; ctx.fillRect(0,0,w,28);
      ctx.fillStyle="#00d4ff"; ctx.font="bold 12px 'Orbitron',sans-serif"; ctx.textAlign="center";
      ctx.fillText("◀ CS 1.6 UZUM STRIKE ▶",w/2,18); ctx.textAlign="left";

      if(g.dead){
        ctx.fillStyle="rgba(0,0,0,.82)"; ctx.fillRect(0,0,w,h);
        ctx.fillStyle="#ef4444"; ctx.font=`bold ${Math.min(56,w*.09)}px Orbitron,sans-serif`; ctx.textAlign="center";
        ctx.fillText("GAME OVER",w/2,h/2-30);
        ctx.fillStyle="#f59e0b"; ctx.font="bold 20px 'Exo 2',sans-serif"; ctx.fillText(`Ball: ${g.score}`,w/2,h/2+10);
        ctx.fillStyle="#94a3b8"; ctx.font="14px 'Exo 2',sans-serif"; ctx.fillText("R — Qayta boshlash",w/2,h/2+40);
        ctx.textAlign="left";
      }
      rafRef.current=requestAnimationFrame(loop);
    }
    rafRef.current=requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("keydown",kd);
      window.removeEventListener("keyup",ku);
      window.removeEventListener("resize",resize);
      canvas.removeEventListener("mousemove",mm);
      canvas.removeEventListener("click",mc);
    };
  }, [channel, connected, playerNum]);

  return (
    <canvas ref={canvasRef} style={{ display:"block", width:"100%", height:"100%", cursor:"crosshair" }} />
  );
}
