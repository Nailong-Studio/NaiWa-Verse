(function(){
  const NV = window.NV = window.NV || {};
  const KIND = {image:'图片', gif:'动图', video:'视频', audio:'音频'};
  NV.KIND = KIND;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  NV.reduceMotion = reduceMotion;

  NV.esc = function(s){ return String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); };
  NV.enc = function(p){ return String(p).split('/').map(encodeURIComponent).join('/'); };
  NV.bytes = function(n){ if(!n) return ''; return n>=1048576 ? (n/1048576).toFixed(1)+' MB' : Math.max(1,Math.round(n/1024))+' KB'; };
  NV.thumbOf = function(it){ return NV.enc(it.thumb); };
  NV.previewOf = function(it){ return NV.enc(it.preview || it.thumb); };
  NV.rawOf = function(it){ return NV.enc(it.raw || it.file); };
  NV.workUrl = function(it){ return 'work.html?id='+encodeURIComponent(it.no); };
  NV.qs = function(){ return new URLSearchParams(location.search); };
  NV.load = function(){
    if(NV._m) return Promise.resolve(NV._m);
    return fetch('assets.json',{cache:'no-store'}).then(r=>{ if(!r.ok) throw new Error('assets.json '+r.status); return r.json(); }).then(m=>{ NV._m=m; return m; });
  };
  NV.byNo = function(m,no){ return m.items.find(x=>x.no===no); };
  NV.catOf = function(m,id){ return m.categories.find(c=>c.id===id); };
  NV.sizeText = function(it){ return it.width&&it.height ? it.width+' × '+it.height : KIND[it.type]||''; };
  NV.srcRepo = function(src){
    if(!src) return null;
    const m = String(src).match(/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)/);
    return m ? 'https://github.com/'+m[1] : null;
  };
  NV.licenseShort = function(lic){
    if(!lic) return '';
    if(lic.indexOf('CC BY 4.0')>=0) return 'CC BY 4.0';
    if(/MIT/.test(lic)) return 'MIT';
    return lic;
  };

  /* ---------- 滚动入场：轻上浮 + 淡入（逐项错峰） ---------- */
  let io = null;
  function ensureIO(){
    if(io || typeof IntersectionObserver === 'undefined') return;
    io = new IntersectionObserver(function(entries){
      for(const en of entries){
        if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
      }
    }, {rootMargin:'0px 0px -6% 0px', threshold:0.04});
  }
  NV.observeReveal = function(root){
    if(reduceMotion) return;
    ensureIO(); if(!io) return;
    const scope = root || document;
    const sels = '.sec-head,.zcell,.tl-col,.intake,.vcard,.rec,.tnode,.views,.sources,.c-stat,.lrow,.c-hero,.atlas-head,.orbit-stage,.records,.vgrid,.views,.hist-head,.sources,.footer,.crash-none';
    const els = scope.matches && scope.matches(sels.split(',').join(',')) ? [scope] : [];
    scope.querySelectorAll(sels).forEach(el=>els.push(el));
    let i = 0;
    for(const el of els){
      if(el.dataset.rv === '1' || el.classList.contains('rv-item')) continue;
      el.dataset.rv = '1';
      el.style.setProperty('--rv-d', Math.min(i, 10) * 55 + 'ms');
      i++;
      el.classList.add('rv-item');
      io.observe(el);
    }
  };
  NV.revealScan = function(root){ NV.observeReveal(root); };

  /* ---------- 主星视差（仅桌面指针设备） ---------- */
  function initParallax(){
    if(reduceMotion) return;
    const vis = document.querySelector('.hero-visual');
    const hero = document.querySelector('.hero');
    if(!vis || !hero) return;
    if(window.matchMedia && !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    let tx=0, ty=0, cx=0, cy=0, raf=0;
    function tick(){
      cx += (tx-cx)*0.06; cy += (ty-cy)*0.06;
      vis.style.setProperty('--mx', cx.toFixed(3));
      vis.style.setProperty('--my', cy.toFixed(3));
      if(Math.abs(tx-cx)>0.002 || Math.abs(ty-cy)>0.002) raf=requestAnimationFrame(tick); else raf=0;
    }
    hero.addEventListener('pointermove', function(e){
      const r=hero.getBoundingClientRect();
      tx=((e.clientX-r.left)/r.width - .5)*2; ty=((e.clientY-r.top)/r.height - .5)*2;
      if(!raf) raf=requestAnimationFrame(tick);
    });
    hero.addEventListener('pointerleave', function(){ tx=0; ty=0; if(!raf) raf=requestAnimationFrame(tick); });
  }

  /* ---------- 导航：手机菜单 ---------- */
  document.addEventListener('DOMContentLoaded', function(){
    const btn = document.querySelector('.menu-btn');
    const top = document.querySelector('.top');
    if(btn && top){
      btn.addEventListener('click', function(){
        const open = top.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.textContent = open ? '✕' : '☰';
      });
    }
    if(!reduceMotion) document.documentElement.classList.add('rv');
    NV.observeReveal(document);
    initParallax();
  });
  // safety net: anything still hidden after 2.5s gets revealed even if IO missed it
  window.addEventListener('load', function(){
    setTimeout(function(){
      document.querySelectorAll('.rv-item:not(.in)').forEach(function(el){
        const r=el.getBoundingClientRect();
        if(r.top < window.innerHeight*1.15) el.classList.add('in');
      });
    }, 2500);
  });
})();
