// Interações da página: pátio 3D, páginas dos sistemas, deploy, proxy, repositório e terminal.
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const S = window.SYSTEMS, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', b === on));
const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
const prod = S.map(() => 0), hml = S.map(() => 0), ver = n => `v1.${n}.0`;

// barra de leitura
const bar = $('#prog');
addEventListener('scroll', () => { const d = document.documentElement; bar.style.transform = `scaleX(${scrollY / (d.scrollHeight - innerHeight || 1)})`; }, { passive: true });

// a sala 3D da abertura vive sozinha (office.js); no pátio, clicar num container só o destaca
const choose = i => window.port?.select(i);
addEventListener('load', () => { if (window.port) window.port.onpick = choose; });

// telas dos sistemas na página inicial
$$('.sys').forEach(a => {
  const screen = a.querySelector('.screen'), stage = a.querySelector('.stage'), tabs = [...a.querySelectorAll('.tabs button')];
  tabs.forEach(b => b.addEventListener('click', () => {
    press(tabs, b); const v = b.dataset.v;
    let cel = stage.querySelector('.cel');
    if (v === 'cel') {
      if (!cel) { cel = document.createElement('div'); cel.className = 'cel'; cel.innerHTML = '<img src="img/linktri-cel.webp" alt="Página pública do LinkTri no celular" width="640" height="1247">'; stage.append(cel); }
      screen.style.filter = 'brightness(.35)'; return;
    }
    cel?.remove(); screen.style.filter = '';
    [...screen.children].forEach(x => x.classList.toggle('on', x.dataset.v === v));
  }));
  if (!calm && matchMedia('(hover:hover)').matches) {
    stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); screen.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - .5) * 7}deg`); screen.style.setProperty('--rx', `${(.5 - (e.clientY - r.top) / r.height) * 6}deg`); });
    stage.addEventListener('pointerleave', () => { screen.style.setProperty('--ry', '0deg'); screen.style.setProperty('--rx', '0deg'); });
  }
});

// fluxo do Eloom
const chans = $$('.ch'); let turn = 0;
const flow = i => {
  chans.forEach((c, k) => c.classList.toggle('on', k === i)); [0, 1, 2, 3].forEach(k => $('#w' + k).classList.toggle('on', k === i));
  const a = turn++ % 2 === 0; $('#wa').classList.toggle('on', a); $('#wb').classList.toggle('on', !a); $('#ra').setAttribute('fill', a ? '#c42c10' : '#164049'); $('#rb').setAttribute('fill', a ? '#164049' : '#c42c10');
};
chans.forEach((c, i) => { c.addEventListener('click', () => flow(i)); c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flow(i); } }); });
flow(1);

// página de cada sistema
const detail = $('#detail'); let dstate = null, lastFocus = null;
function renderDetail(s) {
  const p = s.page, i = S.indexOf(s), prev = S[(i + S.length - 1) % S.length], next = S[(i + 1) % S.length];
  detail.style.setProperty('--c', s.color);
  detail.innerHTML = `<div class="dbar"><button type="button" class="back" data-close>Voltar ao portfólio</button><div class="dsw" role="group" aria-label="Trocar de sistema">${S.map(x => `<button type="button" data-open="${x.id}" aria-pressed="${x === s}" style="--c:${x.color}">${esc(x.name)}</button>`).join('')}</div></div>
<header class="dhero"><span class="role">${esc(s.role)}</span><h1 id="dt-title" tabindex="-1">${esc(s.name)}</h1><p class="tag">${esc(p.tagline)}</p><p class="papel">${esc(p.papel)}</p><ul class="stack" aria-label="Tecnologias">${p.stack.map(t => `<li>${esc(t)}</li>`).join('')}</ul></header>
${p.journey ? `<section class="jour" aria-label="Como um atendimento anda no ${esc(s.name)}"><h2>Como um atendimento anda</h2><ol class="journey">${p.journey.map(([t, d], k) => `<li${k ? '' : ' class="on"'}><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol></section>` : ''}
<section class="tour" aria-label="Telas do ${esc(s.name)}"><div class="mods" role="group" aria-label="Módulos">${p.modules.map(([t, d], k) => `<button type="button" data-k="${k}" aria-pressed="${!k}"><b>${esc(t)}</b><span>${esc(d)}</span></button>`).join('')}</div>
<div class="viewer"><div class="screen"><i class="timer"></i></div><div class="vbar"><p class="cap" aria-live="polite"></p><div class="steps"><button type="button" data-step="-1" aria-label="Tela anterior">Anterior</button><span class="count"></span><button type="button" data-step="1" aria-label="Próxima tela">Próxima</button></div></div>${p.note ? `<p class="note">${esc(p.note)}</p>` : '<p class="note">Telas com dados fictícios.</p>'}</div></section>
<section class="extras"><h2>${esc(p.extrasTitle ?? 'E ainda faz')}</h2><div class="groups">${p.extras.map(([g, items]) => `<div><h3>${esc(g)}</h3><ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>
<div class="arch"><strong>Por dentro</strong>${s.arch.map(a => `<span>${esc(a)}</span>`).join('<i></i>')}</div></section>
<div class="dnext"><a href="#/${prev.id}" data-open="${prev.id}" style="--c:${prev.color}"><small>Anterior</small>${esc(prev.name)}</a><a href="#/${next.id}" data-open="${next.id}" style="--c:${next.color}"><small>Próximo</small>${esc(next.name)}</a></div>`;
  const screen = detail.querySelector('.screen'), mods = [...detail.querySelectorAll('.mods button')], timer = detail.querySelector('.timer');
  const jl = [...detail.querySelectorAll('.journey li')]; clearInterval(renderDetail.j); if (jl.length && !calm) { let n = 0; renderDetail.j = setInterval(() => { if (detail.hidden) return clearInterval(renderDetail.j); n = (n + 1) % jl.length; jl.forEach((x, k) => x.classList.toggle('on', k === n)); }, 2600); } else jl.forEach(x => x.classList.add('on'));
  const st = dstate = { k: -1, auto: !calm, id: 0 };
  const show = (k, user) => {
    k = (k + p.modules.length) % p.modules.length; if (user) st.auto = false;
    const [t, d, img, alt, tall] = p.modules[k]; st.k = k; press(mods, mods[k]);
    if (user && matchMedia('(max-width:900px)').matches) mods[k].scrollIntoView({ block: 'nearest', inline: 'center' });
    let el = screen.querySelector(`img[data-k="${k}"]`);
    if (!el) { el = new Image(); el.dataset.k = k; el.alt = alt; el.width = tall ? 640 : 1600; el.height = tall ? 1280 : 1000; el.src = `img/${img}.webp`; screen.append(el); }
    screen.classList.toggle('tall', !!tall);
    requestAnimationFrame(() => screen.querySelectorAll('img').forEach(x => x.classList.toggle('on', x === el)));
    detail.querySelector('.cap').innerHTML = `<b>${esc(t)}</b> ${esc(d)}`; detail.querySelector('.count').textContent = `${k + 1} de ${p.modules.length}`;
    clearTimeout(st.id); timer.classList.remove('run');
    if (st.auto) { void timer.offsetWidth; timer.classList.add('run'); st.id = setTimeout(() => dstate === st && show(st.k + 1), 5200); }
  };
  mods.forEach((b, k) => b.addEventListener('click', () => show(k, true)));
  detail.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => show(st.k + +b.dataset.step, true)));
  st.show = show; show(0);
}
function openDetail(id, push = true) {
  const s = S.find(x => x.id === id); if (!s) return closeDetail(false);
  if (detail.hidden) lastFocus = document.activeElement;
  renderDetail(s); detail.hidden = false; document.documentElement.classList.add('locked'); detail.scrollTop = 0;
  detail.querySelector('h1').focus({ preventScroll: true });
  if (push) try { history.pushState(null, '', `#/${id}`); } catch {}
}
function closeDetail(push = true) {
  if (detail.hidden) return;
  clearTimeout(dstate?.id); dstate = null; detail.hidden = true; detail.innerHTML = ''; document.documentElement.classList.remove('locked');
  if (push) try { history.pushState(null, '', location.pathname + location.search); } catch {}
  lastFocus?.focus?.({ preventScroll: true });
}
const route = () => { const m = location.hash.match(/^#\/([a-z]+)$/); if (m) openDetail(m[1], false); else closeDetail(false); };
document.addEventListener('click', e => {
  const o = e.target.closest?.('[data-open]'); if (o) { e.preventDefault(); return openDetail(o.dataset.open); }
  if (e.target.closest?.('[data-close]')) closeDetail();
});
addEventListener('keydown', e => {
  if (detail.hidden) return;
  if (e.key === 'Escape') closeDetail();
  else if (e.key === 'ArrowRight' && dstate) dstate.show(dstate.k + 1, true);
  else if (e.key === 'ArrowLeft' && dstate) dstate.show(dstate.k - 1, true);
});
addEventListener('popstate', route); addEventListener('hashchange', route); route();

// deploy automático: o pátio roda sozinho, em loop, e o meu avatar toca cada etapa.
// Os devs mandam PR, eu aprovo ou recuso, subo para a homologação, às vezes dá ruim e volta, e depois promovo para a produção.
const log = (el, html) => { el.insertAdjacentHTML('beforeend', html + '\n'); el.scrollTop = el.scrollHeight; };
const simlog = $('#simlog'), li = [...$('#pipe').children], nowEl = $('#now'), tally = $$('#tally dd'), P = new Proxy({}, { get: (_, k) => window.port[k] });
const count = [0, 0, 0, 0], feed = [], last = ['Agora', 'o pátio começa quando aparece na tela'];
let prN = 40, paused = false, onscr = false, redo = -1, lap = +(new URLSearchParams(location.search).get('caso') || 0);
new IntersectionObserver(e => { onscr = e.at(-1).isIntersecting; }).observe($('#deploy'));   // roda enquanto qualquer parte da seção aparece
const ready = async () => { while (!calm && (!onscr || document.hidden || paused)) await new Promise(r => setTimeout(r, 250)); };
const pause = async ms => { await ready(); await wait(ms); };
const anim = async (f, ms) => { await ready(); await Promise.all([f(), wait(ms)]); };
const put = html => { feed.push(html); if (feed.length > 70) feed.shift(); simlog.innerHTML = feed.join('\n') + '\n'; simlog.scrollTop = simlog.scrollHeight; };
const now = (who, text, bad) => { last[0] = who; last[1] = text; nowEl.className = 'now' + (bad ? ' bad' : ''); nowEl.innerHTML = `<b>${who}</b><span>${text}</span>`; };
const mark = (k, c) => { li[k].className = c; };
const score = k => { tally[k].textContent = ++count[k]; };
const WHY = ['faltou o teste do caso de erro', 'a migration não é aditiva', 'a nota da release não foi escrita', 'a porta do container ficou exposta'];
async function story(i, kind) {
  const s = S[i], k = lap % 3, name = esc(s.name), next = Math.max(hml[i], prod[i]) + 1, v = ver(next), oldH = ver(hml[i]), oldP = ver(prod[i]);
  let reject = kind === 'reject', hfail = kind === 'hml'; prN++;
  li.forEach(x => x.className = ''); P.select(i); P.focus('review');
  put(`<span class="c">PR #${prN} · ${name}</span>`);
  mark(0, 'run'); now('Dev', `rodando o ${name} na própria máquina`); put('<span class="d">dev</span>       docker compose up -d --build'); await pause(1100); mark(0, 'ok');
  for (let n = 0; ; n++) {
    mark(1, 'run'); mark(2, ''); mark(3, ''); P.focus('review');
    P.say('dev', n ? 'Correção enviada' : `PR #${prN}`); now('Dev', n ? `mandou a correção no PR #${prN}` : `abriu o PR #${prN} do ${name} para a homologação`);
    put(`<span class="d">dev</span>       git push origin ajuste-${s.id}`);
    await anim(() => Promise.all([P.pr(i, k), P.go('review')]), 1200); mark(1, 'ok'); mark(2, 'run'); P.say('dev');
    P.say('me', 'Lendo o diff'); P.act('read'); now('Eu', `revisando o PR #${prN}`); await pause(1900);
    if (reject) {
      reject = false; const why = WHY[prN % WHY.length]; score(1); mark(2, 'bad');
      P.say('me', 'Recusado', 'bad'); P.act('no', 1600); now('Eu', `recusei o PR #${prN}: ${why}`, true); put(`<span class="r">recusado</span>  PR #${prN}: ${why}`);
      await anim(() => P.reject(), 1700); P.say('me'); P.say('dev', 'Ajustando'); now('Dev', 'corrigindo o que eu apontei'); await pause(2300); continue;
    }
    score(0); P.say('me', 'Aprovado', 'ok'); P.act('yes', 1500); now('Eu', `aprovei o PR #${prN} e fiz o merge na homologação`);
    put(`<span class="c">eu</span>        aprovei o PR #${prN} e fiz o merge na homologacao`);
    await anim(() => P.approve(), 1500); mark(2, 'ok'); mark(3, 'run');
    P.say('me'); P.focus('hml'); await anim(() => P.go('hml'), 600);
    P.say('me', 'Deploy de homologação'); P.act('press', 900); now('Eu', `subindo o ${name} ${v} para a homologação`); put(`<span class="d">workflow</span>  Deploy Homologação: ${s.id} ${v}`);
    const fail = hfail; hfail = false;
    await anim(() => P.stage(i, v, fail, p => ({
      check: () => { P.act('watch'); put('<span class="d">saúde</span>     chamando /api/health na homologação'); },
      ok: () => put(`<span class="g">ok</span>        ${name} ${v} no ar atrás do proxy da homologação`),
      rollback: () => { score(2); mark(3, 'bad'); P.say('me', 'Deu ruim. Rollback!', 'bad'); P.act('worry', 1700); now('Eu', `o ${name} ${v} não respondeu na homologação, voltei para ${oldH}`, true); put(`<span class="r">falhou</span>    /api/health não respondeu\n<span class="d">rollback</span>  homologação de volta em ${oldH}`); },
    }[p]?.())), 2600);
    if (!fail) break;
    await pause(1500); P.say('me'); P.say('dev', 'Ajustando'); now('Dev', 'corrigindo o que quebrou na homologação'); await pause(2200);
  }
  hml[i] = next; mark(3, 'ok'); P.say('me', 'Validando com o time'); P.act('idle'); now('Time', `validando o ${name} ${v} na homologação`); await pause(2200);
  mark(4, 'run'); P.say('me'); P.focus('prod'); await anim(() => P.go('prod'), 600);
  P.say('me', 'Merge na principal'); P.act('press', 900); now('Eu', `fiz o merge do ${name} ${v} na principal`); put('<span class="c">eu</span>        git merge homologacao'); await pause(1300); mark(4, 'ok'); mark(5, 'run');
  const pfail = kind === 'prod';
  P.say('me', 'Deploy de produção'); P.act('press', 900); now('Eu', `promovendo o ${name} ${v} para a produção`); put(`<span class="d">workflow</span>  Deploy Produção: imagem ${s.id}:${v} criada, backup do banco concluído`);
  await anim(() => P.promote(i, v, pfail, p => ({
    unload: () => put(`<span class="d">caminhão</span>  recebendo o container ${oldP}`),
    crane: () => { P.act('watch'); put(`<span class="d">guindaste</span> trazendo ${v} da homologação`); },
    placed: () => put('<span class="d">saúde</span>     chamando /api/health na produção'),
    ok: () => put(`<span class="g">ok</span>        /api/health respondeu 200, caminhão liberado com ${oldP}`),
    rollback: () => { score(2); mark(5, 'bad'); P.say('me', 'Rollback na produção!', 'bad'); P.act('worry', 2400); now('Eu', `o teste de saúde falhou, devolvi o container ${oldP} para a produção`, true); put(`<span class="r">falhou</span>    /api/health não respondeu\n<span class="d">rollback</span>  devolvendo o container ${oldP}`); },
  }[p]?.())), 3000);
  if (pfail) { redo = i; put(`<span class="g">ok</span>        ${name} ${oldP} respondendo de novo. A correção volta como novo PR.`); await pause(2200); }
  else { prod[i] = next; score(3); mark(5, 'ok'); P.say('me', `${v} em produção`, 'ok'); P.act('cheer', 1800); now('Eu', `${name} ${v} estável em produção`); put(`<span class="g">release</span>   ${name} ${v} estável em produção`); await pause(2300); }
  P.say('me'); P.act('idle'); P.focus('all'); await anim(() => P.go('review'), 500);
}
// roteiro: os cinco primeiros mostram cada caso; depois os casos se sorteiam
const PLAN = [[1, 'ok'], [3, 'reject'], [0, 'hml'], [4, 'ok'], [2, 'prod']];
const pauseBtn = $('#simpause');
pauseBtn.addEventListener('click', () => { paused = !paused; pauseBtn.setAttribute('aria-pressed', paused); pauseBtn.textContent = paused ? 'Continuar' : 'Pausar'; });
(async () => {
  if (document.readyState !== 'complete') await new Promise(r => addEventListener('load', r));
  if (calm) { pauseBtn.hidden = true; await story(1, 'ok'); return now('Fluxo', 'pull request, revisão, homologação, teste de saúde e produção. Com movimento reduzido o pátio fica parado.'); }
  for (;;) {
    let i, kind;
    if (redo >= 0) { i = redo; redo = -1; kind = 'ok'; }
    else if (lap < PLAN.length) [i, kind] = PLAN[lap];
    else { i = (lap * 2 + 1) % S.length; const r = Math.random(); kind = r < .4 ? 'ok' : r < .65 ? 'reject' : r < .85 ? 'hml' : 'prod'; }
    lap++;
    try { await ready(); await story(i, kind); } catch (e) { console.error(e); }
    await pause(1400);
  }
})();

// código colorido simples: {k:palavra} {s:texto} {m:comentário}
const paint = t => esc(t).replace(/\{(k|s|m):([^}]*)\}/g, '<span class="$1">$2</span>');

// proxy: endereço, ambiente e arquivo
const hosts = $$('#hosts button'), ftabs = $$('.code .tabs button'), envs = $$('#envs button'); let cur = 1, file = 'nginx', env = 'prod';
const conf = () => {
  const s = S[cur], o = '\u007b', c = '\u007d', h = env === 'prod', host = `${h ? '' : 'hml-'}${s.host}.exemplo.com`, port = s.port + (h ? 0 : 1000), name = `${s.id}${h ? '' : '-hml'}`;
  hosts.forEach((b, i) => { b.querySelector('code').textContent = `${h ? '' : 'hml-'}${S[i].host}.exemplo.com`; b.querySelector('em').textContent = `${S[i].name}${h ? '' : ' (hml)'}`; });
  $('#conf').innerHTML = paint(file === 'nginx'
    ? `{m:# ${h ? 'produção' : 'homologação'}}\n{k:server} ${o}\n  {k:listen} 443 ssl;\n  {k:server_name} {s:${host}};\n\n  {k:location} / ${o}\n    {k:proxy_pass} {s:http://127.0.0.1:${port}};\n    {k:proxy_set_header} Host $host;\n    {k:proxy_set_header} X-Forwarded-Proto https;\n  ${c}\n${c}`
    : `{m:# ${h ? 'produção' : 'homologação'}: projeto e banco próprios}\n{k:name}: {s:${name}}\n{k:services}:\n  {k:app}:\n    {k:image}: {s:${s.id}:${h ? 'estavel' : 'homologacao'}}\n    {k:restart}: unless-stopped\n    {k:env_file}: {s:.env.${h ? 'producao' : 'homologacao'}}\n    {k:ports}:\n      {m:# só dentro do servidor}\n      - {s:"127.0.0.1:${port}:3000"}\n    {k:healthcheck}:\n      {k:test}: {s:wget -qO- localhost:3000/api/health}\n      {k:interval}: 15s`);
};
hosts.forEach((b, i) => b.addEventListener('click', () => { cur = i; press(hosts, b); conf(); }));
ftabs.forEach(b => b.addEventListener('click', () => { file = b.dataset.f; press(ftabs, b); conf(); }));
envs.forEach(b => b.addEventListener('click', () => { env = b.dataset.e; press(envs, b); conf(); }));
conf();

// repositório padrão
const F = [
  ['Dockerfile', 'A mesma imagem roda na minha máquina, na homologação e na produção.', '{k:FROM} node:22-alpine\n{k:WORKDIR} /app\n{k:COPY} package*.json ./\n{k:RUN} npm ci --omit=dev\n{k:COPY} . .\n{k:USER} node\n{k:EXPOSE} 3000\n{k:CMD} ["node", "src/index.js"]'],
  ['docker-compose.yml', 'Um comando sobe o sistema inteiro.', '{k:services}:\n  {k:db}:\n    {k:image}: postgres:16-alpine\n    {k:volumes}: [db-data:/var/lib/postgresql/data]\n  {k:app}:\n    {k:build}: .\n    {k:depends_on}: [db]\n{k:volumes}:\n  {k:db-data}:'],
  ['.github/workflows/'],
  ['release.yml', 'Cria a versão, a tag e as notas a cada push.', '{k:name}: Release\n{k:on}:\n  {k:push}:\n    {k:branches}: [homologacao, main]\n{k:jobs}:\n  {k:github-release}:\n    {k:steps}:\n      - {k:name}: Resolver versão\n      - {k:name}: Preparar release notes\n      - {k:name}: Criar tag\n      - {k:name}: Criar ou atualizar GitHub Release', 1],
  ['deploy-homologacao.yml', 'Publica a branch de homologação para o time validar.', '{k:name}: Deploy Homologação\n{k:on}: workflow_dispatch\n{k:jobs}:\n  {k:deploy}:\n    {k:runs-on}: self-hosted\n    {k:steps}:\n      - {k:name}: Baixar a branch de homologação\n      - {k:name}: Confirmar destino isolado\n      - {k:name}: Implantar homologação\n      - {k:name}: Registrar estado final', 1],
  ['deploy-production.yml', 'Só a branch principal chega ao cliente.', '{k:name}: Deploy produção\n{k:on}: workflow_dispatch\n{k:jobs}:\n  {k:guard}:\n    {k:steps}:\n      - {k:name}: Só a main vai para produção\n  {k:deploy}:\n    {k:needs}: guard\n    {k:steps}:\n      - {k:name}: Checkout do commit exato\n      - {k:name}: Build, backup, deploy e health checks', 1],
  ['rollback-production.yml', 'Volta para a imagem anterior quando algo dá errado.', '{k:name}: Rollback produção\n{k:on}: workflow_dispatch\n{k:jobs}:\n  {k:rollback}:\n    {k:steps}:\n      - {k:name}: Checkout dos scripts de operação\n      - {k:name}: Trocar imagem e conferir banco\n      - {k:name}: Health checks', 1],
  ['docs/releases/UNRELEASED.md', 'O rascunho do ciclo vira a nota da próxima release.', '{k:## Highlights}\n- LinkTri: QR codes na página pública\n\n{k:## Correções}\n- Painel: ordem dos links no celular\n\n{k:## Operação}\n- Sem ação manual\n\n{k:## Validação}\n- Testes e conferência em homologação'],
];
$('#files').innerHTML = F.map(([n, d, , sub], i) => d ? `<button type="button" class="${sub ? 'in' : ''}" data-i="${i}" aria-pressed="false">${n}</button>` : `<small>${n}</small>`).join('');
const fb = $$('#files button'), openFile = b => { press(fb, b); const f = F[b.dataset.i]; $('#fdesc').textContent = f[1]; $('#fcode').innerHTML = paint(f[2]); };
fb.forEach(b => b.addEventListener('click', () => openFile(b))); openFile(fb[2]);

// terminal
const out = $('#cliout'), hist = []; let hp = 0;
const find = q => S.findIndex(s => q && (s.id.startsWith(q) || s.name.toLowerCase().includes(q)));
const names = S.map(s => s.id).join(', ');
const ps = () => `<span class="d">${'NOME'.padEnd(10)}${'HOMOLOGAÇÃO'.padEnd(13)}${'PRODUÇÃO'.padEnd(10)}STATUS</span>\n` + S.map((s, i) => `${s.id.padEnd(10)}${ver(hml[i]).padEnd(13)}${ver(prod[i]).padEnd(10)}<span class="g">saudável</span>`).join('\n');
const cmds = {
  ajuda: () => `<span class="c">sobre</span>              quem eu sou\n<span class="c">sistemas</span>           lista dos sistemas\n<span class="c">abrir</span> sistema      abre a página do sistema\n<span class="c">docker ps</span>          containers no ar\n<span class="c">deploy</span>             o que o pátio está fazendo agora\n<span class="c">certificados</span>       cursos concluídos\n<span class="c">contato</span>            onde me achar\n<span class="c">limpar</span>             limpa a tela`,
  sobre: () => 'Luis Henrique Marques, analista de desenvolvimento II na Wescctech.\nRespondo por cinco sistemas: entendo o problema do cliente, adapto a solução e desenvolvo com IA.\nEstruturei os containers, os bancos, os deploys e os workflows do GitHub Actions.',
  sistemas: () => S.map(s => `<span class="c">${s.id.padEnd(9)}</span> ${esc(s.role.toLowerCase().replace('eu ', ''))}: ${esc(s.short)}`).join('\n'),
  certificados: () => { $('#certificados').scrollIntoView(); return 'AWS Academy Cloud Foundations, Git e GitHub, JavaScript e HTML, Python. Abrindo a lista.'; },
  contato: () => 'LinkedIn: <a href="https://www.linkedin.com/in/luis-henrique-marques-508ba126b/">luis-henrique-marques</a>\nGitHub:   <a href="https://github.com/lhmarquesdev">lhmarquesdev</a>\nInstagram: <a href="https://www.instagram.com/henrique_marques02/">henrique_marques02</a>',
  limpar: () => { out.innerHTML = ''; return ''; },
};
async function run(raw) {
  const line = raw.trim(); if (!line) return; hist.push(line); hp = hist.length;
  log(out, `<span class="d">$ ${esc(line)}</span>`);
  const [c, ...r] = line.toLowerCase().split(/\s+/), arg = r.join(' ');
  if (line.toLowerCase() === 'docker ps') return log(out, ps());
  if (c === 'deploy') { $('#deploy').scrollIntoView(); return log(out, `O deploy roda sozinho no pátio, sem comando.\n<span class="c">${last[0]}</span> ${last[1]}\nPRs aprovados ${count[0]}, recusados ${count[1]}, rollbacks ${count[2]}, releases em produção ${count[3]}`); }
  if (c === 'abrir') {
    const i = find(arg); if (i < 0) return log(out, `<span class="r">Qual sistema?</span> Use: ${names}`);
    log(out, `Abrindo ${esc(S[i].name)}.`); return openDetail(S[i].id);
  }
  const f = Object.hasOwn(cmds, c) && cmds[c]; const t = f ? f() : `<span class="r">Não conheço "${esc(line)}".</span> Digite <span class="c">ajuda</span>.`; if (t) log(out, t);
}
log(out, '<span class="d">$ docker ps</span>'); log(out, ps());
$('#cliform').addEventListener('submit', e => { e.preventDefault(); run($('#cliin').value); $('#cliin').value = ''; });
$('#cliin').addEventListener('keydown', e => { if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return; e.preventDefault(); hp = Math.max(0, Math.min(hist.length, hp + (e.key === 'ArrowUp' ? -1 : 1))); e.target.value = hist[hp] ?? ''; });
$$('#clichips button').forEach(b => b.addEventListener('click', () => run(b.textContent)));
}

// trajetória: fases na Wescctech
document.querySelectorAll('.rung').forEach(b => b.addEventListener('click', () => {
  const car = b.closest('.car');
  car.classList.add('sw');
  car.querySelectorAll('.rung').forEach(x => x.setAttribute('aria-pressed', x === b));
  car.querySelectorAll('.fase').forEach(f => f.classList.toggle('on', f.dataset.ph === b.dataset.ph));
}));
