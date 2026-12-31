// Le temps : objectif du jour, rond de progression, jours d'affilée, gants de la semaine, bilans du mois.
// Ajouts au format de S, sans rien renommer : S.jo[jour] = objectif atteint ce jour-là, en minutes (écrit une seule fois, au moment où il est atteint)
// S.o.obj = objectif par jour en minutes ; S.o.mois = objectif par mois en heures ; S.om[mois] = cet objectif, gardé avec le mois
// S.gants = [{ k: numéro, w: semaine de la série, deb: premier jour, d: date, min, jt, rep, ok, un }] ; S.sn[notion] = jour où elle est devenue solide
// S.rv[jour] = révisions ; S.ouv = dernier usage ; S.ong[onglet] = 1 quand sa phrase a été lue
const OBJ = [10, 15, 20, 30, 45, 60];
for (const k of ['jo', 'om', 'sn', 'rv', 'ong']) S[k] = S[k] || {}; S.gants = S.gants || [];

// ---- les jours, numérotés : un changement d'heure ne décale rien
const rang = d => { const [a, m, j] = d.split('-').map(Number); return Math.round(Date.UTC(a, m - 1, j) / J); };
const deRang = r => { const d = new Date(r * J); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); };
const semaineJ = r => (r + 3) % 7; // 0 = lundi
// secondes d'un jour ; avant la version 4, seules des tranches de 3 minutes étaient notées
const secsDe = d => S.sec[d] !== undefined ? S.sec[d] : (S.d[d] || 0) * 180;
const joursNotes = () => [...new Set([...Object.keys(S.xj || {}), ...Object.keys(S.sec), ...Object.keys(S.d), ...Object.keys(S.j), ...Object.keys(S.jo)])].sort();
const ancien = () => Object.keys(S.n).length > 0 || Object.keys(S.sec).length > 0 || !!S.nom;
if (S.o.obj === undefined) { const a = ancien(); S.o.obj = a ? 60 : 20; // l'ancienne appli visait 60 minutes : les jours où elles ont été faites comptent
  if (a) for (const d in S.sec) if (S.sec[d] >= 3600) S.jo[d] = 60; }
if (!S.o.mois) S.o.mois = Math.round(S.o.obj * 26 / 60);
const objectif = () => S.o.obj, atteint = (d = jour()) => S.jo[d] !== undefined, reste = () => Math.max(0, Math.ceil((objectif() * 60 - secsDe(jour())) / 60));
const hm = m => { m = Math.round(m); return m < 60 ? `${m}\u00a0min` : `${Math.floor(m / 60)}\u00a0h${m % 60 ? '\u00a0' + String(m % 60).padStart(2, '0') : ''}`; };

// ---- les séries : un jour manqué est un repos s'il n'y en a pas eu d'autre dans les six jours d'avant ; deux de suite arrêtent la série
const series = () => { const l = []; let s = null; for (const r of Object.keys(S.jo).map(rang).sort((a, b) => a - b)) { const e = s && r - s.fin; if (e === 1) s.fin = r; else if (e === 2 && reposPossible(s, r - 1)) { s.repos.push(r - 1); s.fin = r; } else l.push(s = { deb: r, fin: r, repos: [] }); } return l; };
const reposPossible = (s, r) => !s.repos.length || r - s.repos[s.repos.length - 1] >= 7;
const long = s => s.fin - s.deb + 1;
// où en est la série aujourd'hui : { n, travail, repos, hier: repos en cours, encore: un repos est possible aujourd'hui, perdue: longueur de la dernière }
const serie = (t = rang(jour())) => { const l = series().filter(s => s.deb <= t), s = l[l.length - 1], record = Math.max(0, ...l.map(long)); if (!s) return { n: 0, travail: 0, repos: 0, record };
  const e = t - s.fin, vit = e <= 1 || e === 2 && reposPossible(s, t - 1); if (!vit) return { n: 0, travail: 0, repos: 0, record, perdue: long(s), s };
  return { n: long(s), travail: long(s) - s.repos.length, repos: s.repos.length, record, hier: e === 2, encore: e === 1 && reposPossible(s, t), s }; };

// ---- une paire de gants tous les 7 jours de série, avec les chiffres de ces 7 jours
const SPECIAUX = { 4: 'bronze', 12: 'argent', 26: 'or', 52: 'monde' };
const chiffres = (a, b) => { const o = { min: 0, jt: 0, rep: 0, un: 0, ok: 0 }; for (let r = a; r <= b; r++) { const d = deRang(r), j = S.j[d] || [0, 0, 0]; o.min += secsDe(d) / 60; if (S.jo[d] !== undefined) o.jt++; o.rep += j[0] + ((S.xj || {})[d] || [0])[0]; o.un += j[1]; o.ok += j[2]; } o.min = Math.round(o.min); return o; };
const gagneGants = () => { const s = serie().s, l = []; if (!s) return l; for (let w = 1; w <= Math.floor(long(s) / 7); w++) { const deb = deRang(s.deb); if (S.gants.some(g => g.deb === deb && g.w === w)) continue; const g = { k: S.gants.length, w, deb, d: jour(), ...chiffres(s.deb + (w - 1) * 7, s.deb + w * 7 - 1) }; S.gants.push(g); l.push(g); } return l; };

// ---- l'objectif est atteint : on l'écrit tout de suite, un réglage fait plus tard n'y change rien
let fetes = [];
const verifie = () => { const d = jour(); if (atteint(d) || secsDe(d) < objectif() * 60) return; S.jo[d] = objectif(); const g = gagneGants(), s = serie(); save();
  mot(`<b>Objectif atteint.</b> ${objectif()} minutes aujourd’hui. ${s.n > 1 ? `Série : ${pl(s.n, 'jour')}.` : 'Ta série commence.'}`, 6000); vib([20, 60, 20]); fetes.push(...g); if (vueActive !== 'fil') montreFetes(); };
// les gants arrivent entre deux cartes, jamais au milieu d'une réponse
const montreFetes = () => { if (!fetes.length || feuille.open) return; const g = fetes.shift(); geler(); ouvreF(feuilleGants(g, 1)); feuille.addEventListener('close', degeler, { once: true }); };
// une carte chronométrée attend pendant qu'une fenêtre la couvre
let gele = null; const geler = () => { gele = active; if (gele && !gele.fait) (gele.fige || gele.sort || (() => {}))(); }, degeler = () => { const a = gele; gele = null; if (a && a === active && !a.fait && !a.fige) (a.entre || (() => {}))(); };
const regleObj = o => { S.o.obj = o; verifie(); save(); dessineRond(); };

// ---- le temps vraiment travaillé : il s'arrête quand l'écran n'est plus touché depuis une minute et demie
let dernGeste = Date.now(); const PAUSE = 9e4;
for (const t of ['pointerdown', 'keydown', 'touchmove', 'wheel']) addEventListener(t, () => { dernGeste = Date.now(); }, { passive: true, capture: true });
const TRAVAIL = { fil: () => true }, travaille = () => !!TRAVAIL[vueActive] && TRAVAIL[vueActive]();
const enTravail = () => !document.hidden && travaille() && $('#accueil').hidden && $('#visite').hidden && !feuille.classList.contains('arret') && Date.now() - dernGeste < PAUSE;
let jourVu = jour(); const tic = () => { const d = jour(); if (d !== jourVu) { jourVu = d; dessineRond(); majVue(); } if (!enTravail()) return false; S.sec[d] = (S.sec[d] || 0) + 1; verifie(); dessineRond(); return true; };

// ---- le rond, toujours en haut à droite
const RR = 2 * Math.PI * 19; let rondVu = '';
const dessineRond = () => { const ok = atteint(), m = reste(), p = ok ? 1 : Math.min(1, secsDe(jour()) / (objectif() * 60)), v = `${ok}|${m}|${p.toFixed(3)}`; if (v === rondVu) return; rondVu = v; const b = $('#rond');
  b.classList.toggle('plein', ok); b.setAttribute('aria-label', ok ? 'Objectif du jour atteint. Voir le détail.' : `Encore ${pl(m, 'minute')} aujourd’hui. Voir le détail.`);
  b.innerHTML = `<svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24.500" fill="${ok ? '#0B9B5B' : '#fff'}" stroke="#141414" stroke-width="3"/>${ok ? '<path d="M15 27l8 8 15-17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' : `<circle cx="26" cy="26" r="19" fill="none" stroke="#D5DAE6" stroke-width="6"/><circle cx="26" cy="26" r="19" fill="none" stroke="#0B9B5B" stroke-width="6" stroke-dasharray="${(p * RR).toFixed(1)} 200" transform="rotate(-90 26 26)"/><text x="26" y="${m > 99 ? 30 : 29}" text-anchor="middle" font-size="17">${m}</text><text x="26" y="38" text-anchor="middle" font-size="9.500">min</text>`}</svg>`; };

// ---- le mois : uniquement ce qui a été noté
const moisDe = d => d.slice(0, 7), moisPlus = (m, k) => { const [a, b] = m.split('-').map(Number), d = new Date(Date.UTC(a, b - 1 + k, 1)); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0'); };
const nbJours = m => { const [a, b] = m.split('-').map(Number); return new Date(Date.UTC(a, b, 0)).getUTCDate(); };
const NOMMOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], nomMois = (m, an) => NOMMOIS[+m.slice(5) - 1] + (an ? ' ' + m.slice(0, 4) : ''), deMois = m => (/^[ao]/.test(nomMois(m)) ? 'd’' : 'de ') + nomMois(m);
const acquisLe = { mots: () => Object.values(S.wj).filter(l => l.length >= 3).map(l => l[2]), verbes: () => Object.values(S.v).filter(v => v.j.length >= 3).map(v => v.j[2]), notions: () => Object.values(S.sn).filter(Boolean) };
// bilan d'un mois, jusqu'au jour « fin » compris
const bilan = (m, fin = 31) => { const a = rang(m + '-01'), b = a + Math.min(fin, nbJours(m)) - 1, dans = d => d && rang(d) >= a && rang(d) <= b, o = chiffres(a, b); let sec = 0, jours_ = 0; for (let r = a; r <= b; r++) { const s = secsDe(deRang(r)); sec += s; if (s > 0) jours_++; }
  const xj = Object.entries(S.xj || {}).filter(([d]) => dans(d)).reduce((q, [, z]) => [q[0] + z[0], q[1] + z[1]], [0, 0]), k = Object.keys(S.jo).filter(dans).map(rang).sort((x, y) => x - y), meilleure = Math.max(0, ...series().map(s => { const l = k.filter(r => r >= s.deb && r <= s.fin); return l.length ? l[l.length - 1] - l[0] + 1 : 0; }));
  return { sec, min: sec / 60, travail: jours_, valides: k.length, moy: jours_ ? sec / 60 / jours_ : 0, serie: meilleure, mots: acquisLe.mots().filter(dans).length, verbes: acquisLe.verbes().filter(dans).length, notions: acquisLe.notions().filter(dans).length, un: o.un, ok: o.ok, xo: xj[0], xk: xj[1], vide: !jours_ && !o.rep }; };
const premierJour = () => joursNotes()[0] || jour();
// objectif du mois : à défaut de réglage, six jours sur sept à l'objectif du jour
const parMois = o => Math.max(1, Math.round(o * 26 / 60)), parJour = h => OBJ.reduce((a, b) => Math.abs(b - h * 60 / 26) < Math.abs(a - h * 60 / 26) ? b : a), objMois = () => S.o.mois;
// avance ou retard : ce qui était prévu jusqu'à hier soir, compté depuis le premier jour d'utilisation
const avance = () => { const m = moisDe(jour()), nb = nbJours(m), t = +jour().slice(8), p = moisDe(premierJour()) === m ? +premierJour().slice(8) : 1, plein = objMois() * 60, cible = plein * (nb - p + 1) / nb, prevu = plein * (t - p) / nb, fait = bilan(m).min; return { cible, fait, ecart: fait - prevu, depuis: p > 1 ? p : 0, reste: Math.max(0, cible - fait), jours: nb - t + 1 }; };
const phraseMois = () => { const a = avance(), g = objectif() / 2; if (a.fait >= a.cible) return `<b>Objectif du mois atteint.</b> ${hm(a.fait)} pour ${hm(a.cible)} prévues.`;
  const suite = `Il reste ${hm(a.reste)} à faire en ${pl(a.jours, 'jour')}, soit ${hm(Math.ceil(a.reste / a.jours))} par jour.`; return Math.abs(a.ecart) <= g ? `<b>Tu es dans les temps.</b> ${suite}` : a.ecart > 0 ? `<b>Tu as ${hm(a.ecart)} d’avance.</b> ${suite}` : `<b>Tu as ${hm(-a.ecart)} de retard sur le mois.</b> ${suite}`; };
const noteMois = () => { S.om[moisDe(jour())] = objMois(); };
// ---- quand une notion devient solide, on note le jour. Celles qui l'étaient déjà n'ont pas de date connue.
const noteSolide = m => { if (S.sn[m.id] === undefined && /^(fo|an)$/.test(sorte(m)) && etatN(m) === 'acq') S.sn[m.id] = jour(); };
for (const m of [...FO, ...AN]) if (S.sn[m.id] === undefined && etatN(m) === 'acq') S.sn[m.id] = (S.sol || {})[m.id] || '';
noteMois();
