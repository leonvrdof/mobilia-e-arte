(function(){
  var STAR = function(s){return '<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="#F2B705"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"/></svg>';};
  document.querySelectorAll('[data-stars]').forEach(function(el){ var s=el.getAttribute('data-stars'); el.innerHTML = STAR(s)+STAR(s)+STAR(s)+STAR(s)+STAR(s); });

  // ---- Carrossel do topo ----
  (function(){
    var root = document.getElementById('carrossel'); if(!root) return;
    var TEMPO = 6000;
    var slides = [].slice.call(root.querySelectorAll('.slide'));
    var ind = root.querySelector('.car-ind'), dots = [].slice.call(ind.querySelectorAll('button'));
    var reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var i = 0, tocando = !reduz, segurando = false, timer = null, inicio = 0, resta = TEMPO;
    var btnP = root.querySelector('[data-car="pausa"]'), ic = document.getElementById('car-ic');
    var PAUSE = '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>', PLAY = '<path d="M8 5l11 7-11 7z"/>';
    function para(){ if (timer){ clearTimeout(timer); timer = null; resta = Math.max(0, resta - (Date.now() - inicio)); } }
    function roda(){ if (timer || !tocando || segurando) return; inicio = Date.now(); timer = setTimeout(function(){ timer = null; show(i+1); }, resta); }
    function show(n){
      if (timer){ clearTimeout(timer); timer = null; }
      i = (n + slides.length) % slides.length; resta = TEMPO;
      slides.forEach(function(sl,k){ sl.classList.toggle('ativo', k===i); sl.setAttribute('aria-hidden', k===i ? 'false' : 'true'); });
      dots.forEach(function(d,k){ d.classList.remove('ativo'); d.classList.toggle('visto', k<i); d.setAttribute('aria-current', k===i ? 'true' : 'false'); });
      void dots[i].offsetWidth; dots[i].classList.add('ativo');
      document.getElementById('car-leg').textContent = slides[i].getAttribute('data-leg');
      roda();
    }
    function estado(){
      ind.classList.toggle('parado', !tocando);
      ind.classList.toggle('pausado', tocando && segurando);
      ic.innerHTML = tocando ? PAUSE : PLAY;
      btnP.setAttribute('aria-label', tocando ? 'Pausar fotos' : 'Continuar passando as fotos');
    }
    function segura(v){ segurando = v; estado(); if (v) para(); else roda(); }
    dots.forEach(function(d,k){ d.addEventListener('click', function(){ show(k); }); });
    root.querySelector('[data-car="ant"]').addEventListener('click', function(){ show(i-1); });
    root.querySelector('[data-car="prox"]').addEventListener('click', function(){ show(i+1); });
    btnP.addEventListener('click', function(){ tocando = !tocando; estado(); if (tocando) show(i); else para(); });
    var foto = root.querySelector('.carrossel');
    foto.addEventListener('mouseenter', function(){ segura(true); });
    foto.addEventListener('mouseleave', function(){ segura(false); });
    root.addEventListener('focusin', function(){ segura(true); });
    root.addEventListener('focusout', function(e){ if (!root.contains(e.relatedTarget)) segura(false); });
    var sx = null;
    foto.addEventListener('touchstart', function(e){ sx = e.touches[0].clientX; }, {passive:true});
    foto.addEventListener('touchend', function(e){ if (sx===null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(i + (dx<0 ? 1 : -1)); sx = null; });
    estado(); show(0);
  })();

  // ---- Antes e depois ----
  var EXEMPLOS = {
    cozinha: {
      antes:'/img/cozinha-antes.webp', depois:'/img/cozinha-depois.webp',
      altAntes:'Antes da reforma: cozinha em L com armários bege, aéreo com porta de vidro branca e bancada de granito.',
      altDepois:'Depois da reforma: a mesma cozinha com portas e gavetas brancas, puxadores de perfil em alumínio, aéreo com vidro escuro e nichos abertos.',
      leg:'Cozinha: as portas bege viraram brancas, com puxadores de perfil em alumínio, aéreo com vidro escuro e nichos novos.'
    },
    armario: {
      antes:'/img/reforma-antes.webp', depois:'/img/reforma-depois.webp',
      altAntes:'Antes da reforma: armário de quarto de madeira escura com portas almofadadas e prateleiras abertas.',
      altDepois:'Depois da reforma: armário branco com portas lisas, puxadores metálicos e nicho com duas prateleiras.',
      leg:'Armário de quarto: a madeira escura com portas almofadadas virou branco, com portas lisas, puxadores novos e um nicho com prateleiras.'
    }
  };
  document.querySelectorAll('[data-comparar]').forEach(function(fig){
    var area = fig.querySelector('.comp-area'), r = fig.querySelector('.comp-range');
    var imA = fig.querySelector('.comp-antes'), imD = fig.querySelector('.comp-depois'), leg = fig.querySelector('.comp-leg');
    var btns = [].slice.call(fig.querySelectorAll('.comp-btn')), exs = [].slice.call(fig.querySelectorAll('.comp-ex-btn'));
    var rotA = fig.querySelector('.comp-rot-antes'), rotD = fig.querySelector('.comp-rot-depois');
    function etiquetas(v){
      var w = area.clientWidth, folga = 12;
      if (!w) { rotA.classList.remove('oculto'); rotD.classList.remove('oculto'); return; }
      var espA = w * v / 100, espD = w * (100 - v) / 100;
      rotA.classList.toggle('oculto', espA < rotA.offsetLeft + rotA.offsetWidth + folga);
      rotD.classList.toggle('oculto', espD < (w - rotD.offsetLeft) + folga);
    }
    function set(v){
      v = Math.max(0, Math.min(100, +v)); r.value = v;
      area.style.setProperty('--pos', v + '%');
      etiquetas(v);
      var txt = v >= 99 ? 'Mostrando só como era' : v <= 1 ? 'Mostrando só como ficou' : (Math.round(v) + '% como era, ' + Math.round(100 - v) + '% como ficou');
      r.setAttribute('aria-valuetext', txt);
      btns.forEach(function(b){ b.setAttribute('aria-pressed', String(+b.getAttribute('data-ir') === v)); });
    }
    function exemplo(k){
      var e = EXEMPLOS[k];
      imA.src = e.antes; imA.alt = e.altAntes; imD.src = e.depois; imD.alt = e.altDepois; leg.textContent = e.leg;
      exs.forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-ex') === k)); });
      set(50);
    }
    exs.forEach(function(b){ b.addEventListener('click', function(){ exemplo(b.getAttribute('data-ex')); }); });
    r.addEventListener('input', function(){ set(r.value); });
    btns.forEach(function(b){ b.addEventListener('click', function(){ set(b.getAttribute('data-ir')); }); });
    var ini = null;
    area.addEventListener('pointerdown', function(e){ ini = {x:e.clientX, y:e.clientY, ok:false}; });
    area.addEventListener('pointermove', function(e){
      if (!ini) return;
      if (!ini.ok){ if (Math.abs(e.clientX-ini.x) < 6) { if (Math.abs(e.clientY-ini.y) > 10) ini = null; return; } ini.ok = true; area.setPointerCapture && area.setPointerCapture(e.pointerId); }
      var b = area.getBoundingClientRect(); set((e.clientX - b.left) / b.width * 100);
    });
    function fim(){ ini = null; }
    area.addEventListener('pointerup', fim); area.addEventListener('pointercancel', fim);
    exemplo('cozinha');
    if (window.ResizeObserver) new ResizeObserver(function(){ etiquetas(+r.value); }).observe(area);
    else window.addEventListener('resize', function(){ etiquetas(+r.value); });
  });

  // ---- Botão flutuante do WhatsApp: aparece depois do topo (o cabeçalho já tem o botão) ----
  (function(){
    var fab = document.querySelector('.zap-flutuante'); if (!fab) return;
    var visiveis = new Set();
    function atualiza(){ fab.classList.toggle('escondido', window.scrollY < 400 || visiveis.size > 0); }
    // some quando já há um botão de orçamento na tela
    if (window.IntersectionObserver){
      var obs = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) visiveis.add(e.target); else visiveis.delete(e.target); }); atualiza(); });
      document.querySelectorAll('main .btn-zap, main .cta-botao').forEach(function(b){ obs.observe(b); });
    }
    atualiza(); window.addEventListener('scroll', atualiza, {passive:true});
  })();

  // ---- Tema claro/escuro: segue o aparelho até a pessoa escolher no botão ----
  (function(){
    var raiz = document.documentElement, b = document.querySelector('.tema-btn'); if (!b) return;
    function salvo(){ try { return localStorage.getItem('tema'); } catch(e){ return null; } }
    function aplica(t){
      raiz.setAttribute('data-tema', t);
      var txt = t === 'escuro' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro';
      b.setAttribute('aria-label', txt); b.title = txt;
    }
    aplica(raiz.getAttribute('data-tema') === 'escuro' ? 'escuro' : 'claro');
    b.addEventListener('click', function(){
      var t = raiz.getAttribute('data-tema') === 'escuro' ? 'claro' : 'escuro';
      aplica(t); try { localStorage.setItem('tema', t); } catch(e){}
    });
    var mq = window.matchMedia && matchMedia('(prefers-color-scheme: dark)');
    if (mq && mq.addEventListener) mq.addEventListener('change', function(e){ if (!salvo()) aplica(e.matches ? 'escuro' : 'claro'); });
    window.addEventListener('storage', function(e){ if (e.key === 'tema' && e.newValue) aplica(e.newValue === 'escuro' ? 'escuro' : 'claro'); });
  })();

  // ---- Menu no celular ----
  var menuBtn = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
  function closeMenu(){ menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded','false'); menuBtn.setAttribute('aria-label','Abrir menu'); }
  menuBtn.addEventListener('click', function(){
    var open = menu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  document.addEventListener('click', function(e){ if (menu.classList.contains('open') && !menu.contains(e.target) && !menuBtn.contains(e.target)) closeMenu(); });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape' && menu.classList.contains('open')){ closeMenu(); menuBtn.focus(); } });

  // ---- Páginas: marca no menu a página atual e leva links antigos (#reforma) para o endereço novo ----
  var PAGINA = document.body.getAttribute('data-pagina');
  var ANTIGOS = {inicio:'/', reforma:'/reforma-e-conserto/', ambientes:'/moveis-novos/', trabalhos:'/trabalhos/', orcamento:'/',
    avaliacoes:'/avaliacoes/', cozinha:'/moveis-novos/cozinha/', sala:'/moveis-novos/sala/', quarto:'/moveis-novos/quarto-e-closet/', banheiro:'/moveis-novos/banheiro/', outros:'/moveis-novos/area-de-servico-e-escritorio/'};
  var h = (location.hash || '').slice(1);
  if (ANTIGOS[h] && ANTIGOS[h].split('#')[0] !== location.pathname) { location.replace(ANTIGOS[h]); return; }
  document.querySelectorAll('[data-nav]').forEach(function(a){
    if (a.getAttribute('data-nav') === PAGINA) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  });
  menu.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', closeMenu); });

  document.getElementById('topo').addEventListener('click', function(){ window.scrollTo(0,0); document.querySelector('.logo').focus(); });

})();
