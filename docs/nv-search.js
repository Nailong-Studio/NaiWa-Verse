/* 奶蛙宇宙 · 全站快速搜索 + Service Worker 离线外壳（由 nv.js 拆出的独立模块，依赖 window.NV） */
(function(){
  const NV = window.NV; if(!NV) return;
  /* ---------- v1.9 全站快速搜索面板（⌘K / Ctrl+K / 顶栏与手机搜索按钮） ---------- */
  const PAL_PAGES = [
    {g:'首', t:'奶蛙首页', s:'星门 · 狂笑原片 · 奶氏家族跑马灯', u:'index.html', k:'首页 星门 奶蛙狂笑 官网原片 搜索'},
    {g:'图', t:'星图 · 2253 颗星', s:'十三星座全星图与全站检索', u:'atlas.html', k:'星图 星座 素材 检索 2253 全部'},
    {g:'家', t:'奶家人 · 36 位', s:'关系图谱 · 官网展厅 · 原创 BGM', u:'family.html', k:'奶家人 家族 图谱 关系 角色 官网 展厅 BGM'},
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
        const kind=NV.KIND[it.type]||it.type||'';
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
        html+=stars.slice(0,8).map(function(x){ const it=x.it; return '<a class="nv-pal-item" href="'+NV.workUrl(it)+'"><img src="'+NV.thumbOf(it)+'" alt="" loading="lazy"><span class="nv-pal-tx"><b>'+NV.esc(it.title)+'</b><small>'+NV.esc(it.no)+' · '+NV.esc(it.categoryName)+' · '+NV.esc(NV.KIND[it.type]||it.type)+'</small></span><span class="nv-pal-arr">↵</span></a>'; }).join('');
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
