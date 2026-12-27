/* 奶蛙宇宙 · 活星野：缓慢呼吸的星点、流动星尘与偶发流星 */
(function(){
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let canvas=null, ctx=null, w=0, h=0, dpr=1;
  let stars=[], crosses=[], shooting=[], dust=[], raf=0, last=0, nextShoot=0;
  let ptr={x:-9999,y:-9999,active:false};
  let glowSprite=null, started=false, resizeTimer=0;
  function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  function makeGlow(){
    const c=document.createElement('canvas'); c.width=c.height=48;
    const g=c.getContext('2d');
    const rg=g.createRadialGradient(24,24,0,24,24,24);
    rg.addColorStop(0,'rgba(244,214,150,.85)');
    rg.addColorStop(.25,'rgba(240,205,140,.38)');
    rg.addColorStop(1,'rgba(240,205,140,0)');
    g.fillStyle=rg; g.fillRect(0,0,48,48);
    return c;
  }
  function setup(){
    canvas=document.getElementById('stars'); if(!canvas) return false;
    const stage=canvas.parentElement;
    w=stage.clientWidth||window.innerWidth; h=stage.scrollHeight||window.innerHeight;
    dpr=Math.min(window.devicePixelRatio||1,1.6);
    canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
    ctx=canvas.getContext('2d'); ctx.setTransform(dpr,0,0,dpr,0,0);
    const R=mulberry32(20261027);
    const n=Math.round(w*h/1750);
    stars=[];
    for(let i=0;i<n;i++){
      const r=R();
      const size=r>0.982?2.4:(r>0.90?1.3:0.8);
      const s={x:R()*w, y:R()*h, size, a:0.16+R()*0.55, warm:R()>0.68, tw:0.35+R()*1.7, ph:R()*6.283, big:size>1.8};
      s.bright=1; stars.push(s);
    }
    // 十字星芒
    const cn=Math.max(10,Math.round(w/110)); crosses=[];
    for(let i=0;i<cn;i++){
      crosses.push({x:R()*w, y:R()*h, s:3.5+R()*5, tw:0.5+R()*1.1, ph:R()*6.283, a:0.3+R()*0.35});
    }
    if(!glowSprite) glowSprite=makeGlow();
    // 星尘微粒：指针斥力 + 回位弹簧 + 阻尼
    dust=[]; const dn=Math.round(w*h/24000);
    for(let i=0;i<dn;i++){
      const bx=R()*w, by=R()*h;
      dust.push({bx,by,x:bx,y:by,vx:0,vy:0,r:0.7+R()*1.3,a:0.18+R()*0.32,warm:R()>0.55,ph:R()*6.283});
    }
    return true;
  }
  function drawStars(T){
    // 指针视差（极轻）
    if(ptr.active){ ptr.sx=(ptr.sx||0); }
    ctx.clearRect(0,0,w,h);
    for(const s of stars){
      const a=s.a*(0.52+0.48*Math.sin(T*s.tw+s.ph));
      if(a<=0.02) continue;
      ctx.beginPath(); ctx.arc(s.x,s.y,s.size,0,6.2832);
      ctx.fillStyle=s.warm?`rgba(240,208,150,${a.toFixed(3)})`:`rgba(206,218,240,${a.toFixed(3)})`;
      ctx.fill();
      if(s.big && glowSprite){
        const gs=s.size*13;
        ctx.globalAlpha=Math.min(1,a*0.9);
        ctx.drawImage(glowSprite,s.x-gs/2,s.y-gs/2,gs,gs);
        ctx.globalAlpha=1;
      }
    }
    for(const c of crosses){
      const a=c.a*(0.45+0.55*Math.sin(T*c.tw+c.ph));
      ctx.strokeStyle=`rgba(244,224,180,${Math.max(0,a).toFixed(3)})`; ctx.lineWidth=0.8;
      ctx.beginPath(); ctx.moveTo(c.x-c.s,c.y); ctx.lineTo(c.x+c.s,c.y); ctx.moveTo(c.x,c.y-c.s); ctx.lineTo(c.x,c.y+c.s); ctx.stroke();
      ctx.beginPath(); ctx.arc(c.x,c.y,1.2,0,6.2832); ctx.fillStyle=`rgba(255,246,224,${Math.max(0,a+0.18).toFixed(3)})`; ctx.fill();
    }
  }
  function drawDust(dt,T){
    if(!ctx) return;
    for(const d of dust){
      if(ptr.active){
        const dx=d.x-ptr.x, dy=d.y-ptr.y, dist=Math.hypot(dx,dy);
        if(dist<150 && dist>0.5){ const f=(1-dist/150); const k=f*f*0.085; d.vx+=dx/dist*k; d.vy+=dy/dist*k; }
      }
      // 缓慢的星风轨道 + 回位弹簧
      const driftX=Math.cos(T*0.17+d.ph)*0.018, driftY=Math.sin(T*0.13+d.ph)*0.012;
      d.vx+=(d.bx-d.x)*0.00075+driftX; d.vy+=(d.by-d.y)*0.00075+driftY;
      d.vx*=0.935; d.vy*=0.935; d.x+=d.vx*dt*60; d.y+=d.vy*dt*60;
      const tw=0.62+0.38*Math.sin(T*1.1+d.ph);
      ctx.strokeStyle=d.warm?`rgba(244,214,150,${(d.a*tw).toFixed(3)})`:`rgba(196,214,244,${(d.a*tw*0.9).toFixed(3)})`;
      ctx.lineWidth=d.r; ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(d.x-d.vx*2.6,d.y-d.vy*2.6); ctx.lineTo(d.x,d.y); ctx.stroke();
    }
  }
  function drawShooting(dt,T){
    if(!nextShoot) nextShoot=T+2.5+Math.random()*4;
    if(T>nextShoot){
      const x=w*(0.2+Math.random()*0.8), y=h*(0.04+Math.random()*0.6);
      const ang=Math.PI*(0.60+Math.random()*0.26);
      const sp=560+Math.random()*420;
      shooting.push({x,y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,life:0,max:0.9+Math.random()*0.6});
      nextShoot=T+4.5+Math.random()*5.5;
    }
    for(let i=shooting.length-1;i>=0;i--){
      const sh=shooting[i]; sh.life+=dt;
      if(sh.life>sh.max){shooting.splice(i,1);continue;}
      sh.x+=sh.vx*dt; sh.y+=sh.vy*dt;
      const p=sh.life/sh.max, alpha=Math.sin(p*Math.PI);
      const tx=sh.x-sh.vx*0.16, ty=sh.y-sh.vy*0.16;
      const g=ctx.createLinearGradient(sh.x,sh.y,tx,ty);
      g.addColorStop(0,`rgba(255,242,208,${(0.95*alpha).toFixed(3)})`);
      g.addColorStop(.45,`rgba(240,205,140,${(0.45*alpha).toFixed(3)})`);
      g.addColorStop(1,'rgba(240,205,140,0)');
      ctx.strokeStyle=g; ctx.lineWidth=1.5; ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(sh.x,sh.y); ctx.lineTo(tx,ty); ctx.stroke();
      ctx.beginPath(); ctx.arc(sh.x,sh.y,1.7,0,6.2832); ctx.fillStyle=`rgba(255,250,232,${alpha.toFixed(3)})`; ctx.fill();
    }
  }
  function frame(t){
    if(!ctx) return;
    if(!last) last=t;
    const dt=Math.min(0.05,(t-last)/1000); last=t;
    const T=t/1000;
    drawStars(T); drawDust(dt,T); drawShooting(dt,T);
    raf=requestAnimationFrame(frame);
  }
  function drawStatic(){
    if(!ctx) return;
    ctx.clearRect(0,0,w,h);
    const R=mulberry32(77);
    for(const s of stars){
      ctx.beginPath(); ctx.arc(s.x,s.y,s.size,0,6.2832);
      ctx.fillStyle=s.warm?'rgba(240,208,150,.5)':'rgba(206,218,240,.45)'; ctx.fill();
    }
    for(const c of crosses){
      ctx.strokeStyle='rgba(244,224,180,.45)'; ctx.lineWidth=.8;
      ctx.beginPath(); ctx.moveTo(c.x-c.s,c.y); ctx.lineTo(c.x+c.s,c.y); ctx.moveTo(c.x,c.y-c.s); ctx.lineTo(c.x,c.y+c.s); ctx.stroke();
    }
    for(const d of dust){ ctx.beginPath(); ctx.arc(d.bx,d.by,d.r,0,6.2832); ctx.fillStyle=d.warm?'rgba(244,214,150,.26)':'rgba(196,214,244,.22)'; ctx.fill(); }
  }
  function start(){
    if(!started){
      window.addEventListener('pointermove',e=>{ if(!canvas) return; const r=canvas.getBoundingClientRect(); ptr.x=e.clientX-r.left; ptr.y=e.clientY-r.top; ptr.active=true; },{passive:true});
      window.addEventListener('pointerdown',e=>{ if(!canvas) return; const r=canvas.getBoundingClientRect(); ptr.x=e.clientX-r.left; ptr.y=e.clientY-r.top; ptr.active=true; },{passive:true});
      document.addEventListener('pointerleave',()=>{ ptr.active=false; });
      window.addEventListener('blur',()=>{ ptr.active=false; }); document.addEventListener('visibilitychange',()=>{
      if(document.hidden){ cancelAnimationFrame(raf); raf=0; }
      else if(!raf && !reduce && ctx){ last=0; raf=requestAnimationFrame(frame); }
    }); started=true; }
    if(!setup()) return;
    if(reduce){ drawStatic(); return; }
    cancelAnimationFrame(raf); last=0; raf=requestAnimationFrame(frame);
  }
  window.NV=window.NV||{};
  window.NV.drawStars=function(){
    if(!canvas){ start(); return; }
    if(!ctx) start();
    else if(reduce) drawStatic();
    else if(!raf){ last=0; raf=requestAnimationFrame(frame); }
  };
  window.addEventListener('load',start);
  window.addEventListener('resize',()=>{ clearTimeout(resizeTimer); resizeTimer=setTimeout(start,180); });
})();
