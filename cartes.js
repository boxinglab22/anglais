// ---- réponse : vibration, voix, explication, puis on balaie
const FLECHE = '<div class="suite"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l6-6 6 6"/></svg>Balaie vers le haut</div>';
const pourquoi = (ok, txt, extra = '') => `<div class="pq"><b class="${ok ? 'g' : 'r'}">${ok ? 'Exact' : 'Pas tout à fait'}</b>${txt ? `<p>${tx(txt)}</p>` : ''}${extra}</div>${FLECHE}`;
const retiens = x => x.o !== undefined ? raisonForme(x) : esc(x.n.k[0].toUpperCase() + x.n.k.slice(1)) + (/[.?!]$/.test(x.n.k) ? '' : '.'), trad = x => `<p class="fr">${esc(x.f)}</p>`;
const choix = (box, bon, faux, cb) => { box.innerHTML = shuf([[bon, null], ...faux.map(w => [w[2] || w[0], w])]).map(([t, w], i) => `<button class="op" lang="en" data-w="${w ? 1 + faux.indexOf(w) : ''}">${esc(t)}</button>`).join('');
  box.onclick = v => { const b = v.target.closest('.op'); if (!b || box.clos) return; box.clos = 1; const ok = !b.dataset.w; $$('.op', box).forEach(o => { o.disabled = true; if (!o.dataset.w) o.classList.add('bon'); else if (o === b) o.classList.add('faux'); else o.remove(); }); cb(ok, ok ? null : faux[b.dataset.w - 1]); }; };
const sansMots = s => s.replace(/\s*\|w .*$/, ''), scn = x => x.n.s[x.s] || x.s, decor = (x, s) => dessine(s || scn(x), 'var(--sol)') + bande(sansMots(s || scn(x)));
const nom = c => `<div class="nom">${c.test ? `<small>${c.test}</small>` : ''}${titreB_(c)}</div>`, titreB_ = c => { const m = c.x && notionAide(c.x); return m ? boutonN(m, sorte(c.x.n) === 'vb' ? titre(c) : '') : esc(titre(c)); }, titre = c => { const m = notion(c); return sorte(m) === 'vb' ? m.verbe.f[0] + ' : ' + m.p : sorte(m) === 'vo' ? m.p[0].toUpperCase() + m.p.slice(1) : nomF(m); }, art = (c, x = c.x) => `<div class="art vit">${nom(c)}${decor(x)}</div>`;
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
      const cap = $('.cap', e).cloneNode(); cap.innerHTML = (s[0] ? `<p class="en" lang="${s[3] ? 'fr' : 'en'}">${M(s[0])}</p>` : '') + `<p class="fr">${tx(esc(s[1]))}</p>`; $('.cap', e).replaceWith(cap); if (!s[3]) parle(m.id, 'r' + i, e); else chut(); tm = setTimeout(() => va(i + 1), dur[i] * 1000); };
    const fini = () => { if (e.su) return; e.su = 1; if (!apprise(m)) { S.n[m.id] = Date.now(); save(); } appris.add(m.id); if (c.att && e === active && !e.nextElementSibling) pose(); };
    plan(0); e.entre = () => va(0); e.sort = () => { clearTimeout(tm); if (!e.su && !c.att && idx >= 0 && ++m.passee >= 2) fini(); if (!e.su) { rouge = rouge.filter(q => q !== m.id); neufs = neufs.filter(q => q.x.n !== m); } }; e.fige = () => clearTimeout(tm); e.reprend = () => { if (e === active && idx >= 0 && idx < r.length && !e.fait) va(idx); }; $('.art', e).onclick = v => { const k = $$('.prog i', e).findIndex(b => b.className === 'va'); va(k < 0 ? 0 : v.clientX < innerWidth * .33 ? Math.max(0, k - 1) : k + 1); };
  },
  // scène : on me parle, je choisis ma réplique
  scene(e, c) {
    const x = c.x, [qui, q, vq] = x.q; e.innerHTML = `<div class="art vit">${nom(c)}<div class="bulles"></div>${decor(x)}</div><div class="bas"><p class="q">Que réponds-tu ?</p><div class="ch"></div></div>`;
    const B = $('.bulles', e), moi = ($$('.pers', e).map(p => p.dataset.who).find(w => w !== qui && WHO[w])) || 'sam';
    choix($('.ch', e), x.v, x.w.map(w => [w[0], w[1], full(x, w[0]), w[3]]), (ok, w) => { $('.bub.d', e)?.remove(); B.insertAdjacentHTML('beforeend', `<div class="bub d" lang="en">${html(x)}</div>`); note(e, ok, w); dis(x, e, moi); $('.q', e).remove(); $('.bas', e).insertAdjacentHTML('beforeend', pourquoi(ok, ok ? '' : corrige(x, w), trad(x))); });
    B.innerHTML = `<div class="bub g" lang="en">${tete(qui)}<span>${esc(q)}</span></div>`; let vu = 0; e.entre = () => { if (vu++ || e.fait) return; parle(x.n.id, vq, e, qui).then(() => { if (!e.fait && !$('.bub.d', e)) B.insertAdjacentHTML('beforeend', '<div class="bub d att">…</div>'); }); };
  },
  // deux images, une phrase
  images(e, c) {
    const x = c.x, [, contre, lg, ln] = x.n.i, vo = sorte(x.n) === 'vo', juste = vo ? x.n.im : null, lu = () => vo ? parle(x.n.id, 'm', e) : dis(x, e); e.innerHTML = `<div class="bas">${vo ? '' : boutonN(x.n)}<p class="en" lang="en">${esc(vo ? x.n.t : x.v)}</p><p class="fr">Touche l’image qui va avec.</p></div><div class="art vit">${shuf([1, 0]).map(k => `<button class="im vit" data-ok="${k}" aria-label="Image">${decor(x, k ? juste : contre)}</button>`).join('')}</div>`;
    $('.art', e).onclick = v => { const b = v.target.closest('.im'); if (!b || e.fait) return; const ok = b.dataset.ok === '1'; $$('.im', e).forEach(i => { const o = i.dataset.ok === '1'; i.classList.add(o ? 'bon' : i === b ? 'faux' : 'x'); i.insertAdjacentHTML('beforeend', `<div class="lg">${esc((o ? lg : ln).replace(/^./, z => z.toUpperCase()))}</div>`); }); note(e, ok); lu(); $('.fr', e).textContent = vo ? x.n.p : x.f; e.insertAdjacentHTML('beforeend', `<div class="fin">${pourquoi(ok, '')}</div>`); };
    e.entre = () => { if (!e.fait) lu(); };
  },
  // vrai ou faux en 3 secondes : la phrase va-t-elle avec l'image, ou est-elle bien construite ?
  vf(e, c) {
    const x = c.x, img = !c.test && x.n.i && sorte(x.n) === 'an' && x.n.i[0] === x.k, vrai = Math.random() < .5, w = vrai || img ? null : x.w[Math.random() * x.w.length | 0], t = w ? full(x, w[0]) : x.v;
    e.innerHTML = `<div class="art vit">${nom(c)}${decor(x, img && !vrai ? x.n.i[1] : null)}</div><div class="bas"><p class="q">${img ? 'Cette phrase va avec l’image ?' : esc(x.f)}</p><p class="en" lang="en">${esc(t)}</p><div class="chrono"><i></i></div><div class="duo"><button class="op" data-r="1">Vrai</button><button class="op" data-r="0">Faux</button></div></div>`;
    let tm; const fin = r => { if (e.fait) return; clearTimeout(tm); const ok = r === +vrai; $('.chrono', e).remove(); if (img) $('.q', e).textContent = x.f; const d = $('.duo', e); $$('.op', d).forEach(b => { b.disabled = true; const k = +b.dataset.r; b.classList.add(k === +vrai ? 'bon' : k === r ? 'faux' : 'x'); }); if (w) $('.en', e).innerHTML = html(x); note(e, ok, w || (ok ? null : undefined)); dis(x, e);
      d.insertAdjacentHTML('afterend', pourquoi(ok, w ? corrige(x, w, 0) : img ? esc((vrai ? x.n.i[2] : x.n.i[3]).replace(/^./, z => z.toUpperCase())) + '.' : ok ? '' : retiens(x))); if (r === 2) $('.pq b', e).textContent = 'Trop tard !'; };
    $('.duo', e).onclick = v => { const b = v.target.closest('.op'); b && fin(+b.dataset.r); };
    e.entre = () => { if (e.fait) return; clearTimeout(tm); tm = setTimeout(() => { $('.chrono', e).classList.add('va'); tm = setTimeout(() => fin(2), 3000); }, 700 + mots(t + (img ? '' : ' ' + x.f)).length * 130); }; e.sort = () => { clearTimeout(tm); $('.chrono', e)?.classList.remove('va'); };
  },
  // trouve l'erreur
  error(e, c) {
    const x = c.x, l = fautes(x), f = l[Math.random() * l.length | 0]; e.innerHTML = `${art(c)}<div class="bas"><p class="q">Touche l’erreur.</p>${x.o ? `<p class="cons">Regarde ce qui annonce la forme du verbe.</p>` : ''}<p class="fr">${esc(x.f)}</p><div class="mots" lang="en">${f.m.map((m, i) => `<button class="mot" data-i="${i}">${esc(m)}</button>`).join('')}</div></div>`;
    $('.mots', e).onclick = v => { const b = v.target.closest('.mot'); if (!b || e.fait) return; const la = i => i >= f.i && i < f.i + f.f, ok = la(+b.dataset.i); $$('.mot', e).forEach(m => { const i = +m.dataset.i; m.disabled = true; if (la(i)) { m.classList.add('barre'); if (f.c && i === f.i + f.f - 1) m.insertAdjacentHTML('afterend', `<span class="mot juste">${esc(f.c)}</span>`); } }); if (!ok) b.classList.add('rate'); $('.q', e).remove(); $('.cons', e)?.remove(); note(e, ok, f.w); dis(x, e); $('.bas', e).insertAdjacentHTML('beforeend', pourquoi(ok, corrige(x, f.w, 0))); };
  },
  // écoute et complète
  listen(e, c) {
    const x = c.x; e.innerHTML = `${art(c)}<div class="bas"><button class="hp"><svg width="20" height="22" viewBox="0 0 20 22"><path d="M3 2l15 9L3 20Z" fill="#fff"/></svg>Écouter</button><p class="en" lang="en">${esc(x.e).replace('___', '<u>&nbsp;</u>')}</p><div class="ch"></div></div>`; $('.hp', e).onclick = () => dis(x, e);
    choix($('.ch', e), x.a, x.w, (ok, w) => { $('.en', e).innerHTML = html(x); note(e, ok, w); if (!ok) dis(x, e); $('.hp', e).remove(); $('.bas', e).insertAdjacentHTML('beforeend', pourquoi(ok, ok ? '' : corrige(x, w), trad(x))); });
    e.entre = () => { if (!e.fait) dis(x, e); };
  },
  // complète, à partir de l'image et du français
  pick(e, c) {
    const x = c.x; e.innerHTML = `${art(c)}<div class="bas">${consigne(x)}<p class="fr">${esc(x.f)}</p><p class="en" lang="en">${esc(x.e).replace('___', '<u>&nbsp;</u>')}</p><div class="ch"></div></div>`;
    choix($('.ch', e), x.a, x.w, (ok, w) => { $('.en', e).innerHTML = html(x); note(e, ok, w); dis(x, e); $('.cons', e)?.remove(); $('.bas', e).insertAdjacentHTML('beforeend', pourquoi(ok, ok ? retiens(x) : corrige(x, w))); $('.nsp', e)?.remove(); });
    if (c.test) { $('.bas', e).insertAdjacentHTML('beforeend', '<button class="nsp">Je ne sais pas</button>'); $('.nsp', e).onclick = () => { $('.nsp', e).remove(); $('.ch', e).clos = 1; $$('.op', e).forEach(o => { o.disabled = true; if (!o.dataset.w) o.classList.add('bon'); else o.remove(); }); $('.en', e).innerHTML = html(x); note(e, false); dis(x, e); $('.bas', e).insertAdjacentHTML('beforeend', pourquoi(false, retiens(x))); $('.pq b', e).textContent = 'Voici la réponse'; }; }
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
    e.innerHTML = `<div class="tel"><div class="tete-c">${gens.map(tete).join('')}<div>${gens.map(g => NOM[g]).join(' et ')}<small>${boutonN(m)}</small></div></div><div class="msgs"></div></div><div class="bas"><p class="q">Que réponds-tu ?</p><div class="ch"></div></div>`;
    const Q = $('.msgs', e), C = $('.ch', e), dit = h => Q.insertAdjacentHTML('beforeend', h);
    const arrive = () => { const x = qs[i]; dit(`<div class="ms" lang="en">${tete(x.q[0])}<span>${esc(x.q[1])}</span></div>` + (i ? '' : `<div class="ms img vit">${dessine(m.s[x.s], 'var(--sol)')}</div>`)); };
    const tour = async premier => { const x = qs[i]; if (!premier) { dit('<div class="ms tape">•••</div>'); await attends(800); $('.tape', Q)?.remove(); arrive(); if (active === e) parle(m.id, x.q[2], e); }
      C.clos = 0; $('.q', e).hidden = false; $$('.pq', e).forEach(z => z.remove());
      choix(C, x.v, x.w.map(w => [w[0], w[1], full(x, w[0]), w[3]]), (ok, w) => { vib(ok ? 18 : [35, 45, 35]); $('.q', e).hidden = true; dit(`<div class="ms moi" lang="en">${html(x)}</div>`); juge(c, x, ok, w); if (!ok) revoir(e, x); i++; const der = i >= 2; if (der) e.fait = 1; const lu = attends(ok ? 1300 : 3600); Promise.all([dis(x, e), lu]).then(() => { if (!der && e.isConnected) tour(); }); if (der) C.innerHTML = '';
        $('.bas', e).insertAdjacentHTML('beforeend', der ? pourquoi(ok, ok ? '' : corrige(x, w), trad(x)) : `<div class="pq"><b class="${ok ? 'g' : 'r'}">${ok ? 'Exact' : 'Pas tout à fait'}</b>${ok ? '' : `<p>${corrige(x, w)}</p>`}</div>`); }); };
    arrive(); tour(1); e.entre = () => { if (!go++) parle(m.id, qs[0].q[2], e); };
  },
};
