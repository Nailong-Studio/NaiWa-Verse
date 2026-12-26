(function(){
  function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  function draw(){
    const c=document.getElementById('stars'); if(!c) return;
    const stage=c.parentElement;
    const w=stage.clientWidth, h=stage.scrollHeight;
    if(!w||!h) return;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    c.width=w*dpr; c.height=h*dpr;
    const ctx=c.getContext('2d'); ctx.scale(dpr,dpr);
    const R=mulberry32(20261027);
    const n=Math.round(w*h/2100);
    for(let i=0;i<n;i++){
      const x=R()*w, y=R()*h, r=R();
      const size=r>0.975?1.9:(r>0.88?1.15:0.7);
      const a=0.14+R()*0.6;
      const warm=R()>0.7;
      ctx.beginPath(); ctx.arc(x,y,size,0,6.2832);
      ctx.fillStyle=warm?`rgba(240,208,150,${a})`:`rgba(206,218,240,${a})`;
      ctx.fill();
      if(size>1.6){
        const g=ctx.createRadialGradient(x,y,0,x,y,size*7);
        g.addColorStop(0,`rgba(240,208,150,${a*0.4})`); g.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,size*7,0,6.2832); ctx.fill();
      }
    }
    for(let i=0;i<Math.round(w/120);i++){
      const x=R()*w, y=R()*h, s=4+R()*5, a=0.32+R()*0.35;
      ctx.strokeStyle=`rgba(240,220,180,${a})`; ctx.lineWidth=0.8;
      ctx.beginPath(); ctx.moveTo(x-s,y); ctx.lineTo(x+s,y); ctx.moveTo(x,y-s); ctx.lineTo(x,y+s); ctx.stroke();
      ctx.beginPath(); ctx.arc(x,y,1.2,0,6.2832); ctx.fillStyle=`rgba(255,244,220,${a+0.2})`; ctx.fill();
    }
  }
  window.NV=window.NV||{};
  window.NV.drawStars=draw;
  window.addEventListener('load',draw);
  let t; window.addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(draw,200)});
})();
