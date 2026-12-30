(() => {
// Assistente da Agrotech: faz as perguntas do pedido, uma de cada vez, e abre o WhatsApp com a mensagem pronta.
// Nada é enviado nem guardado pelo site: a pessoa confere e envia pela própria conta dela.
const WHATSAPP = '5573981198275';
const MUNICIPIOS = ['Amargosa', 'Gandu', 'Itagi', 'Ituberá', 'Nilo Peçanha', 'Presidente Tancredo Neves', 'Santo Antônio de Jesus', 'São Miguel das Matas', 'Taperoá', 'Teolândia', 'Ubaitaba', 'Valença', 'Varzedo', 'Wenceslau Guimarães', 'Outro município'];
const OUTRA = 'Outra coisa';
const calmo = matchMedia('(prefers-reduced-motion: reduce)');

const SERVICOS = {
  'Crédito rural': { plano: { rotulo: 'Para', pergunta: 'O que você quer financiar?', opcoes: ['Lavoura', 'Gado', 'Máquina ou implemento', 'Moto ou quadriciclo', 'Carro ou caminhão', OUTRA] }, valor: 'Qual é o valor aproximado, em reais?' },
  'Carta de crédito': { plano: { rotulo: 'Para', pergunta: 'O que você quer comprar?', opcoes: ['Carro ou moto', 'Caminhão ou trator', 'Energia solar', 'Imóvel', OUTRA] }, valor: 'Qual é o valor aproximado, em reais?' },
  'Empréstimo consignado': { plano: { rotulo: 'Situação', pergunta: 'Qual é a sua situação?', opcoes: ['Aposentado(a)', 'Pensionista do INSS', 'Servidor(a) público(a)'] }, valor: 'De quanto você precisa, em reais?' },
  'Portabilidade de consignado': { plano: { rotulo: 'Situação', pergunta: 'Qual é a sua situação?', opcoes: ['Aposentado(a)', 'Pensionista do INSS', 'Servidor(a) público(a)'] }, valor: 'Quanto falta pagar no outro banco, mais ou menos?' },
  'Empréstimo CDC': { valor: 'De quanto você precisa, em reais?' },
  'Abertura de conta': {},
  'Assistência técnica': { plano: { rotulo: 'Produção', pergunta: 'O que você produz?' } },
};
const ROTULOS = { nome: 'Nome', servico: 'Serviço', valor: 'Valor', municipio: 'Município' };

document.body.insertAdjacentHTML('beforeend', `
<button class="bot-abrir" type="button" aria-expanded="false" aria-controls="bot">
  <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5.500h18a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H13l-5.500 4.500v-4.500H5a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2z"/><path d="M9 13h.01M14 13h.01M19 13h.01" stroke-width="3"/></svg>
  <span class="longo">Simular no chat</span><span class="curto">Chat</span>
</button>
<section class="bot" id="bot" role="dialog" aria-label="Assistente da Agrotech" hidden>
  <header class="bot__topo"><img src="favicon.png" alt="" width="40" height="40"><div><strong>Assistente da Agrotech</strong><span>Atendimento automático</span></div>
    <button type="button" aria-label="Fechar o chat"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15"/></svg></button></header>
  <div class="bot__conversa" role="log" aria-live="polite" tabindex="-1"></div>
  <div class="bot__resposta"></div>
</section>`);

const abrirBtn = document.querySelector('.bot-abrir');
const bot = document.querySelector('.bot');
const conversa = bot.querySelector('.bot__conversa');
const resposta = bot.querySelector('.bot__resposta');
let dados = {};
let comecou = false;
let quemAbriu = abrirBtn;

const criar = (tag, classe, texto) => {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto) el.textContent = texto;
  return el;
};
const esperar = ms => new Promise(r => setTimeout(r, calmo.matches ? 0 : ms));
const descer = () => { conversa.scrollTop = conversa.scrollHeight; };

const PAROU = Symbol('conversa trocada');
let conversaAtual = 0;
async function falar(conteudo, minha) {
  if (minha) conversaAtual = minha;
  const esta = conversaAtual;
  resposta.replaceChildren();
  const digita = criar('div', 'bot__msg bot__msg--bot bot__digita');
  digita.setAttribute('aria-hidden', 'true');
  digita.append(criar('i'), criar('i'), criar('i'));
  if (!calmo.matches) { conversa.append(digita); descer(); await esperar(550); }
  digita.remove();
  if (esta !== vez) throw PAROU;
  const msg = criar('div', 'bot__msg bot__msg--bot');
  msg.append(conteudo);
  conversa.append(msg);
  descer();
}
function responder(texto) {
  conversa.append(criar('p', 'bot__msg bot__msg--voce', texto));
  descer();
}
function focar(el) {
  if (!bot.hidden) el.focus({ preventScroll: true });
}

// Mostra os botões, a lista ou o campo da pergunta e devolve o que a pessoa escolheu ou escreveu.
function esperarResposta({ opcoes = [], campo, lista, validar }) {
  return new Promise(resolve => {
    const pronto = v => { resposta.replaceChildren(); responder(v); resolve(v); };
    resposta.replaceChildren();
    if (campo || lista) {
      const form = criar('form', 'bot__campo');
      form.noValidate = true;
      const entrada = criar(lista ? 'select' : 'input');
      const erro = criar('p', 'bot__erro');
      erro.id = 'bot-erro';
      erro.setAttribute('role', 'alert');
      entrada.setAttribute('aria-label', (campo || lista).rotulo);
      entrada.setAttribute('aria-describedby', 'bot-erro');
      if (lista) entrada.append(new Option('Escolha na lista', ''), ...lista.itens.map(i => new Option(i, i)));
      else Object.assign(entrada, { type: 'text', autocomplete: campo.autocomplete || 'off', inputMode: campo.teclado || 'text', maxLength: 120 });
      const ok = criar('button', '', 'Enviar');
      ok.type = 'submit';
      form.append(entrada, ok);
      form.addEventListener('submit', e => {
        e.preventDefault();
        const v = entrada.value.trim();
        const problema = validar?.(v);
        if (problema) { erro.textContent = problema; resposta.append(erro); entrada.setAttribute('aria-invalid', 'true'); entrada.focus(); return; }
        pronto(campo?.formatar ? campo.formatar(v) : v);
      });
      resposta.append(form);
      focar(entrada);
    }
    if (opcoes.length) {
      const grupo = criar('div', 'bot__opcoes');
      for (const o of opcoes) {
        const b = criar('button', '', o);
        b.type = 'button';
        b.addEventListener('click', () => pronto(o));
        grupo.append(b);
      }
      resposta.append(grupo);
      if (!campo && !lista) focar(grupo.firstChild);
    }
    descer();
  });
}

const reais = v => {
  const limpo = v.replace(/^R\$\s*/i, '');
  const n = Number(limpo.replace(/\./g, '').replace(',', '.'));
  return limpo && Number.isFinite(n) ? n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }) : limpo;
};

const perguntas = {
  async nome() {
    await falar('Qual é o seu nome?');
    dados.nome = await esperarResposta({ campo: { rotulo: 'Seu nome', autocomplete: 'name' }, validar: v => v.length < 2 && 'Escreva seu nome para continuar.' });
  },
  async servico() {
    await falar(`${dados.nome.split(/\s+/)[0]}, o que você precisa?`);
    dados.servico = await esperarResposta({ opcoes: Object.keys(SERVICOS) });
    delete dados.plano;
    delete dados.valor;
  },
  async plano() {
    const p = SERVICOS[dados.servico].plano;
    await falar(p.pergunta);
    const livre = { campo: { rotulo: p.pergunta }, validar: v => v.length < 2 && 'Escreva em poucas palavras.' };
    let r = await esperarResposta(p.opcoes ? { opcoes: p.opcoes } : livre);
    if (r === OUTRA) { await falar('Certo. Escreva em poucas palavras o que é.'); r = await esperarResposta(livre); }
    dados.plano = r;
  },
  async valor() {
    await falar(SERVICOS[dados.servico].valor);
    dados.valor = await esperarResposta({ campo: { rotulo: 'Valor em reais', teclado: 'decimal', formatar: reais }, opcoes: ['Ainda não sei'], validar: v => !/\d/.test(v) && 'Escreva um valor, como 30000.' });
  },
  async municipio() {
    await falar('Em qual município você está?');
    let r = await esperarResposta({ lista: { rotulo: 'Município', itens: MUNICIPIOS }, validar: v => !v && 'Escolha um município da lista.' });
    if (r === 'Outro município') { await falar('Qual é o município?'); r = await esperarResposta({ campo: { rotulo: 'Nome do município' }, validar: v => v.length < 2 && 'Escreva o nome do município.' }); }
    dados.municipio = r;
  },
};
const roteiro = () => ['nome', 'servico', SERVICOS[dados.servico]?.plano && 'plano', SERVICOS[dados.servico]?.valor && 'valor', 'municipio'].filter(Boolean);
const rotulo = c => (c === 'plano' ? SERVICOS[dados.servico].plano.rotulo : ROTULOS[c]);
const saudacao = () => (SERVICOS[dados.servico].valor ? 'Olá, vim pelo site e quero pedir uma simulação.' : 'Olá, vim pelo site e preciso de atendimento.');
const mensagem = () => [saudacao(), ...roteiro().map(c => `${rotulo(c)}: ${dados[c]}`)].join('\n');

async function completar() {
  let falta;
  while ((falta = roteiro().find(c => !dados[c]))) await perguntas[falta]();
}

async function fechar_pedido() {
  for (;;) {
    const resumo = criar('dl', 'bot__resumo');
    for (const c of roteiro()) resumo.append(criar('dt', '', rotulo(c)), criar('dd', '', dados[c]));
    await falar(resumo);
    await falar('Se estiver certo, toque no botão. O WhatsApp abre com tudo escrito e você só envia.');
    const acao = await new Promise(resolve => {
      const enviar = criar('a', 'bot__enviar', 'Abrir no WhatsApp');
      enviar.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem())}`;
      enviar.target = '_blank';
      enviar.rel = 'noopener';
      enviar.addEventListener('click', () => resolve('enviar'), { once: true });
      const grupo = criar('div', 'bot__opcoes');
      const mudar = criar('button', '', 'Corrigir uma resposta');
      mudar.type = 'button';
      mudar.addEventListener('click', () => resolve('corrigir'));
      grupo.append(mudar);
      resposta.replaceChildren(enviar, grupo);
      focar(enviar);
      descer();
    });
    if (acao === 'enviar') {
      await falar('O WhatsApp abriu em outra tela. Falta só tocar em enviar por lá.');
      const depois = await esperarResposta({ opcoes: ['Ver o resumo de novo', 'Fazer outro pedido'] });
      if (depois === 'Fazer outro pedido') { dados = { nome: dados.nome, municipio: dados.municipio }; await completar(); }
      continue;
    }
    await falar('Qual resposta você quer mudar?');
    const nomes = new Map(roteiro().map(c => [rotulo(c), c]));
    const campo = nomes.get(await esperarResposta({ opcoes: [...nomes.keys()] }));
    delete dados[campo];
    await completar();
  }
}

// Cada conversa tem um número; quando começa outra, a anterior para de escrever.
let vez = 0;
async function comecar() {
  const minha = ++vez;
  const primeira = !comecou;
  comecou = true;
  resposta.replaceChildren();
  conversa.querySelectorAll('.bot__digita').forEach(d => d.remove());
  try {
    if (primeira) await falar('Olá! Sou o assistente automático da Agrotech. Faço algumas perguntas e deixo seu pedido pronto para a equipe no WhatsApp.', minha);
    const ja = [dados.servico, dados.municipio].filter(Boolean).join(', em ');
    if (ja) await falar(`Certo: ${ja}.`, minha);
    await completar();
    await fechar_pedido();
  } catch (e) { if (e !== PAROU) throw e; }
}

// Botões das páginas já dizem o serviço, o valor ou o município: o chat pula essas perguntas.
function aproveitar({ servico, valor, plano, mun } = {}) {
  if (servico && servico !== dados.servico) { delete dados.plano; delete dados.valor; dados.servico = servico; }
  if (plano) dados.plano = plano;
  if (valor) dados.valor = valor;
  if (mun) dados.municipio = document.querySelector(`.mapa__mun[data-mun="${mun}"]`)?.dataset.nome;
}

function abrir(origem) {
  quemAbriu = origem || abrirBtn;
  const novo = Boolean(origem?.dataset?.servico || origem?.dataset?.mun);
  if (novo) aproveitar(origem.dataset);
  bot.hidden = false;
  abrirBtn.hidden = true;
  abrirBtn.setAttribute('aria-expanded', 'true');
  ajustar();
  if (!comecou || novo) comecar();
  else (resposta.querySelector('input, select, a, button') || conversa).focus({ preventScroll: true });
}
function fechar() {
  bot.hidden = true;
  abrirBtn.hidden = false;
  abrirBtn.setAttribute('aria-expanded', 'false');
  document.documentElement.style.overflow = '';
  (quemAbriu.isConnected && quemAbriu.offsetParent ? quemAbriu : abrirBtn).focus({ preventScroll: true });
}
// No celular o chat ocupa a tela toda e encolhe com o teclado.
const tela = matchMedia('(max-width: 639px)');
function ajustar() {
  if (bot.hidden) return;
  document.documentElement.style.overflow = tela.matches ? 'hidden' : '';
  if (tela.matches && window.visualViewport) bot.style.setProperty('--bot-altura', `${Math.round(visualViewport.height)}px`);
  descer();
}
window.visualViewport?.addEventListener('resize', ajustar);
tela.addEventListener('change', ajustar);

abrirBtn.addEventListener('click', () => abrir(abrirBtn));
bot.querySelector('.bot__topo button').addEventListener('click', fechar);
bot.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
// Todo elemento com data-bot abre o chat. Sem script, o link leva à página de contato.
document.addEventListener('click', e => {
  const a = e.target.closest('[data-bot]');
  if (a) { e.preventDefault(); abrir(a); }
});
document.addEventListener('agrotech:municipio', e => abrir({ dataset: { mun: e.detail }, isConnected: false }));

// No celular, o botão sai da frente do formulário e do rodapé.
const perto = new Set();
const olho = new IntersectionObserver(vistos => {
  for (const v of vistos) perto[v.isIntersecting ? 'add' : 'delete'](v.target);
  abrirBtn.classList.toggle('sai', perto.size > 0);
}, { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('.form, .rod').forEach(s => olho.observe(s));
})();
