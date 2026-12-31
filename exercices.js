// Les formes du verbe et le vocabulaire : consignes, explications d'erreur et exercices.
// ---- mots simples pour chaque forme
const FN = { 1: 'la forme de base', 2: 'le passé terminé (prétérit), la 2e forme', 3: 'la 3e forme (participe passé)' }, FC = { 1: '1re forme', 2: '2e forme', 3: '3e forme' };
const angl = s => `<b lang="en">${esc(s)}</b>`, pointe = x => `<span class="ix" lang="en">${esc({ '’ve': 'have (’ve)', '’s': 'has (’s)', '’ll': 'will (’ll)', '’d': 'had (’d)' }[x.ix] || x.ix)}</span>`;
const quiz = x => { const v = VERBE[x.vb]; return v ? v.f[0] : null; }; // le verbe à mettre à la bonne forme
// la forme fautive en -ed, comme si le verbe était régulier
const enEd = b => b + (/e$/.test(b) ? 'd' : /^(put|cut|hit|let|set|shut|quit|split|bet|upset|shed|bid|get|run|sit|win|swim|dig|spin|begin|forget)$/.test(b) ? b.slice(-1) + 'ed' : 'ed');
const troisS = x => x.o === 1 && x.vb && x.a !== VERBE[x.vb].f[0] || x.o === 1 && x.w.some(w => w[1] === 'S');
// La consigne nomme la forme attendue et l'indice à regarder.
const consigne = x => { if (x.o === undefined) return ''; if (x.cs) return `<p class="cons">${tx(esc(x.cs))}. Regarde ${pointe(x)}</p>`;
  const v = quiz(x); return `<p class="cons">${tx(`Il faut ${FN[x.o]}${v ? ' de ' : ''}`)}${v ? angl(v) : ''}. Regarde ${pointe(x)}</p>`; };
// Pourquoi cette forme : l'indice, puis la règle.
const raisonForme = x => { const i = pointe(x), a = angl(x.a), m = x.ix.toLowerCase(); if (!x.o) return `${i} : on dit ${a}.`;
  if (x.o === 2) return `${i} : le moment est fini. Donc le passé terminé (prétérit) : ${a}.`;
  if (x.o === 3) return /^(was|be|been|are|is|were)$/.test(m) ? `${i} juste avant : après be, la 3e forme dit ce qu’on a fait à la chose, ou dans quel état elle est : ${a}.` : `${i} juste avant${m === '’s' ? ', pour has' : ''} : après have, has ou had, il faut la 3e forme (participe passé) : ${a}.`;
  if (/^(did|didn’t)$/.test(m)) return `${i} porte déjà le passé. Le verbe revient à la forme de base : ${a}.`;
  if (/^(do|don’t|does|doesn’t)$/.test(m)) return `${i} fait déjà le travail. Le verbe reste à la forme de base : ${a}.`;
  if (m === 'to') return `Ici, ${i} annonce un verbe : la forme de base : ${a}.`;
  if (x.ix === 'Never') return `Un conseil ou un ordre : la forme de base, toute seule : ${a}.`;
  if (/^(let|made)( |$)/.test(m)) return `Après ${i}, la forme de base, sans to : ${a}.`;
  if (m === 'let’s') return `Après ${i}, la forme de base : ${a}.`;
  if (/^(will|’ll|won’t|can|can’t|could|couldn’t|must|mustn’t|should|shouldn’t|may|might|would|wouldn’t)$/.test(m)) return `Après ${i}, la forme de base, sans to : ${a}.`;
  if (m === 'please') return `C’est une demande : la forme de base, toute seule : ${a}.`;
  if (x.vb === 'be') return `${i} : au présent, be devient ${a}.`;
  if (troisS(x)) return `C’est vrai d’habitude : le présent. Un seul ${i}, comme he ou she : on ajoute un -s : ${a}.`;
  return `${i} : c’est vrai ou habituel. Donc le présent, avec la forme de base : ${a}.`; };
const duVerbe = (mot, sauf) => VERBES.find(v => v[0] !== sauf && v.slice(1, 4).includes(mot));
// Après une erreur : ce qui a été mis, pourquoi c'est faux, puis l'indice raté.
const raison = (x, w) => { if (w[3]) return esc(w[3]); if (x.n.e[w[1]]) return `Tu as mis ${angl(w[0])}. ${esc(x.n.e[w[1]])}`;
  const m = angl(w[0]), v = quiz(x), b = angl(v || x.a); let p;
  switch (w[1]) {
    case 'b': p = `${m} est la forme de base. Elle sert au présent, ou après did, will, can, to.`; break;
    case 'p': p = `${m} est la 2e forme. Elle s’emploie toute seule, jamais après ${/^(have|has|had|haven|hasn|’ve)/.test(x.ix) ? 'have' : 'un petit mot comme ' + esc(x.ix)}.`; break;
    case 't': p = `${m} est la 3e forme. Pour raconter le passé, elle suit have, has ou had. Après be, elle décrit un état ou un passif. Ici, il n’y a ni l’un ni l’autre.`; break;
    case 'd': p = `${m} n’existe pas : ${b} est irrégulier, il ne prend pas -ed.`; break;
    case 's': p = `${m} a un -s de trop : il ne va qu’avec he, she ou it, au présent.`; break;
    case 'S': p = `${m} : il manque le -s. Au présent, avec he, she ou it, le verbe change.`; break;
    case 'i': p = `${m} : ici, la forme en -ing demanderait be juste avant.`; break;
    case 'o': p = `${m} : pas de to après ${esc(x.ix)}.`; break;
    case 'h': p = `${m} : le français dit « j’ai… », mais l’anglais refuse have quand on dit quand c’était.`; break;
    case 'a': p = `${m} ne va pas avec ce sujet. Was : I, he, she, it. Were : you, we, they.`; break;
    case 'a2': p = `${m} ne va pas avec ce sujet. Au présent : I am, he is, they are.`; break;
    case 'n': p = `${m} est au présent, mais ce moment est passé.`; break;
    case 'm': p = `${m} est déjà conjugué. Ici, il faut ${angl('be')}, sans le changer.`; break;
    case 'q': p = `${angl('be')} ne s’emploie pas seul après le sujet.`; break;
    case 'l': p = `${m} vient d’un autre verbe, lie, « mentir », qui est régulier. Être allongé, c’est lie, lay, lain.`; break;
    case 'c': if (/^raise/.test(w[0])) { p = `${m} vient de ${angl('raise')} : quelqu’un augmente ou lève quelque chose. Ici, ça monte tout seul : ${angl('rise')}.`; break; } { const z = duVerbe(w[0], v); p = z ? `${m} vient de ${angl(z[0])} (${esc(z[4])}). Ici, le verbe est ${b}${v ? ` (${esc(VERBE[v].tr)})` : ''}.` : `${m} n’est pas une forme de ${b}.`; break; }
    default: p = `Tu as mis ${m}.`;
  } return `${p}<br>${raisonForme(x)}`; };
const RAISON_NQ = { dp: 'Didn’t et did portent déjà le passé. Le verbe revient à la forme de base.', ds: 'Après did et didn’t, la forme de base, sans -s.', no: 'Not tout seul ne suffit pas : la négation se fait avec didn’t.', inv: 'La question au passé commence par did. On n’échange pas le verbe et le sujet.', be: 'Be se débrouille tout seul : wasn’t, was he… ? Jamais avec did.' };

const VITE = 15000; // un verbe est su quand ses trois formes viennent en moins de 15 secondes
// ---- état d'un verbe : par forme, les six derniers résultats (1 juste, 0 faux, c confondu avec une autre forme)
const etatV = id => S.v[id] || (S.v[id] = { h: ['', '', ''], c: 0, j: [] });
const noteForme = (id, f, ok, code) => { if (!VERBE[id] || !f) return; const v = etatV(id); v.h[f - 1] = (v.h[f - 1] + (ok ? '1' : /^[pbtc]$/.test(code || '') ? 'c' : '0')).slice(-6); v.c++; };
const etatForme = (id, i) => { const h = S.v[id] && S.v[id].h[i]; return !h ? '' : h.slice(-1) === 'c' ? 'conf' : /11$/.test(h) && !/[0c]/.test(h.slice(-3)) ? 'sue' : 'rev'; };
const acquisV = id => S.v[id] && S.v[id].j.length >= 3;
// compte du jour : réponses, premières rencontres, réussies du premier coup, vitesse
const compte = (ok, premier) => { const j = S.j[jour()] = S.j[jour()] || [0, 0, 0]; j[0]++; if (premier) { j[1]++; if (ok) j[2]++; } recents.push(ok ? 1 : 0); if (recents.length > 30) recents.shift(); };
let recents = []; const taux = () => recents.length < 10 ? .8 : recents.reduce((a, b) => a + b, 0) / recents.length;
const vitesse = ms => { if (ms < 300 || ms > 6e4) return; const d = jour(); if (S.tpj !== d) { S.tpj = d; S.tpl = []; } S.tpl.push(Math.round(ms / 100)); if (S.tpl.length > 80) S.tpl.shift(); const l = [...S.tpl].sort((a, b) => a - b); S.tp[d] = l[l.length >> 1] / 10; };

// ---- vocabulaire : le mot revient le lendemain, puis à 3, 7 et 16 jours
const gradeMot = (id, ok, seul) => { const t = Date.now(), o = S.w[id]; const d = jour(); (S.wu[d] = S.wu[d] || []).includes(id) || S.wu[d].push(id);
  if (o && ok && o[1] > t) S.w[id] = [o[0], o[1], o[2] + 1, o[3] + 1, t]; else { const l = !o ? 1 : ok ? Math.min(5, o[0] + 1) : Math.max(0, Math.min(1, o[0] - 1)), p = o || [0, 0, 0, 0, 0]; S.w[id] = [l, t + LV[l] * J * .8, p[2] + 1, p[3] + (ok ? 1 : 0), t]; }
  if (ok && seul) { const l = S.wj[id] = S.wj[id] || []; if (!l.includes(d)) l.push(d); } };
const acquisM = id => (S.wj[id] || []).length >= 3;

// ---- le jugement d'une réponse
const semblables = x => { const l = shuf([...FO, ...VB].filter(m => apprise(m)).flatMap(m => m.x).filter(y => libre(y) && y !== x && y.o === x.o && y.o && y.vb !== x.vb && !recentes.includes(y.id) && !retours.some(r => r.x === y))), o = []; for (const y of l) if (!o.some(z => (z.vb || z.a) === (y.vb || y.a))) { o.push(y); if (o.length === 2) break; } return o; };
const juge = (c, x, ok, w, seul) => { if (c.test) return noteTest(c, x, ok, w); const m = x.n, so = sorte(m), premier = !S.i[x.id];
  compte(ok, premier && !c.declare); if (!premier) S.rv[jour()] = (S.rv[jour()] || 0) + 1; if (!ok && w) mistake(x, w[1]);
  if (x.vb) noteForme(x.vb, x.o, ok, w && w[1]); S.h[m.id] = ((S.h[m.id] || '') + (ok ? 1 : 0)).slice(-20);
  if (so === 'vo') gradeMot(m.id, ok, seul);
  if (!c.re) grade(x, ok); else if (!ok) { const o = S.i[x.id]; if (o) S.i[x.id] = [0, Date.now() + LV[0] * J * .8, o[2] + 1, o[3], Date.now()]; }
  noteSolide(m); save(); if (ok) { revus.add(m.id); } else if (x.o) { semblables(x).forEach((y, i) => retours.push({ x: y, a: n + 3 + i * 4, s: 1 })); } else if (!retours.some(r => r.x === x)) retours.push({ x, a: n + 3 });
  journee(); };
const note = (e, ok, w, x = e.c.x, seul) => { if (e.fait) return; e.fait = 1; e.classList.add('repondu'); if (e.t0 && e.c.t !== 'rule') vitesse(performance.now() - e.t0); vib(ok ? 18 : [35, 45, 35]); if (x) juge(e.c, x, ok, w, seul); };

// ---- clavier dans la carte : pas de correcteur ni de suggestion, qui donneraient la réponse
const clavier = (box, cb, lon = 14) => { let t = ''; box.innerHTML = `<div class="saisie" lang="en" aria-live="polite"><span></span><i></i></div><div class="clav">${['azertyuiop', 'qsdfghjklm', '’wxcvbn⌫'].map(l => `<div>${[...l].map(k => `<button data-k="${k}"${k === '⌫' ? ' class="eff" aria-label="Effacer"' : ''}>${k}</button>`).join('')}</div>`).join('')}<div><button data-k=" " class="esp">espace</button><button data-k="ok" class="okk">Valider</button></div></div>`;
  const s = $('.saisie span', box), maj = () => { s.textContent = t; }; box.tape = k => { if (box.clos) return; if (k === 'ok') { if (t.trim()) { box.clos = 1; cb(t.trim()); } return; } if (k === '⌫') t = t.slice(0, -1); else if (t.length < lon) t += k; maj(); };
  box.onpointerdown = v => { const b = v.target.closest('[data-k]'); if (b) { v.preventDefault(); vib(5); box.tape(b.dataset.k); } }; };
// Formes correctes elles aussi, en plus de celle que l'appli fait apprendre : [2e forme, 3e forme]
const AUSSI = { learn: 'learned', burn: 'burned', dream: 'dreamed', lean: 'leaned', leap: 'leaped', kneel: 'kneeled', smell: 'smelled', spell: 'spelled', spill: 'spilled', spoil: 'spoiled', light: 'lighted', speed: 'speeded', quit: 'quitted', broadcast: 'broadcasted', spit: 'spit', shine: 'shined', bet: 'betted',
  get: ['', 'gotten'], show: ['', 'showed'], prove: ['', 'proved'], sew: ['', 'sewed'], sow: ['', 'sowed'], swell: ['', 'swelled'], forget: ['', 'forgot'], hide: ['', 'hid'], beat: ['', 'beat'], bite: ['', 'bit'], tread: ['', 'trod'], shrink: ['shrunk', ''], spring: ['sprung', ''], stink: ['stunk', ''], sink: ['sunk', ''] };
const aussi = (vb, o, t) => { const v = AUSSI[vb]; return o > 1 && v && pareil((typeof v === 'string' ? v : v[o - 2]) || '\n', t); };
const pareil = (a, b) => a.toLowerCase().replace(/['’]/g, '') === b.toLowerCase().replace(/['’]/g, '');
// quelle erreur a-t-on écrite ? sert à expliquer
const devineCode = (x, t) => { const v = VERBE[x.vb]; if (!v) return [t, 'x']; const i = v.f.findIndex(f => f.split(', ').some(z => pareil(z, t))); if (i >= 0 && i + 1 !== x.o) return [t, 'bpt'[i]]; if (/ed$/.test(t)) return [t, 'd']; if (/ing$/.test(t)) return [t, 'i']; if (duVerbe(t, x.vb)) return [t, 'c']; if (x.o === 1 && pareil(t + 's', x.a)) return [t, 'S']; return [t, 'y']; };
const forma = v => v.f.map((f, i) => `<span lang="en" data-f="${i}">${esc(f)}<small lang="fr">${['aujourd’hui', 'hier', 'avec have ou be'][i]}</small></span>`).join('');
const etiq = t => `<small class="etq">${t}</small>`;
const teteV = (c, t) => `<div class="art vit"><div class="nom">${esc(titre(c))}${etiq(t)}</div>${dessine((c.x && scn(c.x)) || c.m.im, 'var(--sol)')}</div>`;
const ecouteB = '<button class="hp"><svg width="20" height="22" viewBox="0 0 20 22"><path d="M3 2l15 9L3 20Z" fill="#fff"/></svg>Écouter</button>';
const boutonsF = (f, dis) => f.map((z, i) => `<button class="op" data-i="${i + 1}"><b lang="${dis ? 'en' : 'fr'}">${esc(z)}</b></button>`).join('');

Object.assign(TYPES, {
  // présentation d'un verbe : dessin, sens, trois formes, trois exemples
  verbe(e, c) { const v = c.m.verbe, x = c.m.x.slice(0, 3); e.innerHTML = `<div class="art vit"><div class="nom">${esc(v.tr[0].toUpperCase() + v.tr.slice(1))}${etiq('Nouveau verbe')}</div>${dessine(c.m.im, 'var(--sol)')}</div><div class="bas"><div class="form trois gros">${forma(v)}</div>${v.note ? `<p class="fr">${tx(esc(v.note))}</p>` : ''}<div class="exs">${x.map((y, i) => `<button data-i="${i}"><span lang="en">${html(y)}</span><small>${esc(y.f)}</small></button>`).join('')}</div>${FLECHE}</div>`;
    const lit = () => parle('formes' + (Math.floor((v.rang - 1) / 40) + 1), v.id, e); $('.form', e).onclick = lit; $('.exs', e).onclick = z => { const b = z.target.closest('button'); if (b) dis(x[b.dataset.i], e); };
    e.entre = () => { if (S.n[c.m.id] === undefined) { S.n[c.m.id] = Date.now(); etatV(v.id); appris.add(c.m.id); save(); } e.fait = 1; lit(); }; },
  // 1. reconnaître la forme
  reco(e, c) { const x = c.x, f = formesDe(x); e.innerHTML = `${teteV(c, 'Reconnaître la forme')}<div class="bas"><p class="cons">Quelle forme est ${angl(x.a)} ? Regarde ${pointe(x)}</p><p class="en" lang="en">${html(x)}</p><p class="fr">${esc(x.f)}</p><div class="ch tri"><button class="op" data-i="1">1re forme<small>présent, ou après did, will, to</small></button><button class="op" data-i="2">2e forme<small>passé terminé</small></button><button class="op" data-i="3">3e forme<small>après have ou be</small></button></div></div>`;
    $('.ch', e).onclick = z => { const b = z.target.closest('.op'); if (!b || e.fait) return; const i = +b.dataset.i, ok = i === x.o; $$('.op', e).forEach(o => { o.disabled = true; o.classList.add(+o.dataset.i === x.o ? 'bon' : o === b ? 'faux' : 'x'); }); note(e, ok, ok ? null : [f ? f[i - 1] : x.a, 'bpt'[i - 1]]); dis(x, e); $('.cons', e).remove(); $('.bas', e).insertAdjacentHTML('beforeend', pourquoi(ok, raisonForme(x))); }; },
  // 2. choisir entre les trois formes
  trois(e, c) { const x = c.x, f = formesDe(x).map(z => z.split(', ')[0]), j = f.indexOf(x.a) < 0 ? null : x.a; e.innerHTML = `${teteV(c, 'Choisir entre les trois formes')}<div class="bas">${consigne(x)}<p class="en" lang="en">${esc(x.e).replace('___', '<u>&nbsp;</u>')}</p><p class="fr">${esc(x.f)}</p><div class="ch tri">${boutonsF(f, 1)}</div></div>`;
    $('.ch', e).onclick = z => { const b = z.target.closest('.op'); if (!b || e.fait) return; const m = f[b.dataset.i - 1], ok = m === x.a; $$('.op', e).forEach(o => { o.disabled = true; o.classList.add(f[o.dataset.i - 1] === x.a ? 'bon' : o === b ? 'faux' : 'x'); }); const w = ok ? null : [m, 'bpt'[b.dataset.i - 1]]; $('.en', e).innerHTML = html(x); note(e, ok, w); dis(x, e); $('.cons', e).remove(); $('.bas', e).insertAdjacentHTML('beforeend', pourquoi(ok, ok ? raisonForme(x) : raison(x, w))); }; },
  // 5. transformer : aujourd'hui, hier, avec have ou be
  transfo(e, c) { const v = c.m.verbe, T = c.m.tr[c.i || 0], f = v.f.map(z => z.split(', ')); let pas = 1, tout = true; const lib = ['Aujourd’hui', 'Hier', 'Avec have'];
    e.innerHTML = `${teteV(c, 'Transformer la phrase')}<div class="bas"><div class="trans">${T.map((t, i) => `<div class="${i ? 'att' : ''}"><small>${lib[i]}</small><p lang="en">${i ? esc(t.e).replace('___', '<u>&nbsp;</u>') : esc(t.e).replace('___', `<mark>${esc(t.a)}</mark>`)}</p></div>`).join('')}</div><p class="cons"></p><div class="ch tri"></div></div>`;
    const L = $$('.trans>div', e), C = $('.ch', e), tour = () => { L[pas].classList.remove('att'); $('.cons', e).innerHTML = tx(pas === 1 ? 'Mets la phrase au passé terminé (prétérit) : la 2e forme.' : 'Maintenant avec have ou has : la 3e forme.'); const l = [T[pas].a, ...f.filter(q => !q.includes(T[pas].a)).map(q => q[0]), enEd(v.f[0]), v.f[0] + 's']; C.innerHTML = boutonsF(shuf([...new Set(l)].slice(0, 3)), 1); };
    C.onclick = z => { const b = z.target.closest('.op'); if (!b || C.clos) return; C.clos = 1; const t = T[pas], m = $('b', b).textContent, ok = m === t.a, k = pas; tout = tout && ok; noteForme(v.id, k + 1, ok, f.findIndex((q, i) => i !== k && q.includes(m)) >= 0 ? 'c' : 'd'); if (!ok) { const cd = f[0].includes(m) ? 'b' : f[2].includes(m) ? 't' : f[1].includes(m) ? 'p' : 'd', q = 'fo.' + cd, s = S.e[q] || [0, 0, 0]; S.e[q] = [Math.min(6, s[0] + 1), Date.now(), s[2]]; }
      $('p', L[k]).innerHTML = esc(t.e).replace('___', `<mark class="${ok ? '' : 'non'}">${esc(t.a)}</mark>`); parle(c.m.id, 't' + (c.i || 0) + k, e); vib(ok ? 18 : [35, 45, 35]); $$('.op', C).forEach(o => { o.disabled = true; const q = $('b', o).textContent; o.classList.add(q === t.a ? 'bon' : o === b ? 'faux' : 'x'); });
      if (pas === 1) { pas = 2; setTimeout(() => { if (!e.isConnected) return; C.clos = 0; tour(); }, ok ? 1100 : 2200); } else { C.innerHTML = ''; $('.cons', e).remove(); compte(tout); save(); note(e, tout, null, null); $('.bas', e).insertAdjacentHTML('beforeend', pourquoi(tout, `${tx('Hier : la 2e forme')}, ${angl(T[1].a)}. ${tx('Avec have : la 3e forme')}, ${angl(T[2].a)}.${f[1][0] === f[2][0] ? ' Pour ce verbe, elles sont pareilles.' : ''}`)); } }; tour(); },
  // 6. négation, puis question
  nega(e, c) { const x = c.x; let pas = 0, tout = true; const bl = [x.ng, x.qu], q = ['Dis le contraire : passe à la négation.', 'Maintenant, pose la question.'];
    e.innerHTML = `${teteV(c, 'Négation et question')}<div class="bas"><p class="en petit" lang="en">${html(x)}</p><p class="fr">${esc(x.f)}</p><p class="cons">${tx(q[0])}</p><div class="ch"></div></div>`; const C = $('.ch', e);
    const tour = () => { C.clos = 0; $$('.pq', e).forEach(z => z.remove()); $('.cons', e).innerHTML = tx(q[pas]); const [bon, ...fx] = bl[pas]; choix(C, bon, fx.map(([t, k]) => [t, k]), (ok, w) => { tout = tout && ok; vib(ok ? 18 : [35, 45, 35]); parle(x.n.id, (pas ? 'i' : 'n') + x.k, e); noteForme(x.vb, 1, ok, w && w[1] === 'dp' ? 'p' : '0'); const exp = ok ? '' : `<p>${tx(RAISON_NQ[w[1]])}</p>`;
      if (!pas) { pas = 1; $('.bas', e).insertAdjacentHTML('beforeend', `<div class="pq"><b class="${ok ? 'g' : 'r'}">${ok ? 'Exact' : 'Pas tout à fait'}</b>${exp}</div>`); setTimeout(() => e.isConnected && tour(), ok ? 1500 : 3800); } else { $('.cons', e).remove(); compte(tout); save(); note(e, tout, null, null); $('.bas', e).insertAdjacentHTML('beforeend', pourquoi(tout, ok ? (x.vb === 'be' ? 'Avec be, pas besoin de did.' : 'Did porte le passé, le verbe revient à la forme de base.') : RAISON_NQ[w[1]])); } }); }; tour(); },
  // 7. écouter et reconnaître la forme
  ecoute(e, c) { const x = c.x, f = formesDe(x), id = new Set(f).size < 3; e.innerHTML = `${teteV(c, 'Écouter et reconnaître')}<div class="bas">${ecouteB}<p class="cons">${id ? `Tu entends ${angl(x.a)}. À quelle forme ? Écoute ce qui l’entoure.` : 'Quelle forme du verbe entends-tu ?'}</p><div class="ch tri">${[1, 2, 3].map(i => `<button class="op" data-i="${i}">${id ? '' : `<b lang="en">${esc(f[i - 1])}</b>`}<small>${FC[i]}</small></button>`).join('')}</div></div>`;
    $('.hp', e).onclick = () => dis(x, e); $('.ch', e).onclick = z => { const b = z.target.closest('.op'); if (!b || e.fait) return; const i = +b.dataset.i, ok = i === x.o; $$('.op', e).forEach(o => { o.disabled = true; o.classList.add(+o.dataset.i === x.o ? 'bon' : o === b ? 'faux' : 'x'); }); note(e, ok, ok ? null : [f[i - 1], 'bpt'[i - 1]]); $('.cons', e).remove(); $('.hp', e).insertAdjacentHTML('afterend', `<p class="en petit" lang="en">${html(x)}</p>${trad(x)}`); if (!ok) dis(x, e); $('.bas', e).insertAdjacentHTML('beforeend', pourquoi(ok, raisonForme(x))); }; e.entre = () => { if (!e.fait) dis(x, e); }; },
  // 8. écrire de mémoire
  ecrit(e, c) { const x = c.x, vo = sorte(x.n) === 'vo', v = quiz(x); e.innerHTML = `${teteV(c, 'Écrire de mémoire')}<div class="bas">${x.o !== undefined ? consigne(x) : ''}<p class="en petit" lang="en">${esc(x.e).replace('___', '<u>&nbsp;</u>')}</p><p class="fr">${esc(x.f)}</p><div class="zone"></div></div>`; const Z = $('.zone', e);
    clavier(Z, t => { const autre = aussi(x.vb || (duVerbe(x.a) || [])[0], x.o, t), ok = autre || pareil(t, x.a), w = ok ? null : x.o !== undefined ? devineCode(x, t) : [t, 'x']; $('.en', e).innerHTML = html(x); Z.remove(); $('.cons', e)?.remove(); note(e, ok, w && w[1] !== 'y' && w[1] !== 'x' ? w : null, x, true); dis(x, e); $('.bas', e).insertAdjacentHTML('beforeend', pourquoi(ok, autre ? `${angl(t)} est accepté aussi, selon le pays et le registre. La forme à retenir, la plus courante en anglais britannique : ${angl(x.a)}.` : ok ? retiens(x) : x.o === undefined ? `Tu as écrit ${angl(t)}. Il fallait ${angl(x.a)}. ${retiens(x)}` : w[1] === 'y' ? `Tu as écrit ${angl(t)}.<br>${raisonForme(x)}` : raison(x, w))); }, Math.max(12, x.a.length + 3)); e.touche = k => Z.tape && Z.tape(k); },
  // 9. traduire à voix haute, puis comparer
  oral(e, c) { const x = c.x; e.innerHTML = `${teteV(c, 'Traduire à voix haute')}<div class="bas"><p class="cons">Dis cette phrase en anglais, à voix haute.</p><p class="en" lang="fr">${esc(x.f)}</p>${x.o && quiz(x) ? `<p class="cons">${tx(`Il faut ${FN[x.o]} de `)}${angl(quiz(x))}.</p>` : ''}<button class="grand">Comparer avec la voix</button></div>`;
    $('.grand', e).onclick = () => { dis(x, e); $('.grand', e).remove(); $$('.cons', e).forEach(z => z.remove()); $('.en', e).outerHTML = `<p class="en" lang="en">${html(x)}</p><p class="fr">${esc(x.f)}</p>`; $('.bas', e).insertAdjacentHTML('beforeend', `${ecouteB}<div class="duo"><button class="op" data-r="0">Pas encore</button><button class="op" data-r="1">J’avais bon</button></div>`); $('.hp', e).onclick = () => dis(x, e);
      $('.duo', e).onclick = z => { const b = z.target.closest('.op'); if (!b || e.fait) return; const ok = b.dataset.r === '1'; c.declare = 1; e.t0 = 0; $('.duo', e).remove(); note(e, ok, null, x, !court(x)); $('.bas', e).insertAdjacentHTML('beforeend', `<div class="pq"><b class="${ok ? 'g' : 'r'}">${ok ? 'Bien' : 'On la reverra'}</b><p>${tx(retiens(x))}</p></div>${FLECHE}`); }; }; },
  // les trois formes sans aide : le critère pour dire qu'un verbe est acquis
  formes3(e, c) { const v = c.m.verbe, cible = v.f[1] === v.f[2] ? 1 : 1 + (Math.random() * 2 | 0); let t0 = 0; e.innerHTML = `${teteV(c, 'Les trois formes, sans aide').replace(esc(titre(c)), esc(v.tr[0].toUpperCase() + v.tr.slice(1)))}<div class="bas"><p class="q">Dis les trois formes de ${angl(v.f[0])} à voix haute, puis touche le bouton.</p><button class="grand">C’est dit</button><p class="fr">Objectif : moins de 15 secondes, trois jours différents.</p></div>`;
    e.entre = () => { t0 = t0 || performance.now(); }; $('.grand', e).onclick = () => { const ms = performance.now() - t0; $('.bas', e).innerHTML = `<p class="cons">${tx(`Pour vérifier, écris la ${FC[cible + 1]}`)}, ${cible === 1 ? 'celle de hier' : 'celle qui suit have'}.</p><div class="zone"></div>`; const Z = $('.zone', e);
      clavier(Z, t => { const ok = v.f[cible].split(', ').some(z => pareil(z, t)) || aussi(v.id, cible + 1, t), vite = ms < VITE, d = jour(), s = etatV(v.id); noteForme(v.id, cible + 1, ok, 'c'); if (ok && vite && !s.j.includes(d)) s.j.push(d); s.t3 = d; compte(ok); save(); e.t0 = 0; note(e, ok, null, null); if (acquisV(v.id) && s.j[s.j.length - 1] === d && !s.dit) { s.dit = 1; mot(`<b>${esc(v.f.join(', '))}.</b> ${S.nom ? esc(S.nom) + ', ce' : 'Ce'} verbe est acquis.`); }
        $('.bas', e).innerHTML = `<div class="form trois gros">${forma(v)}</div>` + pourquoi(ok, ok ? `${(ms / 1000).toFixed(1).replace('.', ',')} s. ${vite ? `Jour ${Math.min(3, s.j.length)} sur 3.` : 'Encore un peu lent : vise moins de 15 secondes.'}` : `Tu as écrit ${angl(t)}. Il fallait ${angl(v.f[cible])}.`); parle('formes' + (Math.floor((v.rang - 1) / 40) + 1), v.id, e); }); e.touche = k => Z.tape(k); }; },
  // 10. défi rapide : 10 formes en 30 secondes, sur 10 verbes
  defi(e, c) { const l = c.vs.map(id => VERBE[id]), Q = l.map(v => { const f = v.f.map(z => z.split(', ')[0]), i = 1 + (Math.random() * 2 | 0), o = [...new Set(f)]; const reg = enEd(f[0]); if (o.length < 3) o.push(reg); if (o.length < 3) o.push(f[0] + 's'); return { v, i, a: f[i], o: shuf(o) }; }); let k = 0, bon = 0, fin = false, tm, t0; const rates = [];
    e.innerHTML = `<div class="art vit"><div class="nom">Défi rapide${etiq('10 formes en 30 secondes')}</div>${dessine('max.gloves clock(NOW) nora.run', 'var(--sol)')}</div><div class="bas"><p class="q">Dix verbes différents. Touche la bonne forme, sans réfléchir.</p><button class="grand">Partir</button></div>`;
    const montre = () => { const q = Q[k]; $('.dq', e).innerHTML = `<small>${k + 1} sur 10</small><p><b lang="en">${esc(q.v.f[0])}</b> <span>${q.i === 1 ? 'hier' : 'avec have ou be'}</span></p>`; $('.ch', e).innerHTML = q.o.map(z => `<button class="op" lang="en">${esc(z)}</button>`).join(''); };
    const stop = () => { if (fin) return; fin = true; clearTimeout(tm); const s = Math.min(30, (performance.now() - t0) / 1000); e.t0 = 0; compte(bon >= 8); S.def = [...(S.def || []), [jour(), bon, Math.round(s)]].slice(-30); save(); note(e, bon >= 8, null, null); $('.bas', e).innerHTML = `<div class="score"><b>${bon} sur 10</b><span>en ${Math.round(s)} s</span></div>${rates.length ? `<div class="rates">${rates.map(q => `<span lang="en">${esc(q.v.f.join(', '))}</span>`).join('')}</div>` : '<p class="fr">Sans faute.</p>'}${FLECHE}`; };
    $('.grand', e).onclick = () => { t0 = performance.now(); $('.bas', e).innerHTML = '<div class="chrono trente"><i></i></div><div class="dq"></div><div class="ch tri"></div>'; void e.offsetWidth; $('.chrono', e).classList.add('va'); tm = setTimeout(stop, 30000); montre(); $('.ch', e).onclick = z => { const b = z.target.closest('.op'); if (!b || fin || b.disabled) return; const q = Q[k], ok = b.textContent === q.a; $$('.op', e).forEach(o => { o.disabled = true; if (o.textContent === q.a) o.classList.add('bon'); }); if (ok) bon++; else { b.classList.add('faux'); rates.push(q); } vib(ok ? 12 : [30, 30, 30]); noteForme(q.v.id, q.i + 1, ok, q.v.f.includes(b.textContent) ? 'c' : '0'); setTimeout(() => { if (fin) return; if (++k >= 10) stop(); else montre(); }, ok ? 180 : 650); }; }; e.sort = () => { if (t0 && !fin) stop(); }; },
  // vocabulaire : deviner le mot grâce à la phrase et au dessin
  devine(e, c) { const m = c.m, x = m.x[0]; e.innerHTML = `<div class="art vit"><div class="nom">${esc(m.t)}${etiq('Nouveau mot. Devine son sens.')}</div>${dessine(m.im, 'var(--sol)')}</div><div class="bas"><p class="en" lang="en">${html(x)}</p><div class="ch"></div></div>`;
    choix($('.ch', e), m.p, m.d.map(z => [z, 'x']), ok => { $$('.op', e).forEach(o => { o.lang = 'fr'; }); const d = jour(); (S.wd[d] = S.wd[d] || []).includes(m.id) || S.wd[d].push(m.id); if (S.n[m.id] === undefined) S.n[m.id] = Date.now(); S.w[m.id] = S.w[m.id] || [ok ? 1 : 0, Date.now() + J * .8, 1, ok ? 1 : 0, Date.now()]; appris.add(m.id); compte(ok); note(e, ok, null, null); save(); $('.bas', e).insertAdjacentHTML('beforeend', pourquoi(ok, m.k ? esc(m.k) : `${angl(m.t)} : ${esc(m.p)}.`, trad(x))); parle(m.id, 'm', e); if (ok) { $('.pq', e).insertAdjacentHTML('beforeend', '<button class="nsp">Je le connaissais déjà</button>'); $('.nsp', e).onclick = () => { connu(m); $('.nsp', e).outerHTML = '<p class="fr">Noté. Je vérifierai dans deux semaines, et un autre mot prend sa place.</p>'; }; } });
    e.entre = () => { if (!e.fait) dis(x, e); }; },
  // cartes d'information : présentation, installation
  info(e, c) { e.innerHTML = `<div class="art vit"><div class="nom">${esc(c.i.t)}</div>${dessine(c.i.s, 'var(--sol)')}</div><div class="bas"><p class="cap">${c.i.h}</p>${c.i.b || ''}${FLECHE}</div>`; e.entre = () => { e.fait = 1; c.i.vu && c.i.vu(); }; if (c.i.fait) c.i.fait(e); },
});
