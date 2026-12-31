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
  /* ---------- v1.9 全站快速搜索面板（⌘K / Ctrl+K / 顶栏与手机搜索按钮） ---------- */
  const PAL_PAGES = [
    {g:'首', t:'奶蛙首页', s:'星门 · 狂笑原片 · 奶氏家族跑马灯', u:'index.html', k:'首页 星门 奶蛙狂笑 官网原片 搜索'},
    {g:'图', t:'星图 · 2081 颗星', s:'十三星座全星图与全站检索', u:'atlas.html', k:'星图 星座 素材 检索 2081 全部'},
    {g:'家', t:'奶家人 · 37 位', s:'关系图谱 · 官网展厅 · 原创 BGM', u:'family.html', k:'奶家人 家族 图谱 关系 角色 官网 展厅 BGM'},
    {g:'游', t:'奶蛙游戏 76 款', s:'官网小游戏封面墙 + 3D 封面环 + 6 张实拍', u:'family.html#games-wall', k:'游戏 小游戏 农场 矿工 滑雪 合成 神跑 76 3D 环'},
    {g:'史', t:'前世今生', s:'2020 奶龙前史 → 2024.10 误读 → 2026 奶家人', u:'history.html', k:'历史 前世今生 奶龙 时间线 编年 律师声明'},
    {g:'索', t:'全网搜集', s:'来源账本 · 每一件外部素材的出处', u:'collect.html', k:'搜集 来源 账本 收录 投稿 外部'},
    {g:'链', t:'外链总账', s:'63 条站外链接 · B 站 / 抖音 / 图库 / 手工', u:'links.html', k:'外链 链接 B站 抖音 小红书 手工 动画 图库'},
    {g:'友', t:'奶蛙朋友圈', s:'奶蛙 / 奶龙 GitHub 朋友通讯录 · 桌宠 / 游戏 / 素材 / 工具', u:'friends.html', k:'朋友圈 朋友 仓库 github 开源 桌宠 游戏 光标 奶龙 naiwa circle'},
    {g:'官', t:'奶蛙官网 ↗', s:'milkyfrog.com', u:'https://milkyfrog.com/', ext:true, k:'官网 官方 milkyfrog 奶蛙 原片'}
  ];
  const PAL_HOT = ['大笑','奶蛋','4K','圣诞','奶校徽','桌宠','手工'];
  let palData = null, palPromise = null, palOpen = false, palQuery = '', palActive = 0, palItems = [], palPrevFocus = null;
  /* 最近搜索（localStorage，单条最长 40 字，最多 5 条） */
  function palRecent(){
    try { const a=JSON.parse(localStorage.getItem('nv_pal_recent')||'[]'); return Array.isArray(a)?a.filter(function(x){ return typeof x==='string'; }).slice(0,5):[]; } catch(e){ return []; }
  }
  function palSaveRecent(q){
    q=String(q||'').trim().slice(0,40); if(!q) return;
    try { const a=palRecent().filter(function(x){ return x!==q; }); a.unshift(q); localStorage.setItem('nv_pal_recent', JSON.stringify(a.slice(0,5))); } catch(e){}
  }
  /* 站内全文：Pagefind（MIT，构建期生成 pagefind/，运行时按需 import；未构建时静默退回同步结果） */
  let palPfPromise = null;
  function palPagefind(q, limit){
    if(!palPfPromise){
      palPfPromise=new Promise(function(resolve){
        if(window.__nvPagefind){ resolve(window.__nvPagefind); return; }
        try {
          import('./pagefind/pagefind.js').then(function(m){ window.__nvPagefind=m; resolve(m); }).catch(function(){ resolve(null); });
        } catch(e){ resolve(null); }
      });
    }
    return palPfPromise.then(function(pf){
      if(!pf || typeof pf.search!=='function') return null;
      return pf.search(q).then(function(r){
        return Promise.all(r.results.slice(0, limit||4).map(function(x){ return x.data(); }));
      });
    }).then(function(arr){
      return (arr||[]).map(function(x){ return { url:x.url||'', title:(x.meta&&x.meta.title)||'', excerpt:x.excerpt||'' }; });
    }).catch(function(){ return null; });
  }
  function palLoadData(){
    if(palData) return Promise.resolve(palData);
    if(palPromise) return palPromise;
    palPromise = Promise.all([
      fetch('assets.json').then(function(r){ return r.json(); }).catch(function(){ return null; }),
      fetch('family.json').then(function(r){ return r.json(); }).catch(function(){ return null; }),
      fetch('links.json').then(function(r){ return r.json(); }).catch(function(){ return null; }),
      fetch('friends.json').then(function(r){ return r.json(); }).catch(function(){ return null; })
    ]).then(function(a){ palData={assets:a[0], family:a[1], links:a[2], friends:a[3]}; return palData; }).catch(function(){ palPromise=null; return null; });
    return palPromise;
  }
  function palDom(){
    let el=document.getElementById('nvPal');
    if(el) return el;
    el=document.createElement('div'); el.id='nvPal'; el.className='nv-pal'; el.hidden=true;
    el.innerHTML='<div class="nv-pal-bg" data-pal-close></div><div class="nv-pal-box" role="dialog" aria-modal="true" aria-label="全站搜索"><div class="nv-pal-in"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="7" cy="7" r="4.6"/><path d="M10.5 10.5 14 14"/></svg><input id="nvPalInput" type="search" inputmode="search" placeholder="搜星体、奶家人、朋友圈、外链与全站全文…" autocomplete="off" spellcheck="false" aria-label="全站搜索"><kbd>Esc</kbd></div><div class="nv-pal-res" id="nvPalRes" data-lenis-prevent></div><div class="nv-pal-foot"><span class="nv-pal-brand"><img src="official/mf-logo.webp" alt="">奶蛙宇宙 · 全站快速搜索</span><span>↑↓ 选择 · ↵ 打开 · Esc 关闭</span></div></div>';
    document.body.appendChild(el);
    const input=el.querySelector('#nvPalInput');
    input.addEventListener('input', function(){ palQuery=input.value.trim(); palActive=0; palRender(); });
    el.addEventListener('click', function(e){ if(e.target.closest('[data-pal-close]')) NV.closePalette(); });
    el.addEventListener('keydown', function(e){
      if(e.isComposing) return;
      if(e.key==='ArrowDown' || e.key==='ArrowUp'){
        e.preventDefault();
        if(!palItems.length) return;
        palActive=(palActive + (e.key==='ArrowDown' ? 1 : -1) + palItems.length) % palItems.length;
        palHighlight(true);
      } else if(e.key==='Enter'){
        if(palItems[palActive]){ e.preventDefault(); palItems[palActive].click(); }
      } else if(e.key==='Escape'){ e.preventDefault(); NV.closePalette(); }
      else if(e.key==='Tab'){
        const f=[...el.querySelectorAll('input, a[href], button:not([disabled])')].filter(function(x){ return x.offsetParent!==null; });
        if(!f.length) return;
        const first=f[0], last=f[f.length-1];
        if(!el.contains(document.activeElement)){ e.preventDefault(); first.focus(); }
        else if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
        else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
      }
    });
    return el;
  }
  function palHighlight(scroll){
    const items=[...document.querySelectorAll('#nvPal .nv-pal-item')];
    items.forEach(function(it,i){ it.classList.toggle('on', i===palActive); });
    if(scroll && items[palActive]) items[palActive].scrollIntoView({block:'nearest'});
  }
  function palBind(){
    const el=document.getElementById('nvPal'); if(!el) return;
    palItems=[...el.querySelectorAll('.nv-pal-item')];
    if(palActive>=palItems.length) palActive=0;
    palItems.forEach(function(it,i){
      if(it.dataset.palB) return; it.dataset.palB='1';
      it.addEventListener('mousemove', function(){ if(palActive!==i){ palActive=i; palHighlight(false); } });
      it.addEventListener('click', function(){ palSaveRecent(palQuery); setTimeout(function(){ NV.closePalette(); }, 40); });
    });
    el.querySelectorAll('.nv-pal-hot button').forEach(function(b){
      if(b.dataset.palB) return; b.dataset.palB='1';
      b.addEventListener('click', function(){ const inp=el.querySelector('#nvPalInput'); inp.value=b.dataset.hot; palQuery=b.dataset.hot; palActive=0; palRender(); inp.focus(); });
    });
    palHighlight(false);
  }
  function palRender(){
    const el=document.getElementById('nvPal'); if(!el) return;
    const res=el.querySelector('#nvPalRes');
    const q=palQuery, ql=q.toLowerCase(), tokens=ql.split(/\s+/).filter(Boolean);
    let html='';
    if(!tokens.length){
      const recent=palRecent();
      if(recent.length){
        html+='<div class="nv-pal-sec"><span>最近搜索</span><span>RECENT</span></div><div class="nv-pal-hot" style="padding-bottom:4px">'+recent.map(function(h){ return '<button type="button" data-hot="'+NV.esc(h)+'">'+NV.esc(h)+'</button>'; }).join('')+'</div>';
      }
      html+='<div class="nv-pal-sec"><span>快速跳转</span><span>QUICK JUMP</span></div>';
      html+=PAL_PAGES.map(function(p){ return '<a class="nv-pal-item" href="'+p.u+'"'+(p.ext?' target="_blank" rel="noopener"':'')+'><span class="nv-pal-ico">'+p.g+'</span><span class="nv-pal-tx"><b>'+NV.esc(p.t)+'</b><small>'+NV.esc(p.s)+'</small></span><span class="nv-pal-arr">'+(p.ext?'↗':'↵')+'</span></a>'; }).join('');
      html+='<div class="nv-pal-sec" style="margin-top:6px"><span>试试搜</span><span>POPULAR</span></div><div class="nv-pal-hot">'+PAL_HOT.map(function(h){ return '<button type="button" data-hot="'+NV.esc(h)+'">'+NV.esc(h)+'</button>'; }).join('')+'</div>';
      res.innerHTML=html; palBind(); return;
    }
    if(!palData){
      res.innerHTML='<div class="nv-pal-loading">正在翻星图，马上就好…</div>';
      palLoadData().then(function(){ if(palOpen && palQuery===q) palRender(); });
      return;
    }
    const pages=PAL_PAGES.filter(function(p){ const hay=(p.t+' '+p.s+' '+p.k).toLowerCase(); return tokens.every(function(t){ return hay.indexOf(t)>=0; }); });
    if(pages.length){
      html+='<div class="nv-pal-sec"><span>页面</span><span>PAGES</span></div>'+pages.map(function(p){ return '<a class="nv-pal-item" href="'+p.u+'"'+(p.ext?' target="_blank" rel="noopener"':'')+'><span class="nv-pal-ico">'+p.g+'</span><span class="nv-pal-tx"><b>'+NV.esc(p.t)+'</b><small>'+NV.esc(p.s)+'</small></span><span class="nv-pal-arr">'+(p.ext?'↗':'↵')+'</span></a>'; }).join('');
    }
    if(palData.family && palData.family.nodes){
      const fam=palData.family.nodes.filter(function(n){
        const hay=(n.name+' '+n.en+' '+(n.aliases||[]).join(' ')+' '+n.tagline+' '+n.desc+' '+(n.traits||[]).join(' ')).toLowerCase();
        return tokens.every(function(t){ return hay.indexOf(t)>=0; });
      }).slice(0,4);
      if(fam.length){
        html+='<div class="nv-pal-sec" style="margin-top:6px"><span>奶家人</span><span>NAIWA FAMILY</span></div>'+fam.map(function(n){ return '<a class="nv-pal-item" href="family.html?char='+encodeURIComponent(n.id)+'#graph"><img src="'+NV.enc(n.avatar)+'" alt="" loading="lazy"><span class="nv-pal-tx"><b>'+NV.esc(n.name)+'</b><small>'+NV.esc(n.tagline)+(n.en?' · '+NV.esc(n.en):'')+'</small></span><span class="nv-pal-arr">↵</span></a>'; }).join('');
      }
    }
    if(palData.assets && palData.assets.items){
      const stars=[];
      palData.assets.items.forEach(function(it){
        const kind=KIND[it.type]||it.type||'';
        const hay=(it.no+' '+it.title+' '+it.character+' '+it.categoryName+' '+it.categoryEn+' '+it.narrative+' '+it.source+' '+it.license+' '+kind).toLowerCase();
        if(!tokens.every(function(t){ return hay.indexOf(t)>=0; })) return;
        let sc=0;
        tokens.forEach(function(t){
          const tt=String(it.title).toLowerCase(), ch=String(it.character).toLowerCase(), ct=String(it.categoryName).toLowerCase();
          if(tt===t) sc+=90; else if(tt.indexOf(t)===0) sc+=30;
          if(tt.indexOf(t)>=0) sc+=40;
          if(String(it.no).toLowerCase().indexOf(t)>=0) sc+=30;
          if(ch===t) sc+=46; else if(ch.indexOf(t)>=0) sc+=18;
          if(ct===t) sc+=34; else if(ct.indexOf(t)>=0) sc+=14;
          if(String(it.narrative).toLowerCase().indexOf(t)>=0) sc+=6;
        });
        stars.push({it:it, sc:sc});
      });
      stars.sort(function(a,b){ return b.sc-a.sc || String(a.it.no).localeCompare(String(b.it.no)); });
      if(stars.length){
        html+='<div class="nv-pal-sec"><span>星体</span><span><b>'+stars.length+'</b> 颗匹配</span></div>';
        html+=stars.slice(0,8).map(function(x){ const it=x.it; return '<a class="nv-pal-item" href="'+NV.workUrl(it)+'"><img src="'+NV.thumbOf(it)+'" alt="" loading="lazy"><span class="nv-pal-tx"><b>'+NV.esc(it.title)+'</b><small>'+NV.esc(it.no)+' · '+NV.esc(it.categoryName)+' · '+NV.esc(KIND[it.type]||it.type)+'</small></span><span class="nv-pal-arr">↵</span></a>'; }).join('');
        if(stars.length>8) html+='<a class="nv-pal-more" href="atlas.html?q='+encodeURIComponent(q)+'">在星图查看全部 '+stars.length+' 颗 →</a>';
      }
    }
    if(palData.friends && palData.friends.items){
      var fcats={}; (palData.friends.categories||[]).forEach(function(c){ fcats[c.id]=c.name; });
      var frs=[];
      palData.friends.items.forEach(function(it){
        var hay=(it.title+' '+it.full_name+' '+it.blurb+' '+(it.tags||[]).join(' ')+' '+(it.topics||[]).join(' ')+' '+(fcats[it.category]||'')+' '+(it.language||'')+' '+it.owner+' '+it.repo_desc).toLowerCase();
        if(tokens.every(function(t){ return hay.indexOf(t)>=0; })) frs.push(it);
      });
      frs.sort(function(a,b){ return (b.stars||0)-(a.stars||0); });
      if(frs.length){
        html+='<div class="nv-pal-sec" style="margin-top:6px"><span>朋友圈</span><span><b>'+frs.length+'</b> 位朋友</span></div>'+frs.slice(0,4).map(function(it){ return '<a class="nv-pal-item" href="friends.html?id='+encodeURIComponent(it.id)+'"><img src="'+NV.enc(it.avatar)+'" alt="" loading="lazy"><span class="nv-pal-tx"><b>'+NV.esc(it.title)+'</b><small>'+NV.esc(it.full_name)+' · ★ '+NV.esc(String(it.stars||0))+' · '+NV.esc(fcats[it.category]||'朋友圈')+'</small></span><span class="nv-pal-arr">↵</span></a>'; }).join('');
        if(frs.length>4) html+='<a class="nv-pal-more" href="friends.html">在朋友圈查看全部 '+palData.friends.items.length+' 位朋友 →</a>';
      }
    }
    if(palData.links && palData.links.sections){
      const rows=[];
      palData.links.sections.forEach(function(sec){ (sec.items||[]).forEach(function(it){
        const hay=(it.title+' '+(it.author||'')+' '+(it.platform||'')+' '+(it.note||'')+' '+(it.date||'')+' '+sec.name).toLowerCase();
        if(tokens.every(function(t){ return hay.indexOf(t)>=0; })) rows.push(it);
      }); });
      if(rows.length){
        html+='<div class="nv-pal-sec" style="margin-top:6px"><span>站外链接</span><span>EXTERNAL LINKS</span></div>'+rows.slice(0,5).map(function(it){ return '<a class="nv-pal-item" href="'+NV.esc(it.url)+'" target="_blank" rel="noopener"><span class="nv-pal-ico">'+NV.esc(String(it.platform||'链').slice(0,1))+'</span><span class="nv-pal-tx"><b>'+NV.esc(it.title)+'</b><small>'+NV.esc(it.platform||'')+(it.author?' · '+NV.esc(it.author):'')+(it.date?' · '+NV.esc(it.date):'')+'</small></span><span class="nv-pal-arr">↗</span></a>'; }).join('');
      }
    }
    const syncFound=!!html;
    function emptyHtml(){
      return '<div class="nv-pal-empty">没找到「'+NV.esc(q)+'」相关的星体、奶家人、朋友圈、外链或页面全文。<br>换个词试试，或者把整页检索交给星图 → <a href="atlas.html?q='+encodeURIComponent(q)+'">在星图搜索「'+NV.esc(q)+'」</a></div><div class="nv-pal-hot" style="justify-content:center">'+PAL_HOT.map(function(h){ return '<button type="button" data-hot="'+NV.esc(h)+'">'+NV.esc(h)+'</button>'; }).join('')+'</div>';
    }
    if(!syncFound) html='<div class="nv-pal-loading" id="nvPalPending">正在翻星图与站内全文…</div>';
    html+='<div id="nvPalPf"></div>';
    res.innerHTML=html; palBind();
    // 异步补上 Pagefind 站内全文（历史 / 设定 / 外链说明等静态页）
    palPagefind(q, 4).then(function(hits){
      if(!palOpen || palQuery!==q) return;
      const pf=document.getElementById('nvPalPf'); if(!pf) return;
      if(hits && hits.length){
        const pend=document.getElementById('nvPalPending'); if(pend) pend.remove();
        pf.innerHTML='<div class="nv-pal-sec" style="margin-top:6px"><span>页面全文</span><span>FULL TEXT</span></div>'+
          hits.map(function(h){
            return '<a class="nv-pal-item nv-pal-pf-item" href="'+NV.esc(h.url)+'"><span class="nv-pal-ico">文</span><span class="nv-pal-tx"><b>'+NV.esc(h.title||h.url)+'</b><small class="nv-pal-pf-ex">'+h.excerpt+'</small></span><span class="nv-pal-arr">↵</span></a>';
          }).join('') +
          (!syncFound ? '<a class="nv-pal-more" href="atlas.html?q='+encodeURIComponent(q)+'">在星图搜索「'+NV.esc(q)+'」 →</a>' : '');
        palBind();
      } else if(!syncFound){
        pf.innerHTML=emptyHtml(); palBind();
      }
    });
  }
  NV.openPalette=function(){
    const el=palDom();
    palPrevFocus=document.activeElement;
    palOpen=true; el.hidden=false; document.documentElement.classList.add('nv-pal-open');
    palQuery=''; palActive=0;
    const inp=el.querySelector('#nvPalInput'); inp.value='';
    palRender();
    setTimeout(function(){ try{ inp.focus(); }catch(e){} }, 30);
    palLoadData().then(function(){ if(palOpen && palQuery) palRender(); });
  };
  NV.closePalette=function(){
    const el=document.getElementById('nvPal'); if(!el) return;
    el.hidden=true; palOpen=false; document.documentElement.classList.remove('nv-pal-open');
    if(palPrevFocus && document.contains(palPrevFocus) && palPrevFocus.focus){ try{ palPrevFocus.focus({preventScroll:true}); }catch(e){} }
    palPrevFocus=null;
  };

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
    // ⌘K / Ctrl+K 全站快速搜索面板；Esc 关闭
    document.addEventListener('keydown', function(e){
      const k=String(e.key).toLowerCase();
      if((e.metaKey || e.ctrlKey) && k === 'k'){ e.preventDefault(); if(palOpen) NV.closePalette(); else NV.openPalette(); return; }
      if(palOpen && e.key === 'Escape'){ e.preventDefault(); NV.closePalette(); }
      if(palOpen && e.key === 'Tab'){
        const pel=document.getElementById('nvPal');
        if(pel && !pel.contains(document.activeElement)){ e.preventDefault(); const pin=document.getElementById('nvPalInput'); if(pin) pin.focus(); }
      }
    });
    document.addEventListener('click', function(e){
      const a=e.target.closest && e.target.closest('.top-search');
      if(a && !a.classList.contains('nv-top-link')){ e.preventDefault(); NV.openPalette(); }
    });
    document.querySelectorAll('.searchbar kbd').forEach(function(k){ k.style.cursor='pointer'; k.title='打开全站快速搜索（⌘K / Ctrl+K）'; k.addEventListener('click', function(e){ e.preventDefault(); NV.openPalette(); }); });
    // 移动端顶栏搜索按钮（所有页面，≤860px 显示）
    document.querySelectorAll('.top-right').forEach(function(r){
      if(r.querySelector('.nv-mob-search')) return;
      const b=document.createElement('button'); b.type='button'; b.className='nv-mob-search'; b.setAttribute('aria-label','全站搜索'); b.title='全站搜索';
      b.innerHTML='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="7" cy="7" r="4.6"/><path d="M10.5 10.5 14 14"/></svg>';
      b.addEventListener('click', function(){ NV.openPalette(); });
      const menu=r.querySelector('.nv-menu, #nvMenu, .menu-btn, button');
      if(menu) r.insertBefore(b, menu); else r.appendChild(b);
    });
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
  /* ---------- Service Worker：离线外壳（仅 https / localhost，失败静默） ---------- */
  function nvShowUpdateToast(){
    if(document.getElementById('nvUpdateToast')) return;
    const d=document.createElement('div'); d.id='nvUpdateToast'; d.className='nv-update-toast'; d.setAttribute('role','status');
    d.innerHTML='<span>奶蛙宇宙有新版本</span><button type="button">刷新查看</button>';
    d.querySelector('button').addEventListener('click', function(){ location.reload(); });
    document.body.appendChild(d);
  }
  if('serviceWorker' in navigator && (location.protocol==='https:' || location.hostname==='localhost' || location.hostname==='127.0.0.1')){
    window.addEventListener('load', function(){
      try {
        // 只有页面此前已受 SW 接管时才提示更新；首次安装（controller 为空）不弹
        const hadController=!!navigator.serviceWorker.controller;
        let updatePrompted=false;
        navigator.serviceWorker.addEventListener('controllerchange', function(){
          if(!hadController || updatePrompted) return;
          updatePrompted=true; nvShowUpdateToast();
        });
        navigator.serviceWorker.register('sw.js').catch(function(){});
      } catch(e){}
    });
  }
})();