(function(){
  const NV = window.NV = window.NV || {};
  const KIND = {image:'图片', gif:'动图', video:'视频', audio:'音频'};
  NV.KIND = KIND;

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

  // Mobile menu toggle
  document.addEventListener('DOMContentLoaded', function(){
    const btn = document.querySelector('.menu-btn');
    const top = document.querySelector('.top');
    if(btn && top){
      btn.addEventListener('click', function(){
        const open = top.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
  });
})();
