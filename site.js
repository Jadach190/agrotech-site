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
