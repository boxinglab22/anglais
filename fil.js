// Le fil : une carte plein écran à la fois, la suivante est toujours prête. Il mélange nouveautés, révisions dues et erreurs fréquentes.
{
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], fil = $('#fil');
const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';').replace(/ ([?!:;»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0'), M = s => esc(s).replace(/\*([^*]+)\*/g, '<mark>$1</mark>');
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const vib = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} }, attends = ms => new Promise(r => setTimeout(r, ms));
const J = 864e5, KEY = 'gram2', LV = [1, 1, 3, 7, 16, 35], NIV = ['A2', 'B1', 'B2', 'C1'];

// ---- la base, indexée
const D = {}, I = {}, TH = {};
N.forEach((n, i) => { D[n.id] = n; n.ch = n.id.match(/^[a-z]+/)[0]; n.o = i; n.pal = PAL[i % PAL.length]; (TH[n.ch] = TH[n.ch] || []).push(n); n.x.forEach((x, k) => { x.id = n.id + '-' + k; x.k = k; x.n = n; x.v = full(x, x.a); I[x.id] = x; x.t = x.t || etiquettes(x); }); n.q.forEach((q, k) => { n.x[q[0]].q = [q[1], q[2], 'q' + k]; }); });
// Phrases sans découpe écrite à la main : le début, chaque mot de la réponse, la fin. La majuscule et le point fixent les bouts.
function etiquettes(x) { const [a, b] = x.e.split('___').map(z => z.trim()), w = x.a.split(' '); return a && /^\w/.test(b) && w.length > 1 && w.length < 5 && x.v.length < 60 && !/[“”]/.test(x.e) && !/\b(already|often|always|never|also|still|just)\b/.test(x.a) ? [a, ...w, b] : null; }
function full(x, a) { return x.e.replace('___', a); }
const html = x => esc(x.e).replace('___', '<mark>' + esc(x.a) + '</mark>');
const cle = (n, c) => (n.g.includes(c) ? n.ch : n.id) + '.' + c;
const dire = (x, w) => { const t = esc(x.n.e[w[1]]), b = s => `<b lang="en">${esc(s).replace(/[.?!,]$/, '')}</b>`; return t.replace(/\{a\}/g, () => b(x.a)).replace(/\{w\}/g, () => b(w[0])); };

// ---- progression, au même format et sous la même clé qu'avant
// S.i[phrase]=[niveau, échéance, vues, bonnes, dernier passage] ; S.n[notion]=date d'apprentissage ; S.e[code]=[poids, dernier passage, dernier entraînement]
// S.g[thème]=1 réussi au test, 0 raté ; S.d[jour]=tranches de 3 minutes ; S.m=muet ; S.t=niveau de départ
let S = { i: {}, n: {}, e: {}, g: {}, d: {}, m: 0, k: '' };
try { const b = localStorage.getItem(KEY); if (b) { S = { ...S, ...JSON.parse(b) }; if (!localStorage.getItem(KEY + '-avant')) localStorage.setItem(KEY + '-avant', b); } } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const jour = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const mistake = (x, c) => { const k = cle(x.n, c), v = S.e[k] || [0, 0, 0]; S.e[k] = [Math.min(6, v[0] + 1), Date.now(), v[2] || 0]; };
const relief = x => x.w.forEach(w => { const k = cle(x.n, w[1]), v = S.e[k]; if (v) S.e[k] = [Math.max(0, v[0] - .34), Date.now(), v[2] || 0]; });
const grade = (x, ok) => { const t = Date.now(), o = S.i[x.id]; if (o && ok && o[1] > t) { S.i[x.id] = [o[0], o[1], o[2] + 1, o[3] + 1, t]; relief(x); return save(); } // revue avant l'heure : l'échéance ne bouge pas
  const l = !o ? (ok ? 1 : 0) : ok ? Math.min(5, o[0] + 1) : Math.max(0, Math.min(1, o[0] - 1)), p = o || [0, 0, 0, 0, 0]; S.i[x.id] = [l, t + LV[l] * J * .8, p[2] + 1, p[3] + (ok ? 1 : 0), t]; ok && relief(x); save(); };

// ---- voix : un fichier par notion, téléchargé thème par thème et gardé dans le téléphone
const BD = new Promise(r => { try { const q = indexedDB.open('gram-voix', 1); q.onupgradeneeded = () => q.result.createObjectStore('v'); q.onsuccess = () => r(q.result); q.onerror = () => r(null); } catch { r(null); } });
const lis = async k => { const b = await BD; return b && new Promise(r => { const q = b.transaction('v').objectStore('v').get(k); q.onsuccess = () => r(q.result || null); q.onerror = () => r(null); }); };
const ecris = async (k, v) => { const b = await BD; return b && new Promise(r => { const t = b.transaction('v', 'readwrite'); t.objectStore('v').put(v, k); t.oncomplete = () => r(1); t.onerror = t.onabort = () => r(0); }); };
const ici = new Set(), clef = id => id + '@' + VOIX[id].v; // le numéro change si la voix d'une notion est refaite
BD.then(b => { if (!b) return; const q = b.transaction('v').objectStore('v').getAllKeys(); q.onsuccess = () => { q.result.forEach(k => { const [id, v] = String(k).split('@'); if (VOIX[id] && VOIX[id].v === v) ici.add(id); }); majVolet(); }; });
const encours = {}, prends = id => encours[id] || (encours[id] = (async () => { let v = await lis(clef(id)); if (!v) { const r = await fetch('audio/' + id + '.mp3?' + VOIX[id].v); if (!r.ok) throw 0; v = await r.arrayBuffer(); if (await ecris(clef(id), v.slice(0))) ici.add(id); majVolet(); } return v; })().finally(() => delete encours[id]));
let file = [], marche = 0; const ouvrier = async () => { marche++; let rate = 0; while (file.length && rate < 3) { const id = file.shift(); if (ici.has(id)) continue; try { await prends(id); rate = 0; } catch { rate++; } } if (rate) file = []; marche--; majVolet(); };
const telecharge = (ids, vite) => { ids = ids.filter(i => VOIX[i] && !ici.has(i)); file = vite ? [...new Set([...ids, ...file])] : [...new Set([...file, ...ids])]; while (marche < 3 && marche < file.length) ouvrier(); };
const theme = n => { if (!(navigator.connection && navigator.connection.saveData)) { telecharge(TH[n.ch].map(m => m.id)); telecharge([n.id], 1); } };
let ctx, src, attente; const sons = new Map();
const ouvre = () => ctx || (ctx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 }));
const tampon = async id => { if (sons.has(id)) { const b = sons.get(id); sons.delete(id); sons.set(id, b); return b; } const v = await prends(id), b = await ouvre().decodeAudioData(v.slice(0)); sons.set(id, b); if (sons.size > 6) sons.delete(sons.keys().next().value); return b; };
const chut = () => { attente = null; jeton++; try { src && src.stop(); } catch {} src = null; $$('.voix').forEach(e => e.classList.remove('voix')); }; let jeton = 0;
const parle = async (id, k, carte, qui) => {
  chut(); const j = jeton, r = VOIX[id] && VOIX[id].t[k]; if (S.m || !r) return; let b; try { b = await tampon(id); } catch { return; } if (carte !== active || j !== jeton) return;
  if (ctx.state !== 'running') { ctx.resume().catch(() => {}); await attends(60); if (ctx.state !== 'running') { attente = () => parle(id, k, carte, qui); return; } if (carte !== active || j !== jeton) return; }
  const s = src = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0, r[0], r[1] - r[0]); const p = qui && $(`.pers[data-who=${qui}]`, carte); p && p.classList.add('voix');
  await new Promise(f => s.onended = f); p && p.classList.remove('voix'); };
const dis = (x, e, qui) => parle(x.n.id, x.k, e, qui);
// Un navigateur n'autorise le son qu'après un premier contact du doigt.
for (const t of ['pointerup', 'touchend', 'click']) addEventListener(t, () => { if (ctx && ctx.state !== 'running') ctx.resume().then(() => { const f = attente; attente = null; f && f(); }).catch(() => {}); }, { passive: true });
const etatSon = () => { const b = $('#son'); b.setAttribute('aria-pressed', !!S.m); b.setAttribute('aria-label', S.m ? 'Remettre le son' : 'Couper le son'); };
$('#son').onclick = () => { S.m = S.m ? 0 : 1; etatSon(); if (S.m) chut(); save(); }; etatSon();

// ---- repère discret toutes les 3 minutes d'usage réel
let appris = new Set(), revus = new Set(), secs = 0, tMot, du = false;
const mot = (h, ms = 7000) => { $('#mot').innerHTML = h; $('#mot').classList.add('vu'); clearTimeout(tMot); tMot = setTimeout(() => $('#mot').classList.remove('vu'), ms); };
setInterval(() => { if (!document.hidden && !$('#volet').open && ++secs % 180 === 0) { du = true; S.d[jour()] = (S.d[jour()] || 0) + 1; save(); } }, 1000);
const repere = () => { if (!du) return; const l = [...(appris.size ? appris : revus)].slice(-2); if (!l.length) return; du = false; mot(`<b>${secs / 60 | 0} min. ${appris.size ? 'Tu viens d’apprendre' : 'Tu viens de consolider'} :</b> ${l.map(i => esc(D[i].k)).join('. ')}.`); appris.clear(); revus.clear(); };

// ---- formes possibles d'une phrase
const mots = s => s.split(' ');
// Une erreur qu'on peut toucher : un ou deux mots voisins faux, le reste identique.
const fautes = x => x.er ||= x.w.map(w => { const a = mots(full(x, w[0])), b = mots(x.v); let i = 0, j = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++; const f = a.length - i - j; return f >= 1 && f <= 2 ? { m: a, i, f, c: b.slice(i, b.length - j).join(' '), w } : null; }).filter(Boolean);
const entend = n => !S.m && VOIX[n.id] && (ici.has(n.id) || navigator.onLine !== false);
const formes = x => { const f = ['pick']; if (x.q) f.push('scene', 'chat'); if (x.n.i[0] === x.k) f.push('images'); if (x.v.length < 58) f.push('vf'); if (x.t && x.t.length <= 7) f.push('order'); if (fautes(x).length) f.push('error'); if (entend(x.n)) f.push('listen'); return f; };
const DEUX = x => x.n.q[0][1] !== undefined && x.n.q.length === 2;

// ---- le test, dans le fil, seulement s'il manque
const DG = ['pp2-2', 'fs3-2', 'if3-3', 'mo2-1', 'ig1-0', 'ar1-2', 'pa3-0', 'wa1-0', 'ti1-0', 'pr2-1', 'qu1-0', 'co1-1'], SONDE = { B2: ['if4-1', 'mo11-3', 're7-2', 'li6-1'], C1: ['em3-1', 'if7-2', 'wa7-3', 're10-1'] };
// test = { ph: 'DG', 'B2' ou 'C1', l: phrases restantes, i, tot, ok }. La carte qui suit la dernière question attend la réponse.
let test = null; const reussis = () => Object.values(S.g).filter(v => v === 1).length, phase = (ph, l, tot) => ({ ph, l: [...l], i: tot - l.length, tot, ok: 0 });
const decide = ph => { if (ph === 'DG') { const k = reussis(); test = k >= 9 ? phase('B2', SONDE.B2, 4) : null; if (!test) S.t = k >= 6 ? 1 : 0; } else if (ph === 'B2' && test.ok >= 3) test = phase('C1', SONDE.C1, 4); else { S.t = ph === 'B2' ? 2 : 3; test = null; } if (!test) { save(); return true; } };
const prepareTest = () => { if (S.t !== undefined) return; const l = DG.filter(i => S.g[I[i].n.ch] === undefined); if (l.length) test = phase('DG', l, 12); else decide('DG'); };
const noteTest = (c, x, ok, w) => { if (test.ph === 'DG') { S.g[x.n.ch] = ok ? 1 : 0; if (w && w[1]) mistake(x, w[1]); save(); } else if (ok) test.ok++; if (c.fin) { if (decide(test.ph)) mot(`<b>Test terminé.</b> Tu pars du niveau ${NIV[S.t]}.`, 4000); pose(); } };

// ---- le choix de la carte suivante
let retours = [], neufs = [], n = 0, dernier = '', dernNot = '', etaitRetour = false, active = null, depuisRegle = 4, sansDue = 0, forces = [];
const formeDe = {}, vuT = {}; const TY = ['scene', 'images', 'error', 'order', 'listen', 'vf', 'chat', 'pick'];
const niveau = x => (S.i[x.id] || [0])[0], apprise = m => S.n[m.id] !== undefined;
// la forme la moins vue récemment, jamais celle de la carte d'avant ni la dernière de cette phrase
const forme = (x, evite = []) => { const l = formes(x).filter(t => t !== dernier && !evite.includes(t)), m = l.filter(t => t !== formeDe[x.id]); return (m.length ? m : l).sort((a, b) => (vuT[a] || 0) - (vuT[b] || 0) + (Math.random() - .5) * 2)[0]; };
const poids = ch => (S.g[ch] === 0 ? 4 : 0) + Object.entries(S.e).reduce((a, [k, v]) => a + (k.startsWith(ch + '.') ? v[0] : 0), 0);
let rouge = []; const prochaine = () => { const d = S.t || 0, ordre = [...NIV.slice(d), ...NIV.slice(0, d).reverse()], reste = N.filter(m => !apprise(m) && !rouge.includes(m.id)); if (!reste.length) return null;
  const lv = ordre.find(l => reste.some(m => m.lv === l)), tete = Object.values(TH).map(t => t.find(m => m.lv === lv && reste.includes(m))).filter(Boolean); // la première notion libre de chaque thème : l'ordre à l'intérieur d'un thème est respecté
  return tete.sort((a, b) => (poids(b.ch) - poids(a.ch)) + (a.o - b.o) / 12 + ((a.ch === dernTheme) - (b.ch === dernTheme)) * 6)[0]; }; let dernTheme = '';
const dues = t => N.filter(apprise).flatMap(m => m.x).filter(x => S.i[x.id] && S.i[x.id][1] <= t && !attendue(x)), attendue = x => retours.some(r => r.x === x) || recentes.includes(x.id), recentes = [];
const fraiches = () => N.filter(apprise).sort((a, b) => S.n[b.id] - S.n[a.id]).slice(0, 14).flatMap(m => m.x.filter(x => !S.i[x.id] && !attendue(x) && !neufs.some(q => q.x === x)).slice(0, 2));
const tenace = () => Object.entries(S.e).filter(([, v]) => v[0] >= 1).sort((a, b) => b[1][0] - a[1][0] || a[1][2] - b[1][2]).slice(0, 4);
const avecErreur = k => { const [p, c] = k.split('.'); return (D[p] ? [D[p]] : (TH[p] || []).filter(m => m.g.includes(c))).filter(apprise).flatMap(m => m.x).filter(x => x.w.some(w => w[1] === c)); };
const regle = m => { rouge.push(m.id); dernTheme = m.ch; depuisRegle = 0; const q = m.x[m.q[0][0]], im = m.x[m.i[0]], r = shuf(m.x.filter(x => x !== q && x !== im)); neufs.push({ x: im, a: n + 1 }, { x: r[0], a: n + 3 }, { x: q, a: n + 5 }, { x: r[1], a: n + 8 }, { x: r[2], a: n + 12 }); return { t: 'rule', m }; };
const carte = (x, extra) => { const t = forme(x); return t ? { t, x, ...extra } : null; };
// parmi les candidates, celle qui varie le plus : autre notion que la carte d'avant, forme peu vue
const parmi = (l, extra) => { l = l.filter(x => x.n.id !== dernNot).slice(0, 10).concat(l.filter(x => x.n.id === dernNot).slice(0, 1)); let best = null, s0 = 1e9; l.forEach((x, i) => { const t = forme(x); if (!t) return; const s = (vuT[t] || 0) * .5 + i * .6 + (x.n.id === dernNot ? 8 : 0); if (s < s0) { s0 = s; best = { t, x, ...extra }; } }); return best; };
const suivante = () => { n++; depuisRegle++; let c = null, r = false;
  if (test && test.l.length) { const x = I[test.l.shift()], t = dernier !== 'pick' ? 'pick' : fautes(x).length ? 'error' : 'vf'; c = { t, x, test: `${test.ph === 'DG' ? 'Test de départ' : 'Test, niveau ' + test.ph} : ${++test.i} sur ${test.tot}`, fin: !test.l.length }; }
  if (!c && forces.length) { const f = forces.shift(); c = f.m ? (dernier === 'rule' ? (forces.push(f), null) : regle(f.m)) : carte(f.x, { force: 1 }); }
  // les révisions en retard ne doivent jamais se faire noyer par les nouveautés : une carte sur deux ou trois leur est réservée
  const du_ = c ? [] : dues(Date.now()).sort((a, b) => S.i[a.id][1] - S.i[b.id][1]); if (!c && dernier !== 'rule' && du_.length && sansDue >= (du_.length > 12 ? 1 : 2)) c = parmi(du_, { due: 1 });
  if (!c) { const bon = q => q.a <= n && (!etaitRetour || q.a <= n - 4), i = Math.max(retours.findIndex(q => bon(q) && q.x.n.id !== dernNot), retours.findIndex(q => q.a <= n - 3 && bon(q))); if (i >= 0) { c = carte(retours[i].x, { re: 1 }); if (c) { retours.splice(i, 1); r = true; } } }
  if (!c) { neufs.sort((a, b) => a.a - b.a); let i = neufs.findIndex(q => q.a <= n && q.x.n.id !== dernNot); if (i < 0) i = neufs.findIndex(q => q.a <= n && (dernier === 'rule' || q.a <= n - 2)); if (i >= 0) { c = carte(neufs[i].x); if (c) neufs.splice(i, 1); } }
  if (!c) { const t = Date.now(), d = du_, rythme = d.length > 40 ? 14 : d.length > 12 ? 10 : d.length ? 7 : 5, m = depuisRegle >= rythme && dernier !== 'rule' && neufs.length < 7 ? prochaine() : null;
    if (m) c = regle(m); else { const h = Math.random(), e = tenace();
      if (h < .16 && e.length) { const k = e[Math.random() * e.length | 0][0]; c = parmi(shuf(avecErreur(k).filter(x => !attendue(x)))); if (c) S.e[k][2] = t; }
      if (!c && h > .72) c = parmi(fraiches()); if (!c && d.length) c = parmi(d, { due: 1 }); if (!c) c = parmi(fraiches());
      if (!c && dernier !== 'rule') { const p = prochaine(); if (p) c = regle(p); }
      if (!c && neufs.length) { c = carte(neufs[0].x); if (c) neufs.shift(); }
      if (!c) c = parmi(N.filter(apprise).flatMap(m => m.x).filter(x => !attendue(x)).sort((a, b) => (S.i[a.id] || [0, 0, 0, 0, 0])[4] - (S.i[b.id] || [0, 0, 0, 0, 0])[4])); // tout est vu : les plus anciennes
      if (!c) { const x = shuf(N[0].x)[0]; c = carte(x) || { t: dernier === 'pick' ? 'vf' : 'pick', x }; } } }
  etaitRetour = r; sansDue = c.due ? 0 : sansDue + 1; dernier = c.t; vuT[c.t] = n; const m = c.m || c.x.n; dernNot = m.id; if (c.x) { formeDe[c.x.id] = c.t; recentes.push(c.x.id); if (recentes.length > 9) recentes.shift(); } return c; };
const notion = c => c.m || c.x.n;
const pose = () => { const c = suivante(), m = notion(c), e = document.createElement('section'); e.className = 'carte ' + c.t; e.c = c; e.style.setProperty('--bg', m.pal[0]); e.style.setProperty('--sol', m.pal[1]); TYPES[c.t](e, c); fil.append(e); vue.observe(e); if (!c.test) theme(m); else prends(m.id).catch(() => {}); };

// ---- réponse : vibration, voix, explication, puis on balaie
const FLECHE = '<div class="suite"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l6-6 6 6"/></svg>Balaie vers le haut</div>';
const juge = (c, x, ok, w) => { if (c.test) return noteTest(c, x, ok, w); if (!ok && w) mistake(x, w[1]); if (!c.re) grade(x, ok); else if (!ok) { const o = S.i[x.id]; if (o) S.i[x.id] = [0, Date.now() + LV[0] * J * .8, o[2] + 1, o[3], Date.now()]; save(); } if (ok) revus.add(x.n.id); else if (!retours.some(r => r.x === x)) retours.push({ x, a: n + 3 }); };
const note = (e, ok, w, x = e.c.x) => { if (e.fait) return; e.fait = 1; e.classList.add('repondu'); vib(ok ? 18 : [35, 45, 35]); if (x) juge(e.c, x, ok, w); };
const pourquoi = (ok, txt, extra = '') => `<div class="pq"><b class="${ok ? 'g' : 'r'}">${ok ? 'Exact' : 'Pas tout à fait'}</b>${txt ? `<p>${txt}</p>` : ''}${extra}</div>${FLECHE}`;
const retiens = x => esc(x.n.k[0].toUpperCase() + x.n.k.slice(1)) + '.', trad = x => `<p class="fr">${esc(x.f)}</p>`;
const choix = (box, bon, faux, cb) => { box.innerHTML = shuf([[bon, null], ...faux.map(w => [w[2] || w[0], w])]).map(([t, w], i) => `<button class="op" lang="en" data-w="${w ? 1 + faux.indexOf(w) : ''}">${esc(t)}</button>`).join('');
  box.onclick = v => { const b = v.target.closest('.op'); if (!b || box.clos) return; box.clos = 1; const ok = !b.dataset.w; $$('.op', box).forEach(o => { o.disabled = true; if (!o.dataset.w) o.classList.add('bon'); else if (o === b) o.classList.add('faux'); else o.remove(); }); cb(ok, ok ? null : faux[b.dataset.w - 1]); }; };
const sansMots = s => s.replace(/\s*\|w .*$/, ''), decor = (x, s) => dessine(s || x.n.s[x.s], 'var(--sol)') + bande(sansMots(s || x.n.s[x.s]));
const nom = c => `<div class="nom">${c.test ? `<small>${c.test}</small>` : ''}${esc(notion(c).t)}</div>`, art = (c, x = c.x) => `<div class="art vit">${nom(c)}${decor(x)}</div>`;
const NOM = { max: 'Max', nora: 'Nora', sam: 'Sam', webb: 'Mrs Webb', ravi: 'Ravi' }, tete = id => `<svg class="tt" viewBox="-46 -66 92 104" aria-hidden="true">${WHO[id].back ? WHO[id].back() : ''}${WHO[id].head(WHO[id].skin)}<g fill="${K}"><ellipse cx="-9" cy="3" rx="3.6" ry="5"/><ellipse cx="13" cy="3" rx="3.6" ry="5"/></g>${id === 'ravi' ? P('M-13 14q8 -7 16 -1q8 -6 16 1q-8 5 -16 2q-8 3 -16 -2Z', K, 2) : MOUTH.smile}</svg>`;

const TYPES = {
  // règle en une quinzaine de secondes : les personnages glissent d'une étape à l'autre ; toucher le dessin avance ou recule
  rule(e, c) {
    const m = c.m, r = m.r, dur = r.map(s => Math.min(6, Math.max(3, 1.5 + s[1].length * .045 + s[0].length * .055))), dim = r.map(s => scene(s[2])), cadre = { w: Math.max(...dim.map(d => d.w)), h: Math.max(...dim.map(d => d.h)) };
    e.innerHTML = `<div class="art vit"><div class="prog">${r.map(() => '<i></i>').join('')}</div><div class="nom">${esc(m.t)}<small>${esc(m.p)}</small></div><div class="etp"></div></div><div class="bas"><div class="cap"></div><div class="form${m.f.length > 2 ? ' trois' : ''}">${m.f.map(f => `<span lang="en">${esc(f[0])}${f[1] ? `<small lang="fr">${esc(f[1])}</small>` : ''}</span>`).join('')}</div></div>`;
    let tm, max = 0, idx = -1; const plan = i => { const z = $('.etp', e), av = {}; $$('.act', z).forEach(a => av[a.dataset.k] = +a.dataset.x); z.innerHTML = dessine(r[i][2], 'var(--sol)', cadre) + bande(r[i][2]);
      if (Object.keys(av).length) $$('.act', z).forEach(a => { const k = a.dataset.k, x = +a.dataset.x; if (k in av) { if (Math.abs(av[k] - x) > 1) a.animate([{ transform: `translate(${av[k]}px,0)` }, { transform: `translate(${x}px,0)` }], { duration: 650, easing: 'cubic-bezier(.5,0,.2,1)' }); } else a.animate([{ transform: `translate(${x}px,0) scale(0)` }, { transform: `translate(${x}px,0) scale(1.06)`, offset: .7 }, { transform: `translate(${x}px,0)` }], { duration: 380, easing: 'ease-out' }); }); };
    const va = i => { clearTimeout(tm); const s = r[i]; if (!s) { fini(); note(e, true); if (!$('.suite', e)) $('.bas', e).insertAdjacentHTML('beforeend', FLECHE); return; } idx = i; max = Math.max(max, i); if (max >= 1) fini();
      $$('.prog i', e).forEach((b, j) => { b.className = j < i ? 'fait' : ''; if (j === i) { b.style.setProperty('--t', dur[i] + 's'); void b.offsetWidth; b.className = 'va'; } }); plan(i);
      const cap = $('.cap', e).cloneNode(); cap.innerHTML = (s[0] ? `<p class="en" lang="${s[3] ? 'fr' : 'en'}">${M(s[0])}</p>` : '') + `<p class="fr">${esc(s[1])}</p>`; $('.cap', e).replaceWith(cap); if (!s[3]) parle(m.id, 'r' + i, e); else chut(); tm = setTimeout(() => va(i + 1), dur[i] * 1000); };
    const fini = () => { if (e.su) return; e.su = 1; if (!apprise(m)) { S.n[m.id] = Date.now(); save(); } appris.add(m.id); };
    plan(0); e.entre = () => va(0); e.sort = () => { clearTimeout(tm); if (!e.su) { rouge = rouge.filter(q => q !== m.id); neufs = neufs.filter(q => q.x.n !== m); } }; $('.art', e).onclick = v => { const k = $$('.prog i', e).findIndex(b => b.className === 'va'); va(k < 0 ? 0 : v.clientX < innerWidth * .33 ? Math.max(0, k - 1) : k + 1); };
  },
  // scène : on me parle, je choisis ma réplique
  scene(e, c) {
    const x = c.x, [qui, q, vq] = x.q; e.innerHTML = `<div class="art vit">${nom(c)}<div class="bulles"></div>${decor(x)}</div><div class="bas"><p class="q">Que réponds-tu ?</p><div class="ch"></div></div>`;
    const B = $('.bulles', e), moi = ($$('.pers', e).map(p => p.dataset.who).find(w => w !== qui && WHO[w])) || 'sam';
    choix($('.ch', e), x.v, x.w.map(w => [w[0], w[1], full(x, w[0])]), (ok, w) => { $('.bub.d', e)?.remove(); B.insertAdjacentHTML('beforeend', `<div class="bub d" lang="en">${html(x)}</div>`); note(e, ok, w); dis(x, e, moi); $('.q', e).remove(); $('.bas', e).insertAdjacentHTML('beforeend', pourquoi(ok, ok ? '' : dire(x, w), trad(x))); });
    B.innerHTML = `<div class="bub g" lang="en">${tete(qui)}<span>${esc(q)}</span></div>`; let vu = 0; e.entre = () => { if (vu++ || e.fait) return; parle(x.n.id, vq, e, qui).then(() => { if (!e.fait && !$('.bub.d', e)) B.insertAdjacentHTML('beforeend', '<div class="bub d att">…</div>'); }); };
  },
  // deux images, une phrase
  images(e, c) {
    const x = c.x, [, contre, lg, ln] = x.n.i; e.innerHTML = `<div class="bas"><p class="en" lang="en">${esc(x.v)}</p><p class="fr">Touche la bonne image.</p></div><div class="art vit">${shuf([1, 0]).map(k => `<button class="im vit" data-ok="${k}" aria-label="Image">${decor(x, k ? null : contre)}</button>`).join('')}</div>`;
    $('.art', e).onclick = v => { const b = v.target.closest('.im'); if (!b || e.fait) return; const ok = b.dataset.ok === '1'; $$('.im', e).forEach(i => { const o = i.dataset.ok === '1'; i.classList.add(o ? 'bon' : i === b ? 'faux' : 'x'); i.insertAdjacentHTML('beforeend', `<div class="lg">${esc((o ? lg : ln).replace(/^./, z => z.toUpperCase()))}</div>`); }); note(e, ok); dis(x, e); $('.fr', e).textContent = x.f; e.insertAdjacentHTML('beforeend', `<div class="fin">${pourquoi(ok, '')}</div>`); };
    e.entre = () => { if (!e.fait) dis(x, e); };
  },
  // vrai ou faux en 3 secondes : la phrase va-t-elle avec l'image, ou est-elle bien construite ?
  vf(e, c) {
    const x = c.x, img = !c.test && x.n.i[0] === x.k, vrai = Math.random() < .5, w = vrai || img ? null : x.w[Math.random() * x.w.length | 0], t = w ? full(x, w[0]) : x.v;
    e.innerHTML = `<div class="art vit">${nom(c)}${decor(x, img && !vrai ? x.n.i[1] : null)}</div><div class="bas"><p class="q">${img ? 'Cette phrase va avec l’image ?' : esc(x.f)}</p><p class="en" lang="en">${esc(t)}</p><div class="chrono"><i></i></div><div class="duo"><button class="op" data-r="1">Vrai</button><button class="op" data-r="0">Faux</button></div></div>`;
    let tm; const fin = r => { if (e.fait) return; clearTimeout(tm); const ok = r === +vrai; $('.chrono', e).remove(); if (img) $('.q', e).textContent = x.f; const d = $('.duo', e); $$('.op', d).forEach(b => { b.disabled = true; const k = +b.dataset.r; b.classList.add(k === +vrai ? 'bon' : k === r ? 'faux' : 'x'); }); if (w) $('.en', e).innerHTML = html(x); note(e, ok, w || (ok ? null : undefined)); dis(x, e);
      d.insertAdjacentHTML('afterend', pourquoi(ok, w ? dire(x, w) : img ? esc((vrai ? x.n.i[2] : x.n.i[3]).replace(/^./, z => z.toUpperCase())) + '.' : ok ? '' : retiens(x))); if (r === 2) $('.pq b', e).textContent = 'Trop tard !'; };
    $('.duo', e).onclick = v => { const b = v.target.closest('.op'); b && fin(+b.dataset.r); };
    e.entre = () => { if (e.fait) return; clearTimeout(tm); tm = setTimeout(() => { $('.chrono', e).classList.add('va'); tm = setTimeout(() => fin(2), 3000); }, 700 + mots(t + (img ? '' : ' ' + x.f)).length * 130); }; e.sort = () => { clearTimeout(tm); $('.chrono', e)?.classList.remove('va'); };
  },
  // trouve l'erreur
  error(e, c) {
    const x = c.x, l = fautes(x), f = l[Math.random() * l.length | 0]; e.innerHTML = `${art(c)}<div class="bas"><p class="q">Touche l’erreur.</p><p class="fr">${esc(x.f)}</p><div class="mots" lang="en">${f.m.map((m, i) => `<button class="mot" data-i="${i}">${esc(m)}</button>`).join('')}</div></div>`;
    $('.mots', e).onclick = v => { const b = v.target.closest('.mot'); if (!b || e.fait) return; const la = i => i >= f.i && i < f.i + f.f, ok = la(+b.dataset.i); $$('.mot', e).forEach(m => { const i = +m.dataset.i; m.disabled = true; if (la(i)) { m.classList.add('barre'); if (f.c && i === f.i + f.f - 1) m.insertAdjacentHTML('afterend', `<span class="mot juste">${esc(f.c)}</span>`); } }); if (!ok) b.classList.add('rate'); $('.q', e).remove(); note(e, ok, f.w); dis(x, e); $('.bas', e).insertAdjacentHTML('beforeend', pourquoi(ok, dire(x, f.w))); };
  },
  // écoute et complète
  listen(e, c) {
    const x = c.x; e.innerHTML = `${art(c)}<div class="bas"><button class="hp"><svg width="20" height="22" viewBox="0 0 20 22"><path d="M3 2l15 9L3 20Z" fill="#fff"/></svg>Écouter</button><p class="en" lang="en">${esc(x.e).replace('___', '<u>&nbsp;</u>')}</p><div class="ch"></div></div>`; $('.hp', e).onclick = () => dis(x, e);
    choix($('.ch', e), x.a, x.w, (ok, w) => { $('.en', e).innerHTML = html(x); note(e, ok, w); if (!ok) dis(x, e); $('.hp', e).remove(); $('.bas', e).insertAdjacentHTML('beforeend', pourquoi(ok, ok ? '' : dire(x, w), trad(x))); });
    e.entre = () => { if (!e.fait) dis(x, e); };
  },
  // complète, à partir de l'image et du français
  pick(e, c) {
    const x = c.x; e.innerHTML = `${art(c)}<div class="bas"><p class="fr">${esc(x.f)}</p><p class="en" lang="en">${esc(x.e).replace('___', '<u>&nbsp;</u>')}</p><div class="ch"></div></div>`;
    choix($('.ch', e), x.a, x.w, (ok, w) => { $('.en', e).innerHTML = html(x); note(e, ok, w); dis(x, e); $('.bas', e).insertAdjacentHTML('beforeend', pourquoi(ok, ok ? retiens(x) : dire(x, w))); $('.nsp', e)?.remove(); });
    if (c.test) { $('.bas', e).insertAdjacentHTML('beforeend', '<button class="nsp">Je ne sais pas</button>'); $('.nsp', e).onclick = () => { $('.nsp', e).remove(); $('.ch', e).clos = 1; $$('.op', e).forEach(o => { o.disabled = true; if (!o.dataset.w) o.classList.add('bon'); else o.remove(); }); $('.en', e).innerHTML = html(x); note(e, false); dis(x, e); $('.bas', e).insertAdjacentHTML('beforeend', pourquoi(false, retiens(x))); }; }
  },
  // remettre en ordre : glisser ou toucher
  order(e, c) {
    const x = c.x, T = x.t; let mel = shuf(T.map((t, i) => i)); if (mel.every((v, i) => v === i)) mel.reverse();
    e.innerHTML = `${art(c)}<div class="bas"><p class="q">${esc(x.f)}</p><div class="ligne" lang="en"></div><div class="reserve" lang="en">${mel.map(i => `<button class="mot tu" data-i="${i}">${esc(T[i])}</button>`).join('')}</div></div>`;
    const L = $('.ligne', e), Z = $('.reserve', e), txt = () => $$('.tu', L).map(b => T[b.dataset.i]).join(' '); let essais = 0;
    const verif = () => { if (Z.children.length || e.fait) return; const ok = txt() === T.join(' '); if (!ok && !essais++) { vib([35, 45, 35]); L.classList.remove('non'); void L.offsetWidth; L.classList.add('non'); $('.q', e).textContent = 'Presque. Déplace les étiquettes.'; return; } if (!ok && essais < 4) { essais++; vib(30); L.classList.remove('non'); void L.offsetWidth; L.classList.add('non'); return; }
      const bon = ok && !essais; if (!ok) T.forEach((t, i) => L.append($(`.tu[data-i="${i}"]`, L))); L.classList.add('plein'); Z.remove(); $$('.tu', L).forEach(b => { b.disabled = true; b.style.background = ok ? '#5FE3A1' : '#fff'; }); $('.q', e).textContent = x.f; note(e, bon); dis(x, e); $('.bas', e).insertAdjacentHTML('beforeend', pourquoi(bon, retiens(x))); if (ok && !bon) $('.pq b', e).textContent = 'Remise en ordre. Je te la repasse bientôt.'; };
    $$('.tu', e).forEach(b => { let x0, y0, id = null, bouge, cx, cy;
      const place = (X, Y) => { b.style.visibility = 'hidden'; const lr = L.getBoundingClientRect(), zone = Y < lr.bottom + 14 ? L : Z; const av = $$('.tu', zone).filter(o => o !== b).find(o => { const r = o.getBoundingClientRect(); return Y < r.top || (Y < r.bottom + 4 && X < r.left + r.width / 2); }); if (b.parentNode !== zone || b.nextElementSibling !== (av || null)) zone.insertBefore(b, av || null); b.style.visibility = ''; };
      const suit = (X, Y) => { b.style.transform = ''; const r = b.getBoundingClientRect(); b.style.transform = `translate(${X - cx - r.left}px,${Y - cy - r.top}px) scale(1.06)`; };
      b.onpointerdown = v => { if (e.fait) return; id = v.pointerId; try { b.setPointerCapture(id); } catch {} x0 = v.clientX; y0 = v.clientY; const r = b.getBoundingClientRect(); cx = x0 - r.left; cy = y0 - r.top; bouge = false; };
      b.onpointermove = v => { if (v.pointerId !== id) return; if (!bouge && Math.hypot(v.clientX - x0, v.clientY - y0) < 8) return; bouge = true; b.classList.add('leve'); b.style.transform = ''; place(v.clientX, v.clientY); try { b.setPointerCapture(id); } catch {} suit(v.clientX, v.clientY); };
      b.onpointerup = v => { if (v.pointerId !== id) return; id = null; b.classList.remove('leve'); b.style.transform = ''; if (!bouge) (b.parentNode === L ? Z : L).append(b); vib(6); verif(); };
      b.onpointercancel = () => { id = null; b.classList.remove('leve'); b.style.transform = ''; };
      b.onlostpointercapture = () => { if (id !== null && bouge) try { b.setPointerCapture(id); } catch {} };
      b.onkeydown = v => { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); (b.parentNode === L ? Z : L).append(b); b.focus(); verif(); } };
    });
  },
  // mini-dialogue façon messagerie : deux messages, deux réponses
  chat(e, c) {
    const m = c.x.n, qs = [c.x, m.x[m.q.find(q => q[0] !== c.x.k)[0]]], gens = [...new Set(qs.map(x => x.q[0]))]; let i = 0, go = 0;
    e.innerHTML = `<div class="tel"><div class="tete-c">${gens.map(tete).join('')}<div>${gens.map(g => NOM[g]).join(' et ')}<small>${esc(m.t)}</small></div></div><div class="msgs"></div></div><div class="bas"><p class="q">Que réponds-tu ?</p><div class="ch"></div></div>`;
    const Q = $('.msgs', e), C = $('.ch', e), dit = h => Q.insertAdjacentHTML('beforeend', h);
    const arrive = () => { const x = qs[i]; dit(`<div class="ms" lang="en">${tete(x.q[0])}<span>${esc(x.q[1])}</span></div>` + (i ? '' : `<div class="ms img vit">${dessine(m.s[x.s], 'var(--sol)')}</div>`)); };
    const tour = async premier => { const x = qs[i]; if (!premier) { dit('<div class="ms tape">•••</div>'); await attends(800); $('.tape', Q)?.remove(); arrive(); if (active === e) parle(m.id, x.q[2], e); }
      C.clos = 0; $('.q', e).hidden = false; $$('.pq', e).forEach(z => z.remove());
      choix(C, x.v, x.w.map(w => [w[0], w[1], full(x, w[0])]), (ok, w) => { vib(ok ? 18 : [35, 45, 35]); $('.q', e).hidden = true; dit(`<div class="ms moi" lang="en">${html(x)}</div>`); juge(c, x, ok, w); i++; const der = i >= 2; if (der) e.fait = 1; const lu = attends(ok ? 1300 : 3600); Promise.all([dis(x, e), lu]).then(() => { if (!der && e.isConnected) tour(); }); if (der) C.innerHTML = '';
        $('.bas', e).insertAdjacentHTML('beforeend', der ? pourquoi(ok, ok ? '' : dire(x, w), trad(x)) : `<div class="pq"><b class="${ok ? 'g' : 'r'}">${ok ? 'Exact' : 'Pas tout à fait'}</b>${ok ? '' : `<p>${dire(x, w)}</p>`}</div>`); }); };
    arrive(); tour(1); e.entre = () => { if (!go++) parle(m.id, qs[0].q[2], e); };
  },
};
// ---- cycle de vie : une carte s'anime seulement quand elle est à l'écran
const vue = new IntersectionObserver(l => l.forEach(q => { const e = q.target; if (q.intersectionRatio > .6 && active !== e) { const av = active; chut(); av && av.classList.remove('la'); av && av.sort && av.sort(); active = e; e.classList.add('la'); if (av && !av.fait && av.c.x && !av.passe && !av.c.test && av.compareDocumentPosition(e) & 4) { av.passe = 1; if (!retours.some(r => r.x === av.c.x)) retours.push({ x: av.c.x, a: n + 6 }); } e.entre && e.entre(); if (!e.nextElementSibling && !(e.c.fin && !e.fait)) pose(); repere();
  // on vide les cartes lointaines pour rester léger
  const k = [...fil.children], i = k.indexOf(e); if (i > 10 && !k[i - 10].vide) { const z = k[i - 10]; z.vide = 1; z.className = 'carte passee'; z.innerHTML = `<p>${esc(notion(z.c).k)}</p>`; z.entre = z.sort = null; } } }), { root: fil, threshold: [.61] });
document.addEventListener('visibilitychange', () => { if (document.hidden) chut(); });

// ---- petit volet : progression, erreurs à surveiller, voix hors ligne
const volet = $('#volet'), Mo = ids => (ids.reduce((a, i) => a + (VOIX[i] ? VOIX[i].o : 0), 0) / 1e6).toFixed(1).replace('.', ',') + ' Mo', manque = () => N.map(m => m.id).filter(i => VOIX[i] && !ici.has(i));
const nomErr = k => { const [p, c] = k.split('.'); return D[p] ? D[p].t : ERN[p] && ERN[p][c] ? ERN[p][c].replace(/^./, z => z.toUpperCase()) : null; };
const majVolet = () => { if (volet && volet.open) rendVolet(); };
const rendVolet = () => { const su = N.filter(apprise).length, d = dues(Date.now()).length, er = tenace().filter(([k]) => nomErr(k) && avecErreur(k).length).slice(0, 3), ouvert = $$('details[open]', volet).map(q => q.dataset.k), haut = $('.vol', volet)?.scrollTop || 0;
  volet.innerHTML = `<div class="vol"><button class="x" aria-label="Fermer">Fermer</button><h2>${su} notion${su > 1 ? 's' : ''} sur ${N.length}</h2><p>${d ? `${d} phrase${d > 1 ? 's' : ''} à revoir aujourd’hui, déjà glissée${d > 1 ? 's' : ''} dans le fil.` : 'Rien à revoir pour l’instant.'}</p>
  <div class="niv">${NIV.map((l, i) => { const t = N.filter(m => m.lv === l), a = t.filter(apprise).length; return `<button data-niv="${i}" class="${(S.t || 0) === i && S.t !== undefined ? 'la' : ''}"><b>${l}</b><i><s style="width:${a / t.length * 100}%"></s></i><small>${a} / ${t.length}</small></button>`; }).join('')}</div><p class="aide">Touche un niveau pour que les nouveautés partent de là.</p>
  ${er.length ? `<h3>À surveiller</h3>${er.map(([k]) => `<div class="err"><span>${esc(nomErr(k))}</span><button data-er="${k}">M’entraîner</button></div>`).join('')}` : ''}
  <h3>Voix hors ligne</h3><p>${ici.size} notion${ici.size > 1 ? 's' : ''} sur ${N.length} dans le téléphone. Chaque thème se télécharge quand il arrive dans le fil.</p>${manque().length ? `<button class="tout" data-tout ${marche && file.length > 12 ? 'disabled' : ''}>${marche && file.length > 12 ? `Téléchargement, encore ${file.length}` : `Tout télécharger (${Mo(manque())})`}</button>` : ''}
  <h3>Les notions</h3>${Object.entries(TH).map(([c, t]) => `<details data-k="${c}" ${ouvert.includes(c) ? 'open' : ''}><summary>${esc(CH[c])}<small>${t.filter(apprise).length} / ${t.length}</small></summary>${t.map(m => { const f = m.x.filter(x => niveau(x) >= 3).length; return `<button class="nt" data-n="${m.id}"><span>${esc(m.t)}</span><small>${apprise(m) ? `${f} sur 12 bien sues` : m.lv}</small></button>`; }).join('')}${t.some(m => !ici.has(m.id)) ? `<button class="tout" data-th="${c}">Télécharger les voix (${Mo(t.map(m => m.id).filter(i => !ici.has(i)))})</button>` : ''}</details>`).join('')}</div>`; $('.vol', volet).scrollTop = haut; };
const ferme = () => volet.close(); $('#plus').onclick = () => { chut(); volet.showModal(); rendVolet(); };
// Les cartes demandées passent juste après celle qui est déjà prête.
volet.onclick = v => { const b = v.target.closest('button'); if (v.target === volet || b && b.classList.contains('x')) return ferme(); if (!b) return; const q = b.dataset;
  if (q.niv) { S.t = +q.niv; test = null; save(); if (active.c.fin && !active.nextElementSibling) { active.c.test = active.c.fin = 0; pose(); } rendVolet(); } else if (q.er) { S.e[q.er][2] = Date.now(); save(); forces = shuf(avecErreur(q.er)).slice(0, 5).map(x => ({ x })); ferme(); mot('Ces phrases arrivent dans deux cartes.', 3500); } else if (q.n) { const m = D[q.n]; forces = [{ m }]; rouge = rouge.filter(i => i !== m.id); ferme(); mot(`« ${esc(m.t)} » arrive dans deux cartes.`, 3500); } else if ('tout' in q) { telecharge(N.map(m => m.id)); rendVolet(); } else if (q.th) telecharge(TH[q.th].map(m => m.id), 1); };

prepareTest(); pose();
// les voix des notions déjà apprises d'abord : ce sont elles qui reviennent en révision, même sans réseau
BD.then(() => setTimeout(() => telecharge(N.filter(apprise).map(m => m.id), 1), 1500));
if (test && test.ph === 'DG' && test.i <= 1) mot('Balaie vers le haut pour avancer. On commence par 12 phrases pour trouver ton niveau.', 6500);
window.GRAM = { essai: (t, id) => { const c = t === 'rule' ? { t, m: D[id] } : { t, x: I[id], re: 1 }, e = document.createElement('section'); e.className = 'carte la ' + t; e.c = c; e.style.setProperty('--bg', notion(c).pal[0]); e.style.setProperty('--sol', notion(c).pal[1]); TYPES[t](e, c); return e; }, S: () => S, etat: () => ({ n, retours: retours.length, neufs: neufs.length, test: !!test, dues: dues(Date.now()).length }), formes, I, D };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active && r.active.postMessage('fill')).catch(() => {});
navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {});
}
