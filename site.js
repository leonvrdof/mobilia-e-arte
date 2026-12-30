(function(){
  // ---- Não contar as visitas de quem cuida do site ----
  // Abrir uma vez com ?contar=nao no final do endereço. Para voltar a contar: ?contar=sim
  (function(){
    var m = /[?&]contar=(nao|sim)(?:&|$)/.exec(location.search), fora = false, ok = true;
    try {
      if (m && m[1]==='nao') localStorage.setItem('nao-contar', '1');
      if (m && m[1]==='sim') localStorage.removeItem('nao-contar');
      fora = localStorage.getItem('nao-contar') === '1';
    } catch(e){ ok = false; }
    if (fora) {
      window.va = window.va || function(){ (window.vaq = window.vaq || []).push(arguments); };
      window.va('beforeSend', function(){ return null; });
    }
    if (!m) return;
    history.replaceState(null, '', location.pathname + location.hash);
    var av = document.createElement('p');
    av.setAttribute('role', 'status');
    av.style.cssText = 'margin:0;padding:14px 24px;background:#F2B705;color:#10181F;font-weight:600;text-align:center';
    document.body.insertBefore(av, document.body.firstChild);
    setTimeout(function(){ av.textContent = !ok ? 'Não deu certo. Este navegador não deixa guardar a escolha.' : fora ? 'Pronto. As visitas deste navegador não são mais contadas.' : 'Pronto. As visitas deste navegador voltaram a ser contadas.'; }, 100);
  })();

  var STAR = function(s){return '<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="#F2B705"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"/></svg>';};
  document.querySelectorAll('[data-stars]').forEach(function(el){ var s=el.getAttribute('data-stars'); el.innerHTML = STAR(s)+STAR(s)+STAR(s)+STAR(s)+STAR(s); });

  // ---- Carrossel do topo ----
  (function(){
    var root = document.getElementById('carrossel'); if(!root) return;
    var slides = [].slice.call(root.querySelectorAll('.slide'));
    var ind = root.querySelector('.car-ind'), dots = [].slice.call(ind.querySelectorAll('button'));
    var i = 0;
    function show(n){
      i = (n + slides.length) % slides.length;
      slides.forEach(function(sl,k){ sl.classList.toggle('ativo', k===i); sl.setAttribute('aria-hidden', k===i ? 'false' : 'true'); });
      dots.forEach(function(d,k){ d.setAttribute('aria-current', k===i ? 'true' : 'false'); });
      document.getElementById('car-leg').textContent = slides[i].getAttribute('data-leg');
    }
    dots.forEach(function(d,k){ d.addEventListener('click', function(){ show(k); }); });
    root.querySelector('[data-car="ant"]').addEventListener('click', function(){ show(i-1); });
    root.querySelector('[data-car="prox"]').addEventListener('click', function(){ show(i+1); });
    var foto = root.querySelector('.carrossel');
    var sx = null;
    foto.addEventListener('touchstart', function(e){ sx = e.touches[0].clientX; }, {passive:true});
    foto.addEventListener('touchend', function(e){ if (sx===null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(i + (dx<0 ? 1 : -1)); sx = null; });
    show(0);
  })();

  // ---- Antes e depois ----
  var EXEMPLOS = {
    cozinha: {
      antes:'/img/cozinha-antes.webp', depois:'/img/cozinha-depois.webp',
      altAntes:'Antes da reforma: cozinha em L com armários bege, armário de cima com porta de vidro branca e bancada de granito.',
      altDepois:'Depois da reforma: a mesma cozinha com portas e gavetas brancas, puxadores de alumínio, armário de cima com vidro escuro e nichos abertos.',
      leg:'Cozinha: as portas bege viraram brancas, com puxadores de alumínio, armário de cima com vidro escuro e nichos novos.'
    },
    armario: {
      antes:'/img/reforma-antes.webp', depois:'/img/reforma-depois.webp',
      altAntes:'Antes da reforma: armário de quarto de madeira escura com portas almofadadas e prateleiras abertas.',
      altDepois:'Depois da reforma: armário branco com portas lisas, puxadores metálicos e nicho com duas prateleiras.',
      leg:'O armário de madeira escura ficou branco, com portas lisas, puxadores novos e um nicho com prateleiras.'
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
    exemplo(fig.getAttribute('data-inicial') || 'cozinha');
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

  // ---- Avaliações: deslizam com o dedo (nativo), arrastando o mouse, pelas setas ou pelo teclado ----
  document.querySelectorAll('[data-desliza]').forEach(function(root){
    var faixa = root.querySelector('.rev-faixa'), ctrl = root.querySelector('.rev-ctrl'), pos = root.querySelector('.rev-pos');
    var cards = [].slice.call(faixa.children), btns = [].slice.call(ctrl.querySelectorAll('button'));
    var calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ini = null, volta = null;
    function fim(){ return faixa.scrollWidth - faixa.clientWidth; }
    function x(k){ return Math.min(cards[k].offsetLeft - cards[0].offsetLeft, fim()); }
    function atual(){ var m = 0; cards.forEach(function(c,k){ if (Math.abs(x(k) - faixa.scrollLeft) < Math.abs(x(m) - faixa.scrollLeft)) m = k; }); return m; }
    function vai(k){ faixa.scrollTo({left: x(Math.max(0, Math.min(cards.length - 1, k))), behavior: calmo ? 'auto' : 'smooth'}); }
    function inteiros(){ return Math.max(1, Math.floor((faixa.clientWidth + 16) / (cards[0].offsetWidth + 16))); }
    function estado(){
      var q = inteiros(), noFim = faixa.scrollLeft >= fim() - 2, a = noFim ? cards.length - q : atual(), b = Math.min(cards.length, a + q);
      ctrl.hidden = fim() <= 2;
      var txt = q === 1 ? (a + 1) + ' de ' + cards.length : (a + 1) + ' a ' + b + ' de ' + cards.length;
      if (pos.textContent !== txt) pos.textContent = txt;
      btns[0].setAttribute('aria-disabled', String(faixa.scrollLeft <= 2));
      btns[1].setAttribute('aria-disabled', String(noFim));
    }
    btns.forEach(function(b){ b.addEventListener('click', function(){ if (b.getAttribute('aria-disabled') !== 'true') vai(atual() + b.getAttribute('data-dir') * inteiros()); }); });
    var espera = null;
    faixa.addEventListener('scroll', function(){ clearTimeout(espera); espera = setTimeout(estado, 90); }, {passive:true});
    // mouse: segurar e puxar
    faixa.addEventListener('pointerdown', function(e){ if (e.pointerType !== 'mouse' || e.button) return; ini = {x:e.clientX, s:faixa.scrollLeft, k:atual(), ok:false}; clearTimeout(volta); });
    window.addEventListener('pointermove', function(e){
      if (!ini) return;
      if (!ini.ok){ if (Math.abs(e.clientX - ini.x) < 6) return; ini.ok = true; faixa.classList.add('puxando'); }
      faixa.scrollLeft = ini.s - (e.clientX - ini.x);
    });
    function solta(){
      if (!ini) return; var i = ini; ini = null; if (!i.ok) return;
      var dx = faixa.scrollLeft - i.s, k = atual();
      if (k === i.k && Math.abs(dx) > 40) k += dx > 0 ? 1 : -1;
      vai(k); volta = setTimeout(function(){ faixa.classList.remove('puxando'); }, calmo ? 0 : 600);
    }
    window.addEventListener('pointerup', solta); window.addEventListener('pointercancel', solta);
    if (window.ResizeObserver) new ResizeObserver(estado).observe(faixa); else window.addEventListener('resize', estado);
    ctrl.hidden = false; estado();
  });

  // ---- Fotos de trabalhos: abrem maiores na própria página ----
  (function(){
    var links = document.querySelectorAll('a[data-foto]');
    if (!links.length || !window.HTMLDialogElement) return;
    var d = document.createElement('dialog'); d.className = 'foto-grande'; d.setAttribute('aria-labelledby','foto-leg-grande');
    d.innerHTML = '<img alt=""><div><p id="foto-leg-grande"></p><button type="button">Fechar</button></div>';
    document.body.appendChild(d);
    var im = d.querySelector('img');
    links.forEach(function(a){ a.addEventListener('click', function(e){
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault(); im.src = a.getAttribute('href');
      d.querySelector('p').textContent = a.querySelector('.foto-leg').textContent; d.showModal();
    }); });
    d.querySelector('button').addEventListener('click', function(){ d.close(); });
    d.addEventListener('click', function(e){ if (e.target === d) d.close(); });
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

  // ano do rodapé sempre atual
  document.querySelectorAll('[data-ano]').forEach(function(e){ e.textContent = new Date().getFullYear(); });

  document.getElementById('topo').addEventListener('click', function(){ window.scrollTo(0,0); document.querySelector('.logo').focus(); });

})();
