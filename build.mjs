// Gera todas as páginas HTML em site/ a partir dos ficheiros em data/.
// Uso: node build.mjs   (Node 18 ou superior, sem dependências)
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
const ler = f => JSON.parse(readFileSync(new URL(`./data/${f}.json`, import.meta.url)));
const S = ler('site'), CATS = ler('categorias'), PROD = ler('produtos'), PACKS = ler('packs'), CATALOGOS = ler('catalogos');
const OUT = new URL('./site/', import.meta.url);
// Versão no endereço: quando o ficheiro muda, o navegador descarrega o novo em vez de usar o guardado.
const versao = f => createHash('md5').update(readFileSync(new URL(f, OUT))).digest('hex').slice(0, 8);
const V = { css: versao('assets/css/estilo.css'), js: versao('assets/js/site.js') };
const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const cat = id => CATS.find(c => c.id === id);
const P = Object.fromEntries(PROD.map(p => [p.slug, p]));
const urls = [];
const tel = t => 'tel:' + t.replace(/\s/g, '');
const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Eurocofema, ' + S.morada.join(', '))}`;
const MARCAS = [['ECF', null], ['OMCN', 'omcn'], ['Giuliano', 'giuliano'], ['Ecotechnics', 'ecotechnics'], ['GYS', 'gys'], ['Ferve', 'ferve'], ['Worky', 'worky'], ['CMO', 'cmo']];
const ico = {
  lupa: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="m13 13 5 5"/></svg>',
  lista: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 2.5h12v15H4zM7 7h6M7 10h6M7 13h4"/></svg>',
  menu: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5h16M2 10h16M2 15h16"/></svg>'
};

function layout({ caminho, titulo, desc, corpo, ativo = '', ld, noindex }) {
  const r = '../'.repeat(caminho.split('/').length - 1);
  const nav = (h, t, k) => `<a href="${r}${h}"${ativo === k ? ' aria-current="page"' : ''}>${t}</a>`;
  if (!noindex) urls.push(caminho);
  const html = `<!doctype html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(titulo)}</title>
<meta name="description" content="${e(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${S.url}/${caminho === 'index.html' ? '' : caminho}">`}
<meta property="og:title" content="${e(titulo)}"><meta property="og:description" content="${e(desc)}"><meta property="og:image" content="${S.url}/assets/img/elevador-ecf8250.jpg"><meta property="og:locale" content="pt_PT">
<link rel="icon" href="${r}assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${r}assets/fonts/roboto-titulos.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="${r}assets/css/estilo.css?v=${V.css}">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body data-raiz="${r}" data-email="${S.email}" data-endpoint="${e(S.formEndpoint)}">
<a class="saltar" href="#conteudo">Saltar para o conteúdo</a>
<header class="topo">
  <div class="topo-barra largura">
    <a class="marca" href="${r}index.html"><img src="${r}assets/img/logo-eurocofema.svg" alt="Eurocofema, página inicial" width="206" height="17"></a>
    <form class="pesquisa" action="${r}catalogo.html" role="search">
      <label class="so-leitor" for="q-topo">Pesquisar produtos</label>
      <input id="q-topo" name="q" type="search" placeholder="Produto, marca ou referência" autocomplete="off">
      <button aria-label="Pesquisar">${ico.lupa}</button>
    </form>
    <a class="botao-lista" href="${r}orcamento.html">${ico.lista}<span>Orçamento</span> <b data-contador hidden>0</b></a>
    <button class="abrir-menu" aria-expanded="false" aria-controls="menu">${ico.menu}<span>Menu</span></button>
  </div>
  <nav class="menu" id="menu" aria-label="Principal"><div class="largura">
    <button class="abrir-produtos${ativo === 'produtos' ? ' atual' : ''}" aria-expanded="false" aria-controls="painel">Produtos</button>
    ${nav('campanha.html', 'Campanha 2026', 'campanha')}
    ${nav('catalogos.html', 'Catálogos', 'catalogos')}
    ${nav('empresa.html', 'Empresa', 'empresa')}
    ${nav('contactos.html', 'Contactos', 'contactos')}
  </div>
  <div class="painel" id="painel" hidden><div class="largura">
    <ul>${CATS.map(c => `<li><a href="${r}categorias/${c.id}.html"><img src="${r}assets/img/produtos/${P[c.capa].imagem}" alt="" width="56" height="56" loading="lazy"><span>${c.nome}</span></a></li>`).join('')}</ul>
    <a class="ver-tudo" href="${r}catalogo.html">Ver os ${PROD.length} produtos</a>
  </div></div></nav>
</header>
<main id="conteudo">
${corpo(r)}
</main>
<footer class="rodape"><div class="largura">
  <div class="rodape-marca"><img src="${r}assets/img/logo-ecf.svg" alt="ECF" width="104" height="30"><p>Representações de ferramentas auto.<br>ECF é a marca própria da Eurocofema.</p></div>
  <div><h2>Produtos</h2><ul class="duas">${CATS.map(c => `<li><a href="${r}categorias/${c.id}.html">${c.curto}</a></li>`).join('')}</ul></div>
  <div><h2>Contactos</h2><address>${S.morada.join('<br>')}<br>${S.telefones.map(t => `<a href="${tel(t)}">${t}</a>`).join('<br>')}<br><small>Chamada para a rede fixa nacional</small><br><a href="mailto:${S.email}">${S.email}</a></address></div>
  <div><h2>Informação</h2><ul><li><a href="${r}condicoes.html">Condições de venda e garantia</a></li><li><a href="${r}privacidade.html">Privacidade</a></li><li><a href="${S.livroReclamacoes}" rel="noopener">Livro de Reclamações</a></li><li><a href="${S.facebook}" rel="noopener">Facebook</a></li></ul></div>
  <p class="legal">© ${new Date().getFullYear()} Eurocofema. NIF ${S.nif}.</p>
</div></footer>
<div class="aviso" role="status" aria-live="polite"></div>
<script src="${r}assets/js/site.js?v=${V.js}" defer></script>
</body>
</html>`;
  const f = new URL(caminho, OUT);
  mkdirSync(new URL('./', f), { recursive: true });
  writeFileSync(f, html);
}

const titulo = (t, extra = '', nivel = 'h2') => `<div class="titulo"><${nivel}>${t}</${nivel}>${extra}</div>`;
const cartao = (p, r) => `<li class="cartao" data-s="${e(norm([p.titulo, p.marca, p.tipo, cat(p.categoria).nome, ...p.refs.map(x => x.ref + ' ' + x.ref.replace(/[^a-z0-9]/gi, ''))].join(' ')))}" data-cat="${p.categoria}" data-tipo="${e(p.tipo)}" data-marca="${e(p.marca)}"${p.capacidade ? ` data-cap="${p.capacidade}"` : ''}>
  <a href="${r}produtos/${p.slug}.html"><span class="foto"><img src="${r}assets/img/produtos/${p.imagem}" alt="" width="${p.dim[0]}" height="${p.dim[1]}" loading="lazy"></span>
  <span class="nome">${e(p.titulo)}</span>${p.oferta ? `<span class="oferta">${e(p.oferta)}</span>` : ''}</a>
  <span class="ref">Ref. ${e(p.refs[0].ref)}${p.refs.length > 1 ? ` <small>+${p.refs.length - 1}</small>` : ''}</span></li>`;

const campos = extra => `<div class="campo"><label for="f-nome">Nome</label><input id="f-nome" name="Nome" required autocomplete="name"></div>
<div class="campo"><label for="f-oficina">Oficina ou empresa <span>(opcional)</span></label><input id="f-oficina" name="Empresa" autocomplete="organization"></div>
<div class="campo"><label for="f-email">Email</label><input id="f-email" name="Email" type="email" required autocomplete="email"></div>
<div class="campo"><label for="f-tel">Telefone <span>(opcional)</span></label><input id="f-tel" name="Telefone" type="tel" autocomplete="tel"></div>
${extra}
<p class="nota inteiro">Usamos estes dados só para responder ao seu pedido. <a href="privacidade.html">Privacidade</a></p>`;
const notaEnvio = S.formEndpoint ? '' : `<p class="nota inteiro">Ao continuar, abre-se o seu programa de email com a mensagem já escrita. Só falta enviar.</p>`;

/* ---------- Início ---------- */
const lifts = PROD.filter(p => p.capacidade >= 2 && !['Colunas independentes', 'Motos'].includes(p.tipo) && p.slug !== 'kitcwa23-ecf8250').sort((a, b) => a.capacidade - b.capacidade);
layout({
  caminho: 'index.html', titulo: 'Eurocofema | Equipamento para oficinas auto',
  desc: 'Elevadores, máquinas de pneus, compressores e equipamento de oficina. Marca própria ECF e representações OMCN, Giuliano, Ecotechnics, GYS, Ferve, Worky e CMO.',
  ld: { '@context': 'https://schema.org', '@type': 'Organization', name: S.nome, url: S.url, email: S.email, telephone: S.telefones[0], foundingDate: '1980', vatID: 'PT' + S.nif.replace(/\s/g, ''), sameAs: [S.facebook], address: { '@type': 'PostalAddress', streetAddress: S.morada[0], postalCode: '4445-491', addressLocality: 'Ermesinde', addressCountry: 'PT' } },
  corpo: r => `<section class="hero">
  <div class="hero-foto"><img src="assets/img/elevador-ecf8250.webp" alt="Automóvel elevado num elevador de tesoura ECF-8250 de 5000 kg" width="1195" height="896" fetchpriority="high"></div>
  <div class="hero-faixa"><div class="hero-texto">
    <h1>Voar, com os pés bem assentes na terra.</h1>
    <p>Equipamento para oficinas auto, do elevador à chave de impacto. Em Ermesinde desde 1980.</p>
    <div class="acoes"><a class="botao" href="catalogo.html">Ver produtos</a><a class="botao claro" href="campanha.html">Campanha 2026</a></div>
  </div></div>
</section>
<section class="largura bloco">
  ${titulo('Equipamento por área', '<a href="catalogo.html">Ver tudo</a>')}
  <ul class="areas">${CATS.map(c => `<li><a href="categorias/${c.id}.html"><span class="foto"><img src="assets/img/produtos/${P[c.capa].imagem}" alt="" width="${P[c.capa].dim[0]}" height="${P[c.capa].dim[1]}" loading="lazy"></span><strong>${c.nome}</strong><span class="texto">${c.texto}</span></a></li>`).join('')}</ul>
</section>
<section class="escolha"><div class="largura">
  <div class="escolha-controlo">
    <h2>Quanto precisa de elevar?</h2>
    <p>Indique o peso do veículo mais pesado que recebe na oficina.</p>
    <output for="peso" id="peso-valor">3,5 T</output>
    <label class="so-leitor" for="peso">Peso do veículo, em toneladas</label>
    <input type="range" id="peso" min="1.5" max="8" step="0.1" value="3.5">
    <p class="escala" aria-hidden="true"><span>1,5 T</span><span>8 T</span></p>
    <p class="nota">A escolha final depende também da distribuição da carga, do pé-direito e do piso. Confirmamos tudo consigo antes da encomenda.</p>
  </div>
  <div class="escolha-lista">
    <p class="contagem" id="peso-contagem" aria-live="polite"></p>
    <ul class="grelha" id="peso-lista">${lifts.map(p => cartao(p, r)).join('')}</ul>
    <a class="ligacao" id="peso-todos" href="categorias/elevadores.html">Ver todos os elevadores</a>
  </div>
</div></section>
<section class="largura bloco dois">
  <div>
    ${titulo('Campanha 2026')}
    <p class="grande">Dois packs para montar ou renovar a oficina, com elevador de 2 colunas ECF6140 incluído, e ofertas em ${PROD.filter(p => p.oferta).length} equipamentos.</p>
    <p>Válida até ${S.campanhaValidaAte}, salvo rutura de stock.</p>
    <div class="acoes"><a class="botao" href="campanha.html">Ver packs e ofertas</a><a class="ligacao" href="assets/docs/campanha-2026.pdf">Descarregar PDF (5,3 MB)</a></div>
  </div>
  <ul class="mini-packs">${PACKS.map(k => `<li><a href="campanha.html#${k.ref.toLowerCase()}"><strong>${k.nome}</strong><span>${k.itens.length} equipamentos</span><span class="tiras">${k.itens.slice(0, 6).map(i => `<img src="assets/img/${i.slug ? 'produtos/' + P[i.slug].imagem : 'packs/' + i.img + '.webp'}" alt="" width="70" height="70" loading="lazy">`).join('')}</span></a></li>`).join('')}</ul>
</section>
<section class="marcas"><div class="largura">
  ${titulo('Marcas com que trabalhamos')}
  <ul>${MARCAS.map(([n, f]) => `<li><a href="catalogo.html?marca=${n}"><img src="assets/img/${f ? 'marcas/' + f + '.webp' : 'logo-ecf-escuro.svg'}" alt="${n}" loading="lazy"></a></li>`).join('')}</ul>
</div></section>
<section class="largura bloco dois historia">
  <img src="assets/img/feira-ecf8250.webp" alt="Automóvel desportivo exposto num elevador ECF-8250 numa feira" width="959" height="431" loading="lazy">
  <div>
    ${titulo('Desde 1980')}
    <p class="grande">Começámos em 1980, somos Eurocofema desde 2000 e em 2007 criámos a ECF, a nossa marca de equipamentos.</p>
    <a class="ligacao" href="empresa.html">Conhecer a empresa</a>
  </div>
</section>
${faixaContacto(r)}`
});
function faixaContacto(r) {
  return `<section class="faixa"><div class="largura"><h2>Precisa de ajuda a escolher?</h2><p>Diga-nos o que faz na oficina e o espaço que tem.</p><div class="acoes"><a class="botao escuro" href="${tel(S.telefones[0])}">Ligar ${S.telefones[0].replace('+351 ', '')}</a><a class="botao contorno" href="${r}contactos.html">Enviar mensagem</a></div><small>Chamada para a rede fixa nacional</small></div></section>`;
}

/* ---------- Catálogo e categorias ---------- */
const conta = (l, k) => Object.entries(l.reduce((a, p) => (p[k] && (a[p[k]] = (a[p[k]] || 0) + 1), a), {}));
const listagem = (lista, r, geral) => `<div class="listagem" data-listagem>
  <form class="filtros" role="search" aria-label="Filtrar produtos">
    <div class="campo"><label for="filtro-q">Pesquisar</label><input type="search" id="filtro-q" name="q" placeholder="Nome ou referência" autocomplete="off"></div>
    ${geral ? `<div class="campo"><label for="filtro-cat">Área</label><select id="filtro-cat" name="cat"><option value="">Todas</option>${CATS.map(c => `<option value="${c.id}">${c.nome}</option>`).join('')}</select></div>`
    : `<div class="campo"><label for="filtro-tipo">Tipo</label><select id="filtro-tipo" name="tipo"><option value="">Todos</option>${conta(lista, 'tipo').map(([t, n]) => `<option value="${e(t)}">${t} (${n})</option>`).join('')}</select></div>`}
    <div class="campo"><label for="filtro-marca">Marca</label><select id="filtro-marca" name="marca"><option value="">Todas</option>${conta(lista, 'marca').map(([t, n]) => `<option value="${e(t)}">${t} (${n})</option>`).join('')}</select></div>
    <button type="reset" class="ligacao">Limpar filtros</button>
  </form>
  <p class="contagem" aria-live="polite" data-contagem>${lista.length} produtos</p>
  <ul class="grelha">${lista.map(p => cartao(p, r)).join('')}</ul>
  <div class="vazio" hidden><p><strong>Nenhum produto com estes filtros.</strong></p><p>Experimente só a referência ou limpe os filtros. Também arranjamos equipamento que não está aqui: <a href="${r}contactos.html">pergunte-nos</a>.</p></div>
</div>`;
layout({ caminho: 'catalogo.html', ativo: 'produtos', titulo: 'Produtos | Eurocofema', desc: `Catálogo com ${PROD.length} equipamentos para oficinas auto. Pesquise por nome, marca ou referência.`,
  corpo: r => `<div class="largura pagina">${titulo('Produtos', '', 'h1')}${listagem(PROD, r, true)}</div>` });
for (const c of CATS) {
  const l = PROD.filter(p => p.categoria === c.id);
  layout({ caminho: `categorias/${c.id}.html`, ativo: 'produtos', titulo: `${c.nome} para oficina | Eurocofema`, desc: `${c.texto} ${l.length} produtos com ficha técnica e pedido de orçamento.`,
    corpo: r => `<div class="largura pagina"><nav class="trilho" aria-label="Localização"><a href="../catalogo.html">Produtos</a> / <span aria-current="page">${c.nome}</span></nav>${titulo(c.nome, '', 'h1')}<p class="grande">${c.texto}</p>${listagem(l, r, false)}</div>${faixaContacto(r)}` });
}

/* ---------- Produtos ---------- */
rmSync(new URL('produtos/', OUT), { recursive: true, force: true });
for (const p of PROD) {
  const c = cat(p.categoria);
  const rel = PROD.filter(x => x !== p && x.categoria === p.categoria).sort((a, b) => (b.tipo === p.tipo) - (a.tipo === p.tipo)).slice(0, 4);
  layout({ caminho: `produtos/${p.slug}.html`, ativo: 'produtos', titulo: `${p.titulo}, ref. ${p.refs[0].ref} | Eurocofema`,
    desc: [`${p.titulo}${p.marca ? ' ' + p.marca : ''}.`, ...p.specs.slice(0, 4).map(s => `${s[0]}: ${s[1]}.`), ...p.pontos.slice(0, 2)].join(' ').slice(0, 158),
    ld: { '@context': 'https://schema.org', '@type': 'Product', name: p.titulo, sku: p.refs[0].ref, image: `${S.url}/assets/img/produtos/${p.imagem}`, category: c.nome, ...(p.marca && { brand: { '@type': 'Brand', name: p.marca } }) },
    corpo: r => `<div class="largura pagina">
  <nav class="trilho" aria-label="Localização"><a href="../catalogo.html">Produtos</a> / <a href="../categorias/${c.id}.html">${c.nome}</a></nav>
  <article class="produto">
    <div class="produto-foto"><img src="../assets/img/produtos/${p.imagem}" alt="${e(p.titulo)}" width="${p.dim[0]}" height="${p.dim[1]}"></div>
    <div class="produto-info">
      <h1>${e(p.titulo)}</h1>
      <p class="produto-marca">${p.marca ? `Marca <a href="../catalogo.html?marca=${encodeURIComponent(p.marca)}">${p.marca}</a>` : ''}</p>
      ${p.oferta ? `<p class="oferta">${e(p.oferta)}. Campanha válida até ${S.campanhaValidaAte}.</p>` : ''}
      <form class="pedir" data-adicionar data-slug="${p.slug}" data-nome="${e(p.titulo)}" data-img="${p.imagem}">
        ${p.refs.length > 1 ? `<fieldset><legend>Escolha a referência</legend>${p.refs.map((x, i) => `<label><input type="radio" name="ref" value="${e(x.ref)}"${i ? '' : ' checked'}> <b>${e(x.ref)}</b>${x.nota ? ` <span>${e(x.nota)}</span>` : ''}</label>`).join('')}</fieldset>` : `<p class="ref-unica">Ref. ${e(p.refs[0].ref)}</p><input type="hidden" name="ref" value="${e(p.refs[0].ref)}">`}
        <div class="pedir-linha"><label for="qtd">Quantidade</label><input id="qtd" name="qtd" type="number" min="1" max="99" value="1" inputmode="numeric"><button class="botao">Adicionar ao orçamento</button></div>
      </form>
      <p class="nota">Preço sob consulta. Respondemos com valor, prazo e entrega.</p>
      ${p.specs.length ? `<h2>Características</h2><table><tbody>${p.specs.map(s => `<tr><th scope="row">${e(s[0])}</th><td>${e(s[1])}</td></tr>`).join('')}</tbody></table>` : ''}
      ${p.pontos.length ? `${p.specs.length ? '' : '<h2>Características</h2>'}<ul class="pontos">${p.pontos.map(x => `<li>${e(x)}</li>`).join('')}</ul>` : ''}
    </div>
  </article>
  ${p.ficha ? `<section class="ficha">${titulo('Desenho e tabela do catálogo')}<a href="../assets/img/fichas/${p.slug}.webp"><img src="../assets/img/fichas/${p.slug}.webp" alt="Ficha do catálogo com desenho e tabela de dados: ${e(p.titulo)}" width="${p.ficha[0]}" height="${p.ficha[1]}" loading="lazy"></a></section>` : ''}
  <p class="nota">Campanha 2026, <a href="../assets/docs/campanha-2026.pdf#page=${p.pagina}">página ${p.pagina} do catálogo</a>. As imagens podem não corresponder exatamente ao produto.</p>
  <section class="bloco">${titulo('Na mesma área', `<a href="../categorias/${c.id}.html">${c.nome}</a>`)}<ul class="grelha">${rel.map(x => cartao(x, r)).join('')}</ul></section>
</div>` });
}

/* ---------- Campanha ---------- */
layout({ caminho: 'campanha.html', ativo: 'campanha', titulo: 'Campanha 2026: packs e ofertas | Eurocofema', desc: `Packs de equipamento de oficina e ofertas da Campanha 2026, válida até ${S.campanhaValidaAte}.`,
  corpo: r => `<div class="largura pagina">${titulo('Campanha 2026', '', 'h1')}
  <p class="grande">Válida até ${S.campanhaValidaAte}, salvo rutura de stock. Aos preços acresce IVA à taxa em vigor.</p>
  <div class="acoes"><a class="botao" href="assets/docs/campanha-2026.pdf">Descarregar catálogo da campanha (PDF, 5,3 MB)</a></div>
  ${PACKS.map(k => `<section class="pack" id="${k.ref.toLowerCase()}"><div class="pack-topo"><h2>${k.nome}</h2><p>${k.itens.length} equipamentos, ref. ${k.ref}</p>
    <form data-adicionar data-slug="" data-nome="${k.nome} Campanha 2026" data-img=""><input type="hidden" name="ref" value="${k.ref}"><input type="hidden" name="qtd" value="1"><button class="botao claro">Adicionar ${k.nome} ao orçamento</button></form></div>
    <ul>${k.itens.map(i => { const p = P[i.slug]; const ref = p ? p.refs[0].ref : i.ref; const n = p ? p.titulo : i.nome; const img = p ? 'produtos/' + p.imagem : 'packs/' + i.img + '.webp';
      const d = `<span class="foto"><img src="assets/img/${img}" alt="" width="120" height="120" loading="lazy"></span><span class="nome">${e(n)}</span><small>${ref}</small>`; return `<li>${p ? `<a href="produtos/${p.slug}.html">${d}</a>` : `<div>${d}</div>`}</li>`; }).join('')}</ul></section>`).join('')}
  <section class="bloco">${titulo('Equipamentos com oferta')}<ul class="grelha">${PROD.filter(p => p.oferta).map(p => cartao(p, r)).join('')}</ul></section></div>` });

/* ---------- Catálogos ---------- */
layout({ caminho: 'catalogos.html', ativo: 'catalogos', titulo: 'Catálogos em PDF | Eurocofema', desc: 'Descarregue os catálogos Eurocofema por área e por marca.',
  corpo: () => `<div class="largura pagina">${titulo('Catálogos', '', 'h1')}
  <a class="catalogo-destaque" href="assets/docs/campanha-2026.pdf"><strong>Campanha 2026</strong><span>32 páginas, PDF, 5,3 MB. Válida até ${S.campanhaValidaAte}.</span></a>
  <div class="dois topo-alinhado">${['Por área', 'Por marca'].map(g => `<section><h2 class="sub">${g}</h2><ul class="docs">${CATALOGOS.filter(c => c.grupo === g).map(c => `<li><a href="${c.url}">${c.nome}<span>PDF</span></a></li>`).join('')}</ul></section>`).join('')}</div></div>` });

/* ---------- Empresa ---------- */
layout({ caminho: 'empresa.html', ativo: 'empresa', titulo: 'A empresa | Eurocofema', desc: 'A Eurocofema nasceu em 1980 e representa equipamento para oficinas auto. Em 2007 criou a marca própria ECF.',
  corpo: r => `<div class="largura pagina">${titulo('Voar, com os pés bem assentes na terra', '', 'h1')}
  <div class="dois topo-alinhado"><div class="prosa">
    <p class="grande">A Eurocofema é uma referência consolidada na comercialização e importação de equipamentos, máquinas e ferramentas para oficinas automóveis.</p>
    <p>Construída com base na transparência, no compromisso e na proximidade com o cliente, a empresa consolidou a sua posição no mercado através de uma gestão sustentável e da capacidade de adaptação aos desafios do setor.</p>
    <p>Com uma forte aposta na importação direta e em parcerias estratégicas com marcas de prestígio internacional, garantimos soluções competitivas e tecnologicamente avançadas para o dia a dia das oficinas modernas.</p>
    <p>Este espírito de inovação deu origem à ECF, a nossa marca própria de equipamentos. Desenvolvida sob rigorosos padrões de controlo de qualidade, a ECF oferece fiabilidade e elevado desempenho aos profissionais mais exigentes.</p>
    <p>Hoje, o nosso foco está na melhoria contínua e na expansão internacional, mantendo intacto o compromisso que sempre nos definiu: equipar o sucesso dos nossos clientes.</p>
  </div>
  <ol class="cronologia"><li><b>1980</b><span>Nasce a empresa.</span></li><li><b>2000</b><span>Adota o nome Eurocofema, por que hoje é reconhecida.</span></li><li><b>2007</b><span>Nasce a ECF, a marca própria de equipamentos.</span></li></ol></div>
  <figure><img src="assets/img/feira-ecf8250.webp" alt="Automóvel desportivo exposto num elevador ECF-8250 numa feira" width="959" height="431" loading="lazy"><figcaption>Elevador de tesoura ECF-8250, de 5 toneladas, em exposição. <a href="produtos/ecf8250.html">Ver ficha</a></figcaption></figure></div>${faixaContacto(r)}` });

/* ---------- Contactos ---------- */
layout({ caminho: 'contactos.html', ativo: 'contactos', titulo: 'Contactos | Eurocofema', desc: `Eurocofema, ${S.morada.join(', ')}. Telefone ${S.telefones[0]}, ${S.email}.`,
  corpo: () => `<div class="largura pagina">${titulo('Contactos', '', 'h1')}<div class="dois topo-alinhado">
  <dl class="contactos"><dt>Telefone</dt><dd>${S.telefones.map(t => `<a href="${tel(t)}">${t}</a>`).join('<br>')}<small>Chamada para a rede fixa nacional</small></dd>
  <dt>Email</dt><dd><a href="mailto:${S.email}">${S.email}</a></dd>
  <dt>Morada</dt><dd>${S.morada.join('<br>')}<br><a href="${mapa}" rel="noopener">Abrir no mapa</a></dd>
  <dt>NIF</dt><dd>${S.nif}</dd></dl>
  <form class="formulario" data-enviar data-assunto="Contacto pelo site"><h2 class="sub inteiro">Enviar mensagem</h2>${campos(`<div class="campo inteiro"><label for="f-msg">Mensagem</label><textarea id="f-msg" name="Mensagem" rows="6" required></textarea></div>`)}${notaEnvio}<button class="botao">Enviar mensagem</button><p class="estado inteiro" role="status"></p></form>
  </div></div>` });

/* ---------- Orçamento ---------- */
layout({ caminho: 'orcamento.html', noindex: true, titulo: 'Pedido de orçamento | Eurocofema', desc: 'Reveja os produtos e envie o pedido de orçamento.',
  corpo: () => `<div class="largura pagina">${titulo('Pedido de orçamento', '', 'h1')}
  <div class="vazio" data-lista-vazia><p><strong>Ainda não adicionou produtos.</strong></p><p>Na página de cada produto, carregue em “Adicionar ao orçamento”. Pode juntar vários e pedir tudo de uma vez.</p><a class="botao" href="catalogo.html">Ver produtos</a></div>
  <div class="dois topo-alinhado" data-lista-cheia hidden><section><h2 class="sub">Produtos</h2><ul class="linhas" data-linhas></ul><button class="ligacao" data-esvaziar>Esvaziar lista</button></section>
  <form class="formulario" data-enviar data-assunto="Pedido de orçamento" data-com-lista><h2 class="sub inteiro">Os seus dados</h2>${campos(`<div class="campo inteiro"><label for="f-msg">Observações <span>(opcional)</span></label><textarea id="f-msg" name="Mensagem" rows="4" placeholder="Local de entrega, espaço disponível, prazo"></textarea></div>`)}${notaEnvio}<button class="botao">Pedir orçamento</button><button type="button" class="ligacao" data-copiar>Copiar pedido</button><p class="estado inteiro" role="status"></p></form></div></div>` });

/* ---------- Condições e privacidade ---------- */
layout({ caminho: 'condicoes.html', titulo: 'Condições de venda e garantia | Eurocofema', desc: 'Preços, transporte, reclamações, impostos e garantia dos equipamentos Eurocofema.',
  corpo: () => `<div class="largura pagina prosa">${titulo('Condições de venda e garantia', '', 'h1')}
  <h2 class="sub">Condições de venda</h2>
  <h3>Preços e condições de entrega</h3><p>Os preços apresentados referem-se a mercadoria disponibilizada no nosso armazém. No entanto, fica acordado que será igualmente possível efetuar a entrega utilizando um dos veículos da nossa frota, sempre que o valor das transações seja compatível e, cumulativamente, seja viável agrupar as mercadorias de modo a assegurar uma carga completa para a respetiva área geográfica.</p>
  <h3>Responsabilidade pelo transporte</h3><p>As mercadorias transitam por conta e risco do cliente. Quando a entrega for realizada por transportadoras, recomenda-se proceder a uma análise detalhada da carga aquando da chegada e registar qualquer anomalia no manifesto de carga, de forma a responsabilizar a transportadora pelas eventuais ocorrências.</p>
  <h3>Embalagens especiais</h3><p>Os preços indicados não incluem embalagens consideradas especiais, tais como paletes, embalagens marítimas e outras com características específicas devidamente comprovadas. Nestes casos, as despesas de embalagem serão debitadas ao cliente.</p>
  <h3>Reclamações</h3><p>Qualquer reclamação será aceite apenas se apresentada no prazo máximo de 5 dias após a data do fornecimento, desde que devidamente justificada e acompanhada do número e data da respetiva fatura.</p>
  <h3>Impostos e alterações de preços</h3><p>Os preços indicados não incluem IVA. As tabelas de preços estão sujeitas a alterações sem aviso prévio.</p>
  <h2 class="sub">Garantias</h2>
  <h3>Período de garantia</h3><p>O período de garantia é de 12 meses (dependendo do tipo de equipamento) a contar da data de venda ao utilizador. A garantia cobre apenas defeitos de fabrico, não sendo válida para avarias resultantes de utilização inadequada ou manutenção deficiente.</p>
  <h3>Envio de equipamentos para reparação em garantia</h3><p>Ao enviar qualquer equipamento para reparação ao abrigo da garantia, deverá ser especificado na guia de envio:</p><ul class="pontos"><li>Ao abrigo de garantia</li><li>Data da venda</li><li>Descrição da anomalia verificada, sempre que possível</li></ul><p>A ausência destas informações obrigará à solicitação por escrito das mesmas, o que poderá resultar num atraso desnecessário na reparação.</p>
  <h3>Produtos não cobertos por garantia</h3><p>Existem produtos que, pela sua natureza e modo de utilização, não são abrangidos pela garantia, conforme estipulado pelos respetivos fabricantes. Estas situações incluem:</p><ul class="pontos"><li>Utilização inadequada do produto</li><li>Falta de cuidados na limpeza e manutenção</li><li>Desgaste natural do equipamento</li></ul>
  <h2 class="sub">Alterações de preços e imagens</h2><p>Os preços apresentados estão sujeitos a alterações sem aviso prévio. Recomenda-se, portanto, a consulta para confirmação e atualização dos mesmos. As imagens exibidas podem não corresponder exatamente ao produto, devido a alterações de design por parte do fabricante, embora as características técnicas do produto permaneçam as mesmas.</p></div>` });
layout({ caminho: 'privacidade.html', titulo: 'Privacidade | Eurocofema', desc: 'Como a Eurocofema trata os dados enviados através do site.',
  corpo: () => `<div class="largura pagina prosa">${titulo('Privacidade', '', 'h1')}
  <p>O responsável pelo tratamento dos dados é a Eurocofema, NIF ${S.nif}, ${S.morada.join(', ')}, <a href="mailto:${S.email}">${S.email}</a>.</p>
  <h2 class="sub">Que dados recebemos</h2><p>Só os que escreve nos formulários de contacto e de orçamento: nome, empresa, email, telefone e mensagem. Usamo-los para responder ao seu pedido.</p>
  <h2 class="sub">Cookies e armazenamento</h2><p>Este site não usa cookies de publicidade nem de estatística. A lista de orçamento fica guardada no seu navegador e só nos chega quando envia o pedido.</p>
  <h2 class="sub">Os seus direitos</h2><p>Pode pedir acesso, correção ou eliminação dos seus dados por email. Pode também apresentar reclamação à <a href="https://www.cnpd.pt/" rel="noopener">Comissão Nacional de Proteção de Dados</a>.</p></div>` });

/* ---------- 404, sitemap, robots ---------- */
writeFileSync(new URL('404.html', OUT), `<!doctype html><html lang="pt-PT"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Página não encontrada | Eurocofema</title><style>body{font:18px/1.5 system-ui,sans-serif;margin:0;min-height:100vh;display:grid;place-content:center;padding:24px;background:#1f4500;color:#fff}a{color:#99d420}</style><h1>Esta página não existe</h1><p>O endereço pode ter mudado com o novo site.<br><a href="/">Ir para a página inicial</a></p></html>`);
writeFileSync(new URL('sitemap.xml', OUT), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${S.url}/${u === 'index.html' ? '' : u}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(new URL('robots.txt', OUT), `User-agent: *\nAllow: /\nSitemap: ${S.url}/sitemap.xml\n`);
console.log(`${urls.length + 2} páginas geradas, ${PROD.length} produtos.`);
