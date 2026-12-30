(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)');

// Menu do celular e lista de serviços
const cab = $('.cab');
const menu = $('.menu');
menu.addEventListener('click', () => {
  const abre = cab.classList.toggle('aberto');
  menu.setAttribute('aria-expanded', String(abre));
  menu.setAttribute('aria-label', abre ? 'Fechar o menu' : 'Abrir o menu');
});
const grupo = $('.nav__grupo');
const botao = $('button', grupo);
const largo = matchMedia('(min-width: 1101px) and (hover: hover)');
const lista = abre => { grupo.classList.toggle('abre', abre); botao.setAttribute('aria-expanded', String(abre)); };
botao.addEventListener('click', () => lista(!grupo.classList.contains('abre')));
grupo.addEventListener('pointerenter', e => { if (largo.matches && e.pointerType === 'mouse') lista(true); });
grupo.addEventListener('pointerleave', e => { if (largo.matches && e.pointerType === 'mouse') lista(false); });
document.addEventListener('click', e => { if (!grupo.contains(e.target)) lista(false); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (grupo.classList.contains('abre')) { lista(false); botao.focus(); } else if (cab.classList.contains('aberto')) { menu.click(); menu.focus(); }
});

// Carrossel do topo
const banner = $('.banner');
if (banner) {
  const fotos = $$('.banner__fotos img');
  const textos = $$('.banner__texto');
  const pontos = $$('.ponto');
  const pausa = $('[data-pausa]');
  let n = 0;
  let conta = 0;
  let parado = calmo.matches;
  let espera = false;
  let visivel = true;
  const mostrar = i => {
    n = (i + fotos.length) % fotos.length;
    conta = 0;
    fotos.forEach((f, k) => { f.classList.toggle('on', k === n); f.setAttribute('aria-hidden', String(k !== n)); });
    textos.forEach((t, k) => t.classList.toggle('on', k === n));
    pontos.forEach((p, k) => (k === n ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current')));
  };
  const parar = v => {
    parado = v;
    banner.classList.toggle('parado', v);
    pausa.setAttribute('aria-label', v ? 'Continuar' : 'Pausar');
  };
  $$('[data-ir]').forEach(b => b.addEventListener('click', () => mostrar(n + Number(b.dataset.ir))));
  pontos.forEach(p => p.addEventListener('click', () => mostrar(Number(p.dataset.n))));
  pausa.addEventListener('click', () => parar(!parado));
  banner.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') espera = true; });
  banner.addEventListener('pointerleave', () => { espera = false; });
  banner.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) espera = true; });
  banner.addEventListener('focusout', () => { espera = false; });
  let x = null;
  banner.addEventListener('touchstart', e => { x = e.touches[0].clientX; }, { passive: true });
  banner.addEventListener('touchend', e => {
    const d = e.changedTouches[0].clientX - x;
    if (Math.abs(d) > 45) mostrar(n + (d < 0 ? 1 : -1));
  });
  new IntersectionObserver(([v]) => { visivel = v.isIntersecting; }).observe(banner);
  setInterval(() => {
    if (parado || espera || !visivel || document.hidden) return;
    conta += 1;
    if (conta >= 12) mostrar(n + 1);
  }, 500);
  parar(parado);
  mostrar(0);
  $('.banner__ctrl').hidden = false;
  addEventListener('load', () => fotos.forEach(f => { f.loading = 'eager'; }));
}

// Calculadora do lance embutido
const reais = v => 'R$ ' + v.toLocaleString('pt-BR');
for (const f of $$('[data-calc]')) {
  const carta = $('#c-carta', f);
  const lance = $('#c-lance', f);
  const ir = $('[data-calc-ir]', f);
  const contar = () => {
    const limite = Number(f.elements.bem.value);
    if (Number(lance.max) !== limite) { lance.max = limite; lance.value = limite; }
    const v = Number(carta.value);
    const p = Number(lance.value);
    $('[data-carta]', f).textContent = reais(v);
    $('[data-pct]', f).textContent = p + '%';
    $('[data-lance]', f).textContent = reais(v * p / 100);
    $('[data-sobra]', f).textContent = reais(v - v * p / 100);
    $('[data-barra]', f).style.width = p + '%';
    carta.setAttribute('aria-valuetext', reais(v));
    lance.setAttribute('aria-valuetext', p + ' por cento');
    ir.dataset.valor = `${reais(v)}, com lance de ${p}%`;
    ir.dataset.plano = limite === 50 ? 'Imóvel' : 'Veículo ou máquina';
  };
  f.addEventListener('input', contar);
  f.addEventListener('submit', e => e.preventDefault());
  contar();
}

// Mapa e lista de municípios
const quadro = $('.mapa__quadro');
if (quadro) {
  const areas = $$('.mapa__mun');
  const nomes = $$('.mapa__lista a');
  const acender = id => {
    for (const el of [...areas, ...nomes]) el.classList.toggle('on', el.dataset.mun === id);
    const a = areas.find(o => o.dataset.mun === id);
    quadro.dataset.nome = a.dataset.nome;
    quadro.style.setProperty('--x', a.dataset.x + '%');
    quadro.style.setProperty('--y', a.dataset.y + '%');
  };
  for (const el of [...areas, ...nomes]) {
    el.addEventListener('pointerenter', () => acender(el.dataset.mun));
    el.addEventListener('focus', () => acender(el.dataset.mun));
  }
  areas.forEach(a => a.addEventListener('click', () => {
    acender(a.dataset.mun);
    document.dispatchEvent(new CustomEvent('agrotech:municipio', { detail: a.dataset.mun }));
  }));
  acender('presidente-tancredo-neves');
}

// Pedido da página de contato: vira uma mensagem de WhatsApp
const form = $('[data-form]');
if (form) {
  const campos = $$('[data-rotulo]', form);
  const status = $('[data-status]', form);
  const conferir = c => {
    const falta = c.required && !c.value.trim();
    $('#' + c.id + '-erro')?.remove();
    c.removeAttribute('aria-invalid');
    c.removeAttribute('aria-describedby');
    if (falta) {
      const p = document.createElement('p');
      p.className = 'erro';
      p.id = c.id + '-erro';
      p.textContent = c.dataset.erro;
      c.after(p);
      c.setAttribute('aria-invalid', 'true');
      c.setAttribute('aria-describedby', p.id);
    }
    return !falta;
  };
  campos.forEach(c => c.addEventListener('input', () => { if (c.getAttribute('aria-invalid')) conferir(c); }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ruins = campos.filter(c => !conferir(c));
    if (ruins.length) { ruins[0].focus(); return; }
    const linhas = campos.filter(c => c.value.trim()).map(c => `${c.dataset.rotulo}: ${c.value.trim()}`);
    window.open(form.action + '?text=' + encodeURIComponent(['Olá, vim pelo site e quero pedir atendimento.', ...linhas].join('\n')), '_blank', 'noopener');
    status.textContent = 'O pedido abriu no WhatsApp. Confira a mensagem e toque em enviar.';
  });
}
})();
