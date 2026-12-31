(function(){
  const NV = window.NV = window.NV || {};
  const KIND = {image:'图片', gif:'动图', video:'视频', audio:'音频'};
  NV.KIND = KIND;
  /* ---------- 统一键盘焦点工具：搜索面板 / 弹层共用 ---------- */
  NV.focusableIn = function(container){
    if(!container) return [];
    return [...container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter(function(el){ return el.offsetParent !== null && !el.hasAttribute('hidden'); });
  };
  NV.trapTab = function(container, e){
    const f = NV.focusableIn(container);
    if(!f.length) return false;
    const first = f[0], last = f[f.length-1];
    if(!container.contains(document.activeElement)){ e.preventDefault(); first.focus(); return true; }
    if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); return true; }
    if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); return true; }
    return false;
  };
  NV.restoreFocus = function(el){
    if(el && document.contains(el) && typeof el.focus === 'function'){
      try { el.focus({ preventScroll: true }); } catch(err){}
    }
  };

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

  /* ---------- Lenis 平滑滚动（MIT，darkroom.engineering）：仅滚轮，触屏保持原生 ---------- */
  let lenis = null;
  function initLenis(){
    if(lenis || !NV.motion || typeof Lenis === 'undefined') return;
    try {
      lenis = new Lenis({ autoRaf:true, duration:1.05, smoothWheel:true, wheelMultiplier:0.95, touchMultiplier:1.4, anchors:{offset:-76}, autoResize:true, stopInertiaOnNavigate:true });
      NV.lenis = lenis;
    } catch(e) { lenis = null; NV.lenis = null; }
  }
  function destroyLenis(){
    if(!lenis) return;
    try { lenis.destroy(); } catch(e){}
    lenis = null; NV.lenis = null;
  }
  initLenis();
  window.addEventListener('nv:motion', function(){ if(NV.motion) initLenis(); else destroyLenis(); });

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
  /* 作品档案页专用：按编号只取所属星座分片 + 分类表，避免单页拉完整 2.1MB assets.json */
  NV.loadWork = function(no){
    if(NV._m) return Promise.resolve(NV._m);
    if(!no) return Promise.resolve({ categories: [], items: [] });
    return fetch('work-index.json',{cache:'no-store'}).then(r=>{ if(!r.ok) throw new Error('work-index.json '+r.status); return r.json(); }).then(idx=>{
      const cat=(idx && idx.map) ? idx.map[no] : null;
      if(!cat) return { categories: [], items: [] };
      return Promise.all([
        fetch('work-cats.json',{cache:'no-store'}).then(r=>{ if(!r.ok) throw new Error('work-cats.json '+r.status); return r.json(); }),
        fetch('data/work-'+encodeURIComponent(cat)+'.json',{cache:'no-store'}).then(r=>{ if(!r.ok) throw new Error('work shard '+cat+' '+r.status); return r.json(); })
      ]).then(a=>({ categories: a[0].categories || [], items: a[1].items || [] }));
    }).catch(function(){ return NV.load(); }); // 离线且分片未缓存时退回外壳预缓存的 assets.json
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
      b.setAttribute('aria-pressed', String(NV.motion)); b.title = '切换全站动效';
      b.textContent = NV.motion ? '✦ 动效 · 开' : '✧ 动效 · 关';
      b.addEventListener('click', function(){ NV.setMotion(!NV.motion); });
      document.body.appendChild(b);
    }
    const btn = document.querySelector('.menu-btn');
    const top = document.querySelector('.top');
    if(btn && top && btn.dataset.nvMenu !== '1'){
      btn.dataset.nvMenu = '1';
      const nav = top.querySelector('.nav');
      if(nav && !nav.id) nav.id = 'siteNav';
      btn.setAttribute('aria-controls', 'siteNav');
      btn.setAttribute('aria-expanded', 'false');
      const firstLink = nav ? nav.querySelector('a') : null;
      function closeMenu(refocus){
        top.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-label', '打开菜单');
        btn.textContent = '☰';
        if(refocus) btn.focus();
      }
      btn.addEventListener('click', function(e){
        e.stopPropagation();
        const open = !top.classList.contains('open');
        if(open){
          top.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
          btn.setAttribute('aria-label', '关闭菜单');
          btn.textContent = '✕';
          if(firstLink) firstLink.focus({preventScroll:true});
        } else closeMenu(false);
      });
      if(nav) nav.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ closeMenu(false); }); });
      document.addEventListener('click', function(e){ if(top.classList.contains('open') && !e.target.closest('.top')) closeMenu(false); });
      document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && top.classList.contains('open')) closeMenu(true); });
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
    // 全站阅读进度条
    if(!document.getElementById('nvProgress')){
      const pr=document.createElement('div'); pr.id='nvProgress'; pr.className='nv-progress'; pr.setAttribute('aria-hidden','true'); document.body.appendChild(pr);
      let rafP=0;
      const upd=function(){
        rafP=0;
        const de=document.documentElement, max=de.scrollHeight-window.innerHeight;
        if(max<160){ pr.classList.remove('on'); return; }
        const y=window.scrollY || de.scrollTop || 0;
        pr.classList.add('on'); pr.style.width=Math.max(0,Math.min(100, y/max*100)).toFixed(2)+'%';
      };
      window.addEventListener('scroll', function(){ if(!rafP) rafP=requestAnimationFrame(upd); }, {passive:true});
      window.addEventListener('resize', upd, {passive:true});
      upd();
    }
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
