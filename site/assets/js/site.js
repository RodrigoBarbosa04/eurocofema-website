(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { raiz, email, endpoint } = document.body.dataset;
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  /* Menu */
  const menu = $('#menu'), bMenu = $('.abrir-menu'), bProd = $('.abrir-produtos'), painel = $('#painel');
  const produtos = v => { bProd.setAttribute('aria-expanded', v); painel.hidden = !v; };
  bMenu.addEventListener('click', () => bMenu.setAttribute('aria-expanded', menu.classList.toggle('aberto')));
  bProd.addEventListener('click', () => produtos(painel.hidden));
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !painel.hidden) { produtos(false); bProd.focus(); } });
  document.addEventListener('click', ev => { if (!ev.target.closest('.topo')) produtos(false); });

  /* Lista de orçamento (guardada no navegador) */
  let memoria = [];
  const ler = () => { try { return JSON.parse(localStorage.getItem('ecf-orcamento')) || []; } catch { return memoria; } };
  const gravar = l => { memoria = l; try { localStorage.setItem('ecf-orcamento', JSON.stringify(l)); } catch {} contar(); };
  const contar = () => { const n = ler().reduce((a, i) => a + i.qtd, 0); $$('[data-contador]').forEach(c => { c.textContent = n; c.hidden = !n; }); };
  const inteiro = v => Math.min(99, Math.max(1, parseInt(v, 10) || 1));
  let t;
  const avisar = (txt, link) => {
    const a = $('.aviso'); a.textContent = txt;
    if (link) { const l = document.createElement('a'); l.href = raiz + 'orcamento.html'; l.textContent = 'Ver orçamento'; a.append(l); }
    a.classList.add('ver'); clearTimeout(t); t = setTimeout(() => a.classList.remove('ver'), 6000);
  };
  $$('[data-adicionar]').forEach(f => f.addEventListener('submit', ev => {
    ev.preventDefault();
    const d = new FormData(f), ref = d.get('ref'), qtd = inteiro(d.get('qtd')), l = ler(), i = l.find(x => x.ref === ref);
    if (i) i.qtd = Math.min(99, i.qtd + qtd); else l.push({ ref, qtd, slug: f.dataset.slug, nome: f.dataset.nome, img: f.dataset.img });
    gravar(l); avisar(`${ref} adicionado ao orçamento.`, true);
  }));
  contar();

  /* Filtros */
  const lista = $('[data-listagem]');
  if (lista) {
    const f = $('.filtros', lista), cartoes = $$('.cartao', lista), url = new URLSearchParams(location.search);
    for (const el of f.elements) if (el.name && url.has(el.name)) el.value = url.get(el.name);
    const aplicar = () => {
      const v = Object.fromEntries(new FormData(f)), termos = norm(v.q || '').split(/\s+/).filter(Boolean);
      let n = 0;
      cartoes.forEach(c => {
        const ok = termos.every(x => c.dataset.s.includes(x)) && ['cat', 'tipo', 'marca'].every(k => !v[k] || c.dataset[k] === v[k]);
        c.hidden = !ok; n += ok;
      });
      $('[data-contagem]', lista).textContent = n === 1 ? '1 produto' : `${n} produtos`;
      $('.vazio', lista).hidden = n > 0;
      const q = new URLSearchParams(Object.entries(v).filter(x => x[1]));
      try { history.replaceState(null, '', location.pathname + (q.size ? '?' + q : '')); } catch {}
    };
    f.addEventListener('input', aplicar);
    f.addEventListener('submit', ev => ev.preventDefault());
    f.addEventListener('reset', () => setTimeout(aplicar));
    aplicar();
  }

  /* Elevador por capacidade */
  const peso = $('#peso');
  if (peso) {
    const cs = $$('#peso-lista .cartao');
    const ver = () => {
      const v = +peso.value, txt = v.toLocaleString('pt-PT', { maximumFractionDigits: 1 }) + ' T';
      $('#peso-valor').textContent = txt; peso.setAttribute('aria-valuetext', txt);
      const ok = cs.filter(c => +c.dataset.cap >= v);
      cs.forEach(c => { c.hidden = !ok.slice(0, 4).includes(c); });
      $('#peso-contagem').textContent = ok.length === 1 ? `1 elevador com capacidade para ${txt}` : `${ok.length} elevadores com capacidade para ${txt}${ok.length > 4 ? '. Os 4 mais próximos:' : ''}`;
    };
    peso.addEventListener('input', ver); ver();
  }

  /* Página de orçamento */
  const linhas = $('[data-linhas]');
  const desenhar = () => {
    if (!linhas) return;
    const l = ler();
    $('[data-lista-vazia]').hidden = l.length > 0; $('[data-lista-cheia]').hidden = !l.length;
    linhas.replaceChildren(...l.map(i => {
      const li = document.createElement('li');
      const img = document.createElement(i.img ? 'img' : 'span');
      if (i.img) { img.src = `${raiz}assets/img/produtos/${i.img}`; img.alt = ''; }
      const nome = document.createElement('div'), a = document.createElement(i.slug ? 'a' : 'b'), ref = document.createElement('small');
      if (i.slug) a.href = `${raiz}produtos/${i.slug}.html`;
      a.textContent = i.nome; ref.textContent = 'Ref. ' + i.ref; nome.append(a, ref);
      const q = Object.assign(document.createElement('input'), { type: 'number', min: 1, max: 99, value: i.qtd });
      q.setAttribute('aria-label', 'Quantidade de ' + i.ref);
      q.addEventListener('change', () => { q.value = inteiro(q.value); gravar(ler().map(x => x.ref === i.ref ? { ...x, qtd: +q.value } : x)); });
      const x = Object.assign(document.createElement('button'), { type: 'button', className: 'ligacao', textContent: 'Remover' });
      x.setAttribute('aria-label', 'Remover ' + i.ref);
      x.addEventListener('click', () => { gravar(ler().filter(y => y.ref !== i.ref)); desenhar(); });
      li.append(img, nome, q, x); return li;
    }));
  };
  desenhar();
  $('[data-esvaziar]')?.addEventListener('click', () => { gravar([]); desenhar(); });

  /* Envio: serviço de formulários, se configurado em data/site.json; senão, email */
  const texto = f => {
    const d = Object.entries(Object.fromEntries(new FormData(f))).filter(x => x[1].trim()).map(([k, v]) => `${k}: ${v}`);
    if ('comLista' in f.dataset) d.push('', 'Produtos:', ...ler().map(i => `${i.qtd} x ${i.ref} - ${i.nome}`));
    return d.join('\r\n');
  };
  $$('[data-enviar]').forEach(f => {
    const estado = $('.estado', f);
    f.addEventListener('submit', async ev => {
      ev.preventDefault();
      const assunto = f.dataset.assunto, corpo = texto(f);
      if (!endpoint) {
        location.href = `mailto:${email}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
        estado.textContent = `Se o programa de email não abriu, escreva para ${email}.`;
        return;
      }
      const b = $('.botao', f); b.disabled = true; estado.textContent = 'A enviar…';
      try {
        const r = await fetch(endpoint, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ email: f.elements.Email.value, _subject: assunto, message: corpo }) });
        if (!r.ok) throw 0;
        if ('comLista' in f.dataset) gravar([]);
        f.reset(); estado.textContent = 'Pedido enviado. Respondemos por email ou telefone.';
      } catch { estado.textContent = `Não foi possível enviar. Tente de novo ou escreva para ${email}.`; }
      b.disabled = false;
    });
    $('[data-copiar]', f)?.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(texto(f)); avisar('Pedido copiado.'); } catch { avisar('O navegador não deixou copiar.'); }
    });
  });
})();
