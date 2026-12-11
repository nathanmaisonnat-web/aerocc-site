/* =====================================================================
   RÉGLAGES
   ===================================================================== */
// Lien d'invitation du serveur Discord où le bot ouvre les tickets (ex. https://discord.gg/abcd).
// Vide = le lien est demandé au bot (réglage AEROCC_INVITE) ; s'il n'en a pas, les boutons Discord sont masqués.
const DISCORD_INVITE = '';
// Adresses servies par le bot : ne pas changer.
const API_COMMANDE = '/api/aerocc/commande';
const API_INFOS = '/api/aerocc/infos';
const API_CONTENU = '/api/aerocc/contenu'; // équipes et livrées gérées depuis le panel /admin/
const API_LIVE = '/api/aerocc/live';       // en live sur Twitch ? (bandeau de l'accueil)

/* =====================================================================
   TARIFS : prix PAR VOITURE selon le nombre de voitures de la commande.
   ⚠️ Si tu les changes, change aussi ACC_TARIFS dans bot.js (le bot recalcule le prix pour Corentin).
   ===================================================================== */
const TARIFS = [
  { de: 1, a: 5, prix: 30 },
  { de: 6, a: 9, prix: 27 },
  { de: 10, prix: 25, pack: true }, // 10 voitures ou +
];

/* Voitures proposées dans le devis (Le Mans Ultimate), par catégorie */
const VOITURES_LMU = {
  Hypercar: ['Alpine A424', 'Aston Martin Valkyrie', 'BMW M Hybrid V8', 'Cadillac V-Series.R', 'Ferrari 499P', 'Glickenhaus 007', 'Isotta Fraschini Tipo6', 'Lamborghini SC63', 'Peugeot 9X8', 'Porsche 963', 'Toyota GR010', 'Vanwall 680'],
  LMP2: ['Oreca 07'],
  LMP3: ['Duqueine D09', 'Ginetta G61', 'Ligier JS P325'],
  LMGT3: ['Aston Martin Vantage GT3', 'BMW M4 GT3', 'Corvette Z06 GT3.R', 'Ferrari 296 GT3', 'Ford Mustang GT3', 'Lamborghini Huracán GT3', 'Lexus RC F GT3', 'McLaren 720S GT3', 'Mercedes-AMG GT3', 'Porsche 911 GT3 R'],
  GTE: ['Corvette C8.R', 'Ferrari 488 GTE', 'Porsche 911 RSR'],
  NASCAR: ['Chevrolet Camaro ZL1'],
};

/* =====================================================================
   ÉQUIPES (écuries ou pilotes pour qui Corentin a dessiné une livrée)
   - nom     : nom affiché (doit être écrit pareil dans LIVREES ci-dessous)
   - logo    : logo de l'équipe, PNG transparent conseillé (ex. "images/equipes/nova.png").
               Sans logo, les initiales sont affichées sur un carré de la couleur choisie.
   - couleur : couleur du carré d'initiales (facultatif)
   - fond    : couleur derrière le logo (pour un logo blanc par exemple ; facultatif, blanc par défaut)
   - texte   : quelques mots de présentation, affichés en tête de sa partie dans la galerie (facultatif)
   - lien    : site, Discord ou Instagram de l'équipe (facultatif)
   ===================================================================== */
const EQUIPES = [
  { nom: 'EDS', logo: 'images/equipes/eds.png', fond: '#0E1A4F',
    texte: "Endurance Driving School, l'équipe française Le Mans Ultimate dont Aero CC Design est partenaire. Bleu, blanc, rouge, et le #95 en Hypercar.",
    lien: 'https://endurance-driving-school.fr' },
  { nom: 'Écurie Alpha', logo: '', couleur: '#FF1F49' },
  { nom: 'Nova Racing',  logo: '', couleur: '#111111' },
  { nom: 'Team Volt',    logo: '', couleur: '#1F4FD8' },
];

/* =====================================================================
   RÉALISATIONS (livrées Le Mans Ultimate faites sur commande)
   ⚠️ Contenu de secours : dès que Corentin enregistre quelque chose dans son panel (/admin/),
      le site affiche le contenu du panel à la place de ces deux listes.
   - equipe  : nom d'une équipe de la liste EQUIPES
   - image   : capture 16:9 de la livrée (ex. "images/livrees/rosso-corsa.jpg"), agrandie au clic.
               Si vide, un visuel de démonstration est dessiné.
               La première livrée de la liste est aussi l'image du haut de l'accueil.
   - vedette : true pour l'afficher sur l'accueil (3 max)
   - motif   : "bande" | "diagonale" | "split" | "eclat" (visuel de démonstration)
   ===================================================================== */
const LIVREES = [
  { nom: 'EDS Endurance', voiture: 'Hypercar', equipe: 'EDS', numero: 95, image: 'images/livrees/eds-95.jpg', vedette: true },
  { nom: 'Rosso Corsa',   voiture: 'Ferrari 499P',         equipe: 'Écurie Alpha', numero: 7,  base: '#FF1F49', accent: '#111111', accent2: '#FFFFFF', motif: 'diagonale', vedette: true },
  { nom: 'Black Edition', voiture: 'BMW M4 LMGT3',         equipe: 'Nova Racing',  numero: 23, base: '#111111', accent: '#FF1F49', accent2: '#FFFFFF', motif: 'bande',     vedette: true },
  { nom: 'Blanc Mans',    voiture: 'Oreca 07',             equipe: 'Team Volt',    numero: 38, base: '#FFFFFF', accent: '#FF1F49', accent2: '#111111', motif: 'split',     vedette: true },
  { nom: 'Volt',          voiture: 'Porsche 963',          equipe: 'Team Volt',    numero: 91, base: '#F2F2F2', accent: '#111111', accent2: '#FF1F49', motif: 'eclat' },
  { nom: 'Nocturne',      voiture: 'Alpine A424',          equipe: 'Écurie Alpha', numero: 50, base: '#111111', accent: '#FFFFFF', accent2: '#FF1F49', motif: 'diagonale' },
  { nom: 'Azur',          voiture: 'Ligier JS P325',       equipe: 'Team Volt',    numero: 14, base: '#1F4FD8', accent: '#FFFFFF', accent2: '#FF1F49', motif: 'split' },
  { nom: 'Solar',         voiture: 'Aston Martin Vantage', equipe: 'Nova Racing',  numero: 5,  base: '#FFC21A', accent: '#111111', accent2: '#FFFFFF', motif: 'bande' },
  { nom: 'Ligne Rouge',   voiture: 'Corvette Z06 LMGT3.R', equipe: 'Écurie Alpha', numero: 63, base: '#FFFFFF', accent: '#111111', accent2: '#FF1F49', motif: 'eclat' },
];

/* ---------- Visuel de démonstration : voiture de course vue de profil ---------- */
let svgId = 0;
const couleur = (v, defaut) => (/^#[0-9a-f]{6}$/i.test(String(v || '')) ? String(v) : defaut);
function voitureSVG(livree) {
  // livrée sans photo ni couleurs de démonstration (ajoutée depuis le panel) : dessinée aux couleurs de son équipe
  const eq = equipeDe(livree);
  const l = { ...livree, base: couleur(livree.base, couleur(eq.fond, couleur(eq.couleur, '#FFFFFF'))), accent: couleur(livree.accent, '#FF1F49'),
    accent2: couleur(livree.accent2, '#111111'), motif: livree.motif || 'diagonale', numero: livree.numero != null ? livree.numero : '', nom: livree.nom || '' };
  const id = 'c' + (++svgId);
  const motifs = {
    bande: `<rect x="0" y="66" width="400" height="11" fill="${l.accent}"/><rect x="0" y="80" width="400" height="4" fill="${l.accent2}"/>`,
    diagonale: `<path d="M150 0h70L160 130H90z" fill="${l.accent}"/><path d="M232 0h14l-60 130h-14z" fill="${l.accent2}"/><path d="M330 0h80v130H270z" fill="${l.accent}"/>`,
    split: `<path d="M236 0h164v130H196z" fill="${l.accent}"/><path d="M226 0h8l-40 130h-8z" fill="${l.accent2}"/>`,
    eclat: `<path d="M60 96l40-34h26l-40 34z" fill="${l.accent2}"/><path d="M120 96l40-34h26l-40 34z" fill="${l.accent}"/><path d="M180 96l40-34h26l-40 34z" fill="${l.accent}" opacity=".7"/><path d="M290 30h110v100H250z" fill="${l.accent}"/>`,
  };
  const numFond = l.base.toUpperCase() === '#FFFFFF' || l.base.toUpperCase() === '#F2F2F2' ? '#111111' : '#FFFFFF';
  const numTexte = numFond === '#FFFFFF' ? '#111111' : '#FFFFFF';
  return `<svg viewBox="0 20 400 108" role="img" aria-label="Livrée ${esc(l.nom)}">
  <defs><clipPath id="${id}"><path d="M14 96C14 88 22 82 40 78L96 70C112 62 128 60 146 62L178 64C194 46 214 36 244 36C270 36 288 44 300 56L344 62C356 58 366 60 372 64L386 70L388 96Z"/></clipPath></defs>
  <ellipse cx="200" cy="120" rx="190" ry="5" fill="#000" opacity=".12"/>
  <path d="M352 34L396 29V37L352 41Z" fill="#111"/><path d="M370 40L376 64H382L378 40Z" fill="#111"/>
  <g clip-path="url(#${id})">
    <rect x="0" y="0" width="400" height="130" fill="${l.base}"/>
    ${motifs[l.motif] || ''}
    <rect x="0" y="90" width="400" height="8" fill="#111"/>
    <path d="M14 96C14 88 22 82 40 78L96 70C112 62 128 60 146 62L178 64C194 46 214 36 244 36C270 36 288 44 300 56L344 62" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
  </g>
  <path d="M198 60C208 48 222 42 242 42C258 42 268 47 276 55L272 60Z" fill="#161616"/>
  <path d="M214 50C222 45 232 44 242 44L236 52Z" fill="#fff" opacity=".25"/>
  ${l.numero !== '' ? `<rect x="208" y="65" width="34" height="21" rx="4" fill="${numFond}"/>
  <text x="225" y="81" text-anchor="middle" font-family="Montserrat,Helvetica Neue,Arial,sans-serif" font-weight="300" font-size="15" fill="${numTexte}">${esc(l.numero)}</text>` : ''}
  <rect x="8" y="94" width="62" height="4" fill="#111"/>
  <circle cx="122" cy="96" r="25" fill="#0c0c0c"/><circle cx="330" cy="96" r="25" fill="#0c0c0c"/>
  <circle cx="122" cy="96" r="21" fill="#1c1c1c"/><circle cx="122" cy="96" r="13" fill="#4a4a4a"/><circle cx="122" cy="96" r="4" fill="${l.accent2 === '#FFFFFF' ? '#FF1F49' : l.accent2}"/>
  <circle cx="330" cy="96" r="21" fill="#1c1c1c"/><circle cx="330" cy="96" r="13" fill="#4a4a4a"/><circle cx="330" cy="96" r="4" fill="${l.accent2 === '#FFFFFF' ? '#FF1F49' : l.accent2}"/>
</svg>`;
}

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slugify = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'equipe';

/* ---------- Équipes : logo ou initiales ---------- */
const equipeDe = l => EQUIPES.find(e => e.nom === l.equipe) || { nom: l.equipe || 'Autres', logo: '' };
const initiales = nom => String(nom).split(/\s+/).filter(Boolean).slice(0, 2).map(m => m[0]).join('').toUpperCase();
function logoEquipe(e, cls) {
  if (e.logo) return `<span class="${cls} a-logo${e.fond ? ' sur-fond' : ''}"${e.fond ? ` style="--fond:${esc(e.fond)}"` : ''}><img src="${esc(e.logo)}" alt="${esc(e.nom)}" loading="lazy"></span>`;
  return `<span class="${cls} initiales" style="--c:${esc(e.couleur || '#111111')}" aria-hidden="true">${esc(initiales(e.nom))}</span>`;
}
// même « poids » pour tous les logos : chacun occupe la même surface que le logo EDS (≈ 112 × 62 px),
// qu'il soit carré ou très allongé (avec une largeur et une hauteur maximales)
function tailleLogo(img) {
  const r = img.naturalWidth / img.naturalHeight; if (!r) return;
  let h = Math.sqrt(7000 / r), w = h * r;
  if (w > 190) { w = 190; h = w / r; }
  if (h > 84) { h = 84; w = h * r; }
  img.style.width = `${Math.round(w)}px`; img.style.height = `${Math.round(h)}px`;
}
// carte d'équipe de l'accueil : bloc aux couleurs de l'équipe, logo centré dans un cadre identique pour toutes
function blocLogo(e) {
  if (e.logo) return `<span class="eq-logo" style="--fond:${esc(e.fond || '#F4F4F4')}"><img src="${esc(e.logo)}" alt="${esc(e.nom)}" loading="lazy"></span>`;
  return `<span class="eq-logo initiales" style="--fond:${esc(e.couleur || '#111111')}" aria-hidden="true">${esc(initiales(e.nom))}</span>`;
}
// équipe avec un logo clair (réglage « fond ») : carte et bandeau entièrement à ses couleurs, avec la photo d'une de ses livrées
function habillage(e, livrees) {
  if (!e.fond) return '';
  const photo = livrees.find(l => l.image);
  return ` fonce" style="--fond:${esc(e.fond)}${photo ? `;--photo:url('${esc(photo.image)}')` : ''}`;
}
// toutes les équipes (même sans livrée encore), dans l'ordre de la liste EQUIPES
const nbLivrees = l => (l.length ? `${l.length} livrée${l.length > 1 ? 's' : ''}` : 'Bientôt');
function groupesParEquipe() {
  const groupes = new Map(EQUIPES.map(e => [e.nom, { e, livrees: [] }]));
  for (const l of LIVREES) {
    const e = equipeDe(l);
    if (!groupes.has(e.nom)) groupes.set(e.nom, { e, livrees: [] });
    groupes.get(e.nom).livrees.push(l);
  }
  const ordre = nom => { const k = EQUIPES.findIndex(e => e.nom === nom); return k < 0 ? 999 : k; };
  return [...groupes.values()].sort((a, b) => ordre(a.e.nom) - ordre(b.e.nom));
}

// toutes les photos d'une livrée (la 1re = principale)
const photosDe = l => [...new Set([l.image, ...(Array.isArray(l.images) ? l.images : [])].filter(x => typeof x === 'string' && x))];
function carteHTML(l) {
  const e = equipeDe(l);
  const photos = photosDe(l);
  const visuel = l.image ? `${photos.length > 1 ? `<span class="nb-photos" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="18" height="14"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/></svg>${photos.length}</span>` : ''}<button type="button" class="zoom-btn" data-zoom="${esc(l.image)}" data-photos="${esc(photos.join('|'))}" data-titre="${esc([l.nom, e.nom, l.voiture, l.numero != null && l.numero !== '' ? '#' + l.numero : ''].filter(Boolean).join(' · '))}" data-desc="${esc(l.description || '')}" aria-label="Agrandir la livrée ${esc(l.nom)}${photos.length > 1 ? ` (${photos.length} photos)` : ''}"></button><img src="${esc(l.image)}" alt="Livrée ${esc(l.nom)}" loading="lazy">` : voitureSVG(l);
  return `<article class="carte${l.image ? ' photo' : ''}">
    <div class="visuel">${logoEquipe(e, 'badge-eq')}${visuel}</div>
    <div class="infos">
      <h3>${esc(l.nom)}</h3>
      <span class="voiture">${[e.nom, l.voiture, l.numero != null && l.numero !== '' ? '#' + l.numero : ''].filter(Boolean).map(esc).join(' · ')}</span>
      ${l.description ? `<p class="desc">${esc(l.description)}</p>` : ''}
    </div>
  </article>`;
}

/* ---------- Logo animé à l'entrée sur le site (une fois par visite) ---------- */
function intro() {
  const html = document.documentElement;
  if (!html.classList.contains('intro')) return;
  try { sessionStorage.setItem('aerocc-intro', '1'); } catch {}
  const ecran = document.createElement('div');
  ecran.className = 'intro-ecran';
  ecran.setAttribute('aria-hidden', 'true');
  ecran.innerHTML = '<div class="intro-logo"><img class="i-c" src="images/intro-c.png" alt=""><img class="i-ligne" src="images/intro-ligne.png" alt=""><img class="i-texte" src="images/intro-texte.png" alt=""></div>';
  document.body.appendChild(ecran);
  html.classList.replace('intro', 'intro-active');
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let fini = false;
  const fin = () => {
    if (fini) return; fini = true;
    ecran.classList.add('sortie');
    setTimeout(() => { ecran.remove(); html.classList.remove('intro-active'); }, calme ? 400 : 750);
  };
  // on attend les images (1,5 s au plus) pour que l'animation parte complète
  const pret = Promise.all([...ecran.querySelectorAll('img')].map(i => (i.decode ? i.decode() : Promise.resolve()).catch(() => {})));
  Promise.race([pret, new Promise(r => setTimeout(r, 1500))]).then(() => {
    ecran.classList.add('go');
    setTimeout(fin, calme ? 900 : 2000);
  });
  ecran.addEventListener('click', fin);
  addEventListener('keydown', fin, { once: true });
  setTimeout(fin, 4500); // sécurité
}

/* ---------- Tarifs ---------- */
const tarifPour = n => TARIFS.find(t => n >= t.de && (t.a == null || n <= t.a)) || TARIFS[0];
const euros = n => `${n.toLocaleString('fr-FR')}&nbsp;€`;
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const libelleTarif = t => (t.a == null ? `${t.de} voitures ou +` : t.de === t.a ? pluriel(t.de, 'voiture') : `${t.de} à ${t.a} voitures`);

/* ---------- Devis : plusieurs voitures (onglets par catégorie, + / −) et récapitulatif ---------- */
const choix = new Map(); // voiture → nombre (dans l'ordre où elles ont été ajoutées)
let ongletActif = Object.keys(VOITURES_LMU)[0];
const totalVoitures = () => [...choix.values()].reduce((a, b) => a + b, 0);
const classeDe = nom => Object.keys(VOITURES_LMU).find(c => VOITURES_LMU[c].includes(nom)) || '';
function dessinerDevis(devis) {
  const n = totalVoitures(), t = tarifPour(Math.max(n, 1)), suivant = TARIFS.find(x => x.de > n && n > 0);
  devis.querySelector('.v-onglets').innerHTML = Object.keys(VOITURES_LMU).map(c => {
    const k = VOITURES_LMU[c].reduce((a, v) => a + (choix.get(v) || 0), 0);
    const nb = VOITURES_LMU[c].length;
    return `<button type="button" role="tab" data-classe="${esc(c)}" aria-selected="${c === ongletActif}">${esc(c)}<small>${nb} modèle${nb > 1 ? 's' : ''}</small>${k ? `<span class="pastille" aria-label="${k} choisie${k > 1 ? 's' : ''}">${k}</span>` : ''}</button>`;
  }).join('');
  devis.querySelector('.v-lignes').innerHTML = VOITURES_LMU[ongletActif].map(nom => {
    const q = choix.get(nom) || 0;
    return `<div class="v-ligne${q ? ' choisi' : ''}" data-nom="${esc(nom)}">
      <button type="button" class="v-nom" data-d="1" aria-label="Ajouter une ${esc(nom)}">${esc(nom)}</button>
      <span class="v-qte"><button type="button" data-d="-1" aria-label="Une ${esc(nom)} de moins"${q ? '' : ' disabled'}>−</button><output aria-label="Nombre de ${esc(nom)}">${q}</output><button type="button" data-d="1" aria-label="Une ${esc(nom)} de plus">+</button></span>
    </div>`;
  }).join('');
  devis.querySelector('.v-resume').innerHTML =
    `<div class="v-panier">${n ? [...choix].map(([nom, q]) => `<span class="v-puce">${q > 1 ? `<b>${q} ×</b> ` : ''}${esc(nom)}<button type="button" data-retirer="${esc(nom)}" aria-label="Retirer ${esc(nom)}">×</button></span>`).join('') : '<span class="vide">Aucune voiture pour l\'instant : choisissez une catégorie, puis ajoutez vos voitures avec +.</span>'}</div>
    <div class="paliers">${TARIFS.map(x => `<div class="palier${n && x === t ? ' actif' : ''}"><span>${libelleTarif(x)}</span><b>${euros(x.prix)}</b><small>par voiture</small></div>`).join('')}</div>
    <div class="v-total"><span>${n ? `${pluriel(n, 'voiture')} × ${euros(t.prix)}` : 'Total estimé'}</span><b>${euros(n * t.prix)}</b></div>
    ${suivant ? `<p class="v-astuce">Plus que ${pluriel(suivant.de - n, 'voiture')} pour passer à ${euros(suivant.prix)} par voiture.</p>` : ''}`;
}

/* ---------- Visionneuse : une livrée en grand (plusieurs photos : flèches, clavier, glisser) ---------- */
function zoom(photos, titre, retour, desc) {
  let k = 0;
  const v = document.createElement('div');
  v.className = 'zoom'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', titre);
  const plusieurs = photos.length > 1;
  v.innerHTML = `<figure><img src="" alt=""><figcaption>${esc(titre)}${plusieurs ? '<b class="zoom-compte"></b>' : ''}${desc ? `<span>${esc(desc)}</span>` : ''}</figcaption></figure>
    ${plusieurs ? '<button type="button" class="zoom-nav prec" aria-label="Photo précédente">‹</button><button type="button" class="zoom-nav suiv" aria-label="Photo suivante">›</button>' : ''}
    <button type="button" class="zoom-fermer" aria-label="Fermer">×</button>`;
  const img = v.querySelector('img');
  const montrer = n => {
    k = (n + photos.length) % photos.length;
    img.src = photos[k]; img.alt = `Livrée ${titre}${plusieurs ? ` · photo ${k + 1} sur ${photos.length}` : ''}`;
    if (plusieurs) v.querySelector('.zoom-compte').textContent = ` · ${k + 1} / ${photos.length}`;
  };
  const fermer = () => { v.remove(); document.documentElement.classList.remove('zoom-ouvert'); removeEventListener('keydown', touche); retour?.focus(); };
  const touche = e => {
    if (e.key === 'Escape') fermer();
    else if (plusieurs && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) montrer(k + (e.key === 'ArrowRight' ? 1 : -1));
  };
  v.addEventListener('click', e => {
    if (e.target.closest('.zoom-nav')) return montrer(k + (e.target.closest('.suiv') ? 1 : -1));
    if (e.target === v || e.target.closest('.zoom-fermer')) fermer();
  });
  let x0 = null;
  v.addEventListener('pointerdown', e => { x0 = e.clientX; });
  v.addEventListener('pointerup', e => { if (x0 != null && plusieurs && Math.abs(e.clientX - x0) > 50) montrer(k + (e.clientX < x0 ? 1 : -1)); x0 = null; });
  addEventListener('keydown', touche);
  montrer(0);
  document.body.appendChild(v); document.documentElement.classList.add('zoom-ouvert');
  v.querySelector('.zoom-fermer').focus();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-zoom]'); if (!b) return;
  const photos = (b.dataset.photos || b.dataset.zoom).split('|').filter(Boolean);
  zoom(photos.length ? photos : [b.dataset.zoom], b.dataset.titre, b, b.dataset.desc);
});

/* ---------- En live sur Twitch : bandeau en haut de l'accueil (vérifié toutes les 2 minutes) ---------- */
async function bandeauLive() {
  const hero = document.querySelector('.hero .hero-grid > div:first-child'); if (!hero) return;
  let j = {};
  try { j = await fetch(API_LIVE, { cache: 'no-store' }).then(r => (r.ok ? r.json() : {})); } catch {}
  let el = document.getElementById('en-live');
  if (!j.live || !/^https:\/\/www\.twitch\.tv\/[a-z0-9_]+$/.test(j.url || '')) { el?.remove(); return; }
  if (!el) { el = document.createElement('a'); el.id = 'en-live'; el.className = 'en-live'; el.target = '_blank'; el.rel = 'noopener'; hero.prepend(el); }
  el.href = j.url;
  el.innerHTML = `<span class="en-live-point" aria-hidden="true"></span><span class="en-live-texte"><b>En live sur Twitch</b>${j.titre ? `<span>${esc(j.titre)}</span>` : ''}</span><span class="en-live-voir">Regarder<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" aria-hidden="true"><path d="M3 12h16M13 6l6 6-6 6"/></svg></span>`;
}

/* ---------- Liens « Rejoindre le Discord » ---------- */
let invite = DISCORD_INVITE;
function liensDiscord() {
  document.querySelectorAll('[data-discord]').forEach(a => {
    a.hidden = !invite;
    if (invite) { a.href = invite; a.target = '_blank'; a.rel = 'noopener'; }
  });
}

/* ---------- Contenu géré depuis le panel /admin/ (sinon les listes ci-dessus) ---------- */
async function chargerContenu() {
  if (!document.querySelector('#hero-car, #vedettes, #equipes, #catalogue')) return;
  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 2500);
    const j = await fetch(API_CONTENU, { signal: ctl.signal }).then(r => (r.ok ? r.json() : {}));
    clearTimeout(t);
    if (Array.isArray(j.equipes) && Array.isArray(j.livrees)) {
      const texte = v => (v == null ? '' : String(v).trim());
      const equipes = j.equipes.filter(e => e && typeof e === 'object' && texte(e.nom)).map(e => ({ ...e, nom: texte(e.nom), logo: texte(e.logo) }));
      const livrees = j.livrees.filter(l => l && typeof l === 'object' && texte(l.nom))
        .map(l => ({ ...l, nom: texte(l.nom), voiture: texte(l.voiture), equipe: texte(l.equipe), image: texte(l.image), images: Array.isArray(l.images) ? l.images.map(texte).filter(Boolean) : undefined, description: texte(l.description), numero: texte(l.numero) }));
      EQUIPES.splice(0, EQUIPES.length, ...equipes); LIVREES.splice(0, LIVREES.length, ...livrees);
    }
  } catch (err) { console.error('Contenu du site :', err); }
}
// une carte ou une partie de page qui plante n'empêche plus le reste de s'afficher
function sansPlanter(nom, f, secours = '') {
  try { return f(); } catch (err) { console.error(`Affichage (${nom}) :`, err); return secours; }
}
const carteSure = l => sansPlanter(`livrée ${l && l.nom}`, () => carteHTML(l),
  `<article class="carte"><div class="infos"><h3>${esc((l && l.nom) || 'Livrée')}</h3></div></article>`);
/* ---------- Défilement des photos de livrées (haut de l'accueil) ---------- */
// change tout seul toutes les 5 s ; flèches, points, glisser (doigt ou souris) et touches ← → ; clic = partie de l'équipe dans la galerie
const lienEquipe = l => `livrees#equipe-${slugify(equipeDe(l).nom)}`;
function defilementHTML(photos) {
  const diapos = photos.map((l, k) => `<a class="defil-diapo${k ? '' : ' on'}" href="${lienEquipe(l)}"${k ? ' tabindex="-1" aria-hidden="true"' : ''} draggable="false">
      <img src="${esc(l.image)}" alt="Livrée ${esc(l.nom)} · ${esc(equipeDe(l).nom)}"${k ? ' loading="lazy"' : ''} draggable="false"></a>`).join('');
  const nav = photos.length > 1 ? `<div class="defil-nav">
      <button type="button" class="defil-fleche" data-defil="-1" aria-label="Livrée précédente">‹</button>
      <span class="defil-points">${photos.map((_, k) => `<button type="button" data-aller="${k}" aria-label="Livrée ${k + 1} sur ${photos.length}"${k ? '' : ' aria-current="true"'}></button>`).join('')}</span>
      <button type="button" class="defil-fleche" data-defil="1" aria-label="Livrée suivante">›</button></div>` : '';
  return `<div class="defil" role="region" aria-roledescription="carrousel" aria-label="Dernières livrées" tabindex="0">
    <p class="defil-note"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg><span>Showroom généré par IA · livrées 100% Designed by C</span></p>
    <div class="defil-vue">${diapos}</div>
    <div class="defil-bas"><a class="defil-legende" href="${lienEquipe(photos[0])}"></a>${nav}</div>
  </div>`;
}
function brancherDefilement(boite) {
  if (!boite) return;
  const diapos = [...boite.querySelectorAll('.defil-diapo')], points = [...boite.querySelectorAll('[data-aller]')];
  const legende = boite.querySelector('.defil-legende'), photos = LIVREES.filter(l => l.image).slice(0, 12);
  let i = 0, minuteur = null, pause = false;
  const montrer = k => {
    i = (k + diapos.length) % diapos.length;
    diapos.forEach((d, n) => { d.classList.toggle('on', n === i); d.toggleAttribute('aria-hidden', n !== i); d.tabIndex = n === i ? 0 : -1; });
    points.forEach((p, n) => (n === i ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current')));
    const l = photos[i], e = equipeDe(l);
    legende.href = lienEquipe(l);
    legende.innerHTML = `<b>${esc(l.nom)}</b><span>${[e.nom, l.voiture].filter(Boolean).map(esc).join(' · ')}</span><em>Voir l'équipe<svg class="fleche" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" aria-hidden="true"><path d="M3 12h16M13 6l6 6-6 6"/></svg></em>`;
  };
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const relancer = () => { clearInterval(minuteur); if (diapos.length > 1 && !calme) minuteur = setInterval(() => { if (!pause && !document.hidden) montrer(i + 1); }, 5000); };
  montrer(0); relancer();
  boite.addEventListener('click', ev => {
    const b = ev.target.closest('[data-defil], [data-aller]'); if (!b) return;
    montrer(b.dataset.aller != null ? Number(b.dataset.aller) : i + Number(b.dataset.defil)); relancer();
  });
  boite.addEventListener('keydown', ev => {
    if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
    montrer(i + (ev.key === 'ArrowRight' ? 1 : -1)); relancer(); ev.preventDefault();
  });
  // pause quand la souris est dessus ou qu'on navigue au clavier dedans
  boite.addEventListener('mouseenter', () => (pause = true));
  boite.addEventListener('mouseleave', () => (pause = false));
  boite.addEventListener('focusin', () => (pause = true));
  boite.addEventListener('focusout', () => (pause = false));
  // glisser (doigt ou souris) : change de photo sans ouvrir le lien
  const vue = boite.querySelector('.defil-vue');
  let x0 = null, glisse = false;
  vue.addEventListener('pointerdown', ev => { x0 = ev.clientX; glisse = false; });
  vue.addEventListener('pointerup', ev => {
    if (x0 == null) return;
    const dx = ev.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40 && diapos.length > 1) { glisse = true; montrer(i + (dx < 0 ? 1 : -1)); relancer(); }
  });
  vue.addEventListener('click', ev => { if (glisse) { ev.preventDefault(); glisse = false; } }, true);
}

function afficherContenu() {
  sansPlanter('accueil', afficherAccueil);
  sansPlanter('équipes', afficherEquipes);
  sansPlanter('galerie', afficherGalerie);
}
function afficherAccueil() {
  // visuel de l'accueil
  // haut de l'accueil : les photos des livrées défilent (sinon la voiture dessinée de la première livrée)
  const hero = document.getElementById('hero-car');
  if (hero && LIVREES[0]) {
    const photos = LIVREES.filter(l => l.image).slice(0, 12);
    if (photos.length) { hero.innerHTML = defilementHTML(photos); sansPlanter('défilement', () => brancherDefilement(hero.querySelector('.defil'))); }
    else hero.innerHTML = sansPlanter('visuel', () => voitureSVG(LIVREES[0]));
  }

  // sélection de l'accueil
  const vedettes = document.getElementById('vedettes');
  if (vedettes) vedettes.innerHTML = (LIVREES.some(l => l.vedette) ? LIVREES.filter(l => l.vedette) : LIVREES).slice(0, 3).map(carteSure).join('');
}
function afficherEquipes() {
  // équipes de l'accueil : logo + nom, vers leur partie de la galerie
  const bande = document.getElementById('equipes');
  if (bande) bande.innerHTML = groupesParEquipe().map(({ e, livrees }) =>
    `<a class="eq" href="livrees#equipe-${slugify(e.nom)}">${blocLogo(e)}<span class="eq-nom"><b>${esc(e.nom)}</b><small>${nbLivrees(livrees)}</small></span></a>`).join('');
  if (bande) bande.querySelectorAll('.eq-logo img').forEach(img => (img.complete && img.naturalWidth ? tailleLogo(img) : img.addEventListener('load', () => tailleLogo(img), { once: true })));
}
function afficherGalerie() {
  // galerie : une partie par équipe + filtres avec logos
  const catalogue = document.getElementById('catalogue');
  if (catalogue) {
    const groupes = groupesParEquipe();
    catalogue.innerHTML = groupes.map(({ e, livrees }) => `<div class="groupe-eq" id="equipe-${slugify(e.nom)}" data-equipe="${slugify(e.nom)}">
      <div class="tete-eq${habillage(e, livrees)}">${logoEquipe(e, 'logo-eq')}<div><h2>${esc(e.nom)}</h2><span>${nbLivrees(livrees)}</span>${e.texte ? `<p>${esc(e.texte)}</p>` : ''}${e.lien ? `<a class="lien-eq" href="${esc(e.lien)}" target="_blank" rel="noopener">Découvrir l'équipe →</a>` : ''}</div></div>
      ${livrees.length ? `<div class="grille">${livrees.map(carteSure).join('')}</div>` : '<p class="a-venir">Ses livrées arrivent bientôt.</p>'}
    </div>`).join('');
    const filtres = document.getElementById('filtres');
    filtres.innerHTML = `<button type="button" aria-pressed="true" data-equipe="">Toutes les équipes</button>` +
      groupes.map(({ e }) => `<button type="button" aria-pressed="false" data-equipe="${slugify(e.nom)}">${logoEquipe(e, 'mini')}${esc(e.nom)}</button>`).join('');
    const choisir = slug => {
      if (slug && !groupes.some(g => slugify(g.e.nom) === slug)) slug = '';
      filtres.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.equipe === slug));
      catalogue.querySelectorAll('.groupe-eq').forEach(g => g.hidden = !!slug && g.dataset.equipe !== slug);
    };
    filtres.addEventListener('click', e => { const b = e.target.closest('button'); if (b) choisir(b.dataset.equipe); });
    const depuisAdresse = () => { if (location.hash.startsWith('#equipe-')) choisir(location.hash.slice(8)); };
    depuisAdresse(); addEventListener('hashchange', depuisAdresse);
  }
}

/* ---------- Mise en place sur chaque page ---------- */
document.addEventListener('DOMContentLoaded', () => {
  intro();

  // menu mobile
  const burger = document.querySelector('.burger'), menu = document.querySelector('.menu');
  if (burger) burger.addEventListener('click', () => {
    const ouvert = menu.classList.toggle('ouvert');
    burger.setAttribute('aria-expanded', ouvert);
  });

  // année du pied de page
  document.querySelectorAll('.annee').forEach(e => e.textContent = new Date().getFullYear());

  // liens Discord (masqués tant qu'aucun lien d'invitation n'est connu)
  liensDiscord();
  if (!invite && document.querySelector('[data-discord]')) {
    fetch(API_INFOS).then(r => (r.ok ? r.json() : {})).then(j => { if (j.invite) { invite = j.invite; liensDiscord(); } }).catch(() => {});
  }

  chargerContenu().then(afficherContenu);
  if (document.getElementById('hero-car')) { bandeauLive(); setInterval(bandeauLive, 2 * 60e3); }

  // tarifs de l'accueil
  const tarifs = document.getElementById('tarifs');
  if (tarifs) tarifs.innerHTML = TARIFS.map(t => `<div class="tarif${t.pack ? ' pack' : ''}"><span class="t-qte">${libelleTarif(t)}</span><b class="t-prix">${euros(t.prix)}</b><span class="t-par">par voiture</span></div>`).join('');

  // formulaire : envoi au bot → code de ticket à utiliser sur Discord
  const form = document.getElementById('form-contact');
  if (form) {
    const bouton = form.querySelector('button[type="submit"]'), libelle = bouton.innerHTML;
    const erreur = form.querySelector('.form-erreur');
    const ticket = document.getElementById('ticket');
    const devis = document.getElementById('devis');
    const majDevis = () => dessinerDevis(devis);
    devis.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      let refocus;
      if (b.dataset.classe) { ongletActif = b.dataset.classe; refocus = `[data-classe="${CSS.escape(ongletActif)}"]`; }
      else if (b.dataset.retirer) { choix.delete(b.dataset.retirer); refocus = '.v-panier button, .v-onglets [aria-selected="true"]'; }
      else if (b.dataset.d) {
        const nom = b.closest('.v-ligne').dataset.nom, q = Math.min(50, Math.max(0, (choix.get(nom) || 0) + Number(b.dataset.d)));
        if (q) choix.set(nom, q); else choix.delete(nom);
        refocus = `.v-ligne[data-nom="${CSS.escape(nom)}"] ${b.classList.contains('v-nom') ? '.v-nom' : q ? `.v-qte [data-d="${b.dataset.d}"]` : '.v-qte [data-d="1"]'}`;
      } else return;
      majDevis();
      devis.querySelector(refocus)?.focus(); // le clavier reste au même endroit après le nouveau dessin
    });
    // flèches gauche / droite entre les catégories
    devis.addEventListener('keydown', e => {
      if (!e.target.dataset.classe || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const cl = Object.keys(VOITURES_LMU), k = (cl.indexOf(ongletActif) + (e.key === 'ArrowRight' ? 1 : cl.length - 1)) % cl.length;
      ongletActif = cl[k]; majDevis(); devis.querySelector(`[data-classe="${CSS.escape(ongletActif)}"]`).focus(); e.preventDefault();
    });
    majDevis();
    form.addEventListener('submit', async e => {
      e.preventDefault();
      erreur.hidden = true;
      const commande = form.elements.sujet.value === 'commande';
      if (commande && !choix.size) {
        erreur.textContent = 'Choisissez au moins une voiture à habiller.'; erreur.hidden = false;
        devis.scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
      }
      bouton.disabled = true; bouton.textContent = 'Envoi…';
      const corps = { ...Object.fromEntries(new FormData(form)), voitures: commande ? [...choix].map(([nom, qte]) => ({ nom, qte })) : [] };
      try {
        const r = await fetch(API_COMMANDE, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) })
          .catch(() => { throw new Error('Connexion impossible.'); });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.code) throw new Error(j.error || 'Envoi impossible pour le moment.');
        document.getElementById('ticket-code').textContent = j.code;
        if (j.invite && !invite) { invite = j.invite; liensDiscord(); }
        form.hidden = true; ticket.hidden = false;
        ticket.focus({ preventScroll: true });
        ticket.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (x) {
        erreur.textContent = `${x.message} Réessayez dans un instant ou écrivez-moi sur Instagram.`;
        erreur.hidden = false;
      } finally { bouton.disabled = false; bouton.innerHTML = libelle; }
    });
    document.getElementById('ticket-copier').addEventListener('click', async ev => {
      const code = document.getElementById('ticket-code').textContent;
      try { await navigator.clipboard.writeText(code); ev.target.textContent = 'Copié ✓'; }
      catch { getSelection().selectAllChildren(document.getElementById('ticket-code')); ev.target.textContent = 'Ctrl + C'; }
      setTimeout(() => ev.target.textContent = 'Copier', 2000);
    });
    document.getElementById('ticket-nouveau').addEventListener('click', () => { form.reset(); choix.clear(); majDevis(); maj(); ticket.hidden = true; form.hidden = false; });
    // masquer les champs de commande pour une simple question
    const maj = () => form.querySelectorAll('.si-commande').forEach(el => el.hidden = form.elements.sujet.value !== 'commande');
    form.elements.sujet.addEventListener('change', maj); maj();
  }
});
