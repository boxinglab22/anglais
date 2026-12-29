// Dessins originaux. Cinq personnages, chacun reconnaissable à la forme de sa tête :
// Max (carré, boxeur), Nora (rond, avocate), Sam (gélule, locataire tête en l'air),
// Mrs Webb (trapèze, propriétaire), Ravi (ovale large, artisan).
const K = '#141414', W = '#fff';
const st = (sw = 4) => `stroke="${K}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`;
const R = (x, y, w, h, f, r = 0, sw = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${st(sw)}/>`;
const O = (x, y, rx, f, ry = rx, sw = 4) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${st(sw)}/>`;
const P = (d, f = 'none', sw = 4) => `<path d="${d}" fill="${f}" ${st(sw)}/>`;
const T = (x, y, t, s = 20, f = K, a = 'middle') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="${a}">${t}</text>`;
const G = (x, y, s, h, a = '') => `<g transform="translate(${x} ${y}) scale(${s})" ${a}>${h}</g>`;
const limb = (a, b, bend, col, w = 15) => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
  const d = `M${a[0]} ${a[1]}Q${mx - dy / l * bend} ${my + dx / l * bend} ${b[0]} ${b[1]}`;
  return `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w + 7}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
};
const WHO = {
  max: { skin: '#9A5A35', arm: '#9A5A35', top: W, leg: '#9A5A35', shoe: '#E8361F', shorts: K,
    head: c => R(-33, -34, 66, 64, c, 14) + P('M-33 -20V-30Q-33 -42 -20 -42H20Q33 -42 33 -30V-20Z', K) + R(-35, -23, 70, 11, '#E8361F', 2) },
  nora: { skin: '#F3B78F', arm: '#1F4FFF', top: '#1F4FFF', leg: '#1B1F4B', shoe: K,
    back: () => O(0, -48, 17, K), head: c => O(0, 0, 34, c) + P('M-34 -3Q-34 -36 0 -36T34 -3Q18 -8 10 -22Q-6 -6 -34 -3Z', K) + `<g fill="none" ${st(3.5)}><circle cx="-12" cy="3" r="10"/><circle cx="14" cy="3" r="10"/><path d="M-2 2h6"/></g>` },
  sam: { skin: '#FFDCC4', arm: '#00A9B8', top: '#00A9B8', leg: '#3B3F8F', shoe: W,
    head: c => R(-25, -42, 50, 78, c, 25) + P('M-28 -22L-33 -40L-19 -40L-20 -57L-5 -48L3 -62L12 -48L25 -56L22 -40L34 -37L27 -20Q10 -32 -28 -22Z', '#E4562B') },
  webb: { skin: '#FFD3BC', arm: '#7B3FF2', top: '#7B3FF2', leg: '#FFD3BC', shoe: '#7B3FF2', skirt: '#7B3FF2',
    back: () => P('M-34 -8a15 15 0 0 1 -3 -26a17 17 0 0 1 20 -20a19 19 0 0 1 34 0a17 17 0 0 1 20 20a15 15 0 0 1 -3 26Z', '#D9DCE6'),
    head: c => P('M-19 -30H19L34 24Q34 32 26 32H-26Q-34 32 -34 24Z', c) + P('M-24 -26a10 10 0 0 1 14 -10a11 11 0 0 1 20 0a10 10 0 0 1 14 10Z', '#D9DCE6') + O(-34, 20, 5, '#FFC81F', 5, 3) + O(34, 20, 5, '#FFC81F', 5, 3) },
  ravi: { skin: '#B9713F', arm: '#FFC81F', top: '#FF6A1A', leg: '#FF6A1A', shoe: '#5A3418',
    head: c => O(0, 0, 38, c, 29) + P('M-36 -10Q-34 -38 0 -38T36 -10Z', W) + P('M-6 -12H48', 'none', 7) },
  // seconds rôles
  kid: { skin: '#E3A877', arm: '#FFC81F', top: '#FFC81F', leg: '#1F4FFF', shoe: '#E8361F', back: () => O(-34, -8, 13, '#5A3418') + O(34, -8, 13, '#5A3418'), head: c => O(0, 0, 34, c) + P('M-34 -4Q-34 -36 0 -36T34 -4Q20 -20 0 -20T-34 -4Z', '#5A3418') },
  judge: { skin: '#C98B5E', arm: K, top: K, leg: K, shoe: K, skirt: K, robe: 1, back: () => R(-40, -30, 80, 66, W, 18), head: c => R(-28, -30, 56, 62, c, 20) + P('M-32 -8Q-36 -40 0 -40T32 -8Q26 -24 0 -24T-32 -8Z', W) + P('M-36 2h9M-36 14h9M27 2h9M27 14h9M-16 -32v7M0 -34v9M16 -32v7', 'none', 3) },
  thief: { skin: '#F3B78F', arm: W, top: W, leg: K, shoe: K, head: c => O(0, 0, 32, c, 34) + P('M-33 -8Q-33 -44 0 -44T33 -8Z', K) + `<path d="M-32 -6H32V10Q16 16 2 8Q-14 16 -32 10Z" fill="#fff" ${st(3)}/>` },
  doctor: { skin: '#7A4A2E', arm: W, top: W, leg: '#00A9B8', shoe: W, skirt: W, back: () => O(0, -4, 42, K, 40), head: c => O(0, 2, 31, c, 34) + P('M-32 -6Q-28 -36 0 -36T32 -6Q12 -26 -32 -6Z', K) },
};
const MOUTH = { smile: P('M-10 15q10 10 20 0', 'none', 3.5), flat: P('M-8 18h16', 'none', 3.5), sad: P('M-9 21q9 -9 18 0', 'none', 3.5), wow: O(0, 19, 6, K, 7, 2), grin: P('M-12 13h24q-2 13 -12 13t-12 -13Z', W, 3.5), grit: R(-11, 13, 22, 9, W, 2, 3) };
const BROW = { up: P('M-17 -15q5 -5 10 -2M7 -17q5 -3 10 2', 'none', 3.5), mad: P('M-18 -15l11 5M18 -15l-11 5', 'none', 3.5), worry: P('M-18 -10l10 -5M18 -10l-10 -5', 'none', 3.5), '': '' };
// Un personnage : pieds en 0,0. L et R = position des mains ; legs = position des pieds.
const person = (id, o = {}) => {
  const c = WHO[id], hip = o.hip || -62, sh = hip - 62, hd = sh - 30, f = o.flip ? -1 : 1, look = o.look ?? 3;
  const [l, r] = o.legs || [[-15, 0], [15, 0]], Lh = o.L || [-36, hip - 4], Rh = o.R || [36, hip - 4];
  const leg = (x, p, b) => limb([x, hip], p, b, c.leg, 15) + P(`M${p[0] - 9} ${p[1] + 7}v-9q0 -6 7 -6h6l12 8v7Z`, c.shoe);
  const glove = o.gloves ? h => O(h[0], h[1], 17, '#E8361F', 16) : h => O(h[0], h[1], 9, c.skin);
  const arm = (x, h, b, cast) => limb([x, sh + 12], h, b, cast ? '#9BE7FF' : c.arm, cast ? 20 : 14) + (cast ? O(h[0] + 5, h[1] - 12, 9, c.skin) : glove(h));
  const mouth = MOUTH[o.m || 'smile'];
  return `<g class="pers" data-who="${id}" transform="translate(${o.x || 0} ${o.y || 0}) scale(${(o.s || 1) * f} ${o.s || 1})">
  ${o.backArm ? arm(-20, Lh, o.bL ?? 12) : ''}${leg(-11, l, o.kL ?? 0)}${leg(11, r, o.kR ?? 0)}
  <g class="buste">${c.skirt ? P(c.robe ? `M-24 ${hip - 20}L-34 ${hip + 50}H34L24 ${hip - 20}Z` : `M-24 ${hip - 20}L-32 ${hip + 26}H32L24 ${hip - 20}Z`, c.skirt) : ''}
  ${R(-26, sh, 52, 66, c.top, 14)}${c.shorts ? P(`M-27 ${hip - 12}H27L31 ${hip + 24}H5L0 ${hip + 8}L-5 ${hip + 24}H-31Z`, c.shorts) + P(`M-27 ${hip - 12}H27`, 'none', 8).replace(K, '#E8361F') : ''}
  ${id === 'judge' ? P(`M-8 ${sh + 2}L0 ${sh + 30}L8 ${sh + 2}Z`, W, 3) : ''}${id === 'thief' ? P(`M-24 ${sh + 16}h48M-24 ${sh + 32}h48M-24 ${sh + 48}h48`, 'none', 8) : ''}${id === 'doctor' ? P(`M-10 ${sh + 2}v18a10 10 0 0 0 20 0v-18M0 ${sh + 30}v14`, 'none', 4) + O(0, sh + 48, 5, '#E8361F', 5, 3) : ''}${id === 'nora' ? P(`M-9 ${sh + 1}L0 ${sh + 20}L9 ${sh + 1}`, W, 3.5) : ''}${id === 'ravi' ? P(`M-14 ${sh + 2}V${sh + 30}H14V${sh + 2}`, '#FF6A1A', 3.5) : ''}${id === 'sam' ? P(`M-7 ${sh + 3}v16M7 ${sh + 3}v16`, 'none', 3) : ''}
  <g class="tete" transform="translate(0 ${hd}) rotate(${o.tilt || 0})">${c.back ? c.back() : ''}${c.head(c.skin)}
   <g transform="translate(${look} 0)"><g class="yeux" fill="${K}">${o.shut ? P('M-15 3h7M9 3h7', 'none', 3.5) : `<ellipse cx="-11" cy="3" rx="3.6" ry="5"/><ellipse cx="13" cy="3" rx="3.6" ry="5"/>`}</g>${BROW[o.b || '']}
   ${id === 'ravi' ? P('M-16 13q8 -7 16 -1q8 -6 16 1q-8 5 -16 2q-8 3 -16 -2Z', K, 2) : ''}<g class="bouche" ${id === 'ravi' ? 'transform="translate(0 4)"' : ''}>${mouth}</g><g class="parle">${O(1, 18, 8, K, 8, 2)}</g></g></g>
  ${o.backArm ? '' : arm(-20, Lh, o.bL ?? 12)}${o.hold || ''}${arm(20, Rh, o.bR ?? -12, o.cast)}${o.front || ''}</g></g>`;
};
// Couples de couleurs : fond, sol
const PAL = [['#FFC81F', '#F29A00'], ['#FF6A4A', '#D93A1E'], ['#2CCB7F', '#0B9B5B'], ['#FF9CC4', '#F26BA0'], ['#6FC3FF', '#2E8DE0'], ['#FFE14D', '#E0AE00'], ['#B79CFF', '#8A66EE'], ['#5FE0D8', '#17A89F'], ['#FF9A4A', '#E0701A']];
const C2 = { rouge: '#E8361F', bleu: '#1F4FFF', vert: '#0B9B5B', jaune: '#FFC81F', ciel: '#9BE7FF', nuit: '#1B1F4B', bois: '#7A4A24', gris: '#C9CEDB', rose: '#FF9CC4', orange: '#FF7A45' };
const large = (t, s) => t.length * s * .56;
// Texte ajusté à une largeur, sur une ou deux lignes
const texte = (t, x, y, w, s, f = K) => { const m = t.split('_'), l = m.length > 1 && large(t, s) > w ? [m.slice(0, Math.ceil(m.length / 2)).join(' '), m.slice(Math.ceil(m.length / 2)).join(' ')] : [m.join(' ')], z = Math.min(s, ...l.map(q => w / (q.length * .56))); return l.map((q, i) => T(x, y + z * .35 + (i - (l.length - 1) / 2) * z * 1.02, q, z.toFixed(1), f)).join(''); };
const roue = (x, r = 15) => O(x, -r, r, K) + O(x, -r, r * .38, W);
const temple = (lab, dess, f = '#FFE8C2') => [176, 176, R(-84, -14, 168, 14, W) + [-64, -24, 16, 56].map(x => R(x - 9 + 4, -96, 18, 82, f)).join('') + R(-84, -112, 168, 18, W) + P('M-92 -112L0 -172L92 -112Z', f) + (dess || '') + (lab ? R(-52, -110, 104, 14, K, 2, 2) + T(0, -98, lab, 13, W) : '')];
const immeuble = (w, h, f, c = 2, l = 4, x0 = 0) => R(x0 - w / 2, -h, w, h, f) + Array.from({ length: c * l }, (_, i) => R(x0 - w / 2 + 12 + (i % c) * ((w - 24 + 8) / c), -h + 14 + (i / c | 0) * ((h - 44) / l), (w - 24 - (c - 1) * 8) / c, (h - 44) / l - 12, '#FFE14D', 0, 3)).join('') + R(x0 - 9, -28, 18, 28, C2.nuit, 0, 3);
const facade = (lab, f, plus = '') => [150, 150, R(-70, -118, 140, 118, W) + R(-76, -150, 152, 36, f, 4) + T(0, -124, lab, Math.min(26, 230 / lab.length), W) + R(-54, -96, 42, 44, C2.ciel) + R(8, -92, 42, 92, C2.nuit) + O(42, -44, 3, C2.jaune, 3, 2) + plus];
// Objets posés au sol : (argument) => [largeur, hauteur, dessin], pied en 0,0
const SOL = {
  house: a => [178, 188, R(-68, -112, 136, 112, W) + P('M-88 -108L0 -184L88 -108Z', C2.rouge) + (a === 'hole' ? P('M22 -156l20 8l2 18l18 8l-8 -18l-14 -20Z', C2.nuit) + P('M44 -98q-7 10 0 14q7 -4 0 -14M30 -66q-7 10 0 14q7 -4 0 -14', C2.ciel, 3) : '') + R(-50, -88, 42, 42, C2.ciel) + P('M-29 -88v42M-50 -67h42', 'none', 3) + R(14, -72, 36, 72, C2.bleu) + O(42, -36, 3, W, 3, 2)],
  building: () => [100, 226, immeuble(92, 222, '#FF7A45', 2, 5)],
  block: () => [150, 200, immeuble(140, 196, '#B79CFF', 3, 4)],
  city: () => [196, 216, immeuble(62, 150, '#FF9CC4', 2, 3, -62) + immeuble(70, 212, C2.orange, 2, 5) + immeuble(58, 172, '#5FE0D8', 2, 4, 64)],
  museum: () => temple('MUSEUM', O(0, -134, 12, C2.rose)), court: () => temple('COURT', P('M0 -154v28M-16 -146h32M-22 -132q6 8 12 0M10 -132q6 8 12 0M-16 -146l-6 14M-16 -146l6 14M16 -146l-6 14M16 -146l6 14', 'none', 3)), bank: () => temple('BANK', O(0, -134, 15, C2.jaune) + T(0, -126, '£', 23), '#D8F5E3'),
  school: () => facade('SCHOOL', C2.bleu, P('M-54 -150v-34', 'none') + P('M-54 -184l26 8l-26 9Z', C2.jaune)), hospital: () => facade('HOSPITAL', C2.vert, R(-33 - 9, -82, 18, 18, W, 0, 0) + P('M-33 -86v24M-45 -74h24', 'none', 8).replace(K, C2.rouge)),
  gym: () => facade('GYM', K, P('M-52 -74h38', 'none', 5) + P('M-49 -84v20M-17 -84v20', 'none', 8)), station: () => facade('STATION', C2.rouge, O(0, -164, 17, W) + P('M0 -174v10h7', 'none', 3)),
  shop: a => [150, 150, R(-66, -128, 132, 128, W) + R(-52, -76, 60, 50, C2.ciel) + O(-34, -36, 9, C2.rouge) + O(-12, -36, 9, C2.vert) + R(20, -80, 34, 80, C2.nuit) + [0, 1, 2, 3, 4].map(i => P(`M${-75 + i * 30} -116h30v18a15 15 0 0 1 -30 0Z`, i % 2 ? W : C2.rouge)).join('') + R(-60, -148, 120, 32, C2.nuit, 4) + T(0, -124, a === 'stop' ? 'CLOSED' : 'SHOP', 22, W)],
  castle: () => [190, 180, ['-86,50', '36,50'].map(q => { const [x, w] = q.split(',').map(Number); return P(`M${x} 0V-150h11v12h9v-12h10v12h9v-12h11V0Z`, C2.gris); }).join('') + P('M-36 0V-104h12v12h12v-12h12v12h12v-12h12v12h12v-12h0V0Z', C2.gris) + P('M-18 0v-40a18 18 0 0 1 36 0V0Z', C2.nuit) + P('M61 -150v-28', 'none') + P('M61 -178l24 8l-24 8Z', C2.rouge) + R(-66, -116, 9, 18, K, 4, 0) + R(56, -116, 9, 18, K, 4, 0)],
  mountain: () => [210, 170, P('M-20 0L46 -124L108 0Z', '#8A90A3') + P('M-104 0L-24 -164L56 0Z', '#A8AFC4') + P('M-52 -106L-24 -164L4 -106L-10 -116L-24 -100L-38 -116Z', W)],
  tree: () => [96, 172, R(-10, -66, 20, 66, C2.bois) + P('M-20 -58a28 28 0 0 1 -14 -48a30 30 0 0 1 34 -56a30 30 0 0 1 34 56a28 28 0 0 1 -14 48Z', C2.vert)],
  car: a => [158, 78, P('M-76 -16V-34Q-74 -44 -58 -46L-34 -74H22L48 -46Q74 -44 76 -32V-16Z', a === 'red' ? C2.rouge : C2.bleu) + P('M-44 -46L-28 -66H-8V-46ZM2 -66H18L36 -46H2Z', C2.ciel, 3) + roue(-42, 16) + roue(42, 16) + O(70, -34, 4, C2.jaune, 5, 3)],
  bus: () => [196, 112, R(-94, -108, 188, 92, C2.rouge, 10) + [-80, -46, -12, 22].map(x => R(x, -94, 28, 34, C2.ciel, 2, 3)).join('') + R(58, -94, 26, 78, C2.ciel, 2, 3) + R(-94, -48, 146, 8, W, 0, 0) + roue(-54, 16) + roue(34, 16)],
  train: () => [222, 108, P('M-108 -14V-100H70Q104 -96 108 -30V-14Z', C2.vert) + P('M74 -88Q92 -84 98 -52H74Z', C2.ciel, 3) + [-96, -60, -24, 12].map(x => R(x, -84, 26, 30, C2.ciel, 2, 3)).join('') + R(-106, -42, 212, 9, C2.jaune, 0, 3) + [-80, -50, 30, 60].map(x => roue(x, 11)).join('') + P('M-114 0H114', 'none', 5)],
  bike: () => [134, 84, O(-40, -24, 24, 'none', 24, 6) + O(40, -24, 24, 'none', 24, 6) + `<path d="M-40 -24L-16 -62H22L-4 -24ZM-40 -24H-4M22 -62L40 -24M22 -62l-4 -16h16M-16 -62l-5 -12M-32 -74h20" fill="none" stroke="${K}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M-40 -24L-16 -62H22L-4 -24ZM-40 -24H-4M22 -62L40 -24" fill="none" stroke="#E8361F" stroke-width="5"/>`],
  table: () => [140, 80, R(-68, -80, 136, 14, C2.bois, 3) + P('M-54 -66V0M54 -66V0', 'none', 9)],
  chair: () => [66, 108, P('M-24 -104V0M24 -50V0M-24 -50H26', 'none', 10) + R(-31, -106, 13, 58, C2.orange, 4) + R(-30, -58, 60, 13, C2.orange, 4)],
  desk: () => [140, 118, R(-68, -74, 136, 13, W, 3) + P('M-56 -61V0M56 -61V0', 'none', 8) + R(16, -61, 40, 34, C2.jaune, 0, 3) + R(-40, -114, 60, 38, C2.nuit, 4) + P('M-52 -75h84', 'none', 6)],
  bed: a => [186, 96, R(-92, -92, 13, 92, C2.bois, 3) + R(80, -58, 11, 58, C2.bois, 3) + R(-80, -46, 160, 28, W, 6) + R(-74, -64, 46, 22, W, 9) + P('M-24 -50H80V-20H-24Q-34 -36 -24 -50Z', C2.bleu) + (a === 'hotel' ? R(-50, -128, 100, 32, C2.rouge, 5) + T(0, -104, 'HOTEL', 23, W) : '')],
  lamp: () => [74, 166, P('M0 -112V-6', 'none', 6) + R(-24, -9, 48, 9, K, 4) + P('M-20 -164H20L36 -112H-36Z', C2.jaune) + P('M-46 -96l-10 8M46 -96l10 8M0 -98v0', 'none', 4)],
  tv: () => [130, 116, R(-62, -112, 124, 78, K, 7) + R(-54, -104, 108, 62, C2.ciel, 3, 0) + P('M-14 -90L16 -73L-14 -56Z', C2.rouge) + P('M0 -34v20M-34 -4h68M-20 -14h40', 'none', 6)],
  box: () => [88, 74, R(-42, -58, 84, 58, '#D9A066', 2) + P('M-42 -58L-52 -74H-6L0 -58M42 -58L52 -74H6L0 -58', '#EBC08C') + R(-10, -58, 20, 18, W, 0, 3)],
  bag: () => [66, 236, P('M0 -400V-196M-20 -178L0 -200L20 -178', 'none', 4) + R(-27, -178, 54, 124, C2.rouge, 18) + P('M-27 -146h54M-27 -84h54', 'none', 6)],
  ring: () => [214, 128, P('M-104 0V-34H104V0Z', C2.nuit) + R(-104, -46, 208, 14, W) + P('M-96 -70H96M-96 -92H96M-96 -114H96', 'none', 7) + P('M-96 -70H96M-96 -92H96M-96 -114H96', 'none', 3).replaceAll(K, W) + R(-104, -124, 15, 80, C2.rouge, 4) + R(89, -124, 15, 80, C2.bleu, 4)],
  barrier: () => [140, 96, P('M-46 -30V0M46 -30V0', 'none', 9) + R(-66, -88, 132, 24, W, 4) + [0, 1, 2, 3].map(i => `<path d="M${-58 + i * 32} -66l12 -20h15l-12 20Z" fill="#E8361F"/>`).join('') + R(-66, -54, 132, 20, C2.rouge, 4)],
  door: a => [108, 200, R(-52, -200, 104, 200, W) + R(-42, -190, 84, 190, C2.vert) + O(28, -92, 5, W, 5, 3) + T(0, -146, a || '', 28, W)],
  wall: a => a === 'built' ? [170, 150, P('M-80 0V-96H-44V-120H-8V-72H28V-96H46V-48H80V0Z', '#FFE8C2') + P('M-80 -72H-8M-80 -48H46M-80 -24H80M-44 -96v24M-62 -72v24M-26 -72v24M10 -72v24M-44 -48v24M-8 -48v24M28 -48v24M-62 -24V0M-26 -24V0M10 -24V0M46 -24V0', 'none', 3) + P('M-88 0V-146M88 0V-146M-94 -132H94', 'none', 5)] : [116, 162, R(-54, -160, 108, 160, '#FFE8C2') + (a === 'half' ? P('M-54 -160H12L6 -120L16 -80L4 -40L12 0H-54Z', C2.vert) : '') + P('M-54 -120h108M-54 -80h108M-54 -40h108M-20 -160v40M22 -120v40M-20 -80v40M22 -40v40', 'none', 3)],
  mirror: () => [86, 190, O(0, -108, 38, W, 78) + O(0, -108, 30, C2.ciel, 69, 3) + P('M-14 -130L8 -152M-14 -106L14 -134', 'none', 4).replace(K, W) + P('M0 -30V-6M-24 -3h48', 'none', 7)],
  window: a => [128, 176, a === 'closed' ? R(-46, -172, 92, 104, W) + R(-38, -164, 34, 88, C2.ciel, 0, 3) + R(4, -164, 34, 88, C2.ciel, 0, 3) : R(-36, -172, 72, 104, C2.nuit) + P('M-36 -172L-60 -184V-56L-36 -68Z', C2.ciel) + P('M36 -172L60 -184V-56L36 -68Z', C2.ciel) + P('M-14 -128q10 -8 18 0t18 0M-18 -106q10 -8 18 0t18 0', 'none', 4).replace(K, W)],
  sign: a => { const w = Math.min(150, Math.max(92, large(a.split('_').sort((p, q) => q.length - p.length)[0], 26) + 26)); return [w + 6, 166, R(-6, -90, 12, 90, C2.bois) + R(-w / 2, -164, w, 80, { SOLD: C2.rouge, CANCELLED: C2.rouge, NO_ENTRY: C2.rouge, OPEN: C2.vert }[a] || '#FFE14D', 7) + texte(a, 0, -124, w - 18, 30, /SOLD|CANC|NO_|OPEN/.test(a) ? W : K)]; },
  paint: () => SOL.sign('WET_PAINT'),
  dog: () => [104, 78, P('M-36 -34V-3M-24 -30V-3M20 -30V-3M32 -34V-3', 'none', 10) + P('M-42 -46Q-58 -54 -52 -70', 'none', 8) + R(-42, -56, 78, 30, C2.bois, 14) + P('M22 -52V-72Q24 -80 34 -78H46Q58 -72 58 -60Q58 -52 44 -52Z', C2.bois) + P('M26 -76Q16 -74 18 -56Q28 -54 30 -70Z', '#5A3418', 3) + O(56, -64, 4, K, 4, 0) + O(42, -68, 2.5, K, 2.5, 0) + P('M24 -52h16', 'none', 6).replace(K, C2.rouge)],
  lion: () => [128, 108, P('M-46 -40V-3M-30 -36V-3M14 -36V-3M30 -40V-3', 'none', 12) + P('M-52 -52Q-72 -58 -64 -84', 'none', 6) + O(-64, -86, 7, C2.bois) + R(-52, -64, 88, 36, C2.jaune, 16) + O(34, -70, 34, '#C8651B', 34) + O(36, -68, 21, C2.jaune) + O(30, -72, 2.6, K, 3.5, 0) + O(44, -72, 2.6, K, 3.5, 0) + P('M32 -62h10l-5 6ZM37 -56v5M30 -48q7 6 14 0', K, 2)],
  cat: () => [84, 70, P('M-34 -14Q-52 -34 -36 -56', 'none', 7) + O(-8, -20, 27, C2.orange, 20) + P('M4 -34V-64L14 -54H28L38 -64V-34Q36 -22 21 -22T4 -34Z', C2.orange) + O(14, -42, 2.5, K, 3.5, 0) + O(28, -42, 2.5, K, 3.5, 0) + P('M18 -34q3 4 6 0', 'none', 2.5) + P('M10 -3h-22M28 -3h-14', 'none', 6)],
  coat: () => [84, 176, P('M0 -174V-4M-26 -2H26M-22 -168L0 -156L22 -168', 'none', 7) + P('M-14 -154H14L36 -134L30 -70L22 -72V-34H-22V-72L-30 -70L-36 -134Z', C2.orange) + P('M0 -152V-36', 'none', 3) + O(7, -112, 2.5, K, 2.5, 0) + O(7, -84, 2.5, K, 2.5, 0)],
  fire: () => [96, 122, `<g class="flamme">${P('M-36 -14Q-52 -52 -22 -78Q-20 -60 -10 -60Q-12 -98 12 -118Q12 -84 30 -70Q44 -46 34 -14Q24 -2 0 -2T-36 -14Z', C2.rouge)}${P('M-18 -14Q-22 -38 -2 -56Q2 -42 14 -36Q22 -14 0 -8T-18 -14Z', C2.jaune, 3)}</g>`],
  water: () => [168, 54, P('M-82 0V-34q14 -16 27 0t27 0t27 0t27 0t27 0t27 0V0Z', C2.bleu) + P('M-60 -16q10 -9 20 0t20 0M10 -14q10 -9 20 0t20 0', 'none', 4).replace(K, W)],
  boat: () => [150, 130, P('M-66 -34H66L46 -4H-46Z', C2.rouge) + P('M0 -34V-124', 'none', 6) + P('M6 -122L50 -46H6Z', W)],
  flag: () => [104, 172, P('M-42 -168V0', 'none', 7) + `<g transform="translate(-39 -164)">${R(0, 0, 88, 56, C2.bleu, 2)}<path d="M0 0L88 56M88 0L0 56" stroke="#fff" stroke-width="11"/><path d="M44 0V56M0 28H88" stroke="#fff" stroke-width="19"/><path d="M44 0V56M0 28H88" stroke="#E8361F" stroke-width="10"/>${R(0, 0, 88, 56, 'none', 2)}</g>`],
  trophy: () => [96, 128, R(-34, -36, 68, 36, C2.nuit, 3) + R(-20, -46, 40, 12, C2.jaune) + P('M0 -62V-44', 'none', 12) + P('M-24 -108Q-48 -108 -44 -90T-20 -78M24 -108Q48 -108 44 -90T20 -78', 'none', 6) + P('M-28 -124H28Q30 -66 0 -60Q-30 -66 -28 -124Z', C2.jaune) + P('M-12 -112v20', 'none', 5).replace(K, W)],
  cake: a => { const n = +a || 100, x = -40 + 80 * n / 100; return [112, 108, P('M0 -26V-6M-24 -3H24', 'none', 8) + R(-54, -32, 108, 9, W, 4) + (n < 100 ? `<path d="M${x} -76H40V-34H${x}" fill="none" ${st(3)} stroke-dasharray="5 6"/>` : '') + R(-40, -56, x + 40, 22, '#F3C98B', 0) + R(-40, -78, x + 40, 22, C2.rose, 0) + [-28, -4, 20].filter(q => q < x - 8).map(q => O(q, -84, 7, C2.rouge)).join('') + (n >= 100 ? P('M-16 -78v-18M8 -78v-18', 'none', 5) + O(-16, -101, 4, C2.jaune, 6, 3) + O(8, -101, 4, C2.jaune, 6, 3) : '')]; },
  case: () => [90, 84, P('M-16 -62v-16h32v16', 'none', 7) + R(-42, -64, 84, 60, C2.orange, 8) + P('M-22 -64v60M22 -64v60', 'none', 4)],
  plane: () => [184, 176, `<g transform="translate(0 -118) rotate(-10)">${P('M-80 -8L-96 -44H-74L-50 -14', C2.rouge)}${P('M-84 -14H40Q80 -12 84 4Q78 18 44 18H-54Q-80 16 -84 -14Z', W)}${P('M-10 6L-46 46H-20L36 6Z', C2.rouge)}${[-40, -18, 4, 26].map(x => O(x, -2, 5, C2.ciel, 5, 3)).join('')}${P('M56 -10Q70 -8 76 2H54Z', C2.ciel, 3)}</g>` + P('M-86 -58h-26M-72 -38h-34', 'none', 5)],
};
// Petits objets, dessinés grands, centrés en 0,0 dans un carré de 80
const PETIT = {
  key: () => `<g transform="rotate(-35)">${O(-16, 0, 17, C2.jaune) + O(-16, 0, 6, W, 6, 3) + P('M1 0H36M24 0v12M35 0v12', 'none', 8)}</g>`,
  letter: () => R(-32, -22, 64, 44, W, 3) + P('M-32 -20L0 6L32 -20', 'none') + O(0, 6, 6, C2.rouge, 6, 3),
  paper: a => (a === 'torn' ? P('M-26 -34H22V-6L10 2L0 -8L-12 4L-26 -6Z', W) + P('M-26 8L-12 16L0 6L10 14L22 6V36H-26Z', W) + P('M-16 -22h28', 'none', 3) : R(-26, -35, 52, 70, W, 3) + P('M-15 -22h30M-15 -10h30M-15 2h30', 'none', 3.5)) + (a === 'sign' ? P('M-14 22q6 -14 10 -2t10 -4t10 2', 'none', 4).replace(K, C2.bleu) : a === 'torn' ? P('M-16 24h28', 'none', 3) : P('M-15 14h16', 'none', 3.5)),
  phone: () => R(-19, -34, 38, 68, K, 8) + R(-13, -26, 26, 48, C2.ciel, 2, 0) + O(0, 28, 2.5, W, 2.5, 0),
  money: () => `<g transform="rotate(-8)">${R(-35, -20, 70, 40, '#5FE3A1', 4)}${O(0, 0, 13, W, 13, 3)}${T(0, 8, '£', 22)}${P('M-27 -12v24M27 -12v24', 'none', 3)}</g>`,
  heart: () => P('M0 30C-46 0 -34 -34 -14 -30Q-3 -28 0 -16Q3 -28 14 -30C34 -34 46 0 0 30Z', C2.rouge),
  crown: () => P('M-34 24L-38 -20L-17 0L0 -30L17 0L38 -20L34 24Z', C2.jaune) + O(0, 10, 6, C2.rouge, 6, 3) + O(-19, 12, 4, C2.bleu, 4, 3) + O(19, 12, 4, C2.bleu, 4, 3),
  map: () => P('M-36 -24L-12 -32L12 -24L36 -32V24L12 32L-12 24L-36 32Z', '#D8F5E3') + P('M-12 -32V24M12 -24V32', 'none', 3) + `<path d="M-28 16Q-10 -10 4 4T26 -14" fill="none" stroke="#E8361F" stroke-width="5" stroke-dasharray="6 6"/>`,
  pizza: () => P('M-32 -22Q0 -40 32 -22L2 36Z', C2.jaune) + P('M-34 -22Q0 -42 34 -22', 'none', 10) + P('M-33 -22Q0 -41 33 -22', 'none', 4).replace(K, '#D9822B') + O(-8, -10, 6, C2.rouge, 6, 3) + O(10, -6, 6, C2.rouge, 6, 3) + O(1, 12, 5, C2.rouge, 5, 3),
  milk: () => P('M-20 -12L-10 -30H10L20 -12V34H-20Z', W) + P('M-20 -12H20', 'none') + R(-20, 0, 40, 18, C2.bleu, 0, 3) + T(0, 14, 'MILK', 14, W) + R(-10, -38, 20, 9, C2.bleu, 2, 3),
  umbrella: () => P('M0 -28V26q0 9 8 9t8 -9', 'none', 6) + P('M-38 0Q-34 -34 0 -34T38 0Q26 -10 13 0Q0 -10 -13 0Q-26 -10 -38 0Z', '#7B3FF2'),
  book: () => P('M0 -20Q-18 -32 -36 -24V22Q-18 14 0 26Q18 14 36 22V-24Q18 -32 0 -20Z', W) + P('M0 -20V26M-26 -12h15M-26 0h15M11 -12h15M11 0h15', 'none', 3),
  music: () => P('M-14 20V-26L22 -34V12', 'none', 6) + O(-22, 21, 10, K, 8, 0) + O(14, 13, 10, K, 8, 0),
  q: () => T(0, 25, '?', 74), ok: () => P('M-26 2L-8 22L28 -20', 'none', 17) + P('M-26 2L-8 22L28 -20', 'none', 9).replace(K, '#5FE3A1'),
  gavel: () => `<g transform="rotate(-35)">${R(-4, -6, 46, 11, C2.bois, 4)}${R(-22, -24, 24, 46, C2.bois, 5)}</g>` + R(-30, 26, 44, 9, K, 3),
  tea: () => P('M-26 -10H18V10Q16 26 -4 26T-26 10Z', W) + P('M18 -4q16 0 14 12t-16 8', 'none', 5) + P('M-14 -20q-5 -7 0 -14M4 -20q-5 -7 0 -14', 'none', 4),
  coffee: () => P('M-20 -20H20L14 32H-14Z', W) + R(-24, -30, 48, 11, C2.bois, 3) + P('M-18 -4H18L16 14H-16Z', C2.bois, 3),
};
const FOND = { key: '#fff', music: '#fff', q: '#FFE14D', ok: '#fff', heart: '#fff', map: '#fff' };
const medaille = (h, f = W) => O(0, 0, 50, f) + h;
const ciel = { sun: 1, moon: 1, rain: 1, snow: 1, cloud: 1 };
const horloge = a => { const [h, m] = a === 'NOW' ? [10, 10] : a.split(':').map(Number), q = (g, l) => { const r = (g - 90) * Math.PI / 180; return `M0 0L${(Math.cos(r) * l).toFixed(1)} ${(Math.sin(r) * l).toFixed(1)}`; };
  return O(0, 0, 44, W, 44, 6) + [0, 90, 180, 270].map(g => `<path d="M0 -36v6" transform="rotate(${g})" ${st(4)}/>`).join('') + P(q((h % 12) * 30 + m / 2, 19), 'none', 7) + P(q(m * 6, 30), 'none', 5).replace(K, a === 'NOW' ? K : C2.rouge) + R(-34, 48, 68, 25, K, 6) + T(0, 67, a, 20, W); };
const calendrier = a => R(-42, -40, 84, 82, W, 8) + P('M-42 -18V-32Q-42 -40 -34 -40H34Q42 -40 42 -32V-18Z', /^(TODAY|NOW)$/.test(a) ? C2.vert : C2.rouge) + P('M-22 -46v12M22 -46v12', 'none', 5) + texte(a, 0, 12, 72, 32);
const fleche = g => `<g transform="rotate(${g})">${P('M-40 0H30M10 -24L36 0L10 24', 'none', 19)}${P('M-40 0H30M10 -24L36 0L10 24', 'none', 10).replace(K, '#fff')}</g>`;
// ---- postures : main gauche L, main droite R, jambes, ce qu'on tient, place prise à gauche et à droite
const tient = (x, y, h, s = .62) => G(x, y, s, h);
const POSE = {
  gloves: { gloves: 1, L: [32, -112], R: [54, -132], bL: 20, bR: 14, legs: [[-26, 0], [22, 0]], ex: [44, 72] },
  walk: { legs: [[-30, 0], [28, 0]], L: [-34, -92], R: [36, -94], ex: [46, 46] },
  run: { legs: [[-46, -18], [38, 0]], kL: 14, kR: -8, L: [-46, -112], R: [44, -128], bL: -14, bR: -20, tilt: 7, front: P('M-66 -120h-24M-60 -92h-30M-66 -64h-22', 'none', 5), ex: [94, 58] },
  case: { R: [44, -62], bR: 0, front: P('M36 -52v-10h18v10', 'none', 6) + R(24, -52, 44, 38, C2.orange, 6), ex: [44, 72] },
  phone: { R: [37, -146], bR: 24, front: tient(38, -160, PETIT.phone(), .52), ex: [42, 58] },
  paper: { R: [48, -108], bR: -14, front: tient(56, -118, PETIT.paper(), .62), ex: [42, 78] },
  book: { L: [18, -96], R: [46, -96], bL: 20, front: tient(34, -106, PETIT.book(), .78), ex: [42, 66] },
  sign: { L: [22, -88], R: [52, -100], bL: 18, front: tient(44, -90, PETIT.paper('sign'), .62) + `<g transform="translate(56 -104) rotate(30)">${R(-4, -26, 8, 28, C2.bleu, 2, 3)}</g>`, ex: [42, 76] },
  money: { R: [50, -112], front: tient(62, -120, PETIT.money(), .74), ex: [42, 94] },
  key: { R: [48, -116], front: tient(58, -130, PETIT.key(), .8), ex: [42, 90] },
  cup: { R: [44, -114], front: tient(52, -124, PETIT.tea(), .62), ex: [42, 74] },
  pizza: { R: [46, -116], front: tient(54, -126, PETIT.pizza(), .7), ex: [42, 80] },
  gift: { L: [14, -88], R: [52, -88], bL: 22, front: R(14, -122, 46, 36, C2.rose, 3) + P('M37 -122v36M14 -108h46M37 -122q-16 -16 -14 0M37 -122q16 -16 14 0', 'none', 4), ex: [42, 68] },
  box: { L: [12, -84], R: [54, -84], bL: 22, front: R(10, -122, 54, 40, '#D9A066', 3) + R(30, -122, 14, 12, W, 0, 3), ex: [42, 72] },
  stop: { R: [66, -132], bR: 0, front: O(66, -134, 0, 'none', 0, 0) + P('M84 -152v36M94 -146v24', 'none', 5), ex: [42, 100] },
  point: { R: [62, -122], bR: 0, front: P('M66 -124L84 -130', 'none', 8), ex: [42, 90] },
  wave: { R: [50, -182], bR: 14, front: P('M66 -200q8 8 6 18M76 -208q12 14 8 30', 'none', 4), ex: [42, 88] },
  push: { L: [54, -104], R: [60, -120], bL: 0, bR: 0, legs: [[-40, 0], [4, 0]], tilt: 4, ex: [50, 72] },
  think: { R: [16, -128], bR: -34, look: 5, ex: [42, 48] },
  hammer: { R: [52, -156], bR: 8, front: `<g transform="translate(54 -158) rotate(24)">${R(-4, -34, 9, 46, C2.bois, 3, 3)}${R(-18, -50, 38, 19, '#8A90A3', 3)}</g>`, ex: [42, 92] },
  paint: { R: [52, -146], bR: 6, front: P('M52 -146L60 -182', 'none', 7) + R(34, -206, 54, 25, C2.vert, 6), ex: [42, 92] },
  umbrella: { R: [26, -132], bR: -26, front: P('M28 -140V-232', 'none', 6) + P('M-46 -210Q-38 -262 28 -262T102 -210Q84 -222 66 -210Q47 -222 28 -210Q9 -222 -9 -210Q-28 -222 -46 -210Z', '#7B3FF2'), ex: [54, 106], ht: 266 },
  kneel: { hip: -46, legs: [[-34, 0], [24, 0]], kL: -12, kR: -34, L: [38, -72], R: [46, -88], ex: [52, 62], ht: 186 },
  cast: { R: [44, -100], bR: 26, cast: 1, ex: [42, 62] },
  glasses: { lun: 1 }, flat: { m: 'flat' }, smile: {}, grin: { m: 'grin' }, sad: { m: 'sad', b: 'worry' }, mad: { m: 'grit', b: 'mad' }, wow: { m: 'wow', b: 'up' },
  sleep: {}, worry: { m: 'flat', b: 'worry', sueur: 1 },
};
const QUI = Object.keys(WHO);
const dort = (id, o) => { const c = WHO[id]; return [200, 118, R(-98, -92, 13, 92, C2.bois, 3) + R(86, -58, 11, 58, C2.bois, 3) + R(-86, -46, 172, 28, W, 6) + R(-82, -70, 58, 28, W, 11) + `<g class="buste" data-q="${id}"><g transform="translate(-46 -72) rotate(-16) scale(.86)">${c.back ? c.back() : ''}${c.head(c.skin)}${P('M-17 3q5 5 10 0M8 3q5 5 10 0', 'none', 3.5)}${P('M-5 17q6 4 12 0', 'none', 3.5)}</g></g>` + P('M-20 -46Q-4 -78 24 -74T86 -46V-18H-20Q-32 -32 -20 -46Z', C2.bleu) + (o.cast ? `<g transform="translate(20 -78) rotate(-14)">${R(-26, -10, 56, 21, C2.ciel, 10)}</g>` : '') + `<g class="zz">${T(2, -96, 'z', 30)}${T(24, -112, 'z', 23)}</g>`]; };
const perso = (id, mods, flip) => { const o = { m: 'smile' }, ex = [42, 42]; let ht = 206;
  for (const z of mods) { const q = POSE[z]; if (!q) { console.warn('posture ?', z); continue; } if (o.gloves && z !== 'gloves' && q.R) Object.assign(o, { ...q, gloves: 1 }); else Object.assign(o, q); if (q.ex) { ex[0] = Math.max(ex[0], q.ex[0]); ex[1] = Math.max(ex[1], q.ex[1]); } ht = Math.max(ht, q.ht || 0); }
  o.flip = flip; if (flip && o.front) o.front = o.front.replace(/<text x="0"/g, '<text transform="scale(-1 1)" x="0"'); if (id === 'kid') { o.s = .66; ht *= .66; ex[0] *= .66; ex[1] *= .66; }
  if (mods.includes('sleep')) { const d = dort(id, o); return { g: 100, d: 100, h: d[1], tx: -46, ty: -128, v: d[2], assis: 1 }; }
  const hd = (o.hip || -62) - 92; o.front = (o.front || '') + (o.sueur ? P(`M-40 ${hd - 20}q-7 10 0 14q7 -4 0 -14`, C2.ciel, 3) : '') + (o.lun ? `<g transform="translate(3 ${hd})" fill="none" ${st(3.5)}><circle cx="-11" cy="3" r="10"/><circle cx="13" cy="3" r="10"/></g>` : '');
  return { g: flip ? ex[1] : ex[0], d: flip ? ex[0] : ex[1], h: ht, tx: 0, ty: -ht, v: person(id, o) }; };
// ---- lecture du mini-langage
const JETON = /(?:[^\s"(]|"[^"]*"|\([^)]*\))+/g;
const coupe = s => { const i = s.search(/\|(?=tl |w |b )/); return i < 0 ? [s.trim(), ''] : [s.slice(0, i).trim(), s.slice(i + 1).trim()]; };
const chose = nom => { // un objet seul : { g, d, h, v }
  const m = nom.match(/^([!~]*)([a-z]+(?:-(?:up|down|left))?)(?:\(([^)]*)\))?(?:\.([a-z]+))?([+-]?)$/); if (!m) { console.warn('objet ?', nom); return { g: 40, d: 40, h: 80, v: T(0, -40, nom, 20) }; }
  if (QUI.includes(m[2])) { const c = WHO[m[2]], v = `<g transform="translate(0 6) scale(.92)">${c.back ? c.back() : ''}${c.head(c.skin)}<g fill="${K}"><ellipse cx="-9" cy="3" rx="3.6" ry="5"/><ellipse cx="13" cy="3" rx="3.6" ry="5"/></g>${m[2] === 'ravi' ? P('M-13 15q8 -7 16 -1q8 -6 16 1q-8 5 -16 2q-8 3 -16 -2Z', K, 2) : P('M-7 16q9 8 18 0', 'none', 3.5)}</g>`; return { g: 44, d: 44, h: 90, v, nu: v }; }
  const [, pre, id, arg, mod, z] = m, a = arg ?? mod, e = z === '+' ? 1.35 : z === '-' ? .62 : 1; let r;
  if (SOL[id]) { const [w, h, v] = SOL[id](a); r = { g: w / 2, d: w / 2, h, v }; }
  else if (id === 'cal') r = { g: 56, d: 56, h: 164, v: G(0, -110, 1.25, calendrier(a || '')) };
  else if (id === 'clock') r = { g: 52, d: 52, h: 164, v: G(0, -116, 1.1, horloge(a || '3:00')) };
  else if (id.startsWith('arrow')) r = { g: 46, d: 46, h: 142, v: G(0, -100, 1, fleche({ arrow: 0, 'arrow-up': -90, 'arrow-down': 90, 'arrow-left': 180 }[id])) };
  else if (PETIT[id]) r = { g: 52, d: 52, h: 158, v: G(0, -106, 1, medaille(PETIT[id](a), FOND[id] || W)), nu: PETIT[id](a) };
  else if (ciel[id]) r = { g: 44, d: 44, h: 100, v: G(0, -60, 1, astre(id)), nu: astre(id) };
  else { console.warn('objet ?', nom); r = { g: 40, d: 40, h: 80, v: T(0, -40, id, 20) }; }
  if (e !== 1) r = { g: r.g * e, d: r.d * e, h: r.h * e, v: `<g transform="scale(${e})">${r.v}</g>` };
  if (pre.includes('~')) r.v = `<g class="fantome">${r.v}</g>`; if (pre.includes('!')) r.v += croix(0, -r.h / 2, 1.7);
  r.pre = pre; return r; };
const croix = (x, y, s = 1) => `<g class="pop" style="--d:.3s">${G(x, y, s, `<path d="M-20 -20L20 20M20 -20L-20 20" stroke="${K}" stroke-width="18" stroke-linecap="round"/><path d="M-20 -20L20 20M20 -20L-20 20" stroke="#E8361F" stroke-width="10" stroke-linecap="round"/>`)}</g>`;
const nuee = (f = W) => P('M-34 18a16 16 0 0 1 -2 -32a22 22 0 0 1 40 -10a18 18 0 0 1 28 12a15 15 0 0 1 0 30Z', f);
const astre = id => id === 'sun' ? [0, 45, 90, 135, 180, 225, 270, 315].map(g => `<path d="M0 -38v-11" transform="rotate(${g})" ${st(6)}/>`).join('') + O(0, 0, 27, C2.jaune) : id === 'moon' ? P('M10 -34A34 34 0 1 0 30 18A27 27 0 0 1 10 -34Z', W) : nuee(id === 'cloud' ? W : '#8A90A3') + (id === 'rain' ? P('M-22 26l-5 13M-2 26l-5 13M18 26l-5 13', 'none', 5) : id === 'snow' ? [-20, 0, 20].map(x => O(x, 33, 5, W, 5, 3)).join('') : '');
const penseeOu = (t, dir) => { const vide = t.startsWith('~'), q = chose(t.replace(/^~/, '')), h = q.nu || q.v, H = q.nu ? 80 : q.h, w = q.nu ? 80 : q.g + q.d, s = Math.min(62 / w, 50 / H, .8);
  return `<g class="pense">${O(0, 0, 52, W, 38)}${O(-dir * 16, 48, 8, W)}${O(-dir * 24, 64, 5, W)}<g transform="translate(0 ${q.nu ? 0 : H * s / 2}) scale(${s.toFixed(3)})" >${h}</g>${vide ? croix(22, 14, .5) : ''}</g>`; };
const dit = (t, dir) => { const w = Math.max(64, large(t, 25) + 34); return [w, `<g class="pop">${P(`M${-w / 2 + 14} -24H${w / 2 - 14}q14 0 14 14V8q0 14 -14 14H${dir * 4 + 14}L${-dir * 8} 42L${dir * 4 - 6} 22H${-w / 2 + 14}q-14 0 -14 -14V-10q0 -14 14 -14Z`, W)}${T(0, 8, esc_(t), 25)}</g>`]; };
const esc_ = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// Compose une scène : renvoie { w, h, items, fond }
const scene = src => { let [sc] = coupe(src); if (/hammer/.test(sc)) sc = sc.replace('wall(half)', 'wall(built)'); const jet = sc.match(JETON) || [], fond = [], it = [], compte = {}; let hotel = false; if (/\.sleep/.test(sc)) { const b = jet.findIndex((t, i) => i && /^bed(\(|$)/.test(t) && /\.sleep/.test(jet[i - 1])); if (b > 0) hotel = jet.splice(b, 1)[0] !== 'bed'; } let nJ = jet.filter(t => !ciel[t.replace(/[+\-!~]/g, '')]).length;
  jet.forEach((t, i) => { let bu = '', pe = ''; const seul = t.replace(/[+-]$/, ''); if (ciel[seul] && nJ) { fond.push(seul); return; }
    t = t.replace(/"([^"]*)"/, (_, q) => { bu = q; return ''; }); const k = t.indexOf('^'); if (k > 0) { pe = t.slice(k + 1); t = t.slice(0, k); }
    const m = t.match(/^([!~]*)([a-z]+)((?:\.[a-z]+)*)([+-]?)$/), der = it.length > 0; let o, dir = der ? -1 : 1;
    if (m && QUI.includes(m[2])) { const reste = jet.slice(i + 1).some(x => !ciel[x.replace(/[+\-!~]/g, '')]); if (der && reste) dir = 1; const mods = m[3].split('.').filter(Boolean); o = perso(m[2], mods, dir < 0); const e = m[4] === '+' ? 1.25 : m[4] === '-' ? .6 : 1; if (e !== 1) { o.v = `<g transform="scale(${e})">${o.v}</g>`; for (const z of ['g', 'd', 'h', 'tx', 'ty']) o[z] *= e; } if (m[1].includes('~')) o.v = `<g class="fantome">${o.v}</g>`; if (m[1].includes('!')) o.v += croix(0, -100, 1.7); o.k = m[2]; if (hotel && /sleep/.test(m[3])) { o.v += R(20, -150, 100, 32, C2.rouge, 5) + T(70, -126, 'HOTEL', 23, W); o.h = 154; o.d += 24; } if (/walk|run/.test(m[3])) o.marche = dir; }
    else { o = chose(t); o.k = t.replace(/[^a-z-].*$|[+-]$/g, '') || t; o.tx = 0; o.ty = -o.h; if (pe && t === 'box') { const q = chose(pe); o.v = G(0, -92, .85, q.nu || q.v) + o.v; o.h += 54; pe = ''; } if (pe) { const q = chose(pe), s = .62; o.v += G(0, -o.h - (q.nu ? 26 : 0), s, q.nu || q.v); o.h += (q.nu ? 52 : q.h * s); pe = ''; } }
    if (bu) { const [w, v] = dit(bu, dir); let dx = 0; o.bu = [w, v]; const dem = w / 2, g = o.g, d = o.d; dx = dir * Math.max(0, Math.min(24, dem - 40)); o.g = Math.max(g, dem - o.tx - dx); o.d = Math.max(d, dem + o.tx + dx); o.v += `<g transform="translate(${o.tx + dx} ${o.ty - 44})">${v}</g>`; o.h2 = -o.ty + 70; }
    if (pe) { const dx = dir * 16; o.v += `<g transform="translate(${o.tx + dx} ${o.ty - 72})">${penseeOu(pe, dir)}</g>`; o.h2 = -o.ty + 112; o.g = Math.max(o.g, 54 - o.tx - dx); o.d = Math.max(o.d, 54 + o.tx + dx); }
    compte[o.k] = (compte[o.k] || 0) + 1; o.k += compte[o.k]; it.push(o); });
  let x = 14, h = 130; it.forEach((o, i) => { x += o.g; o.x = x; x += o.d + 14; h = Math.max(h, o.h2 || 0, o.h); });
  return { w: x, h: h + 14, it, fond }; };
const meteo = (f, w, h) => { const n = Math.ceil((w + 260) / 34); let s = '';
  if (f.includes('rain') || f.includes('snow')) { const neige = f.includes('snow'); s = `<g class="${neige ? 'neige' : 'pluie'}">` + Array.from({ length: n * 6 }, (_, i) => { const x = -130 + (i % n) * 34 + ((i / n | 0) % 2) * 17, y = -h - 90 + (i / n | 0) * 80 + (i * 37 % 40); return neige ? `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="${K}" stroke-width="2.5"/>` : `<path d="M${x} ${y}l-7 20" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path d="M${x} ${y}l-7 20" stroke="#9BE7FF" stroke-width="3.500" stroke-linecap="round"/>`; }).join('') + '</g>'; }
  const a = f.find(q => q === 'sun' || q === 'moon' || q === 'cloud'); return s + (a ? `<g class="astre">${G(w - 34, -h + 26, .9, astre(a))}</g>` : ''); };
// Dessin complet d'une scène. forme : { w, h } imposés pour garder le même cadre d'une étape à l'autre.
const dessine = (src, sol = '#F29A00', forme) => { const s = scene(src); let w = Math.max(s.w, forme ? forme.w : 0, 270), h = Math.max(s.h, forme ? forme.h : 0, 190), dx = (w - s.w) / 2;
  if (s.fond.length && !s.it.length) h = 190; if (s.fond.some(q => q === 'sun' || q === 'moon' || q === 'cloud') && s.it.length && (s.it[s.it.length - 1].h2 || s.it[s.it.length - 1].h) > h - 60) h += 52;
  return `<svg class="scn" viewBox="0 ${-h} ${w.toFixed(0)} ${h + 22}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="M-900 0H1800V900H-900Z" fill="${sol}"/><path d="M-900 0H1800" ${st()}/>${s.fond.includes('sun') || s.fond.includes('moon') || s.fond.includes('cloud') ? meteo(s.fond.filter(q => !/rain|snow/.test(q)), w, h) : ''}${s.fond.includes('snow') ? meteo(['snow'], w, h) : ''}${s.it.map(o => `<g class="act${o.marche ? ' marche' : ''}" data-k="${o.k}" data-x="${(o.x + dx).toFixed(1)}" style="transform:translate(${(o.x + dx).toFixed(1)}px,0)${o.marche ? `;--m:${-26 * o.marche}px` : ''}">${o.v}</g>`).join('')}${s.fond.includes('rain') ? meteo(['rain'], w, h) : ''}</svg>`; };
// ---- bandes : ligne du temps, barres comparées, mots à assembler
const bande = src => coupe(src)[1].split(/\s*\|(?=tl |w |b )/).map(b => { if (!b) return ''; const t = b[0] === 't' ? 'tl' : b[0], c = b.slice(t.length).trim(); return { tl: ligneTemps, b: barres, w: tuiles }[t](c); }).join('');
const ligneTemps = c => { const X = v => 16 + v * 36.4, p = c.split(/,(?=[-~.xn])/).map(z => { const [a, ...l] = z.split('='); return [a.trim(), l.join('=')]; }), nn = p.find(z => z[0][0] === 'n'), now = nn ? +nn[0].slice(1) * 10 : null; let s = P('M10 50H388M376 40l12 10l-12 10', 'none', 5), i = 0, lab = '';
  const D = () => `style="--d:${(i++ * .28).toFixed(2)}s"`, L = (x, t, haut) => { const w = large(t, 19); x = Math.max(w / 2 + 6, Math.min(394 - w / 2, x)); lab += T(x.toFixed(0), haut ? 25 : 86, esc_(t), 19); };
  const arc = p.some(z => z[0][0] === '~');
  for (const [a, l] of p) { let m;
    if (m = a.match(/^-(\d)-(\d)$/)) { s += `<g class="pousse" ${D()}>${R(X(+m[1]), 38, X(+m[2]) - X(+m[1]), 24, C2.bleu, 7)}</g>`; if (l) L((X(+m[1]) + X(+m[2])) / 2, l, 1); }
    else if (m = a.match(/^~(\d)-(\d)$/)) { const u = X(+m[1]), v = X(+m[2]), d = `M${u} 40Q${(u + v) / 2} -14 ${v} 36`; s += `<g class="on"><path class="arc" pathLength="1" d="${d}" fill="none" stroke="${K}" stroke-width="15" stroke-linecap="round"/><path class="arc" pathLength="1" d="${d}" fill="none" stroke="#1F4FFF" stroke-width="7" stroke-linecap="round"/></g>`; }
    else if (m = a.match(/^\.(\d)$/)) { s += `<g class="pop" ${D()}>${O(X(+m[1]), 50, 12, C2.jaune)}</g>`; if (l) L(X(+m[1]), l, !arc && (now === null || Math.abs(+m[1] - now) < 3.4)); }
    else if (m = a.match(/^x(\d)$/)) s += `<g class="pop" ${D()}>${G(X(+m[1]), 50, .72, croix(0, 0))}</g>`; }
  if (now !== null) { s += P(`M${X(now)} 34v32`, 'none', 7); lab += R(X(now) - 50, 69, 100, 24, K, 6) + T(X(now), 87, 'maintenant', 18, W); }
  return `<svg class="bande tl" viewBox="0 0 400 100" aria-hidden="true">${s}${lab}</svg>`; };
const barres = c => { const p = c.split(',').map(z => z.split('=')), H = p.length * 34 + 12, F = [C2.bleu, C2.jaune, '#5FE3A1'];
  return `<svg class="bande bb" viewBox="0 0 400 ${H}" aria-hidden="true">${p.map(([v, l], i) => { const y = 8 + i * 34, w = v * 37, t = l ? l.trim() : '', tw = large(t, 19) + 16, dedans = w > tw + 6; return R(14, y, 372, 26, '#EDEFF5', 7, 3) + `<g class="pousse" style="--d:${i * .3}s">${R(14, y, w, 26, F[i % 3], 7)}</g>` + (t ? T(dedans ? 14 + w / 2 : 14 + w + 10, y + 20, esc_(t), 19, dedans && i % 3 === 0 ? W : K, dedans ? 'middle' : 'start') : ''); }).join('')}</svg>`; };
const mt = t => { t = esc_(t.trim()); let h = 0; t = t.replace(/\*\s*/g, () => { h = 1; return '\u0001'; }); const [a, b] = t.split('\u0001'); const suf = q => q.replace(/([a-z])-(ing|ly|ed|s|er|est)\b/gi, '$1<em>$2</em>'); return { cle: h && !(a || '').trim(), h: h && (a || '').trim() ? suf(a) + '<mark>' + suf(b) + '</mark>' : suf(h ? b : t) }; };
const tuiles = c => { const g = []; for (const z of c.split('|')) { let t = z.trim(); if (!t) continue; if (t[0] === '=') { const s = t.slice(1).trim(); if (g.length && !g[g.length - 1].s && g[g.length - 1].t) g[g.length - 1].s = s; else g.push({ t: '', s }); continue; } const k = t.indexOf(' = '); let s = ''; if (k > 0) { s = t.slice(k + 3); t = t.slice(0, k); } const x = /^x(?=\S)/.test(t) ? (t = t.slice(1), 1) : 0; g.push({ ...{ x, s }, t }); }
  return `<div class="bande tuiles">${g.map((q, i) => { const m = mt(q.t); return `<span class="tq pop${q.x ? ' non' : m.cle ? ' cle' : ''}" style="--d:${(i * .16).toFixed(2)}s">${q.t ? `<b lang="en">${m.h}</b>` : ''}${q.s ? `<small>${esc_(q.s)}</small>` : ''}</span>`; }).join('')}</div>`; };
