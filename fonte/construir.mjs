// Monta as páginas do site. Uso: node fonte/construir.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.dirname(AQUI);
const SITE = 'https://jadach190.github.io/agrotech-site/'; // trocar quando o domínio da empresa apontar para cá
const ZAP = '5573981198275';
const INSTA = 'https://www.instagram.com/agrotech_agronegocios_/';
const MAPA = JSON.parse(fs.readFileSync(path.join(AQUI, 'mapa.json'), 'utf8'));
const LUGAR = 'https://www.google.com/maps/search/?api=1&amp;query=Avenida+Adolfo+Borges+Presidente+Tancredo+Neves+BA';

const ico = (n, c = '') => fs.readFileSync(path.join(AQUI, 'icones', n + '.svg'), 'utf8')
  .replace(/<!--[\s\S]*?-->\s*/g, '').replace(/<svg[\s\S]*?>/, `<svg class="ico ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">`).replace(/\n\s*/g, '').trim().replace('ico "', 'ico"');
const zap = t => `https://wa.me/${ZAP}?text=${encodeURIComponent(t)}`;
const simular = (texto, servico = '', classe = 'btn--cheio') => `<a class="btn ${classe}" href="contato.html" data-bot${servico ? ` data-servico="${servico}"` : ''}>${texto}</a>`;
const foto = (n, alt, w, h, { menor, tam = '100vw', classe = '', cedo } = {}) => `<img${classe ? ` class="${classe}"` : ''} src="fotos/${n}.webp"${menor ? ` srcset="fotos/${n}-${menor}.webp ${menor}w, fotos/${n}.webp ${w}w" sizes="${tam}"` : ''} width="${w}" height="${h}" alt="${alt}"${cedo ? ' fetchpriority="high"' : ' loading="lazy"'}>`;

// Curvas de nível, como no plantio em contorno.
const curvas = (() => {
  let d = '';
  for (let k = 1; k <= 13; k++) {
    const p = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2, r = 34 * k * (1 + .16 * Math.sin(2 * a + .6) + .09 * Math.sin(3 * a + k * .22) + .05 * Math.cos(5 * a - k * .15));
      p.push([Math.round(520 + r * 1.25 * Math.cos(a)), Math.round(480 + r * .86 * Math.sin(a))]);
    }
    const m = (a, b) => [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2)];
    d += `M${m(p[47], p[0])}` + p.map((q, i) => `Q${q} ${m(q, p[(i + 1) % 48])}`).join('') + 'Z';
  }
  return `<svg class="curvas" viewBox="0 0 1040 960" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`;
})();

const MENU = [
  ['credito-rural.html', 'Crédito rural', 'Lavoura, gado, máquina e veículo de trabalho', 'tractor'],
  ['carta-de-credito.html', 'Carta de crédito', 'Consórcio sem juros e sem entrada', 'key-round'],
  ['consignado.html', 'Empréstimo consignado', 'INSS e servidores públicos', 'hand-coins'],
  ['servicos.html', 'Todos os serviços', 'Conta, CDC, portabilidade e assistência técnica', 'landmark'],
];
const BANCOS = [['logo-bb', 'Banco do Brasil', 120, 120], ['logo-bnb', 'Banco do Nordeste', 108, 120], ['logo-caixa', 'Caixa', 120, 120], ['logo-bb-consorcios', 'BB Consórcios, representante autorizado', 400, 103]];

const bancos = () => `
<section class="bancos" aria-labelledby="bancos-h"><div class="env">
  <h2 id="bancos-h">Bancos com que trabalhamos</h2>
  <ul>${BANCOS.map(([f, n, w, h]) => `<li><img src="fotos/${f}.webp" width="${w}" height="${h}" alt="${f === 'logo-bb-consorcios' ? n : ''}" loading="lazy">${f === 'logo-bb-consorcios' ? '' : n}</li>`).join('')}</ul>
</div></section>`;

const chamada = (titulo, texto, servico = '') => `
<section class="chama"><div class="env"><div><h2>${titulo}</h2><p>${texto}</p></div>${simular('Pedir simulação', servico, 'btn--escuro')}</div></section>`;

const perguntas = l => `<div class="perg">${l.map(([p, r]) => `<details><summary>${p}${ico('chevron-down')}</summary><p>${r}</p></details>`).join('')}</div>`;

const mapa = () => {
  const abc = [...MAPA.on].sort((a, b) => a.n.localeCompare(b.n, 'pt-BR'));
  const sede = MAPA.on.find(o => o.id === 'presidente-tancredo-neves');
  const pc = o => [(o.x / MAPA.VW * 100).toFixed(1), (o.y / MAPA.VH * 100).toFixed(1)];
  return `<div class="mapa">
    <div>
      <div class="pilha"><h2>Atendimento em 14 municípios da Bahia</h2><p class="lead">A base fica em Presidente Tancredo Neves. Escolha o seu município para começar o pedido.</p></div>
      <ul class="mapa__lista">${abc.map(o => `<li><a href="contato.html" data-bot data-mun="${o.id}">${o.n}</a></li>`).join('')}</ul>
    </div>
    <div class="mapa__quadro" data-nome="${sede.n}" style="--x:${pc(sede)[0]}%;--y:${pc(sede)[1]}%" role="img" aria-label="Mapa do sul da Bahia com os 14 municípios atendidos em destaque">
      <svg viewBox="0 0 ${MAPA.VW} ${MAPA.VH}" aria-hidden="true"><path class="mapa__viz" d="${MAPA.viz}"/>${MAPA.on.map(o => `<path class="mapa__mun" data-mun="${o.id}" data-nome="${o.n}" data-x="${pc(o)[0]}" data-y="${pc(o)[1]}" d="${o.d}"/>`).join('')}</svg>
    </div>
  </div>`;
};

const calculadora = () => `<form class="calc" data-calc>
  <fieldset><legend>O que você quer comprar?</legend>
    <label><input type="radio" name="bem" value="30" checked>Veículo ou máquina</label>
    <label><input type="radio" name="bem" value="50">Imóvel</label></fieldset>
  <div class="calc__faixa"><div><label for="c-carta">Valor da carta</label><output for="c-carta" data-carta>R$ 100.000</output></div>
    <input id="c-carta" type="range" min="20000" max="500000" step="5000" value="100000"></div>
  <div class="calc__faixa"><div><label for="c-lance">Parte usada como lance</label><output for="c-lance" data-pct>30%</output></div>
    <input id="c-lance" type="range" min="5" max="30" step="5" value="30"></div>
  <div class="calc__barra" aria-hidden="true"><i data-barra style="width:30%"></i></div>
  <dl class="calc__res"><div><dt>Seu lance, tirado da própria carta</dt><dd data-lance>R$ 30.000</dd></div><div><dt>Crédito que sobra para a compra</dt><dd data-sobra>R$ 70.000</dd></div></dl>
  <a class="btn btn--cheio" href="contato.html" data-bot data-servico="Carta de crédito" data-calc-ir>Pedir simulação desta carta</a>
  <small>Conta de exemplo. O percentual aceito depende do grupo de consórcio, e o lance aumenta a chance de contemplação, mas não garante.</small>
</form>`;

const ENTREGAS = [
  ['entrega-quadriciclo', 'Quadriciclo 0 km', 'Crédito rural, 1 ano de carência e 5 parcelas anuais. Novembro de 2026.', 'DfaaK8rmSQq', 'Quadriciclo com a placa Agrotech financia para você', 640],
  ['entrega-gol', 'Volkswagen Gol', 'Carta de crédito. Dezembro de 2026.', 'DhGigwPJRAu', 'Gol branco com a placa da Agrotech', 640],
  ['entrega-s10', 'Chevrolet S10', 'Liberada para produtor rural. Dezembro de 2026.', 'Dgz-tYTpXWk', 'Picape S10 prata vista de frente', 610],
  ['entrega-tornado', 'Honda Tornado 0 km', 'Crédito rural, 1 ano de carência e até 5 anos de prazo. Outubro de 2026.', 'DfIgfYoDQfI', 'Moto Tornado vermelha', 640],
];
const entregas = () => `<div class="entregas">${ENTREGAS.map(([f, n, t, p, alt, w]) => `<a class="entrega" href="https://www.instagram.com/p/${p}/" target="_blank" rel="noopener">${foto(f, alt, w, w)}<div><h3>${n}</h3><p>${t}</p></div></a>`).join('')}</div>`;

const LINHAS = [
  ['cacau', 'Cacau', '3 anos', 'Pés de cacau carregados numa lavoura'],
  ['gado', 'Pecuária', '3 anos', 'Rebanho de gado branco no curral'],
  ['caminhao', 'Caminhão', '3 anos', 'Cabine de um caminhão vermelho novo'],
  ['banana', 'Banana', '2 anos', 'Corredor entre bananeiras'],
  ['graviola', 'Graviola', '2 anos', 'Graviolas nos galhos da árvore'],
  ['implemento', 'Implemento agrícola', '2 anos', 'Plantadeira amarela e azul num galpão'],
  ['utilitario', 'Picape e utilitário', '1 ano', 'Picape branca pequena numa estrada rural'],
  ['moto', 'Moto e quadriciclo', '1 ano', 'Moto Honda Tornado vermelha'],
];
const linha = ([f, n, c, alt], maior) => `<article class="linha${maior ? ' linha--maior' : ''}">${maior ? foto('linha-' + f, alt, 960, 720, { menor: 560, tam: '(max-width: 640px) 92vw, 600px' }) : foto('linha-' + f, alt, 640, 480)}<div><h3>${n}</h3><p>Carência de até ${c}</p></div></article>`;

const cabeca = ({ trilha, h1, lead, acoes, img }) => `
<section class="cabeca${img ? '' : ' cabeca--so'}"><div class="env">
  <div class="pilha"><nav aria-label="Você está em"><ol class="trilha"><li><a href="index.html">Início</a></li><li aria-current="page">${trilha}</li></ol></nav><h1>${h1}</h1><p class="lead">${lead}</p>${acoes ? `<div class="acoes">${acoes}</div>` : ''}</div>
  ${img || ''}
</div></section>`;

function pagina({ arquivo, titulo, descricao, corpo }) {
  const ativo = f => (f === arquivo ? ' aria-current="page"' : '');
  const servicoAtivo = MENU.some(m => m[0] === arquivo) ? ' aria-current="page"' : '';
  const url = SITE + (arquivo === 'index.html' ? '' : arquivo);
  const ld = arquivo === 'index.html' ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FinancialService', name: 'Agrotech Crédito Rural', legalName: 'Almeida Rocha Assessoria e Consultoria Agropecuária', foundingDate: '2012-03-27', telephone: '+55 73 98119-8275', email: 'projetos@agrotechcredito.com.br', address: { '@type': 'PostalAddress', streetAddress: 'Avenida Adolfo Borges, Japão', addressLocality: 'Presidente Tancredo Neves', addressRegion: 'BA', addressCountry: 'BR' }, areaServed: MAPA.on.map(o => o.n), sameAs: [INSTA] })}</script>\n` : '';
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<title>${titulo}</title>
<meta name="description" content="${descricao}">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Agrotech Crédito Rural">
<meta property="og:title" content="${titulo}">
<meta property="og:description" content="${descricao}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}share.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#10281b">
<link rel="icon" href="favicon.png" type="image/png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@600..800&family=Red+Hat+Text:wght@400..700&display=swap">
<link rel="stylesheet" href="css/site.css">
${ld}</head>
<body>
<a class="pular" href="#conteudo">Ir para o conteúdo</a>
<div class="topo"><div class="env">
  <ul><li>${ico('map-pin')}Presidente Tancredo Neves, Bahia</li></ul>
  <ul><li><a href="tel:+557335401101">${ico('phone')}(73) 3540-1101</a></li><li><a href="https://wa.me/${ZAP}" target="_blank" rel="noopener">${ico('message-circle')}(73) 98119-8275</a></li><li><a href="${INSTA}" target="_blank" rel="noopener">${ico('instagram')}Instagram</a></li></ul>
</div></div>
<header class="cab"><div class="env">
  <a class="cab__logo" href="index.html"><img src="fotos/logo.webp" width="440" height="108" alt="Agrotech Crédito Rural, página inicial"></a>
  <button class="menu" type="button" aria-expanded="false" aria-controls="nav" aria-label="Abrir o menu">${ico('menu', 'abre')}${ico('x', 'fecha')}</button>
  <nav class="nav" id="nav" aria-label="Principal">
    <a href="index.html"${ativo('index.html')}>Início</a>
    <div class="nav__grupo"><button type="button" aria-expanded="false" aria-controls="nav-servicos"${servicoAtivo}>Serviços${ico('chevron-down')}</button>
      <div class="nav__lista" id="nav-servicos">${MENU.map(([h, n, t]) => `<a href="${h}"${ativo(h)}>${n}<span>${t}</span></a>`).join('')}</div></div>
    <a href="sobre.html"${ativo('sobre.html')}>Quem somos</a>
    <a href="contato.html"${ativo('contato.html')}>Contato</a>
  </nav>
  ${simular('Pedir simulação')}
</div></header>
<main id="conteudo">${corpo}
</main>
<footer class="rod"><div class="env">
  <div class="rod__cols">
    <div><img src="fotos/logo-branca.webp" width="440" height="131" alt="Agrotech Crédito Rural" loading="lazy"><p>Correspondente bancário de agronegócios desde 2012. A Agrotech não é um banco: ela orienta, monta e encaminha o pedido. O crédito depende da análise e da aprovação do banco.</p></div>
    <div><h2>Serviços</h2><ul>${MENU.map(([h, n]) => `<li><a href="${h}">${n}</a></li>`).join('')}</ul></div>
    <div><h2>Empresa</h2><ul><li><a href="sobre.html">Quem somos</a></li><li><a href="sobre.html#eventos">Eventos</a></li><li><a href="contato.html">Contato</a></li></ul></div>
    <div><h2>Atendimento</h2><address>Avenida Adolfo Borges, Japão<br>Presidente Tancredo Neves, Bahia</address><ul><li><a href="https://wa.me/${ZAP}" target="_blank" rel="noopener">${ico('message-circle')}(73) 98119-8275</a></li><li><a href="tel:+557335401101">${ico('phone')}(73) 3540-1101</a></li><li><a href="mailto:projetos@agrotechcredito.com.br">${ico('mail')}projetos@agrotechcredito.com.br</a></li><li><a href="${INSTA}" target="_blank" rel="noopener">${ico('instagram')}@agrotech_agronegocios_</a></li></ul></div>
  </div>
  <div class="rod__legal"><span>© 2026 Almeida Rocha Assessoria e Consultoria Agropecuária</span><span>Mapa: malha municipal do IBGE</span></div>
</div></footer>
<script src="js/site.js" defer></script>
<script src="js/bot.js" defer></script>
</body>
</html>
`;
}

const SLIDES = [
  ['banner-cacau', 'Crédito rural para quem produz na Bahia', 'Pronaf e outras linhas, com juros a partir de 2% ao ano e até 3 anos de carência.', 'credito-rural.html', 'Ver crédito rural', 'Lavoura de cacau carregada de frutos vermelhos', '50% 30%'],
  ['banner-tratores', 'Trator e implemento com prazo de até 10 anos', 'Você escolhe a máquina. A equipe monta o pedido e leva ao banco.', 'credito-rural.html#linhas', 'Ver o que dá para financiar', 'Dois tratores azuis num galpão', '40% 40%'],
  ['banner-gado', 'Até 3 anos para começar a pagar o gado', 'Carência para a criação dar resultado antes da primeira parcela.', 'credito-rural.html', 'Ver crédito para pecuária', 'Rebanho de gado branco no curral', '40% 60%'],
  ['banner-carta', 'Carta de crédito sem juros e sem entrada', 'Consórcio para carro, moto, máquina ou imóvel, com contemplação por sorteio ou lance.', 'carta-de-credito.html', 'Calcular um lance', 'Picape branca nova', '55% 50%'],
  ['banner-banana', 'Banana e graviola com até 2 anos de carência', 'Você cuida da lavoura e tem tempo até a primeira parcela.', 'credito-rural.html#linhas', 'Ver linhas por cultura', 'Bananeiras numa encosta verde', '50% 50%'],
];

const paginas = [];
paginas.push({
  arquivo: 'index.html', titulo: 'Agrotech Crédito Rural | Presidente Tancredo Neves, Bahia',
  descricao: 'Correspondente bancário do agronegócio desde 2012. Crédito rural, carta de crédito, consignado e abertura de conta em 14 municípios da Bahia.',
  corpo: `
<section class="banner" aria-roledescription="carrossel" aria-label="Destaques">
  <div class="banner__fotos">${SLIDES.map(([f, , , , , alt, pos], i) => foto(f, alt, 1500, f === 'banner-gado' ? 668 : 680, { menor: 800, tam: '(max-width: 640px) 100vw, 64vw', cedo: !i, classe: i ? '' : 'on' }).replace('<img', `<img style="object-position:${pos}"`)).join('')}</div>
  <div class="banner__painel" aria-hidden="true"><svg viewBox="0 0 170 400" preserveAspectRatio="none"><path class="curva-l" fill="#b4d234" d="M36 0H104C22 92 176 236 62 400H36z"/><path fill="#1c4230" d="M0 0H86C4 92 158 236 44 400H0z"/></svg><svg class="onda" viewBox="0 0 390 44" preserveAspectRatio="none"><path fill="#b4d234" d="M0 20C96-10 236 52 390 8V44H0z"/><path fill="#1c4230" d="M0 28C96-2 236 60 390 16V44H0z"/></svg></div>
  <div class="env">
    <div class="banner__textos">${SLIDES.map(([, t, p, h, b], i) => `<div class="banner__texto${i ? '' : ' on'}" role="group" aria-roledescription="slide" aria-label="${i + 1} de ${SLIDES.length}"><${i ? 'h2' : 'h1'}>${t}</${i ? 'h2' : 'h1'}><p>${p}</p><a class="btn btn--cheio" href="${h}">${b}</a></div>`).join('')}</div>
    <div class="banner__ctrl" hidden><button type="button" data-ir="-1" aria-label="Anterior">${ico('chevron-left')}</button>${SLIDES.map((s, i) => `<button type="button" class="ponto" data-n="${i}" aria-label="Destaque ${i + 1}"></button>`).join('')}<button type="button" data-ir="1" aria-label="Próximo">${ico('chevron-right')}</button><button type="button" data-pausa aria-label="Pausar">${ico('pause', 'pausa')}${ico('play', 'toca')}</button></div>
  </div>
</section>
<nav class="atalhos" aria-label="Serviços"><div class="env"><ul>
  <li><a href="credito-rural.html">${ico('tractor')}<strong>Crédito rural</strong><span>Lavoura, gado, máquina e veículo</span></a></li>
  <li><a href="carta-de-credito.html">${ico('key-round')}<strong>Carta de crédito</strong><span>Consórcio de veículo ou imóvel</span></a></li>
  <li><a href="consignado.html">${ico('hand-coins')}<strong>Consignado</strong><span>INSS e servidores públicos</span></a></li>
  <li><a href="servicos.html#conta">${ico('landmark')}<strong>Abertura de conta</strong><span>Conta no Banco do Brasil</span></a></li>
</ul></div></nav>
<section class="sec"><div class="env duas">
  ${foto('evento-bnb', 'Equipe da Agrotech com representantes do Banco do Nordeste num estande de feira', 1000, 769, { menor: 560, tam: '(max-width: 800px) 92vw, 584px', classe: 'foto' })}
  <div class="pilha">
    <h2>Uma equipe da região entre o produtor e o banco</h2>
    <p class="lead">A Agrotech nasceu em 2012, em Presidente Tancredo Neves, para ajudar o agricultor familiar a tratar a propriedade como negócio: com planejamento, crédito e assistência técnica.</p>
    <ul class="fatos">
      <li>${ico('users')}<span><strong>Administrador, engenheiro agrônomo e técnico agropecuário</strong> na equipe</span></li>
      <li>${ico('map-pin')}<span><strong>14 municípios</strong> atendidos no Baixo Sul e arredores</span></li>
      <li>${ico('badge-check')}<span><strong>Representante autorizada</strong> BB Consórcios</span></li>
    </ul>
    <a class="mais" href="sobre.html">Conhecer a Agrotech</a>
  </div>
</div></section>
<section class="sec sec--folha"><div class="env">
  <div class="sec__cab"><div><h2>O que dá para financiar no campo</h2><p>Carência é o tempo que você tem até a primeira parcela.</p></div><a class="mais" href="credito-rural.html#linhas">Ver todas as linhas</a></div>
  <div class="linhas">${linha(LINHAS[0], true)}${[1, 3, 2, 5].map(i => linha(LINHAS[i])).join('')}</div>
</div></section>
<section class="sec sec--escura">${curvas}<div class="env duas">
  <div class="pilha">
    <h2>Quanto da carta de crédito você pode usar como lance</h2>
    <p class="lead">No lance embutido, uma parte da própria carta vira o seu lance. Você disputa a contemplação sem tirar esse dinheiro do bolso, e o crédito para a compra fica menor.</p>
    <p class="lead">Nos planos divulgados pela Agrotech, o limite é de 30% para veículo e 50% para imóvel.</p>
    <a class="btn btn--linha" href="carta-de-credito.html">Entender a carta de crédito</a>
  </div>
  ${calculadora()}
</div></section>
<section class="sec"><div class="env">
  <div class="sec__cab"><div><h2>Entregas recentes</h2><p>Clientes que saíram com o veículo nos últimos meses.</p></div><a class="mais" href="${INSTA}" target="_blank" rel="noopener">Ver mais no Instagram</a></div>
  ${entregas()}
  <div class="avals">
    <figure><blockquote>“Ótimo atendimento!!!! Super recomendo”</blockquote><figcaption>Linda Ines Jesus, no Google</figcaption></figure>
    <figure><blockquote>“Atendimento especializado!”</blockquote><figcaption>Yuri Souza, no Google</figcaption></figure>
  </div>
</div></section>
<section class="sec sec--folha"><div class="env">${mapa()}</div></section>${bancos()}${chamada('Comece pela simulação', 'Você responde algumas perguntas e o pedido segue pronto para o WhatsApp da equipe.')}`,
});

paginas.push({
  arquivo: 'credito-rural.html', titulo: 'Crédito rural e Pronaf | Agrotech Crédito Rural',
  descricao: 'Crédito rural para lavoura, gado, máquinas e veículos de trabalho, com juros a partir de 2% ao ano, até 10 anos de prazo e até 3 anos de carência.',
  corpo: `${cabeca({ trilha: 'Crédito rural', h1: 'Crédito rural para lavoura, gado e máquina', lead: 'Financie o custeio da produção, a compra de bens e as despesas de venda. A Agrotech enquadra você na linha certa, monta o pedido e leva ao banco.', acoes: simular('Simular crédito rural', 'Crédito rural', 'btn--escuro') + '<a class="btn btn--linha" href="#linhas">Ver linhas</a>', img: foto('banner-tratores', 'Dois tratores azuis num galpão', 1500, 680, { menor: 800, tam: '(max-width: 800px) 92vw, 560px', classe: 'foto foto--dir', cedo: true }) })}
<section class="sec"><div class="env">
  <dl class="cond"><div><dt>Juros a partir de, conforme a linha e o enquadramento do produtor</dt><dd>2% ao ano</dd></div><div><dt>Prazo total do financiamento, com a carência incluída</dt><dd>Até 10 anos</dd></div><div><dt>Tempo até a primeira parcela, conforme o que é financiado</dt><dd>Até 3 anos</dd></div></dl>
  <p class="nota">Condições divulgadas pela Agrotech em 2026. A taxa e o prazo do seu caso saem da análise do banco.</p>
</div></section>
<section class="sec sec--folha" id="linhas"><div class="env">
  <div class="sec__cab"><div><h2>Linhas e carência</h2><p>Quanto tempo você tem até a primeira parcela, por tipo de financiamento.</p></div></div>
  <div class="linhas">${linha(LINHAS[0], true)}${LINHAS.slice(1).map(l => linha(l)).join('')}${`<article class="linha">${foto('linha-trator', 'Trator azul num galpão', 640, 480)}<div><h3>Trator</h3><p>Consulte a carência com a equipe</p></div></article>`}</div>
</div></section>
<section class="sec"><div class="env duas duas--topo">
  <div class="pilha"><h2>Pronaf para a agricultura familiar</h2>
    <p class="lead">O Pronaf é o programa federal de crédito para o agricultor familiar. A Agrotech monta e encaminha pedidos por ele.</p>
    <p>Um exemplo de outubro de 2026: uma Fiorino 0 km financiada pelo Pronaf, com 1 ano de carência, 5 parcelas anuais e juros de 2% a 7,5% ao ano, conforme o enquadramento.</p>
    <p>Para moto e quadriciclo, as condições divulgadas são as mesmas: 1 ano de carência e até 5 anos para pagar, com uma parcela por ano.</p></div>
  <div><h2 style="margin-bottom:24px">Como o pedido anda</h2>
    <ol class="passos"><li><h3>Você conta o que precisa</h3><p>Município, o que quer financiar e o valor aproximado já bastam para começar.</p></li><li><h3>A equipe indica a linha</h3><p>Ela explica juros, prazo e carência e prepara o pedido com você.</p></li><li><h3>O banco analisa</h3><p>A decisão sobre o crédito é do banco. A Agrotech acompanha o andamento.</p></li><li><h3>Crédito liberado</h3><p>Você compra o bem ou toca a produção, e a equipe continua à disposição.</p></li></ol></div>
</div></section>
<section class="sec sec--folha"><div class="env duas duas--topo"><div class="pilha"><h2>Dúvidas sobre crédito rural</h2><p class="lead">Se a sua não estiver aqui, pergunte direto à equipe.</p><a class="btn btn--linha" href="${zap('Olá, vim pelo site e tenho uma dúvida sobre crédito rural.')}" target="_blank" rel="noopener">Perguntar no WhatsApp</a></div>
${perguntas([['Quando eu começo a pagar?', 'Depois da carência. Ela vai de até 1 ano, para veículos, a até 3 anos, para cacau, gado e caminhão.'], ['A Agrotech aprova o crédito?', 'Não. A Agrotech é correspondente bancário: orienta, monta e encaminha o pedido. Quem analisa e aprova é o banco.'], ['Dá para financiar veículo pelo crédito rural?', 'Sim, quando ele serve ao trabalho na propriedade. Em 2026, a Agrotech divulgou entregas de moto, quadriciclo e Fiorino por crédito rural.'], ['Vocês dão assistência técnica?', 'Sim. A equipe tem engenheiro agrônomo e técnico agropecuário. Veja em <a href="servicos.html#assistencia">serviços</a>.']])}</div></section>${bancos()}${chamada('Descubra em qual linha você se encaixa', 'A simulação começa com poucas perguntas e segue pelo WhatsApp.', 'Crédito rural')}`,
});

paginas.push({
  arquivo: 'carta-de-credito.html', titulo: 'Carta de crédito e consórcio | Agrotech Crédito Rural',
  descricao: 'Consórcio sem juros e sem entrada para veículo, moto, máquina ou imóvel. Calcule o lance embutido e peça sua simulação.',
  corpo: `${cabeca({ trilha: 'Carta de crédito', h1: 'Carta de crédito para carro, moto, máquina ou imóvel', lead: 'É um consórcio: você paga parcelas mensais, sem juros e sem entrada, e recebe a carta quando é contemplado por sorteio ou lance.', acoes: simular('Simular carta de crédito', 'Carta de crédito', 'btn--escuro') + '<a class="btn btn--linha" href="#lance">Calcular um lance</a>', img: foto('banner-carta', 'Picape branca nova', 1500, 680, { menor: 800, tam: '(max-width: 800px) 92vw, 560px', classe: 'foto foto--dir', cedo: true }) })}
<section class="sec"><div class="env duas duas--topo">
  <div class="pilha"><h2>O que você pode comprar</h2><p class="lead">A carta vale como dinheiro à vista na hora da compra.</p>
    <ul class="itens">${[['car', 'Carro'], ['bike', 'Moto'], ['truck', 'Caminhão'], ['tractor', 'Trator'], ['wrench', 'Implemento agrícola'], ['sun-medium', 'Energia solar'], ['beef', 'Animais'], ['house', 'Imóvel rural ou urbano']].map(([i, t]) => `<li>${ico(i)}${t}</li>`).join('')}</ul></div>
  <div><h2 style="margin-bottom:24px">Do plano à contemplação</h2>
    <ol class="passos"><li><h3>Escolha do plano</h3><p>Você define o bem, o valor da carta e a parcela que cabe no seu bolso.</p></li><li><h3>Entrada no grupo</h3><p>Você passa a fazer parte de um grupo de pessoas com o mesmo objetivo.</p></li><li><h3>Parcelas mensais</h3><p>A parcela inclui a taxa de administração. Não há juros.</p></li><li><h3>Assembleias</h3><p>Nelas acontece a contemplação, por sorteio e por lance.</p></li><li><h3>Contemplação</h3><p>Com a carta liberada, você compra o bem.</p></li></ol></div>
</div></section>
<section class="sec sec--escura" id="lance">${curvas}<div class="env duas">
  <div class="pilha"><h2>Calcule o lance embutido</h2><p class="lead">Em vez de juntar dinheiro para dar um lance, você usa uma parte da própria carta. O valor sai do crédito que você recebe.</p><p class="lead">Exemplo com uma carta de R$ 200.000 para imóvel: usando 50% como lance, você oferece R$ 100.000 e fica com R$ 100.000 para a compra.</p></div>
  ${calculadora()}
</div></section>
<section class="sec"><div class="env">
  <div class="sec__cab"><div><h2>Carta de crédito ou financiamento?</h2><p>Depende da sua pressa. Quem precisa do bem agora costuma ficar melhor no financiamento.</p></div></div>
  <table class="tab"><thead><tr><th><span class="oculto">Comparação</span></th><th scope="col">Carta de crédito</th><th scope="col">Financiamento</th></tr></thead><tbody>
    <tr><th scope="row">Custo</th><td data-l="Carta de crédito">Taxa de administração, sem juros</td><td data-l="Financiamento">Juros sobre o valor financiado</td></tr>
    <tr><th scope="row">Entrada</th><td data-l="Carta de crédito">Não tem</td><td data-l="Financiamento">Depende da linha e do banco</td></tr>
    <tr><th scope="row">Quando recebe</th><td data-l="Carta de crédito">Na contemplação, por sorteio ou lance</td><td data-l="Financiamento">Depois da aprovação do banco</td></tr>
    <tr><th scope="row">Combina com</th><td data-l="Carta de crédito">Quem pode planejar a compra</td><td data-l="Financiamento">Quem precisa produzir com o bem já</td></tr>
  </tbody></table>
</div></section>
<section class="sec sec--folha"><div class="env duas duas--topo"><div class="pilha"><h2>Dúvidas sobre consórcio</h2><a class="btn btn--linha" href="${zap('Olá, vim pelo site e tenho uma dúvida sobre carta de crédito.')}" target="_blank" rel="noopener">Perguntar no WhatsApp</a></div>
${perguntas([['Se não tem juros, o que eu pago?', 'O valor da carta dividido em parcelas, mais a taxa de administração do grupo.'], ['Em quanto tempo sou contemplado?', 'Não há data certa. A contemplação acontece por sorteio ou por lance nas assembleias do grupo.'], ['O lance embutido garante a contemplação?', 'Não. Ele permite ofertar um lance maior sem usar dinheiro próprio, mas a contemplação depende das regras e dos outros lances do grupo.'], ['Com qual administradora a Agrotech trabalha?', 'A Agrotech é representante autorizada BB Consórcios.']])}</div></section>${chamada('Simule a sua carta', 'Diga o que quer comprar e o valor. A equipe mostra os planos.', 'Carta de crédito')}`,
});

paginas.push({
  arquivo: 'consignado.html', titulo: 'Empréstimo consignado INSS | Agrotech Crédito Rural',
  descricao: 'Empréstimo consignado para aposentados, pensionistas do INSS e servidores públicos, com parcelas fixas e até 96 meses para pagar.',
  corpo: `${cabeca({ trilha: 'Empréstimo consignado', h1: 'Empréstimo consignado com parcela fixa', lead: 'Para aposentados, pensionistas do INSS e servidores públicos. A parcela é descontada direto do benefício ou do salário.', acoes: simular('Simular consignado', 'Empréstimo consignado', 'btn--escuro'), img: foto('consignado', 'Duas senhoras sorrindo num jardim em frente às casas', 1000, 959, { classe: 'foto foto--dir', cedo: true }) })}
<section class="sec"><div class="env">
  <dl class="cond"><div><dt>Para pagar, com o mesmo valor de parcela do começo ao fim</dt><dd>Até 96 meses</dd></div><div><dt>Para o dinheiro cair na conta depois da aprovação</dt><dd>Até 24 horas</dd></div><div><dt>Desconto direto no benefício ou no salário</dt><dd>Sem boleto</dd></div></dl>
  <p class="nota">Prazos divulgados pela Agrotech. O prazo do seu contrato depende do banco e da sua margem.</p>
</div></section>
<section class="sec sec--folha"><div class="env duas duas--topo">
  <div class="pilha"><h2>Traga o consignado de outro banco</h2><p class="lead">Na portabilidade, a dívida que está em outro banco passa para o Banco do Brasil, em busca de uma taxa menor.</p><p>Tenha em mãos o nome do banco atual e quanto falta pagar. A equipe compara e mostra se compensa mudar.</p>${simular('Simular portabilidade', 'Portabilidade de consignado', 'btn--escuro')}</div>
  <div><h2 style="margin-bottom:24px">Como contratar</h2><ol class="passos"><li><h3>Fale com a equipe</h3><p>Diga se é aposentado, pensionista ou servidor e de quanto precisa.</p></li><li><h3>Veja a simulação</h3><p>Você recebe o valor da parcela e o prazo antes de decidir.</p></li><li><h3>Envie os documentos</h3><p>A equipe informa o que é necessário no seu caso.</p></li><li><h3>Receba a resposta</h3><p>A Agrotech avisa assim que a análise do banco termina.</p></li></ol></div>
</div></section>
<section class="sec"><div class="env duas duas--topo"><div class="pilha"><h2>Dúvidas sobre consignado</h2><a class="btn btn--linha" href="${zap('Olá, vim pelo site e tenho uma dúvida sobre consignado.')}" target="_blank" rel="noopener">Perguntar no WhatsApp</a></div>
${perguntas([['O que é margem consignável?', 'É a parte da sua renda que pode ser comprometida com parcelas descontadas. A equipe consulta a sua margem antes de simular.'], ['Já tenho um consignado. Posso fazer outro?', 'Pode, desde que a soma das parcelas caiba na sua margem. Também dá para refinanciar um contrato que já existe.'], ['E se o benefício for suspenso?', 'Procure o banco logo para combinar outra forma de pagar as parcelas e evitar atraso.'], ['Como evitar golpe no consignado?', 'Nunca informe a senha do banco ou do INSS e não pague nada adiantado para liberar empréstimo. Na dúvida, ligue para (73) 3540-1101.']])}</div></section>${chamada('Saiba quanto fica a parcela', 'A simulação é feita pela equipe, no WhatsApp.', 'Empréstimo consignado')}`,
});

const SERV = [
  ['credito-rural', 'tractor', 'Crédito rural', 'Custeio da produção, compra de bens e serviços e despesas de venda e industrialização. Até 10 anos de prazo.', '<a class="mais" href="credito-rural.html">Ver crédito rural</a>'],
  ['carta', 'key-round', 'Carta de crédito', 'Consórcio sem juros e sem entrada para veículos, máquinas, energia solar, animais e imóveis.', '<a class="mais" href="carta-de-credito.html">Ver carta de crédito</a>'],
  ['consignado', 'hand-coins', 'Empréstimo consignado', 'Para aposentados, pensionistas do INSS e servidores públicos, em até 96 meses.', '<a class="mais" href="consignado.html">Ver consignado</a>'],
  ['portabilidade', 'repeat', 'Portabilidade de consignado', 'Leve o empréstimo de outro banco para o Banco do Brasil em busca de uma taxa menor.', simular('Simular', 'Portabilidade de consignado', 'btn--linha')],
  ['cdc', 'wallet', 'Empréstimo CDC', 'Crédito pré-aprovado de uso livre para correntistas do Banco do Brasil.', simular('Perguntar', 'Empréstimo CDC', 'btn--linha')],
  ['conta', 'landmark', 'Abertura de conta', 'Conta no Banco do Brasil aberta pela internet, com ajuda da equipe e sem fila.', simular('Abrir conta', 'Abertura de conta', 'btn--linha')],
  ['assistencia', 'sprout', 'Assistência técnica', 'Agrônomo e técnico agropecuário ajudam a melhorar o sistema de produção e a planejar a propriedade.', simular('Pedir assistência', 'Assistência técnica', 'btn--linha')],
];
paginas.push({
  arquivo: 'servicos.html', titulo: 'Serviços | Agrotech Crédito Rural',
  descricao: 'Crédito rural, carta de crédito, consignado, portabilidade, CDC, abertura de conta no Banco do Brasil e assistência técnica agropecuária.',
  corpo: `${cabeca({ trilha: 'Serviços', h1: 'Serviços de crédito, conta e assistência técnica', lead: 'Tudo com a mesma equipe, em Presidente Tancredo Neves e nos outros 13 municípios atendidos.', img: foto('evento-bb', 'Equipe da Agrotech no estande do Banco do Brasil, ao lado da bandeira BB Seguros', 1000, 775, { menor: 560, tam: '(max-width: 800px) 92vw, 560px', classe: 'foto foto--dir', cedo: true }) })}
<section class="sec"><div class="env"><div class="servs">${SERV.map(([id, i, n, t, a]) => `<article class="serv" id="${id}">${ico(i)}<h2>${n}</h2><p>${t}</p>${a}</article>`).join('')}</div></div></section>${bancos()}${chamada('Não sabe qual serviço pedir?', 'Conte o que você precisa e a equipe indica o caminho.')}`,
});

paginas.push({
  arquivo: 'sobre.html', titulo: 'Quem somos | Agrotech Crédito Rural',
  descricao: 'Conheça a Agrotech: correspondente bancário de agronegócios desde 2012, com sede em Presidente Tancredo Neves e atendimento em 14 municípios da Bahia.',
  corpo: `${cabeca({ trilha: 'Quem somos', h1: 'Desde 2012 ao lado do agricultor familiar', lead: 'A Agrotech foi constituída em 27 de março de 2012 como Almeida Rocha Assessoria e Consultoria Agropecuária, em Presidente Tancredo Neves.', img: foto('equipe', 'Três pessoas da equipe da Agrotech, de camisa cinza e boné, no estande da empresa', 1200, 943, { menor: 640, tam: '(max-width: 800px) 92vw, 560px', classe: 'foto foto--dir', cedo: true }) })}
<section class="sec"><div class="env duas duas--topo">
  <div class="pilha"><h2>A propriedade como negócio</h2><p class="lead">Desde o começo, a empresa trabalha para que o agricultor veja a sua terra como um negócio rural, com planejamento e boa gestão.</p><p>O foco é a assessoria de crédito rural e a assistência técnica. A missão é levar informação e solução ao produtor, fortalecer a economia familiar e ajudar a surgir uma nova classe média no campo.</p></div>
  <div class="pilha">${foto('fachada', 'Letreiro da Agrotech Crédito Rural na fachada da loja', 940, 302, { classe: 'foto' })}
    <ul class="fatos"><li>${ico('users')}<span><strong>Equipe com formação</strong> em administração, engenharia agronômica e técnica agropecuária</span></li><li>${ico('landmark')}<span><strong>Correspondente bancário</strong> especializado em agronegócio</span></li><li>${ico('badge-check')}<span><strong>Representante autorizada</strong> BB Consórcios</span></li></ul></div>
</div></section>
<section class="sec sec--folha" id="eventos"><div class="env">
  <div class="sec__cab"><div><h2>Onde a gente se encontra com o setor</h2><p>Feiras e encontros com bancos, técnicos e produtores.</p></div></div>
  <div class="eventos">
    <figure>${foto('evento-bb', 'Equipe da Agrotech no estande do Banco do Brasil, ao lado da bandeira BB Seguros', 1000, 775, { menor: 560, tam: '(max-width: 800px) 92vw, 397px' })}<figcaption><strong>Com o Banco do Brasil</strong>No estande BB Seguros</figcaption></figure>
    <figure>${foto('evento-bnb', 'Equipe da Agrotech com representantes do Banco do Nordeste', 1000, 769, { menor: 560, tam: '(max-width: 800px) 92vw, 397px' })}<figcaption><strong>Com o Banco do Nordeste</strong>No estande de crédito para o agronegócio</figcaption></figure>
    <figure>${foto('evento-eagro', 'Equipe da Agrotech ao lado do letreiro e-Agro', 1000, 774, { menor: 560, tam: '(max-width: 800px) 92vw, 397px' })}<figcaption><strong>e-Agro</strong>Encontro de Faeb, Senar e Sebrae</figcaption></figure>
  </div>
  <ul class="agenda"><li><time datetime="2026-11-27">27 de novembro de 2026</time><span><strong>Nutrição Estratégica: Preparando a Cacauicultura para os Desafios do El Niño</strong>, em Mutuípe</span></li><li><time datetime="2026-09-24">24 e 25 de setembro de 2026</time><span><strong>2º Circuito Agro de Negócios</strong>, em Presidente Tancredo Neves</span></li></ul>
</div></section>
<section class="sec"><div class="env">${mapa()}</div></section>${bancos()}${chamada('Fale com a equipe', 'Conte o que você quer fazer na propriedade.')}`,
});

paginas.push({
  arquivo: 'contato.html', titulo: 'Contato | Agrotech Crédito Rural',
  descricao: 'Fale com a Agrotech pelo WhatsApp (73) 98119-8275 ou pelo telefone (73) 3540-1101, em Presidente Tancredo Neves, Bahia.',
  corpo: `${cabeca({ trilha: 'Contato', h1: 'Fale com a Agrotech', lead: 'Escolha o canal que preferir ou preencha o pedido: ele abre no seu WhatsApp já escrito.', img: foto('fachada', 'Letreiro da Agrotech Crédito Rural na fachada da loja', 940, 302, { classe: 'foto foto--dir foto--faixa', cedo: true }) })}
<section class="sec"><div class="env duas duas--topo">
  <div class="pilha"><h2>Canais de atendimento</h2>
    <ul class="canais"><li>${ico('message-circle')}<strong>WhatsApp</strong><a href="https://wa.me/${ZAP}" target="_blank" rel="noopener">(73) 98119-8275</a></li><li>${ico('phone')}<strong>Telefone fixo</strong><a href="tel:+557335401101">(73) 3540-1101</a></li><li>${ico('mail')}<strong>E-mail</strong><a href="mailto:projetos@agrotechcredito.com.br">projetos@agrotechcredito.com.br</a></li><li>${ico('instagram')}<strong>Instagram</strong><a href="${INSTA}" target="_blank" rel="noopener">@agrotech_agronegocios_</a></li><li>${ico('map-pin')}<strong>Endereço</strong><span>Avenida Adolfo Borges, Japão, Presidente Tancredo Neves, Bahia. <a href="${LUGAR}" target="_blank" rel="noopener">Ver no mapa</a></span></li></ul></div>
  <form class="form" action="https://wa.me/${ZAP}" method="get" target="_blank" data-form novalidate>
    <input type="hidden" name="text" value="Olá, vim pelo site e quero pedir uma simulação.">
    <h2 class="larga">Pedido de simulação</h2>
    <div class="larga"><label for="f-nome">Nome</label><input id="f-nome" type="text" autocomplete="name" required data-erro="Escreva seu nome." data-rotulo="Nome"></div>
    <div><label for="f-municipio">Município</label><select id="f-municipio" required data-erro="Escolha o município." data-rotulo="Município"><option value="">Escolha</option>${[...MAPA.on].map(o => o.n).sort((a, b) => a.localeCompare(b, 'pt-BR')).map(n => `<option>${n}</option>`).join('')}<option>Outro município</option></select></div>
    <div><label for="f-servico">Serviço</label><select id="f-servico" data-rotulo="Serviço">${['Crédito rural', 'Carta de crédito', 'Empréstimo consignado', 'Portabilidade de consignado', 'Empréstimo CDC', 'Abertura de conta', 'Assistência técnica'].map(s => `<option>${s}</option>`).join('')}</select></div>
    <div class="larga"><label for="f-valor">Valor aproximado (opcional)</label><input id="f-valor" type="text" inputmode="decimal" autocomplete="off" data-rotulo="Valor"></div>
    <div class="larga"><label for="f-texto">O que você quer financiar (opcional)</label><textarea id="f-texto" data-rotulo="Quero financiar"></textarea></div>
    <div class="larga"><button class="btn btn--escuro" type="submit">Abrir pedido no WhatsApp</button></div>
    <p class="larga nota" role="status" data-status>O site não guarda seus dados. Eles vão só na mensagem que você envia.</p>
  </form>
</div></section>`,
});

for (const p of paginas) fs.writeFileSync(path.join(RAIZ, p.arquivo), pagina(p));
console.log(paginas.map(p => p.arquivo).join(' '));
