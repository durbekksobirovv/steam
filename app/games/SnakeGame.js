"use client";
import { useEffect, useRef } from "react";

export default function SnakeGame({ channel, playerNum, connected }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const resize = () => { canvas.width=canvas.parentElement.clientWidth; canvas.height=canvas.parentElement.clientHeight; };
    resize(); window.addEventListener("resize", resize);
    const ctx = canvas.getContext("2d");
    const W=()=>canvas.width, H=()=>canvas.height;
    const CELL=()=>Math.min(Math.floor(Math.min(W(),H())/24),30);
    const COLS=()=>Math.floor(W()/CELL()), ROWS=()=>Math.floor(H()/CELL());

    const rndFood=()=>({x:Math.floor(Math.random()*COLS()),y:Math.floor(Math.random()*ROWS())});
    const g={snake:[{x:12,y:10}],dir:{x:1,y:0},food:rndFood(),score:0,dead:false,t:0};
    const g2={snake:[{x:6,y:10}],dir:{x:1,y:0},food:rndFood(),score:0,dead:false};

    const kd=e=>{
      if(e.key==="ArrowUp"&&g.dir.y===0)g.dir={x:0,y:-1};
      else if(e.key==="ArrowDown"&&g.dir.y===0)g.dir={x:0,y:1};
      else if(e.key==="ArrowLeft"&&g.dir.x===0)g.dir={x:-1,y:0};
      else if(e.key==="ArrowRight"&&g.dir.x===0)g.dir={x:1,y:0};
      // P2 wasd
      else if(e.key==="w"&&g2.dir.y===0)g2.dir={x:0,y:-1};
      else if(e.key==="s"&&g2.dir.y===0)g2.dir={x:0,y:1};
      else if(e.key==="a"&&g2.dir.x===0)g2.dir={x:-1,y:0};
      else if(e.key==="d"&&g2.dir.x===0)g2.dir={x:1,y:0};
      else if(e.key.toLowerCase()==="r"){
        g.snake=[{x:12,y:10}];g.dir={x:1,y:0};g.food=rndFood();g.score=0;g.dead=false;
        g2.snake=[{x:6,y:10}];g2.dir={x:1,y:0};g2.food=rndFood();g2.score=0;g2.dead=false;
      }
      e.preventDefault();
    };
    window.addEventListener("keydown",kd);

    if(channel) {
      channel.onmessage=e=>{
        const d=e.data;
        if(d.player===playerNum)return;
        if(d.type==="snake_dir")g2.dir=d.dir;
      };
    }

    function loop(){
      g.t++;
      const w=W(),h=H(),cell=CELL(),cols=COLS(),rows=ROWS();
      const OX=Math.floor((w-cols*cell)/2), OY=Math.floor((h-rows*cell)/2);

      if(!g.dead&&g.t%7===0){
        const head={x:g.snake[0].x+g.dir.x,y:g.snake[0].y+g.dir.y};
        if(head.x<0||head.x>=cols||head.y<0||head.y>=rows||g.snake.some(s=>s.x===head.x&&s.y===head.y)){g.dead=true;}
        else{g.snake.unshift(head);if(head.x===g.food.x&&head.y===g.food.y){g.score+=10;g.food=rndFood();}else g.snake.pop();}
      }
      // P2 (local or remote)
      if(!g2.dead&&g.t%7===0&&(connected||true)){
        // Local P2 (WASD) or send via channel
        if(channel&&connected) channel.postMessage({type:"snake_dir",dir:g.dir,player:playerNum});
        const head={x:g2.snake[0].x+g2.dir.x,y:g2.snake[0].y+g2.dir.y};
        if(head.x<0||head.x>=cols||head.y<0||head.y>=rows||g2.snake.some(s=>s.x===head.x&&s.y===head.y)){g2.dead=true;}
        else{g2.snake.unshift(head);if(head.x===g2.food.x&&head.y===g2.food.y){g2.score+=10;g2.food=rndFood();}else g2.snake.pop();}
      }

      ctx.fillStyle="#050b1a"; ctx.fillRect(0,0,w,h);
      ctx.strokeStyle="rgba(0,212,255,.04)"; ctx.lineWidth=.5;
      for(let x=0;x<cols;x++){ctx.beginPath();ctx.moveTo(OX+x*cell,OY);ctx.lineTo(OX+x*cell,OY+rows*cell);ctx.stroke();}
      for(let y=0;y<rows;y++){ctx.beginPath();ctx.moveTo(OX,OY+y*cell);ctx.lineTo(OX+cols*cell,OY+y*cell);ctx.stroke();}

      // P1 snake (cyan)
      g.snake.forEach((s,i)=>{
        const t=i/g.snake.length;
        ctx.fillStyle=i===0?"#00d4ff":`hsl(190,80%,${50-t*15}%)`;
        if(i===0){ctx.shadowColor="#00d4ff";ctx.shadowBlur=16;}
        ctx.beginPath();ctx.roundRect(OX+s.x*cell+2,OY+s.y*cell+2,cell-4,cell-4,4);ctx.fill();ctx.shadowBlur=0;
      });
      // P2 snake (green)
      g2.snake.forEach((s,i)=>{
        const t=i/g2.snake.length;
        ctx.fillStyle=i===0?"#10b981":`hsl(160,70%,${42-t*12}%)`;
        if(i===0){ctx.shadowColor="#10b981";ctx.shadowBlur=16;}
        ctx.beginPath();ctx.roundRect(OX+s.x*cell+2,OY+s.y*cell+2,cell-4,cell-4,4);ctx.fill();ctx.shadowBlur=0;
      });
      // Foods
      [{food:g.food,color:"#ef4444"},{food:g2.food,color:"#f97316"}].forEach(({food,color})=>{
        ctx.fillStyle=color; ctx.shadowColor=color; ctx.shadowBlur=12;
        ctx.beginPath(); ctx.arc(OX+food.x*cell+cell/2,OY+food.y*cell+cell/2,cell/2-2,0,Math.PI*2); ctx.fill(); ctx.shadowBlur=0;
      });
      // HUD
      ctx.fillStyle="rgba(5,8,16,.88)"; ctx.fillRect(0,0,w,32);
      ctx.fillStyle="#00d4ff"; ctx.font="bold 13px 'Orbitron',sans-serif"; ctx.textAlign="center";
      ctx.fillText(`P1 ★${g.score}  🐍 SNAKE  P2 ★${g2.score}`,w/2,20); ctx.textAlign="left";
      ctx.fillStyle="#94a3b8"; ctx.font="11px 'Exo 2',sans-serif"; ctx.textAlign="right";
      ctx.fillText("P1: ↑↓←→   P2: WASD   R: Restart",w-12,20); ctx.textAlign="left";

      if(g.dead||g2.dead){
        ctx.fillStyle="rgba(0,0,0,.8)"; ctx.fillRect(0,0,w,h);
        const winner=g.dead?(g2.dead?"Hech kim":"P2 🟢"):"P1 🔵";
        ctx.fillStyle="#10b981"; ctx.font=`bold ${Math.min(48,w*.08)}px Orbitron,sans-serif`; ctx.textAlign="center";
        ctx.fillText(`${winner} G'alaba!`,w/2,h/2-20);
        ctx.fillStyle="#94a3b8"; ctx.font="14px 'Exo 2',sans-serif"; ctx.fillText("R — Qayta boshlash",w/2,h/2+20);
        ctx.textAlign="left";
      }
      rafRef.current=requestAnimationFrame(loop);
    }
    rafRef.current=requestAnimationFrame(loop);
    return()=>{cancelAnimationFrame(rafRef.current);window.removeEventListener("keydown",kd);window.removeEventListener("resize",resize);};
  },[channel,connected,playerNum]);

  return <canvas ref={canvasRef} style={{display:"block",width:"100%",height:"100%"}} />;
}
