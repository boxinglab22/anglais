// Ce que montre la carte suivante. Le fil dose tout seul : révisions, verbes et temps, nouvelles notions, vocabulaire, erreurs fréquentes.
const CIBLE = { R: .35, V: .25, N: .15, M: .15, E: .10 };
// ---- les tests : départ (dans apprendre.js), semaine, combat
const DG = ['pp2-2', 'fs3-2', 'if3-3', 'mo2-1', 'ig1-0', 'ar1-2', 'pa3-0', 'wa1-0', 'ti1-0', 'pr2-1', 'qu1-0', 'co1-1']; // les phrases de l'ancien test de départ
let test = null; const reussis = () => Object.values(S.g).filter(v => v === 1).length;
const decide = ph => ph === 'HEB' ? finHebdo() : finCombat();
const prepareTest = () => { if (S.t === undefined) { if (S.td) reprendTest(); } else if (S.cb) test = { ...S.cb, l: [...S.cb.l] }; else if (S.hc) test = { ...S.hc, l: [...S.hc.l] }; };
const noteTest = (c, x, ok, w) => { if (test.ph === 'DG') return noteDepart(x, ok, w); if (ok) test.ok++; if (test.ph === 'CB') { if (w && w[1] && !ok) mistake(x, w[1]); noteCombat(x, ok); } if (test.ph === 'HEB') { if (w && w[1] && !ok) mistake(x, w[1]); (S.hv = S.hv || []).push(x.id); const reste = S.hc.l.filter(i => i !== x.id); S.hc = c.fin ? null : { ...S.hc, l: reste, i: test.tot - reste.length, ok: test.ok }; save(); } if (c.fin) { decide(test.ph); pose(); } };

// ---- le test de la semaine : 40 phrases jamais vues, toujours dosées pareil, pour pouvoir comparer
const HEB = 40, dernierTest = () => (S.hb && S.hb.length ? S.hb[S.hb.length - 1][0] : S.t0 ? S.t0[0] : [...Object.keys(S.d), ...Object.keys(S.sec), jour()].sort()[0]);
const jourUn = () => S.t0 ? [S.t0[1], S.t0[2]] : Object.keys(S.g).length > 5 ? [reussis(), Object.keys(S.g).length] : null;
const hebdoLe = () => jour(+new Date(dernierTest() + 'T12:00') + 7 * J), hebdoDu = () => S.t !== undefined && !S.hc && hebdoLe() <= jour();
const tireHebdo = () => { const vu = new Set(S.hv || []), libreH = x => !x.res && !S.i[x.id] && !vu.has(x.id) && !DG.includes(x.id) && !NIVT.includes(x.id), pris = [], tire = (l, k) => { const n0 = new Set(); for (const x of shuf(l.filter(libreH))) { if (n0.has(x.n.id)) continue; n0.add(x.n.id); pris.push(x); if (n0.size >= k) break; } };
  tire([...FO, ...VB].flatMap(m => m.x), 8); NIV.forEach(l => tire(AN.filter(m => m.lv === l).flatMap(m => m.x), 8)); const reste = HEB - pris.length; if (reste > 0) tire(AN.flatMap(m => m.x).filter(x => !pris.includes(x)), reste); return shuf(pris).map(x => x.id); };
const lanceHebdo = () => { test = { ph: 'HEB', l: tireHebdo(), i: 0, tot: HEB, ok: 0 }; test.tot = test.l.length; S.hc = { ...test, l: [...test.l] }; save(); };
const pct = (a, b) => Math.round(a / b * 100);
const bilanHebdo = () => { const [d, ok, tot] = S.hb[S.hb.length - 1], av = S.hb[S.hb.length - 2], p = pct(ok, tot), u = jourUn(); return `<b>${ok} sur ${tot}</b>, soit ${p}\u00a0%, sur des phrases que tu n’avais jamais vues. ${u ? `Le premier jour : ${u[0]} sur ${u[1]}, soit ${pct(...u)}\u00a0%. ` : ''}${av ? `Au test d’avant : ${pct(av[1], av[2])}\u00a0%. ` : ''}Le test couvre tous les niveaux, du A2 au C1, même ce que tu n’as pas encore appris.`; };
const finHebdo = () => { (S.hb = S.hb || []).push([jour(), test.ok, test.tot]); S.hc = null; test = null; save(); forces.push({ info: { t: 'Résultat de la semaine', s: 'max.gloves.grin trophy', pal: 2, h: bilanHebdo() } }); return false; };
let retours = [], neufs = [], n = 0, dernier = '', dernNot = '', active = null, depuisRegle = 4, forces = [], dernTheme = '', rouge = [];
const formeDe = {}, vuT = {}, passe = [], recentes = []; // passe : les catégories des dernières cartes
const niveau = x => (S.i[x.id] || [0])[0], apprise = m => S.n[m.id] !== undefined;
// ---- exercices possibles pour une phrase : d'abord on choisit, puis on produit
// l'étage monte avec les bonnes réponses ; tant que ça coince, on reste sur des exercices où l'on choisit
const etage = m => { const h = S.h[m.id] || '', l = [...h].filter(c => c === '1').length, d = h.slice(-8), e = l < 3 ? 0 : l < 7 ? 1 : l < 11 ? 2 : 3; return d.length > 5 && [...d].filter(c => c === '1').length < 5 ? Math.min(1, e) : e; };
const seulMot = x => x.a.length <= 12 && !/[“”.]/.test(x.a) && x.a.split(' ').length < 3;
const court = x => x.a.length <= 16 && !/[“”.?!]/.test(x.a) && x.a.split(' ').length < 4; // assez court pour être écrit au clavier de la carte
const formes = x => { const m = x.n, so = sorte(m), nv = niveau(x);
  if (so === 'vo') { const w = S.w[m.id] || [0], f = w[0] < 2 ? ['pick', 'vf'] : ['pick']; if (x.k === 0) { if (m.i) f.push('images'); if (x.q) f.push('scene'); } if (entend(m)) f.push('listen'); if (w[2] >= 2 && court(x)) f.push('ecrit', 'ecrit'); if (w[2] >= (court(x) ? 4 : 2)) f.push('oral'); if (fautes(x).length) f.push('error'); return f; }
  if (so === 'fo' || so === 'vb') { const t = !!formesDe(x), dist = t && new Set(formesDe(x)).size === 3 && formesDe(x).some(z => z === x.a), e = Math.max(nv >= 3 ? 3 : 0, etage(m)), f = [];
    if (!x.o) { f.push('pick', 'vf'); if (e > 0 && entend(m)) f.push('listen'); if (fautes(x).length) f.push('error'); if (e > 1 && seulMot(x)) f.push('ecrit'); return f; }
    if (e < 2) { if (!troisS(x) || t) f.push('reco'); f.push(dist ? 'trois' : 'pick'); } if (e > 0) { f.push('pick'); if (fautes(x).length) f.push('error'); if (x.v.length < 58) f.push('vf'); } if (e > 1) { if (t && entend(m) && !troisS(x)) f.push('ecoute'); if (x.ng && connue('fo5') && connue('fo6')) f.push('nega'); } if (e > 2) { if (seulMot(x)) f.push('ecrit', 'ecrit'); f.push('oral'); } return f; }
  const f = ['pick']; if (x.q) f.push('scene', 'chat'); if (m.i[0] === x.k) f.push('images'); if (x.v.length < 58) f.push('vf'); if (x.t && x.t.length <= 7) f.push('order'); if (fautes(x).length) f.push('error'); if (entend(m)) f.push('listen'); if (nv >= 3) { f.push('oral'); if (seulMot(x)) f.push('ecrit'); } return f; };
const forme = (x, evite = []) => { const l = [...new Set(formes(x))].filter(t => t !== dernier && !evite.includes(t)), m = l.filter(t => t !== formeDe[x.id]); return (m.length ? m : l).sort((a, b) => (vuT[a] || 0) - (vuT[b] || 0) + (Math.random() - .5) * 3)[0]; };
const carte = (x, extra) => { const t = forme(x); return t ? { t, x, ...extra } : null; };
const parmi = (l, extra) => { l = l.filter(x => x.n.id !== dernNot).slice(0, 12); let best = null, s0 = 1e9; l.forEach((x, i) => { const t = forme(x); if (!t) return; const s = (n - (vuT[t] || -20) < 4 ? 4 : 0) + i * .5; if (s < s0) { s0 = s; best = { t, x, ...extra }; } }); return best; };
const attendue = x => retours.some(r => r.x === x) || recentes.includes(x.id);
const dues = t => N.filter(m => apprise(m) && m.ch !== 'vo').flatMap(m => m.x).filter(x => S.i[x.id] && S.i[x.id][1] <= t && !attendue(x));
const motsDus = t => VO.filter(m => S.w[m.id] && S.w[m.id][1] <= t && S.wd[jour()]?.includes(m.id) !== true);
const poids = ch => (S.g[ch] === 0 ? 4 : 0) + Object.entries(S.e).reduce((a, [k, v]) => a + (k.startsWith(ch + '.') ? v[0] : 0), 0);
const tenace = () => Object.entries(S.e).filter(([, v]) => v[0] >= 1).sort((a, b) => b[1][0] - a[1][0] || a[1][2] - b[1][2]).slice(0, 4);
const avecErreur = k => { const [p, c] = k.split('.'); return (p === 'fo' && !D[p] ? [...FO, ...VB] : D[p] ? [D[p]] : (TH[p] || []).filter(m => m.g.includes(c))).filter(apprise).flatMap(m => m.x).filter(x => libre(x) && x.w.some(w => w[1] === c)); };
// l'étape en cours d'abord, thème après thème : on alterne entre les deux premiers thèmes à finir. Ensuite les étapes suivantes, puis celles d'avant.
const prochaine = () => { const reste = m => !apprise(m) && !rouge.includes(m.id), e = S.car ? Math.min(6, S.car.e) : Math.max(0, DEPART[S.t] ?? 0), ordre = [...ETAPES.slice(e), ...ETAPES.slice(0, e).reverse()];
  for (const z of ordre) { const tete = z.th.filter(t => t.ch !== 'fo').map(t => t.n.find(reste)).filter(Boolean).slice(0, 2); if (tete.length) return tete.sort((a, b) => (poids(b.ch) - poids(a.ch)) + (a.o - b.o) / 12 + ((a.ch === dernTheme) - (b.ch === dernTheme)) * 6)[0]; } return null; };
const regle = m => { const att = apprise(m) ? 0 : 1; rouge.push(m.id); dernTheme = m.ch; depuisRegle = 0; if (ficheDe(m)) return { t: 'fiche', m, att }; if (sorte(m) === 'fo') return { t: 'rule', m, att }; const q = m.x[m.q[0][0]], im = m.x[m.i[0]], r = shuf(m.x.filter(x => x !== q && x !== im && libre(x))); neufs.push({ x: im, a: n + 1 }, { x: r[0], a: n + 3 }, { x: q, a: n + 6 }, { x: r[1], a: n + 10 }, { x: r[2], a: n + 15 }); return { t: 'rule', m, att }; };

// ---- un point est solide quand 12 des 15 dernières réponses sont justes : c'est la condition pour ouvrir le suivant
// une fois ouvert, le point suivant le reste ; les révisions s'occupent du reste
const solide = m => { if ((S.sol || {})[m.id]) return true; const h = S.h[m.id] || '', ok = h.length >= 15 && [...h.slice(-15)].filter(c => c === '1').length >= 12; if (ok) { S.sol = S.sol || {}; S.sol[m.id] = jour(); } return ok; };
const pointEnCours = () => FO.find(m => !solide(m)) || null;
const verbesDuJour = () => VB.filter(m => S.n[m.id] && jour(S.n[m.id]) === jour()), VERBES_MAX = 6;
const verbesVus = () => VB.filter(apprise);
let depuisX = 5, depuisVerbe = 9, dernVerbes = [], depuisDefi = 0, depuisMot = 2, depuisF3 = 0;
const FAIT = {
  R: () => { const xd = exosDus().map(i => [i, D[exoDe(i).n] || FO[0]]).filter(([i, m]) => motX(i) || lueX(m.id) || m.et <= etape()); // une erreur d'exercice sur une notion jamais vue : l'explication passe avant
    if (xd.length && depuisX > 6) { const libreX = ([i, m]) => motX(i) || lueX(m.id), z = xd.find(libreX) || xd[0], [id, m] = z; if (libreX(z)) { depuisX = 0; return { t: 'exo', id, m }; } if (depuisRegle >= 6 && neufs.length < 7 && dernier !== 'rule') return regle(m); } const d = dues(Date.now()); return d.length ? parmi(d.sort((a, b) => S.i[a.id][1] - S.i[b.id][1])) : null; },
  E: () => { const i = retours.findIndex(q => q.a <= n && q.x.n.id !== dernNot); if (i >= 0) { const r = retours[i], c = carte(r.x, { re: S.i[r.x.id] && !r.s ? 1 : 0 }); if (c) { retours.splice(i, 1); return c; } }
    if (retours.length) return null; const e = tenace(); if (!e.length) return null; const k = e[Math.random() * e.length | 0][0], c = parmi(shuf(avecErreur(k).filter(x => !attendue(x)))); if (c) S.e[k][2] = Date.now(); return c; },
  N: () => { neufs.sort((a, b) => a.a - b.a); const i = neufs.findIndex(q => q.a <= n && q.x.n.id !== dernNot); if (i >= 0) { const c = carte(neufs[i].x); if (c) { neufs.splice(i, 1); return c; } }
    if (neufs.length > 6 || depuisRegle < 6 || dernier === 'rule' || dernier === 'verbe' || taux() < .6) return null; const p = prochaine(); return p ? regle(p) : null; },
  M: () => { const d = jour(), l = S.wd[d] || [], reste = S.o.mots - l.length, neuf = motNeuf(), util = S.wu[d] || [];
    const pr = l.map(i => D[i]).filter(m => m && !util.includes(m.id) && m.id !== dernNot && n - (vuMot[m.id] || 0) >= 3);
    const phr = m => { const w = S.w[m.id] || [0, 0, 0], x = m.x[(w[2]) % m.x.length]; return carte(x) || carte(m.x[(w[2] + 1) % m.x.length]); };
    if (pr.length && (!neuf || reste <= 0 || dernier === 'neuf' || n % 2)) { const c = phr(pr[0]); if (c) return c; }
    if (neuf && reste > 0 && dernier !== 'neuf') return { t: 'neuf', m: neuf };
    const du = motsDus(Date.now()).filter(m => m.id !== dernNot).sort((a, b) => S.w[a.id][1] - S.w[b.id][1]); if (du.length) return phr(du[0]); return null; },
  V: () => { if (!formesOuvertes()) return null; const pt = pointEnCours(), vus = verbesVus();
    if (pt && !apprise(pt)) return dernier === 'rule' || depuisRegle < (pt.passee ? 9 : 6) ? null : regle(pt);
    const h1 = (S.h.fo1 || '').length, jeune = vus.filter(m => (S.h[m.id] || '').length < 2).length, neuf = VB.find(m => !apprise(m));
    if (neuf && h1 >= 3 && verbesDuJour().length < VERBES_MAX && depuisVerbe >= (taux() > .9 ? 5 : 8) && jeune < 3 && taux() >= .6 && dernier !== 'rule' && dernier !== 'verbe') return { t: 'verbe', m: neuf };
    if (vus.length >= 10 && depuisDefi > 45 && dernier !== 'defi') return { t: 'defi', m: vus[0], vs: shuf(vus).slice(0, 10).map(m => m.v) };
    const v = vus.filter(m => !dernVerbes.includes(m.v)).sort((a, b) => (S.h[a.id] || '').length - (S.h[b.id] || '').length + (Math.random() - .5) * 4)[0];
    if (v && Math.random() < .25 && etage(v) >= 1) { if (dernier !== 'transfo') return { t: 'transfo', m: v, i: Math.random() * v.tr.length | 0 }; }
    const src = v && (!pt || Math.random() < .5) ? v : pt || v; if (!src) return null;
    // la forme la moins travaillée d'abord, et jamais vue si possible
    const st = src.v ? etatV(src.v).h.map(z => z.length) : [0, 0, 0], l = shuf(src.x.filter(x => libre(x) && !attendue(x))).sort((a, b) => (S.i[a.id] ? 1 : 0) - (S.i[b.id] ? 1 : 0) || (src.v ? st[a.o - 1] - st[b.o - 1] : 0));
    for (const x of l.slice(0, 8)) { const c = carte(x); if (c) return c; } return null; },
};
const vuMot = {};
const suivante = () => { n++; depuisRegle++; depuisVerbe++; depuisDefi++; depuisMot++; depuisF3++; depuisX++; let c = null, cat = '';
  if (n > 5 && !test && !forces.length && S.hp !== jour() && etape() > 0 && hebdoDu()) forces.push({ info: { t: 'Ton test de la semaine', s: 'nora.point paper cal(7)', pal: 5, h: `<b>${HEB} phrases jamais vues</b>, du A2 au C1, sans explication sur le moment. Compte une dizaine de minutes. Tu peux t’arrêter et reprendre. Sinon, balaie : je te le proposerai demain.`, b: '<button class="grand" data-heb>Commencer</button>', vu: () => { S.hp = jour(); save(); }, fait: e => { $('[data-heb]', e).onclick = () => { lanceHebdo(); allerFil(); }; } } });
  if (forces.length && forces[0].info) c = { t: 'info', i: forces.shift().info };
  if (!c && forces.length) { const f = forces.shift(); c = f.c ? f.c : f.m ? (dernier === 'rule' ? (forces.push(f), null) : regle(f.m)) : carte(f.x, { force: 1 }); }
  if (!c && test && test.l.length) { const x = I[test.l.shift()], t = test.ph === 'DG' || dernier !== 'pick' ? 'pick' : fautes(x).length ? 'error' : 'pick', dep = test.ph === 'DG'; c = { t, x, test: `${dep ? 'Test de départ' : test.ph === 'HEB' ? 'Test de la semaine' : 'Combat, reprise'} : ${++test.i} sur ${test.tot}`, fin: !dep && !test.l.length, att: dep }; }
  // apprendre d'abord : le test s'annonce, une notion commencée se finit, et la toute première carte est une explication
  if (!c && S.t === undefined && !test) c = { t: 'annonce', att: 1 };
  if (!c) c = guidee();
  if (!c && ![...AN, ...FO].some(apprise)) { const p = prochaine(); if (p) c = regle(p); }
  // juste après une règle sur les formes ou un nouveau verbe, on s'en sert tout de suite
  if (!c && (dernier === 'verbe' || dernier === 'rule' && D[dernNot] && D[dernNot].ch === 'fo')) { const m = D[dernNot], x = shuf(m.x.filter(y => libre(y) && !S.i[y.id] && y.o))[0] || shuf(m.x.filter(y => libre(y) && y.o))[0]; c = x ? carte(x) : null; cat = 'V'; }
  // les trois formes sans aide : chaque verbe ouvert passe une fois par jour, jusqu'à ce qu'il soit acquis
  if (!c && depuisF3 >= 9 && dernier !== 'formes3') { const l = verbesVus().filter(m => !acquisV(m.v) && etatV(m.v).t3 !== jour() && !dernVerbes.includes(m.v) && (etage(m) >= 2 || jour(S.n[m.id]) !== jour())).sort((a, b) => String(S.v[a.v].t3 || '').localeCompare(String(S.v[b.v].t3 || ''))); if (l.length) { c = { t: 'formes3', m: l[0] }; cat = 'R'; } }
  // vocabulaire : dès la 3e carte, puis réparti
  if (!c) { const f = passe.slice(-24), k = f.length || 1, tx_ = taux(), poidsC = { ...CIBLE }, km = Math.min(.4, CIBLE.M * S.o.mots / 8); for (const z in poidsC) poidsC[z] = z === 'M' ? km : poidsC[z] * (1 - km) / (1 - CIBLE.M); if (tx_ < .65) { poidsC.N *= .4; poidsC.R *= 1.2; poidsC.E *= 1.6; } else if (tx_ > .9) { poidsC.N *= 1.3; poidsC.V *= 1.1; } if (dues(Date.now()).length > 40) { poidsC.R *= 1.4; poidsC.N *= .5; }
    const ordre = Object.keys(CIBLE).map(z => [z, poidsC[z] - f.filter(q => q === z).length / k + Math.random() * .04]).sort((a, b) => b[1] - a[1]); if (depuisMot >= 9) ordre.sort((a, b) => (b[0] === 'M') - (a[0] === 'M'));
    for (const [z] of ordre) { c = FAIT[z](); if (c) { cat = z; break; } } }
  if (!c) { const l = N.filter(m => apprise(m) && m.ch !== 'vo').flatMap(m => m.x).filter(x => libre(x) && !attendue(x)).sort((a, b) => (S.i[a.id] || [0, 0, 0, 0, 0])[4] - (S.i[b.id] || [0, 0, 0, 0, 0])[4]); c = parmi(l) || (retours.length && carte(retours.shift().x)); }
  if (!c) { const p = dernier !== 'rule' && prochaine(); if (p) { c = regle(p); cat = 'N'; } else { const x = shuf([...AN, ...FO].filter(apprise).flatMap(m => m.x).filter(libre))[0]; c = carte(x) || { t: dernier === 'pick' ? 'vf' : 'pick', x }; } }
  if (cat) { passe.push(cat); if (passe.length > 60) passe.shift(); } c.cat = cat; if (cat === 'M') depuisMot = 0; if (c.t === 'verbe') depuisVerbe = 0; if (c.t === 'defi') depuisDefi = 0; if (c.t === 'formes3') depuisF3 = 0;
  dernier = c.t; vuT[c.t] = n; const m = /^(info|annonce)$/.test(c.t) ? null : c.m || c.x.n; dernNot = m ? m.id : ''; if (m && m.ch === 'vo') vuMot[m.id] = n; if (m && m.v) { dernVerbes.push(m.v); if (dernVerbes.length > 2) dernVerbes.shift(); } if (c.x) { formeDe[c.x.id] = c.t; recentes.push(c.x.id); if (recentes.length > 12) recentes.shift(); } return c; };
const notion = c => c.t === 'annonce' ? { id: '', k: 'Test de départ', t: 'Test de départ', ch: '', pal: PAL[4] } : c.t === 'info' ? { id: '', k: c.i.t, t: c.i.t, ch: '', pal: PAL[c.i.pal || 0] } : c.m || c.x.n;
const pose = () => { const c = suivante(), m = notion(c), e = document.createElement('section'); e.className = 'carte ' + c.t; e.c = c; e.style.setProperty('--bg', m.pal[0]); e.style.setProperty('--sol', m.pal[1]); TYPES[c.t](e, c); fil.append(e); vue.observe(e); if (!m.id) return; if (!c.test && sorte(m) === 'an') theme(m); else { prends(m.id).catch(() => {}); if (/^(fiche|exemple)$/.test(c.t)) prends(voixF(m)).catch(() => {}); if (c.t === 'verbe' || c.t === 'formes3') prends('formes' + (Math.floor((m.verbe.rang - 1) / 40) + 1)).catch(() => {}); } };

// Retire la carte déjà prête, sans rien perdre de ce qu'elle portait : question du test, règle, erreur à revoir.
const retire = () => { while (active && active.nextElementSibling) { const z = active.nextElementSibling, c = z.c; if (c.test) { test.l.unshift(c.x.id); test.i--; } else if (/^(rule|fiche)$/.test(c.t)) { if (c.re) forces.push({ c }); rouge = rouge.filter(i => i !== c.m.id); neufs = neufs.filter(q => q.x.n !== c.m); } else if (c.x && c.cat) retours.push({ x: c.x, a: n + 2, s: 1 }); else if (c.t === 'info') forces.push({ info: c.i }); vue.unobserve(z); z.remove(); } };

// ---- la journée est complète quand tous les mots du jour ont été vus et utilisés
const connu = m => { const d = jour(); S.wd[d] = (S.wd[d] || []).filter(i => i !== m.id); S.w[m.id] = [4, Date.now() + LV[4] * J * .8, 1, 1, Date.now()]; S.wk = [...(S.wk || []), m.id]; save(); };
const quotaMots = () => Math.min(S.o.mots, VO.filter(m => !S.w[m.id]).length + (S.wd[jour()] || []).length);
const jourComplet = (d = jour()) => { const l = S.wd[d] || [], u = S.wu[d] || []; return l.length > 0 && l.length >= (d === jour() ? quotaMots() : 1) && l.every(i => u.includes(i)); };
let ditComplet = ''; const journee = () => { if (ditComplet === jour() || !jourComplet()) return; ditComplet = jour(); S.jc = S.jc || []; if (S.jc.includes(jour())) return; S.jc.push(jour()); save(); mot(`<b>Journée complète.</b> Tes ${S.wd[jour()].length} mots du jour ont tous été vus et utilisés.`, 6000); };

// ---- cycle de vie : une carte s'anime seulement quand elle est à l'écran
const vue = new IntersectionObserver(l => l.forEach(q => { const e = q.target; if (q.intersectionRatio > .6 && active !== e) { const av = active; chut(); fermeBulle(); av && av.classList.remove('la'); av && av.sort && av.sort(); active = e; e.classList.add('la'); e.t0 = e.t0 || performance.now(); const aide = e.c.x && e.c.x.o !== undefined || e.c.m && /^(fo|vb)$/.test(e.c.m.ch); $('#aide').classList.toggle('vif', !!aide);
  if (av && !av.fait && av.c.x && !av.passe && !av.c.test && av.compareDocumentPosition(e) & 4) { av.passe = 1; if (!retours.some(r => r.x === av.c.x)) retours.push({ x: av.c.x, a: n + 6 }); } e.entre && e.entre(); if (!e.nextElementSibling && !((e.c.fin || e.c.att) && !e.fait && !e.su)) pose(); repere(); montreFetes();
  // on vide les cartes lointaines pour rester léger
  const k = [...fil.children], i = k.indexOf(e); if (i > 10 && !k[i - 10].vide) { const z = k[i - 10]; z.vide = 1; z.className = 'carte passee'; z.innerHTML = `<p>${esc(notion(z.c).k)}</p>`; z.entre = z.sort = z.fige = z.reprend = null; } } }), { root: fil, threshold: [.61] });
document.addEventListener('visibilitychange', () => { if (document.hidden) { chut(); save(); } }); addEventListener('pagehide', save);
