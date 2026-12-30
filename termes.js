// Les mots de la grammaire, expliqués simplement. Chaque terme qui apparaît dans une explication est souligné ; on le touche, une bulle s'ouvre.
// [clé, ce qui le déclenche dans le texte, nom affiché, définition, exemple, traduction]
const TERMES = [
  ['preterit', 'passé terminé \\(prétérit\\)|prétérit|passé terminé', 'Le passé terminé (prétérit)', 'La 2e forme du verbe. Elle raconte une action finie, à un moment fini : hier, l’an dernier, en 2015.', 'We sold the house last year.', 'Nous avons vendu la maison l’an dernier.'],
  ['participe', 'participe passé|participes?', 'Le participe passé', 'La 3e forme du verbe. Elle suit have, has, had (he has gone) ou be (it is gone). Elle peut aussi décrire un nom : a broken window.', 'She has written three books.', 'Elle a écrit trois livres.'],
  ['base', 'forme de base|base verbale|verbe nu|verbe tout nu|infinitif', 'La forme de base', 'Le verbe comme dans le dictionnaire, sans rien ajouter. On dit aussi la 1re forme.', 'You must call the bank.', 'Tu dois appeler la banque.'],
  ['deux', '2e forme', 'La 2e forme', 'Le verbe au passé terminé : went, bought, saw. Elle s’emploie seule, sans have.', 'I saw Max yesterday.', 'J’ai vu Max hier.'],
  ['trois', '3e forme', 'La 3e forme', 'La forme qui suit have, has, had ou be : he has gone, he is gone. On l’appelle le participe passé.', 'I have seen this film.', 'J’ai vu ce film.'],
  ['un', '1re forme', 'La 1re forme', 'La forme de base du verbe : go, buy, see.', 'I see my coach on Fridays.', 'Je vois mon coach le vendredi.'],
  ['irreg', 'verbes? irréguliers?|irréguliers?', 'Un verbe irrégulier', 'Un verbe dont la 2e et la 3e formes s’apprennent par cœur, au lieu de prendre -ed.', 'write, wrote, written', 'écrire'],
  ['reg', 'verbes? réguliers?|réguliers?', 'Un verbe régulier', 'Un verbe qui prend simplement -ed au passé. La 2e et la 3e formes sont identiques.', 'sign, signed, signed', 'signer'],
  ['passif', 'passif', 'Le passif', 'On parle de ce qui subit l’action, pas de celui qui agit. En anglais : be + 3e forme.', 'The clause was written by a lawyer.', 'La clause a été écrite par une avocate.'],
  ['negation', 'négation', 'La négation', 'La phrase qui dit non. Au passé, l’anglais met didn’t devant la forme de base.', 'They didn’t sign.', 'Ils n’ont pas signé.'],
  ['modal', 'modaux|modal', 'Un modal', 'Un petit verbe qui se met devant un autre : can, must, should, will, may. Il ne prend pas de -s, et le verbe qui suit reste à la forme de base.', 'You should rest.', 'Tu devrais te reposer.'],
  ['auxiliaire', 'auxiliaires?', 'Un auxiliaire', 'Un verbe qui aide un autre verbe : do, have, be. Il porte le temps, la question ou la négation.', 'Did you call?', 'As-tu appelé ?'],
  ['sujet', 'sujets?', 'Le sujet', 'Qui fait l’action, ou de qui on parle. En anglais, il se place devant le verbe.', 'My brother works in Leeds.', 'Mon frère travaille à Leeds.'],
  ['complement', 'compléments?', 'Le complément', 'Ce qui complète le verbe : quoi, qui, où, quand.', 'She signed the lease.', 'Elle a signé le bail.'],
  ['ing', 'forme en -ing|-ing', 'La forme en -ing', 'Le verbe + -ing. Après be, elle montre une action en train de se faire. Elle suit aussi une préposition.', 'He is training.', 'Il est en train de s’entraîner.'],
  ['present', 'présent simple|présent', 'Le présent', 'Pour ce qui est vrai ou habituel. C’est la forme de base, avec un -s après he, she, it.', 'She works here.', 'Elle travaille ici.'],
  ['article', 'articles?', 'Un article', 'Le petit mot devant un nom : a, an ou the. Souvent, l’anglais n’en met pas.', 'She is a lawyer.', 'Elle est avocate.'],
  ['preposition', 'prépositions?', 'Une préposition', 'Un petit mot de lien : in, on, at, to, for, with. Il faut l’apprendre avec le mot qui l’accompagne.', 'I’m good at boxing.', 'Je me débrouille bien en boxe.'],
  ['adverbe', 'adverbes?', 'Un adverbe', 'Un mot qui précise comment, quand ou combien : well, often, slowly.', 'He drives slowly.', 'Il conduit lentement.'],
  ['adjectif', 'adjectifs?', 'Un adjectif', 'Un mot qui décrit : red, big, cheap. En anglais, il ne prend jamais de -s.', 'two red cars', 'deux voitures rouges'],
  ['pronom', 'pronoms?', 'Un pronom', 'Un petit mot qui remplace un nom : he, it, them, mine.', 'I saw them.', 'Je les ai vus.'],
  ['possessif', 'possessifs?', 'Un possessif', 'Un mot qui dit à qui c’est : my, his, their.', 'his keys', 'ses clés'],
  ['relatif', 'relatives?|relatifs?', 'Une relative', 'Un bout de phrase qui précise de qui ou de quoi on parle, avec who, which ou that.', 'the man who called', 'l’homme qui a appelé'],
  ['subjonctif', 'subjonctif', 'Le subjonctif', 'En français : « que je vienne ». L’anglais s’en passe presque toujours.', 'I want him to come.', 'Je veux qu’il vienne.'],
  ['conditionnel', 'conditionnel', 'Le conditionnel', 'Ce qui se passerait si… En anglais : would + forme de base.', 'I would buy it.', 'Je l’achèterais.'],
  ['inversion', 'inversion|inverse', 'L’inversion', 'L’auxiliaire passe devant le sujet, comme dans une question.', 'Are you ready?', 'Est-ce que tu es prêt ?'],
  ['pluriel', 'pluriel', 'Le pluriel', 'Quand il y en a plusieurs. Le nom prend en général un -s.', 'two keys', 'deux clés'],
  ['singulier', 'singulier', 'Le singulier', 'Quand il n’y en a qu’un.', 'one key', 'une clé'],
];
const TERME = Object.fromEntries(TERMES.map(t => [t[0], t]));
const RX_TERMES = new RegExp('(^|[^\\wÀ-ÿ-])(' + TERMES.map(t => `(?<${t[0]}>${t[1]})`).join('|') + ')(?![\\wÀ-ÿ])', 'gi');
// souligne la première apparition de chaque terme dans un texte déjà échappé, sans toucher aux balises ni à l'anglais
const tx = h => { const vus = new Set(); let anglais = 0; return String(h).split(/(<[^>]+>)/).map(b => { if (b[0] === '<') { if (/^<(b|mark|span|button)[^>]*lang="en"/.test(b)) anglais = 1; else if (/^<\/(b|mark|span|button)/.test(b)) anglais = 0; return b; } if (anglais) return b;
  return b.replace(RX_TERMES, (...a) => { const g = a[a.length - 1], k = Object.keys(g).find(z => g[z] !== undefined); if (vus.has(k)) return a[0]; vus.add(k); return `${a[1]}<button class="terme" data-terme="${k}">${a[2]}</button>`; }); }).join(''); };
const bulle = $('#bulle');
const ouvreBulle = k => { const t = TERME[k]; if (!t) return; bulle.innerHTML = `<b>${t[2]}</b><p>${esc(t[3])}</p><p class="ex" lang="en">${esc(t[4])}</p><p class="tr">${esc(t[5])}</p><button class="ok">Compris</button>`; bulle.hidden = false; if (active && active.fige) active.fige(); };
const fermeBulle = () => { if (bulle.hidden) return; bulle.hidden = true; if (active && active.reprend) active.reprend(); };
document.addEventListener('click', v => { const b = v.target.closest('.terme'); if (b) { v.stopPropagation(); v.preventDefault(); return ouvreBulle(b.dataset.terme); } if (!bulle.hidden && (!v.target.closest('#bulle') || v.target.closest('.ok'))) { v.stopPropagation(); v.preventDefault(); fermeBulle(); } }, true);
