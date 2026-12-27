(function(){
  const NV = window.NV = window.NV || {};
  const KIND = {image:'图片', gif:'动图', video:'视频', audio:'音频'};
  NV.KIND = KIND;

  /* ---------- 全站动效开关：默认开启，不再被系统「减少动态效果」一键停掉 ---------- */
  let savedMotion = null;
  try { savedMotion = localStorage.getItem('nv_motion'); } catch(e){}
  NV.motion = savedMotion !== 'off';
  function applyMotionClass(){
    document.documentElement.classList.toggle('motion-off', !NV.motion);
    document.documentElement.classList.toggle('motion-on', NV.motion);
  }
  applyMotionClass();
  NV.setMotion = function(on){
    NV.motion = !!on;
    try { localStorage.setItem('nv_motion', NV.motion ? 'on' : 'off'); } catch(e){}
    applyMotionClass();
    document.querySelectorAll('video').forEach(function(v){
      if(!NV.motion){
        if(!v.paused){ try { v.pause(); v.dataset.nvAutoResume = '1'; } catch(e){} }
      } else if(v.dataset.nvAutoResume === '1'){
        delete v.dataset.nvAutoResume;
        try { const p = v.play(); if(p && p.catch) p.catch(function(){}); } catch(e){}
      }
    });
    const btn = document.getElementById('nvMotionBtn');
    if(btn){ btn.setAttribute('aria-pressed', String(NV.motion)); btn.textContent = NV.motion ? '✦ 动效 · 开' : '✧ 动效 · 关'; }
    window.dispatchEvent(new CustomEvent('nv:motion', {detail:NV.motion}));
  };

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
    }, {rootMargin:'0px 0px -5% 0px', threshold:0.03});
  }
  NV.observeReveal = function(root){
    ensureIO(); if(!io) return;
    const scope = root || document;
    const sels = '.sec-head,.zcell,.tl-col,.intake,.vcard,.rec,.tnode,.views,.sources,.c-stat,.lrow,.c-hero,.atlas-head,.orbit-stage,.records,.vgrid,.hist-head,.footer,.crash-none,.mat-card,.fam-teaser,.official-band .ob-grid,.ob-block-head,.f-intake,.family .f-row';
    const els = scope.matches && scope.matches(sels) ? [scope] : [];
    scope.querySelectorAll(sels).forEach(el=>els.push(el));
    let i = 0;
    for(const el of els){
      if(el.dataset.rv === '1') continue;
      el.dataset.rv = '1';
      el.style.setProperty('--rv-d', Math.min(i, 14) * 55 + 'ms');
      i++;
      el.classList.add('rv-item');
      io.observe(el);
      const r = el.getBoundingClientRect();
      if(r.top < window.innerHeight * 0.95) el.classList.add('in');
    }
    NV.bindTilt(scope);
  };
  NV.revealScan = function(root){ NV.observeReveal(root); };

  /* ---------- 主星视差（仅桌面指针设备） ---------- */
  let parallaxBound = false;
  function initParallax(){
    if(parallaxBound) return; parallaxBound = true;
    const vis = document.querySelector('.hero-visual');
    const hero = document.querySelector('.hero');
    if(!vis || !hero) return;
    if(window.matchMedia && !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    let tx=0, ty=0, cx=0, cy=0, raf=0;
    function tick(){
      if(!NV.motion){ raf=0; cx=0; cy=0; vis.style.setProperty('--mx','0'); vis.style.setProperty('--my','0'); return; }
      cx += (tx-cx)*0.06; cy += (ty-cy)*0.06;
      vis.style.setProperty('--mx', cx.toFixed(3));
      vis.style.setProperty('--my', cy.toFixed(3));
      if(Math.abs(tx-cx)>0.002 || Math.abs(ty-cy)>0.002) raf=requestAnimationFrame(tick); else raf=0;
    }
    hero.addEventListener('pointermove', function(e){
      if(!NV.motion) return;
      const r=hero.getBoundingClientRect();
      tx=((e.clientX-r.left)/r.width - .5)*2; ty=((e.clientY-r.top)/r.height - .5)*2;
      if(!raf) raf=requestAnimationFrame(tick);
    });
    hero.addEventListener('pointerleave', function(){ tx=0; ty=0; if(!raf && NV.motion) raf=requestAnimationFrame(tick); });
  }

  /* ---------- 3D 指针倾斜 ---------- */
  const TILT_SEL = '[data-tilt],.zcell,.tl-col,.mcard,.loop-card,.gshot,.laugh-card,.fam-teaser-visual,.gcover';
  function bindTiltOne(el){
    if(el.dataset.nvTilt === '1') return; el.dataset.nvTilt = '1';
    el.classList.add('nv-tilt');
    let raf=0, tx=0, ty=0, cx=0, cy=0;
    function step(){
      cx += (tx-cx)*0.2; cy += (ty-cy)*0.2;
      el.style.setProperty('--tilt-x', cx.toFixed(2)+'deg');
      el.style.setProperty('--tilt-y', cy.toFixed(2)+'deg');
      if(Math.abs(tx-cx)>0.03 || Math.abs(ty-cy)>0.03) raf=requestAnimationFrame(step);
      else { raf=0; if(tx===0 && ty===0){ el.classList.remove('tilting'); } }
    }
    el.addEventListener('pointermove', function(e){
      if(!NV.motion) return;
      if(!(window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches)) return;
      const r=el.getBoundingClientRect(); if(!r.width) return;
      const px=(e.clientX-r.left)/r.width-.5, py=(e.clientY-r.top)/r.height-.5;
      tx = -py*7; ty = px*9;
      el.classList.add('tilting');
      el.style.setProperty('--shine-x', ((px+.5)*100).toFixed(0)+'%');
      el.style.setProperty('--shine-y', ((py+.5)*100).toFixed(0)+'%');
      if(!raf) raf=requestAnimationFrame(step);
    });
    el.addEventListener('pointerleave', function(){ tx=0; ty=0; if(!raf && NV.motion) raf=requestAnimationFrame(step); });
  }
  NV.bindTilt = function(root){
    if(!NV.motion) return;
    if(!(window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches)) return;
    const scope = root && root.querySelectorAll ? root : document;
    if(scope.matches && scope.matches(TILT_SEL)) bindTiltOne(scope);
    scope.querySelectorAll(TILT_SEL).forEach(bindTiltOne);
  };

  /* ---------- 全站浮动按钮 & 手机导航 ---------- */
  function injectChrome(){
    if(!document.getElementById('nvMotionBtn')){
      const b = document.createElement('button');
      b.type = 'button'; b.id = 'nvMotionBtn'; b.className = 'nv-motion-btn' + (document.getElementById('bgmPill') ? ' with-bgm' : '');
      b.setAttribute('aria-pressed', String(NV.motion)); b.setAttribute('aria-label', '开关全站动效');
      b.textContent = NV.motion ? '✦ 动效 · 开' : '✧ 动效 · 关';
      b.addEventListener('click', function(){ NV.setMotion(!NV.motion); });
      document.body.appendChild(b);
    }
    const btn = document.querySelector('.menu-btn');
    const top = document.querySelector('.top');
    if(btn && top && btn.dataset.nvMenu !== '1'){
      btn.dataset.nvMenu = '1';
      btn.addEventListener('click', function(){
        const open = top.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.textContent = open ? '✕' : '☰';
      });
    }
  }
  document.addEventListener('DOMContentLoaded', function(){
    document.documentElement.classList.add('rv');
    injectChrome();
    if(!NV.motion){
      document.querySelectorAll('video').forEach(function(v){
        v.removeAttribute('autoplay');
        v.dataset.nvAutoResume = '1';
        if(!v.paused){ try { v.pause(); } catch(e){} }
      });
    }
    NV.observeReveal(document);
    initParallax();
    // ⌘K / Ctrl+K 聚焦搜索；Esc 失焦
    document.addEventListener('keydown', function(e){
      if((e.metaKey || e.ctrlKey) && String(e.key).toLowerCase() === 'k'){
        const inp = document.querySelector('input[type="search"]');
        if(inp){ e.preventDefault(); inp.scrollIntoView({block:'center', behavior:NV.motion ? 'smooth' : 'auto'}); inp.focus(); inp.select(); }
      } else if(e.key === 'Escape'){
        const a = document.activeElement;
        if(a && a.matches && a.matches('input[type="search"]')) a.blur();
      }
    });
    document.querySelectorAll('.searchbar kbd').forEach(function(k){ k.style.cursor='pointer'; k.title='按 ⌘K / Ctrl+K 聚焦搜索'; k.addEventListener('click', function(){ const inp=this.closest('.searchbar') && this.closest('.searchbar').querySelector('input[type="search"]'); if(inp){ inp.focus(); inp.select(); } }); });
  });
  window.addEventListener('load', function(){
    setTimeout(function(){
      document.querySelectorAll('.rv-item:not(.in)').forEach(function(el){
        const r=el.getBoundingClientRect();
        if(r.top < window.innerHeight*1.15) el.classList.add('in');
      });
    }, 2500);
  });
  window.addEventListener('nv:motion', function(){
    if(NV.motion){
      NV.bindTilt(document);
      document.querySelectorAll('.rv-item:not(.in)').forEach(function(el){ const r=el.getBoundingClientRect(); if(r.top < window.innerHeight*1.1) el.classList.add('in'); });
    }
  });
})();