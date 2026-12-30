// Mapa e lista de municípios acendem juntos; escolher um preenche o pedido.
const lista = [...document.querySelectorAll('.mapa__lista a')];
const areas = [...document.querySelectorAll('.mapa__mun')];
const quadro = document.querySelector('.mapa__quadro');
const municipio = document.querySelector('#f-municipio');
const SEDE = 'presidente-tancredo-neves';

function acender(id) {
  for (const el of [...lista, ...areas]) el.classList.toggle('is-on', el.dataset.mun === id);
  const area = areas.find(a => a.dataset.mun === id);
  if (!area) return;
  quadro.dataset.nome = area.dataset.nome;
  quadro.style.setProperty('--x', area.dataset.x + '%');
  quadro.style.setProperty('--y', area.dataset.y + '%');
}
function preencher(id) {
  municipio.value = areas.find(a => a.dataset.mun === id).dataset.nome;
  municipio.dispatchEvent(new Event('change'));
}
for (const a of lista) {
  a.addEventListener('pointerenter', () => acender(a.dataset.mun));
  a.addEventListener('focus', () => acender(a.dataset.mun));
  a.addEventListener('click', () => { acender(a.dataset.mun); preencher(a.dataset.mun); });
}
for (const p of areas) {
  p.addEventListener('pointerenter', () => acender(p.dataset.mun));
  p.addEventListener('click', () => { preencher(p.dataset.mun); document.querySelector('#simulacao').scrollIntoView(); });
}
acender(SEDE);

// O pedido vira uma mensagem de WhatsApp. Sem script, o formulário ainda abre a conversa com um texto padrão.
const form = document.querySelector('#form-simulacao');
const valor = id => form.querySelector(id).value.trim();
form.addEventListener('submit', e => {
  if (e.defaultPrevented) return;
  const linhas = [
    'Olá, vim pelo site e quero pedir uma simulação.',
    'Nome: ' + valor('#f-nome'),
    'Município: ' + valor('#f-municipio'),
    'Serviço: ' + valor('#f-servico'),
    valor('#f-valor') && 'Valor: R$ ' + valor('#f-valor').replace(/^R\$\s*/i, ''),
    valor('#f-plano') && 'Quero financiar: ' + valor('#f-plano'),
  ].filter(Boolean);
  e.preventDefault();
  window.open(form.action + '?text=' + encodeURIComponent(linhas.join('\n')), '_blank', 'noopener');
  form.querySelector('[data-form-status]').textContent = 'A conversa abriu no WhatsApp. Confira a mensagem e toque em enviar.';
});

// As fotos das linhas de crédito carregam um pouco antes de a seção aparecer, para a troca ser imediata.
new IntersectionObserver((vistos, obs) => {
  if (!vistos.some(v => v.isIntersecting)) return;
  document.querySelectorAll('[data-peek-for]').forEach(img => { img.loading = 'eager'; });
  obs.disconnect();
}, { rootMargin: '600px' }).observe(document.querySelector('#linhas'));

// Carrossel do topo: roda sozinho, para com o ponteiro, o foco ou o botão, e aceita arrastar com o dedo.
const faixa = document.querySelector('.faixa');
const trilho = faixa.querySelector('.faixa__trilho');
const fotos = [...trilho.children];
const total = fotos.length;
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const copia = f => { const c = f.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.removeAttribute('role'); return c; };
trilho.append(copia(fotos[0]));
trilho.prepend(copia(fotos[total - 1]));
let atual = 0;
let pausado = calmo.matches;
let espera = false;
let visivel = true;

function posicionar(anima) {
  trilho.classList.toggle('anima', anima && !calmo.matches);
  trilho.style.transform = `translateX(${-100 * (atual + 1)}%)`;
  fotos.forEach((f, i) => f.setAttribute('aria-hidden', String(i !== (atual + total) % total)));
}
function andar(passo) {
  arrumar();
  atual += passo;
  trilho.getBoundingClientRect();
  posicionar(true);
  if (calmo.matches) arrumar();
}
// Depois da última foto vem uma cópia da primeira; aqui a posição volta para a original sem ninguém notar.
function arrumar() {
  if (atual >= 0 && atual < total) return;
  atual = (atual + total) % total;
  posicionar(false);
}
trilho.addEventListener('transitionend', e => { if (e.target === trilho) { trilho.classList.remove('anima'); arrumar(); } });
faixa.classList.toggle('parada', pausado);
for (const b of faixa.querySelectorAll('[data-faixa]')) {
  b.addEventListener('click', () => {
    if (b.dataset.faixa !== 'pausa') { relogio = 0; return andar(+b.dataset.faixa); }
    pausado = !pausado;
    faixa.classList.toggle('parada', pausado);
    b.setAttribute('aria-label', pausado ? 'Continuar' : 'Pausar');
  });
}
if (pausado) faixa.querySelector('[data-faixa="pausa"]').setAttribute('aria-label', 'Continuar');
faixa.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') espera = true; });
faixa.addEventListener('pointerleave', () => { espera = false; });
faixa.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) espera = true; });
faixa.addEventListener('focusout', () => { espera = false; });
new IntersectionObserver(([v]) => { visivel = v.isIntersecting; }).observe(faixa);
let inicioX = null;
trilho.addEventListener('pointerdown', e => {
  if (e.button) return;
  arrumar();
  inicioX = e.clientX;
  trilho.classList.remove('anima');
  trilho.classList.add('arrasta');
  trilho.setPointerCapture(e.pointerId);
});
trilho.addEventListener('pointermove', e => {
  if (inicioX !== null) trilho.style.transform = `translateX(calc(${-100 * (atual + 1)}% + ${e.clientX - inicioX}px))`;
});
for (const fim of ['pointerup', 'pointercancel']) {
  trilho.addEventListener(fim, e => {
    if (inicioX === null) return;
    const d = fim === 'pointerup' ? e.clientX - inicioX : 0;
    inicioX = null;
    relogio = 0;
    trilho.classList.remove('arrasta');
    if (Math.abs(d) > 45) andar(d < 0 ? 1 : -1); else posicionar(true);
  });
}
let relogio = 0;
setInterval(() => {
  if (pausado || espera || !visivel || document.hidden || inicioX !== null) return;
  relogio += 1;
  if (relogio >= 10) { relogio = 0; andar(1); }
}, 500);
faixa.querySelector('.faixa__controles').hidden = false;
posicionar(false);
addEventListener('load', () => { trilho.querySelectorAll('img').forEach(i => { i.loading = 'eager'; }); });
