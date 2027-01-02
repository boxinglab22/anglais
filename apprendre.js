// Apprendre avant de répondre : la fiche d'une notion, l'exemple résolu, les questions faciles, et le point de départ.
// S.fi[notion] = [jour de la fiche, bonnes réponses faciles, erreurs de suite, exemple vu] ; S.fg = notions en cours d'apprentissage, la dernière d'abord
// S.dep = réponse à « Où en es-tu ? » (d débute, b bases, m se débrouille) ; S.td = réponses du test de départ en cours
S.fi = S.fi || {}; S.fg = S.fg || [];
const ficheDe = m => FICHES[m.id], voixF = m => 'f_' + m.id, etatF = id => S.fi[id] || (S.fi[id] = [jour(), 3, 0, 1]);
const enCours = () => S.fg.length ? D[S.fg[S.fg.length - 1]] : null, nomF = m => ficheDe(m) ? ficheDe(m).n : m.t;
// une notion est connue quand son explication a été vue, ou quand le point de départ la place derrière nous
const connue = id => apprise(D[id]) || D[id].et < etape();
// ce qu'il faut avoir vu pour répondre à une phrase de verbe : did, had, be, le -s…
const besoin = x => { if (x.n.ch !== 'vb') return null; const m = (x.ix || '').toLowerCase(); if (x.o === 3) return m === 'had' || m === '’d' || m === 'hadn’t' ? 'fo11' : /^(was|were|is|are|am|be|been|being|’s been|get|got)$/.test(m) ? 'fo12' : null; if (x.o !== 1) return null;
  if (/^(did|didn’t)$/.test(m)) return /\?$/.test(x.e) ? 'fo6' : 'fo5'; if (/^(do|does)$/.test(m)) return 'pn3'; if (/^(don’t|doesn’t)$/.test(m)) return 'ba7'; if (troisS(x)) return 'pn2';
  return /^(will|’ll|won’t|can|can’t|could|couldn’t|must|mustn’t|should|shouldn’t|may|might|would|wouldn’t|to|let|let’s|please|never|made)( |$)/.test(m) ? 'fo2' : null; };
const permis = x => { const b = besoin(x); return !b || connue(b); };
// au tout début, les formes du verbe attendent l'ordre de la phrase, les pronoms, be et le présent
const SOCLE = ['ba1', 'ba2', 'ba3', 'ba6'], formesOuvertes = () => etape() > 0 || apprise(FO[0]) || SOCLE.every(i => apprise(D[i])) && !S.fg.length;

// ---- l'indice d'une phrase, et sa mise en valeur
const indiceDe = x => { const f = ficheDe(x.n), q = f && (f.q.find(z => z[0] === x.k) || f.e[0] === x.k && [0, 0, f.e[2]]); return q ? q[2] : x.ix || ''; };
const avecIndice = (x, ix, trou = '<u>&nbsp;</u>') => { const t = x.e, b = t.indexOf('___'), l = [...t.matchAll(new RegExp('(?<![\\wÀ-ÿ])' + ix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\wÀ-ÿ])', 'g'))].map(m => m.index), i = l.filter(z => z < b).pop() ?? l[0], h = s => esc(s).replace('___', trou); return !ix || i === undefined ? h(t) : h(t.slice(0, i)) + `<span class="ind">${esc(t.slice(i, i + ix.length))}</span>` + h(t.slice(i + ix.length)); };
// après une erreur : ce qui a été mis, pourquoi c'est faux, l'indice raté
const corrige = (x, w, mis = 1) => { const f = x.o === undefined && ficheDe(x.n), ix = f ? indiceDe(x) : ''; return (mis && x.o === undefined && !w[3] ? `Tu as mis ${angl(w[0])}. ` : '') + dire(x, w) + (ix ? `<br>L’indice : <span class="ix" lang="en">${esc(ix)}</span>.` : ''); };

// ---- la fiche : trois petits écrans à balayer
const morceaux = l => `<div class="pz" lang="en">${l.map(([t, r, c]) => `<span class="c-${c}"><b>${esc(t)}</b><small lang="fr">${esc(r)}</small></span>`).join('')}</div>`;
const dessF = s => `<div class="f-d vit">${dessine(s, 'var(--sol)')}</div>`, ecouteF = k => `<button class="hp" data-k="${k}">${PLAY}Écouter</button>`;
const ficheH = m => { const f = ficheDe(m); return `<div class="f-p" tabindex="0" aria-label="Fiche en trois écrans">
  <section>${dessF(f.d[0])}<div class="f-t"><h4>De quoi on parle</h4><p class="f-g">${tx(esc(f.d[1]))}</p></div></section>
  <section>${dessF(f.m[0])}<div class="f-t"><h4>Comment ça marche</h4>${morceaux(f.m[1])}<div class="f-l"><p>${esc(f.m[2])}</p>${ecouteF('m')}</div><p class="f-c">${f.c.split(' ; ').map(z => `<span>${esc(z)}</span>`).join(' ')}</p>${f.p ? `<p>${tx(esc(f.p))}</p>` : ''}</div></section>
  <section><div class="f-t f-3"><h4>Comment la reconnaître</h4><p class="f-i"><b>L’indice</b>${tx(esc(f.i))}</p><div class="f-x"><b>L’erreur à éviter</b>${f.x[2] ? `<p>« ${esc(f.x[2])} »</p>` : ''}<p class="non" lang="en"><i>✗</i><s>${esc(f.x[0])}</s></p><p class="oui"><i>✓</i><span lang="en">${esc(f.x[1])}</span><button class="hp" data-k="x" aria-label="Écouter">${PLAY}</button></p><p>${tx(esc(f.x[3]))}</p></div></div></section></div>
  <div class="f-p f-a" hidden><section>${dessF(f.a[0])}<div class="f-t"><h4>Autrement dit</h4><p class="f-g">${tx(esc(f.a[1]))}</p>${morceaux(f.a[2])}<div class="f-l"><p>${esc(f.a[3])}</p>${ecouteF('a')}</div></div></section></div>
  <div class="f-b"><div class="f-n" aria-hidden="true"><i class="la"></i><i></i><i></i></div><div class="duo"><button class="op" data-autre>Explique autrement</button><button class="op noir" data-ok>Suite</button></div></div>`; };
const brancheFiche = (z, m, fin) => { const P_ = $('.f-p', z), A = $('.f-a', z), pts = $$('.f-n i', z), ok = $('[data-ok]', z), au = $('[data-autre]', z); let i = 0, lu = 0;
  const maj = () => { const a = !A.hidden; pts.forEach((p, k) => p.classList.toggle('la', k === i)); pts[0].parentNode.style.visibility = a ? 'hidden' : ''; ok.textContent = a || i === 2 ? 'J’ai compris' : 'Suite'; au.textContent = a ? 'Revoir la fiche' : 'Explique autrement'; };
  P_.onscroll = () => { const k = Math.round(P_.scrollLeft / P_.clientWidth); if (k === i || A.hidden === false) return; i = k; maj(); if (i === 1 && !lu++) parle(voixF(m), 'm', active); };
  ok.onclick = () => { if (A.hidden && i < 2) return P_.scrollTo({ left: (i + 1) * P_.clientWidth, behavior: 'smooth' }); chut(); fin(); };
  au.onclick = () => { chut(); A.hidden = !A.hidden; P_.hidden = !A.hidden; if (A.hidden) P_.scrollLeft = i * P_.clientWidth; else parle(voixF(m), 'a', active); maj(); };
  z.addEventListener('click', v => { const b = v.target.closest('.hp[data-k]'); if (b) { if (S.m) bouleSon(); parle(voixF(m), b.dataset.k, active); } }); };
const descend = () => requestAnimationFrame(() => { const e = active && active.nextElementSibling; e && fil.scrollTo({ top: e.offsetTop, behavior: 'smooth' }); });

// ouvrir la fiche par-dessus une question, puis revenir à la même question
const ouvreFiche = m => { if (!ficheDe(m)) { geler(); feuilleN(m); feuille.addEventListener('close', () => { chut(); degeler(); }, { once: true }); return; }
  const deja = feuille.open; if (!deja) geler(); ouvreF(`<h2>${esc(nomF(m))}</h2><div class="f-dl" style="--bg:${m.pal[0]};--sol:${m.pal[1]}">${ficheH(m)}</div>`); brancheFiche($('.f-dl', feuille), m, fermeF); if (!deja) feuille.addEventListener('close', () => { chut(); degeler(); }, { once: true }); };
const boutonN = (m, t) => `<button class="nb" data-nf="${m.id}">${esc(t || nomF(m))}<i aria-label="Voir la fiche">i</i></button>`;
// en test ou en combat, l'aide attend la réponse
document.addEventListener('click', v => { const b = v.target.closest('[data-nf]'); if (!b) return; if (active && active.contains(b) && active.c.test && !active.fait) return mot('La fiche s’ouvre après ta réponse.', 2500); if (b.dataset.clos) return mot('Au grand camp, la fiche s’ouvre après ta réponse.', 2500); ouvreFiche(D[b.dataset.nf]); });
const notionAide = x => { const s = sorte(x.n); return s === 'vo' ? null : s === 'vb' ? D[besoin(x) || { 2: 'fo3', 3: 'fo7' }[x.o] || 'fo1'] : x.n; };
const revoir = (e, x) => queueMicrotask(() => { const m = notionAide(x), z = $$('.pq', e).pop(); if (m && z && !$('.rv', z)) z.insertAdjacentHTML('beforeend', `<button class="rv" data-nf="${m.id}">Revoir la notion</button>`); });

// ---- la suite d'une notion nouvelle : fiche, exemple résolu, questions faciles jusqu'à trois bonnes réponses
const compris = m => { if (!apprise(m)) { S.n[m.id] = Date.now(); S.fi[m.id] = [jour(), 0, 0, 0]; S.fg = [...S.fg.filter(i => i !== m.id), m.id]; save(); } appris.add(m.id); };
const guidee = () => { const m = enCours(); if (!m) return null; const f = ficheDe(m), st = etatF(m.id); if (!f || st[1] >= 3) { finGuidee(m); return guidee(); } if (!st[3] && dernier !== 'exemple') return { t: 'exemple', m };
  const [k, w, ix] = f.q.filter(q => m.x[q[0]].id !== recentes[recentes.length - 1]).map((q, i) => [q, (S.i[m.x[q[0]].id] || [0, 0, 0])[2], i]).sort((a, b) => a[1] - b[1] || a[2] - b[2])[0][0]; return { t: 'facile', x: m.x[k], w, ix, att: 1 }; };
const finGuidee = m => { S.fg = S.fg.filter(i => i !== m.id); depuisRegle = 0; save(); if (sorte(m) === 'an') shuf(m.x.filter(x => libre(x) && !S.i[x.id])).sort((a, b) => !!b.q - !!a.q).slice(0, 3).forEach((x, i) => neufs.push({ x, a: n + 3 + i * 4 })); mot(`<b>${esc(nomF(m))} : c’est lancé.</b> Cette notion se mélange maintenant aux autres.`, 5000); };
// deux erreurs de suite sur une notion : on repropose sa fiche, sans l'imposer
const suitF = (c, m, ok) => { if (!ficheDe(m) || !apprise(m)) return; const st = etatF(m.id); if (ok) { st[2] = 0; if (c.t === 'facile') st[1]++; } else if (++st[2] >= 2) { st[2] = 0; forces.push({ c: { t: 'fiche', m, re: 1 } }); } };

// ---- le point de départ : 12 questions, trois par niveau, de la plus facile à la plus difficile
const NIVT = ['ba3-7', 'ba1-3', 'ba7-1', 'pn3-1', 'pp1-8', 'ad2-1', 'qu1-0', 'wa1-0', 'fs3-2', 'mo2-1', 'if3-1', 'pa3-0'], SEUILT = [2, 2, 2, 3];
const reprendTest = () => { test = { ph: 'DG', l: NIVT.slice(S.td.length), i: S.td.length, tot: 12, ok: S.td.filter(Boolean).length }; };
const noteDepart = (x, ok, w) => { S.td.push(ok ? 1 : 0); S.g[x.n.ch] = ok && S.g[x.n.ch] !== 0 ? 1 : 0; if (w && w[1]) mistake(x, w[1]); if (S.td.length >= 12 || S.td.length > 2 && !S.td.slice(-3).some(Boolean)) finDepart(); save(); };
const finDepart = () => { const r = S.td, k = [0, 1, 2, 3].map(l => r.slice(l * 3, l * 3 + 3).filter(Boolean).length), tot = r.filter(Boolean).length; let p = 0; while (p < 4 && (k[p] >= SEUILT[p] || k[p + 1] === 3)) p++;
  S.t = p - 1; S.t0 = [jour(), tot, 12, r.length]; delete S.td; test = null; placeCar(); const z = ETAPES[etape()] || ETAPES[6];
  forces.push({ info: { t: 'Ton point de départ', s: 'nora.point flag', pal: 2, h: `<b>${z.lv === 'Bases' ? 'Tu commences par les bases.' : `Tu commences à l’étape ${z.lv}.`}</b> ${pl(tot, 'bonne réponse', 'bonnes réponses')} sur ${r.length}.${r.length < 12 ? ' Le test s’est arrêté là : la suite portait sur des choses que tu vas apprendre ici.' : ''}<br>Chaque notion nouvelle commence par une explication. Tu peux changer d’étape dans Carrière.` } }); };
const sansTest = () => { S.t = S.dep === 'm' ? 1 : 0; placeCar('choix'); save(); };
const ouvreNiveau = apres => { ouvreF(`<h2>Où en es-tu en anglais ?</h2><div class="vig" style="--sol:${PAL[4][1]};background:${PAL[4][0]}">${dessine('nora.wave sam.think^q', 'var(--sol)')}</div><div class="niv">${[['d', 'Je débute', 'On part du début, sans test.'], ['b', 'J’ai des bases', 'Un petit test trouve ton point de départ.'], ['m', 'Je me débrouille', 'Le même test, pour commencer plus loin.']].map(([k, t, s]) => `<button class="op" data-dep="${k}">${t}<small>${s}</small></button>`).join('')}</div>`); feuille.classList.add('ouverture', 'arret'); let fait = 0;
  $('.niv', feuille).onclick = v => { const b = v.target.closest('[data-dep]'); if (!b) return; fait = 1; S.dep = b.dataset.dep; if (S.dep === 'd') { S.t = -1; placeCar(); } save(); fermeF(); };
  feuille.addEventListener('close', () => { feuille.classList.remove('ouverture', 'arret'); setTimeout(() => fait ? apres && apres() : ouvreNiveau(apres), 30); }, { once: true }); };

Object.assign(TYPES, {
  fiche(e, c) { const m = c.m; e.innerHTML = `<div class="nom"><small>${c.att ? 'Nouvelle notion' : c.re ? 'On reprend l’explication' : 'La fiche'}</small>${esc(nomF(m))}</div>${ficheH(m)}`; brancheFiche(e, m, () => { compris(m); e.fait = 1; if (!e.nextElementSibling) pose(); descend(); });
    e.entre = () => { if (apprise(m)) e.fait = 1; }; e.sort = () => { if (!apprise(m)) rouge = rouge.filter(i => i !== m.id); }; },
  // l'exemple résolu : l'indice d'abord, la réponse ensuite
  exemple(e, c) { const m = c.m, f = ficheDe(m), [k, w, ix, s1, s2] = f.e, x = m.x[k], bon = x.a, faux = x.w[w][0]; let pas = 0; const vu = () => { const st = etatF(m.id); if (!st[3]) { st[3] = 1; save(); } };
    e.innerHTML = `<div class="art vit"><div class="nom">${boutonN(m)}${etiq('Regarde comment on fait')}</div>${dessine(scn(x), 'var(--sol)')}</div><div class="bas"><p class="fr">${esc(x.f)}</p><p class="en" lang="en">${esc(x.e).replace('___', '<u>&nbsp;</u>')}</p><div class="ch deuxc" lang="en">${shuf([bon, faux]).map(t => `<span class="op" data-b="${t === bon ? 1 : 0}">${esc(t)}</span>`).join('')}</div><ol class="pas"></ol><button class="grand">Où est l’indice ?</button></div>`;
    const b = $('.grand', e), L = $('.pas', e); b.onclick = () => { if (++pas === 1) { $('.en', e).innerHTML = avecIndice(x, ix); L.innerHTML = `<li><i>1</i><p>${tx(esc(s1))}</p></li>`; b.textContent = 'Donc, quelle réponse ?'; } else { $('.en', e).innerHTML = avecIndice(x, ix, `<mark>${esc(bon)}</mark>`); $$('.op', e).forEach(o => o.classList.add(o.dataset.b === '1' ? 'bon' : 'faux')); L.insertAdjacentHTML('beforeend', `<li><i>2</i><p>${tx(esc(s2))}</p></li>`); dis(x, e); vu(); b.textContent = 'À toi'; b.onclick = descend; } };
    e.entre = () => { e.fait = 1; }; e.sort = vu; },
  // question facile : deux choix, l'indice est surligné
  facile(e, c) { const x = c.x, pts_ = () => `Question facile <span class="trois3" aria-label="${Math.min(3, etatF(x.n.id)[1])} sur 3">${[0, 1, 2].map(k => `<i class="${k < etatF(x.n.id)[1] ? 'ok' : ''}"></i>`).join('')}</span>`; e.innerHTML = `${art(c).replace('</button>', `</button>${etiq(pts_())}`)}<div class="bas"><p class="fr">${esc(x.f)}</p><p class="en" lang="en">${avecIndice(x, c.ix)}</p><p class="aide">L’indice est surligné en bleu.</p><div class="ch"></div></div>`;
    choix($('.ch', e), x.a, [x.w[c.w]], (ok, w) => { $('.en', e).innerHTML = avecIndice(x, c.ix, `<mark>${esc(x.a)}</mark>`); $('.aide', e).remove(); note(e, ok, w); $('.etq', e).innerHTML = pts_(); dis(x, e); $('.bas', e).insertAdjacentHTML('beforeend', pourquoi(ok, ok ? retiens(x) : corrige(x, w))); }); },
  // le test s'annonce, et reste au choix
  annonce(e) { e.innerHTML = `<div class="art vit"><div class="nom">Un petit test de départ</div>${dessine('nora.paper sam.think', 'var(--sol)')}</div><div class="bas"><ul class="ann"><li><b>12 questions</b>, de la plus facile à la plus difficile.</li><li><b>À quoi ça sert :</b> commencer au bon endroit, sans refaire ce que tu sais déjà.</li><li><b>C’est normal de ne pas tout savoir.</b> Touche « Je ne sais pas » : le test s’arrête de lui-même.</li></ul><button class="grand" data-o>Commencer le test</button><button class="nsp" data-s>Commencer sans test</button></div>`;
    const va_ = f => () => { if (e.fait) return; e.fait = 1; f(); save(); if (!e.nextElementSibling) pose(); $('[data-s]', e)?.remove(); $('.grand', e).remove(); $('.bas', e).insertAdjacentHTML('beforeend', FLECHE); descend(); }; $('[data-o]', e).onclick = va_(() => { S.td = []; reprendTest(); }); $('[data-s]', e).onclick = va_(sansTest); },
  // un mot nouveau : on le montre d'abord, on le demande ensuite
  neuf(e, c) { const m = c.m, x = m.x[0]; e.innerHTML = `<div class="art vit"><div class="nom">${esc(m.t)}${etiq('Nouveau mot')}</div>${dessine(m.im, 'var(--sol)')}</div><div class="bas"><div class="motn"><p><b lang="en">${esc(m.t)}</b>${esc(m.p)}</p>${ecouteB}</div><button class="phn"><span lang="en">${html(x)}</span><small>${esc(x.f)}</small></button>${m.k ? `<p class="aide">${esc(m.k)}</p>` : ''}<button class="nsp">Je le connaissais déjà</button>${FLECHE}</div>`;
    const lit = () => parle(m.id, 'm', e); $('.hp', e).onclick = () => { if (S.m) bouleSon(); lit(); }; $('.phn', e).onclick = () => dis(x, e); $('.nsp', e).onclick = () => { connu(m); $('.nsp', e).outerHTML = '<p class="fr">Noté. Je vérifierai dans deux semaines, et un autre mot prend sa place.</p>'; };
    e.entre = () => { if (!e.fait) { e.fait = 1; const d = jour(), t = Date.now(); (S.wd[d] = S.wd[d] || []).includes(m.id) || S.wd[d].push(m.id); if (S.n[m.id] === undefined) S.n[m.id] = t; S.w[m.id] = S.w[m.id] || [0, t, 0, 0, t]; appris.add(m.id); save(); } lit(); }; } });
