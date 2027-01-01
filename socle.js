// Le socle : la base indexée, la progression, les voix. Les fichiers suivants (termes, cartes, exercices, choix, ecrans, depart) s'appuient dessus.
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], fil = $('#fil');
const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';').replace(/ ([?!:;»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0'), M = s => esc(s).replace(/\*([^*]+)\*/g, '<mark>$1</mark>');
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const vib = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} }, attends = ms => new Promise(r => setTimeout(r, ms));
const J = 864e5, KEY = 'gram2', LV = [1, 1, 3, 7, 16, 35], NIV = ['A2', 'B1', 'B2', 'C1'];
N.push(...NEUF); Object.assign(CH, { fo: 'Les formes du verbe', vb: 'Les verbes irréguliers', vo: 'Le vocabulaire' });
// quatre sortes de contenu : an = notions A2 à C1, fo = points sur les formes, vb = verbes irréguliers, vo = vocabulaire
const sorte = n => ({ fo: 'fo', vb: 'vb', vo: 'vo' })[n.ch] || 'an';

// ---- la base, indexée
const D = {}, I = {}, TH = {};
N.forEach((n, i) => { D[n.id] = n; n.passee = 0; n.ch = n.id.match(/^[a-z]+/)[0]; n.o = i; n.pal = PAL[i % PAL.length]; (TH[n.ch] = TH[n.ch] || []).push(n); n.x.forEach((x, k) => { x.id = n.id + '-' + k; x.k = k; x.n = n; x.v = full(x, x.a); I[x.id] = x; x.t = x.t || etiquettes(x); }); n.q.forEach((q, k) => { n.x[q[0]].q = [q[1], q[2], 'q' + k]; });
  // la réserve des combats : une phrase par notion, trois par point sur les formes, que le fil ne montre pas
  if (n.lv === 'Formes') n.x.slice(-3).forEach(x => { x.res = 1; }); else if (sorte(n) === 'an') { const x = [...n.x].reverse().find(y => !y.q && n.i[0] !== y.k); if (x) x.res = 1; } });
const libre = x => (!x.res || !!S.i[x.id]) && permis(x); // permis, dans apprendre.js : pas de question sur une forme jamais expliquée
const de = s => N.filter(n => n.ch === s), AN = N.filter(n => sorte(n) === 'an'), FO = de('fo'), VB = de('vb'), VO = de('vo');
// du plus simple au plus avancé, un thème différent à chaque fois ; on part du niveau trouvé au test, les mots plus simples viennent après
const THM = {}; MOTS.forEach(m => { THM[m.i] = m.t; }); const PARNIV = [0, 1, 2, 3].map(l => { const t = {}; VO.filter(m => m.nv === l).forEach(m => { const k = THM[m.id]; (t[k] = t[k] || []).push(m); }); const q = Object.values(t), o = []; for (let i = 0; q.some(z => z[i]); i++) q.forEach(z => z[i] && o.push(z[i])); return o; });
const ordreMots = () => { const d = Math.max(0, S.t || 0); return [...PARNIV.slice(d), ...PARNIV.slice(0, d).reverse()].flat(); }, motNeuf = () => ordreMots().find(m => !S.w[m.id]);
const VERBE = {}; VERBES.forEach(([id, a, b, c, tr, note, fam, ess], i) => { VERBE[id] = { id, f: [a, b, c], tr, note, fam, ess, rang: i + 1, n: D['vb_' + id] }; }); VB.forEach(n => { n.verbe = VERBE[n.v]; });
const formesDe = x => x.vb && VERBE[x.vb] ? VERBE[x.vb].f : null;
// Phrases sans découpe écrite à la main : le début, chaque mot de la réponse, la fin. La majuscule et le point fixent les bouts.
function etiquettes(x) { const [a, b] = x.e.split('___').map(z => z.trim()), w = x.a.split(' '); return a && /^\w/.test(b) && w.length > 1 && w.length < 5 && x.v.length < 60 && !/[“”]/.test(x.e) && !/\b(already|often|always|never|also|still|just)\b/.test(x.a) ? [a, ...w, b] : null; }
function full(x, a) { return x.e.replace('___', a); }
const html = x => esc(x.e).replace('___', '<mark>' + esc(x.a) + '</mark>');
const cle = (n, c) => sorte(n) === 'vo' ? n.id + '.x' : /^(fo|vb)$/.test(n.ch) && !n.e[c] ? 'fo.' + c : (n.g.includes(c) ? n.ch : n.id) + '.' + c;
const dire = (x, w) => { if (x.o !== undefined || w[3]) return raison(x, w); const t = esc(x.n.e[w[1]]), b = s => `<b lang="en">${esc(s).replace(/[.?!,]$/, '')}</b>`; return t.replace(/\{a\}/g, () => b(x.a)).replace(/\{w\}/g, () => b(w[0])); };

// ---- progression, au même format et sous la même clé qu'avant
// S.i[phrase]=[niveau, échéance, vues, bonnes, dernier passage] ; S.n[notion]=date d'apprentissage ; S.e[code]=[poids, dernier passage, dernier entraînement]
// S.g[thème]=1 réussi au test, 0 raté ; S.d[jour]=tranches de 3 minutes ; S.m=muet ; S.t=niveau de départ
// Ajouts de la version 4, sans rien renommer : S.nom prénom ; S.v[verbe] = { h: [derniers résultats par forme], c: exercices faits, j: [jours réussis] }
// S.w[mot]=[niveau, échéance, vues, bonnes, dernier passage] ; S.wj[mot]=[jours où il est revenu sans aide] ; S.wd[jour]=[mots du jour] ; S.wu[jour]=[mots utilisés]
// S.h[notion]=derniers résultats ; S.sec[jour]=secondes ; S.j[jour]=[réponses, premières fois, réussies du premier coup] ; S.tp[jour]=vitesse médiane ; S.o=réglages
const VIDE = () => ({ i: {}, n: {}, e: {}, g: {}, d: {}, m: 0, k: '', v: {}, w: {}, wj: {}, wd: {}, wu: {}, h: {}, sec: {}, j: {}, tp: {}, fi: {}, fg: [], o: { mots: 8 } });
let S = VIDE();
try { const b = localStorage.getItem(KEY); if (b) { S = { ...S, ...JSON.parse(b) }; if (!localStorage.getItem(KEY + '-avant')) localStorage.setItem(KEY + '-avant', b); } } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const jour = (t = Date.now()) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const mistake = (x, c) => { const k = cle(x.n, c), v = S.e[k] || [0, 0, 0]; S.e[k] = [Math.min(6, v[0] + 1), Date.now(), v[2] || 0]; };
const relief = x => new Set(x.w.map(w => cle(x.n, w[1]))).forEach(k => { const v = S.e[k]; if (v) S.e[k] = [Math.max(0, v[0] - .34), Date.now(), v[2] || 0]; });
const grade = (x, ok) => { const t = Date.now(), o = S.i[x.id]; if (o && ok && o[1] > t) { S.i[x.id] = [o[0], o[1], o[2] + 1, o[3] + 1, t]; relief(x); return save(); } // revue avant l'heure : l'échéance ne bouge pas
  const l = !o ? (ok ? 1 : 0) : ok ? Math.min(5, o[0] + 1) : Math.max(0, Math.min(1, o[0] - 1)), p = o || [0, 0, 0, 0, 0]; S.i[x.id] = [l, t + LV[l] * J * .8, p[2] + 1, p[3] + (ok ? 1 : 0), t]; ok && relief(x); save(); };

// ---- voix : un fichier par notion, téléchargé thème par thème et gardé dans le téléphone
const BD = new Promise(r => { try { const q = indexedDB.open('gram-voix', 1); q.onupgradeneeded = () => q.result.createObjectStore('v'); q.onsuccess = () => r(q.result); q.onerror = () => r(null); } catch { r(null); } });
const lis = async k => { const b = await BD; return b && new Promise(r => { const q = b.transaction('v').objectStore('v').get(k); q.onsuccess = () => r(q.result || null); q.onerror = () => r(null); }); };
const ecris = async (k, v) => { const b = await BD; return b && new Promise(r => { const t = b.transaction('v', 'readwrite'); t.objectStore('v').put(v, k); t.oncomplete = () => r(1); t.onerror = t.onabort = () => r(0); }); };
const ici = new Set(), clef = id => id + '@' + VOIX[id].v; // le numéro change si la voix d'une notion est refaite
BD.then(b => { if (!b) return; const q = b.transaction('v').objectStore('v').getAllKeys(); q.onsuccess = () => { q.result.forEach(k => { const [id, v] = String(k).split('@'); if (VOIX[id] && VOIX[id].v === v) ici.add(id); }); majVue(); }; });
const encours = {}, prends = id => encours[id] || (encours[id] = (async () => { let v = await lis(clef(id)); if (!v) { if (window.CHARGE) v = await window.CHARGE(id); else { const r = await fetch('audio/' + id + '.mp3?' + VOIX[id].v); if (!r.ok) throw 0; v = await r.arrayBuffer(); } if (await ecris(clef(id), v.slice(0))) ici.add(id); majVue(); } return v; })().finally(() => delete encours[id]));
let file = [], marche = 0; const ouvrier = async () => { marche++; let rate = 0; while (file.length && rate < 3) { const id = file.shift(); if (ici.has(id)) continue; try { await prends(id); rate = 0; } catch { rate++; } } if (rate) file = []; marche--; majVue(); };
const telecharge = (ids, vite) => { ids = ids.filter(i => VOIX[i] && !ici.has(i)); file = vite ? [...new Set([...ids, ...file])] : [...new Set([...file, ...ids])]; while (marche < 3 && marche < file.length) ouvrier(); };
const theme = n => { if (!(navigator.connection && navigator.connection.saveData)) { telecharge(TH[n.ch].flatMap(m => [m.id, 'f_' + m.id])); telecharge([n.id, 'f_' + n.id], 1); } };
let ctx, src, attente; const sons = new Map();
const ouvre = () => ctx || (ctx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 }));
const tampon = async id => { if (sons.has(id)) { const b = sons.get(id); sons.delete(id); sons.set(id, b); return b; } const v = await prends(id), b = await ouvre().decodeAudioData(v.slice(0)); sons.set(id, b); if (sons.size > 6) sons.delete(sons.keys().next().value); return b; };
const chut = () => { attente = null; jeton++; try { src && src.stop(); } catch {} src = null; try { window.speechSynthesis && speechSynthesis.cancel(); } catch {} $$('.voix').forEach(e => e.classList.remove('voix')); }; let jeton = 0;
// en attendant qu'une voix soit enregistrée : la voix anglaise du téléphone, s'il en a une
const texteDe = (id, k) => { const m = D[id], f = /^f_/.test(id) && FICHES[id.slice(2)]; if (f) return k === 'x' ? f.x[1] : (k === 'm' ? f.m[1] : f.a[2]).map(z => z[0]).join(' ').replace(/([^.?!])$/, '$1.'); if (!m) return VERBE[k] ? VERBE[k].f.join(', ') : ''; return k === 'm' ? m.t : /^\d+$/.test(k) ? m.x[k].v : /^t\d/.test(k) && m.tr ? full(m.tr[k[1]][k[2]], m.tr[k[1]][k[2]].a) : /^[ni]\d/.test(k) ? (m.x[k.slice(1)][k[0] === 'n' ? 'ng' : 'qu'] || [''])[0] : ''; };
const secours = (id, k) => { const t = window.speechSynthesis && texteDe(id, k); if (!t) return; const u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices().filter(z => /^en/i.test(z.lang)); u.voice = v.find(z => /GB/i.test(z.lang)) || v[0] || null; u.lang = 'en-GB'; u.rate = .93; speechSynthesis.speak(u); };
const parle = async (id, k, carte, qui) => {
  chut(); const j = jeton, r = VOIX[id] && VOIX[id].t[k]; if (S.m) return; if (!r) return secours(id, k); let b; try { b = await tampon(id); } catch { return; } if (carte !== active || j !== jeton) return;
  if (ctx.state !== 'running') { ctx.resume().catch(() => {}); await attends(60); if (ctx.state !== 'running') { attente = () => parle(id, k, carte, qui); return; } if (carte !== active || j !== jeton) return; }
  const s = src = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0, r[0], r[1] - r[0]); const p = qui && $(`.pers[data-who=${qui}]`, carte); p && p.classList.add('voix');
  await new Promise(f => s.onended = f); p && p.classList.remove('voix'); };
const dis = (x, e, qui) => parle(x.n.id, x.k, e, qui);
// Un navigateur n'autorise le son qu'après un premier contact du doigt.
for (const t of ['pointerup', 'touchend', 'click']) addEventListener(t, () => { if (ctx && ctx.state !== 'running') ctx.resume().then(() => { const f = attente; attente = null; f && f(); }).catch(() => {}); }, { passive: true });
const etatSon = () => { const b = $('#son'); b.setAttribute('aria-pressed', !!S.m); b.setAttribute('aria-label', S.m ? 'Remettre le son' : 'Couper le son'); };
const bouleSon = () => { S.m = S.m ? 0 : 1; etatSon(); if (S.m) chut(); save(); }; $('#son').onclick = bouleSon; etatSon();

// ---- repère discret toutes les 3 minutes d'usage réel
let appris = new Set(), revus = new Set(), secs = 0, tMot, du = false;
const mot = (h, ms = 7000) => { $('#mot').innerHTML = h; $('#mot').classList.add('vu'); clearTimeout(tMot); tMot = setTimeout(() => $('#mot').classList.remove('vu'), ms); };
setInterval(() => { if (tic() && ++secs % 180 === 0) { du = true; S.d[jour()] = (S.d[jour()] || 0) + 1; save(); } }, 1000); // tic, dans jours.js, compte les secondes vraiment travaillées
const repere = () => { if (!du) return; const l = [...(appris.size ? appris : revus)].slice(-2); if (!l.length) return; du = false; mot(`<b>${secs / 60 | 0} min. ${appris.size ? 'Tu viens d’apprendre' : 'Tu viens de consolider'} :</b> ${l.map(i => esc(D[i].k)).join('. ')}.`); appris.clear(); revus.clear(); };

// ---- formes possibles d'une phrase
const mots = s => s.split(' ');
// Une erreur qu'on peut toucher : un ou deux mots voisins faux, le reste identique.
const fautes = x => x.er ||= x.w.map(w => { const a = mots(full(x, w[0])), b = mots(x.v); let i = 0, j = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++; const f = a.length - i - j; return f >= 1 && f <= 2 ? { m: a, i, f, c: b.slice(i, b.length - j).join(' '), w } : null; }).filter(Boolean);
const entend = n => !S.m && VOIX[n.id] && (ici.has(n.id) || navigator.onLine !== false);
let vueActive = 'fil';
