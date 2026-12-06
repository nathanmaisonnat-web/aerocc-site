/* =====================================================================
   PANEL DE CORENTIN : demandes de devis, livrées, équipes.
   Parle au bot Aero CC Design (bots 144 Studio) par /api/aerocc/admin/ (connexion avec Discord).
   Utilise les outils de ../livrees.js (esc, carteHTML, logoEquipe, VOITURES_LMU, TARIFS…).
   ===================================================================== */
const API = '/api/aerocc/admin';
const etat = { contenu: null, demandes: [], statuts: [], onglet: 'demandes', filtre: 'actives', moi: '' };
const $ = id => document.getElementById(id);
const copie = o => JSON.parse(JSON.stringify(o));
const STATUTS_FINIS = ['terminé', 'refusé'];

/* ---------- appels au bot ---------- */
async function api(chemin, corps) {
  const r = await fetch(API + chemin, corps === undefined ? { credentials: 'same-origin' }
    : { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && chemin !== '/moi') { ecran('connexion'); throw new Error('Session terminée : reconnecte-toi.'); }
  if (!r.ok) throw new Error(j.error || 'Le serveur ne répond pas, réessaie.');
  return j;
}
let toastMinuteur;
function toast(texte, erreur, lien) {
  const t = $('toast'); t.textContent = texte; t.classList.toggle('erreur', !!erreur); t.hidden = false;
  if (lien) t.insertAdjacentHTML('beforeend', ` <a href="${esc(lien)}" target="_blank" rel="noopener">Voir sur le site →</a>`);
  clearTimeout(toastMinuteur); toastMinuteur = setTimeout(() => (t.hidden = true), erreur || lien ? 7000 : 3000);
}
const quand = at => new Date(at).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const prixTxt = n => `${Number(n).toLocaleString('fr-FR')} €`;
// les images du contenu sont écrites depuis la racine du site (images/…) : depuis /admin/, il faut remonter d'un dossier
const chemin = u => (!u || /^(\/|https?:)/.test(u) ? u : `../${u}`);
const pourAffichage = () => {
  EQUIPES.splice(0, EQUIPES.length, ...etat.contenu.equipes.map(e => ({ ...e, logo: chemin(e.logo) })));
  LIVREES.splice(0, LIVREES.length, ...etat.contenu.livrees.map(l => ({ ...l, image: chemin(l.image) })));
};

/* ---------- écrans ---------- */
function ecran(nom) {
  $('chargement').hidden = true;
  $('ecran-connexion').hidden = nom !== 'connexion';
  $('ecran-panel').hidden = nom !== 'panel';
  $('deconnexion').hidden = nom !== 'panel';
}
async function demarrer() {
  try {
    const moi = await api('/moi');
    etat.moi = moi.nom; etat.statuts = moi.statuts;
    $('nom-moi').textContent = moi.nom;
    const [contenu, d] = await Promise.all([api('/contenu'), api('/demandes')]);
    // premier passage : on part du contenu actuel du site
    etat.contenu = Array.isArray(contenu.equipes) ? contenu : { equipes: copie(EQUIPES), livrees: copie(LIVREES) };
    etat.demandes = d.demandes;
    ecran('panel'); dessiner();
  } catch { ecran('connexion'); }
}

/* ---------- connexion : avec Discord (le bot vérifie que le compte est autorisé) ---------- */
function brancherConnexion() {
  const q = new URLSearchParams(location.search), msg = $('msg-connexion');
  const erreurs = { acces: 'Ce compte Discord n’a pas accès au panel.', connexion: 'La connexion avec Discord n’a pas abouti, réessaie.' };
  if (erreurs[q.get('erreur')]) { msg.textContent = erreurs[q.get('erreur')]; msg.classList.add('erreur'); }
  if (q.has('erreur')) history.replaceState(null, '', location.pathname);
  $('deconnexion').addEventListener('click', async () => { await api('/deconnexion', {}).catch(() => {}); ecran('connexion'); });
}

/* ---------- onglets ---------- */
function dessiner() {
  document.querySelectorAll('.a-onglets [data-onglet]').forEach(b => b.setAttribute('aria-selected', b.dataset.onglet === etat.onglet));
  for (const o of ['demandes', 'livrees', 'equipes', 'twitch']) $(`vue-${o}`).hidden = o !== etat.onglet;
  const n = etat.demandes.filter(d => d.statut === 'nouveau').length;
  $('nb-nouvelles').hidden = !n; $('nb-nouvelles').textContent = n;
  pourAffichage();
  ({ demandes: vueDemandes, livrees: vueLivrees, equipes: vueEquipes, twitch: vueTwitch })[etat.onglet]();
}

/* =====================================================================
   DEMANDES DE DEVIS
   ===================================================================== */
const resumeVoitures = d => (d.voitures || []).map(v => (v.qte > 1 ? `${v.nom} ×${v.qte}` : v.nom)).join(', ');
function vueDemandes() {
  const liste = etat.demandes.filter(d => etat.filtre === 'toutes' || (etat.filtre === 'finies' ? STATUTS_FINIS.includes(d.statut) : !STATUTS_FINIS.includes(d.statut)));
  $('vue-demandes').innerHTML = `
    <div class="a-barre">
      <div class="a-filtres">${[['actives', 'À traiter'], ['finies', 'Terminées'], ['toutes', 'Toutes']].map(([k, t]) => `<button type="button" data-filtre="${k}" aria-pressed="${etat.filtre === k}">${t}</button>`).join('')}</div>
      <button type="button" class="btn contour a-petit" data-action="rafraichir">Actualiser</button>
    </div>
    ${liste.length ? `<div class="a-liste">${liste.map(d => `
      <button type="button" class="a-ligne a-demande" data-code="${esc(d.code)}">
        <span class="a-statut" data-statut="${esc(d.statut)}">${esc(d.statut)}</span>
        <span class="a-princ"><b>${esc(d.nom)}</b><small>${esc(d.code)} · ${quand(d.at)}${d.ticketOuvert ? ' · <em>ticket ouvert</em>' : ''}</small></span>
        <span class="a-droite">${d.sujet === 'question' ? 'Question' : `${d.nb} voiture${d.nb > 1 ? 's' : ''}<small>${prixTxt(d.nb * d.prixU)}</small>`}</span>
      </button>`).join('')}</div>`
    : `<p class="a-vide">${etat.demandes.length ? 'Rien dans cette liste.' : 'Aucune demande pour l’instant. Elles arrivent ici dès qu’un client remplit le devis du site (et tu reçois aussi un MP).'}</p>`}`;
}
function modeleReponse(d) {
  const prenom = String(d.nom).split(' ')[0];
  if (d.sujet === 'question') return `Bonjour ${prenom},\n\nMerci pour votre message !\n\n\n\nCorentin — Aero CC Design`;
  return `Bonjour ${prenom},\n\nMerci pour votre demande ! Pour ${d.nb} livrée${d.nb > 1 ? 's' : ''} (${resumeVoitures(d)}), le prix est de ${prixTxt(d.nb * d.prixU)}.\n\nDélai : \n\nJe vous envoie un premier aperçu dès que possible et on ajuste ensemble jusqu'à ce qu'elle vous plaise.\n\nCorentin — Aero CC Design`;
}
function ouvrirDemande(code) {
  const d = etat.demandes.find(x => x.code === code); if (!d) return;
  const ticket = d.ticketOuvert ? `<a class="a-lien" href="${esc(d.ticket)}" target="_blank" rel="noopener">Ouvrir le ticket Discord ↗</a>`
    : d.ferme ? '<span class="a-gris">Ticket fermé</span>' : '<span class="a-gris">Pas encore de ticket : le client n’a pas tapé /commande sur Discord</span>';
  panneau(`
    <span class="tag">${d.sujet === 'question' ? 'Question' : 'Demande de devis'} · ${esc(d.code)}</span>
    <h2 id="panneau-titre">${esc(d.nom)}</h2>
    <p class="a-gris">${quand(d.at)}</p>
    <div class="a-grille2">
      <label>Statut<select data-champ="statut">${etat.statuts.map(s => `<option${s === d.statut ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select></label>
      <div class="a-info"><span>Discord</span>${ticket}</div>
    </div>
    <dl class="a-fiche">
      <dt>E-mail</dt><dd><a class="a-lien" href="mailto:${esc(d.email)}">${esc(d.email)}</a></dd>
      ${d.equipe ? `<dt>Équipe</dt><dd>${esc(d.equipe)}</dd>` : ''}
      ${d.couleurs ? `<dt>Couleurs</dt><dd>${esc(d.couleurs)}</dd>` : ''}
      ${d.nb ? `<dt>Voitures</dt><dd>${(d.voitures || []).map(v => `${v.qte > 1 ? `<b>${v.qte} ×</b> ` : ''}${esc(v.nom)}`).join('<br>')}</dd>
      <dt>Estimation</dt><dd>${d.nb} × ${prixTxt(d.prixU)} = <b class="rouge">${prixTxt(d.nb * d.prixU)}</b></dd>` : ''}
    </dl>
    <h3>${d.sujet === 'question' ? 'Sa question' : 'Son idée'}</h3>
    <p class="a-message">${esc(d.message)}</p>
    <label>Note perso (visible par toi seul)<textarea data-champ="note" rows="2" placeholder="Ex. a payé, aperçu envoyé le 12…">${esc(d.note)}</textarea></label>
    ${d.reponses.length ? `<h3>Réponses envoyées</h3><ul class="a-historique">${d.reponses.map(r => `<li><small>${quand(r.at)} · ${r.via === 'discord' ? 'Discord' : 'e-mail'}${r.prix ? ` · ${prixTxt(r.prix)}` : ''}</small>${esc(r.texte)}</li>`).join('')}</ul>` : ''}
    <h3>Répondre</h3>
    <form class="a-repondre">
      <label>Message<textarea name="texte" rows="9" required>${esc(modeleReponse(d))}</textarea></label>
      <label>Prix proposé (€, facultatif)<input name="prix" type="number" min="0" step="0.5" inputmode="decimal" value="${d.nb ? d.nb * d.prixU : ''}"></label>
      <div class="a-actions">
        <button class="btn" type="submit" data-via="discord"${d.ticketOuvert ? '' : ' disabled title="Le client n’a pas de ticket Discord ouvert"'}>Envoyer dans son ticket Discord</button>
        <button class="btn contour" type="submit" data-via="email">Répondre par e-mail</button>
      </div>
      <p class="a-gris a-petit-texte">« Répondre par e-mail » ouvre ta messagerie avec le message prêt, et le note ici.</p>
    </form>`);
  const zone = $('panneau-contenu');
  zone.querySelector('[data-champ="statut"]').addEventListener('change', ev => majDemande(d.code, { statut: ev.target.value }));
  zone.querySelector('[data-champ="note"]').addEventListener('change', ev => majDemande(d.code, { note: ev.target.value }));
  const form = zone.querySelector('.a-repondre');
  form.addEventListener('submit', async ev => {
    ev.preventDefault();
    const via = ev.submitter?.dataset.via || 'email', texte = form.elements.texte.value.trim(), prix = form.elements.prix.value;
    ev.submitter && (ev.submitter.disabled = true);
    try {
      const j = await api('/repondre', { code: d.code, texte, prix, via });
      remplacer(j.demande);
      if (via === 'email') location.href = `mailto:${d.email}?subject=${encodeURIComponent(`Votre ${d.sujet === 'question' ? 'question' : 'devis'} ${d.code} — Aero CC Design`)}&body=${encodeURIComponent(texte)}`;
      toast(via === 'discord' ? 'Envoyé dans son ticket Discord.' : 'Réponse notée : ta messagerie s’ouvre.');
      ouvrirDemande(d.code);
    } catch (e) { toast(e.message, true); ev.submitter && (ev.submitter.disabled = false); }
  });
}
function remplacer(d) { const k = etat.demandes.findIndex(x => x.code === d.code); if (k >= 0) etat.demandes[k] = d; if (etat.onglet === 'demandes') dessiner(); }
async function majDemande(code, champs) {
  try { const j = await api('/demande', { code, ...champs }); remplacer(j.demande); toast('Enregistré.'); } catch (e) { toast(e.message, true); }
}
async function rafraichirDemandes(silencieux) {
  try { etat.demandes = (await api('/demandes')).demandes; if (etat.onglet === 'demandes' && $('panneau').hidden) dessiner(); else { const n = etat.demandes.filter(d => d.statut === 'nouveau').length; $('nb-nouvelles').hidden = !n; $('nb-nouvelles').textContent = n; } if (!silencieux) toast('À jour.'); }
  catch (e) { if (!silencieux) toast(e.message, true); }
}

/* =====================================================================
   CONTENU DU SITE : livrées et équipes (enregistré à chaque modification)
   ===================================================================== */
async function enregistrer(message, lien) {
  try {
    const j = await api('/contenu', { equipes: etat.contenu.equipes, livrees: etat.contenu.livrees });
    etat.contenu = j.contenu; dessiner(); toast(message || 'Enregistré : le site est à jour.', false, lien);
    return true;
  } catch (e) { toast(e.message, true); return false; }
}
// « Mettre à jour le site » : renvoie tout le contenu, puis vérifie ce que le site affiche vraiment
async function publier(bouton) {
  bouton.disabled = true; const libelle = bouton.textContent; bouton.textContent = 'Mise à jour…';
  try {
    const j = await api('/contenu', { equipes: etat.contenu.equipes, livrees: etat.contenu.livrees });
    etat.contenu = j.contenu; dessiner();
    const pub = await fetch('/api/aerocc/contenu', { cache: 'no-store' }).then(r => r.json());
    const ne = (pub.equipes || []).length, nl = (pub.livrees || []).length;
    toast(`Site à jour : ${ne} équipe${ne > 1 ? 's' : ''} et ${nl} livrée${nl > 1 ? 's' : ''} en ligne.`, false, '../livrees');
  } catch (e) { toast(e.message, true); }
  finally { bouton.disabled = false; bouton.textContent = libelle; }
}
// photo choisie → réduite dans le navigateur (plus rapide à envoyer) → envoyée au bot
async function envoyerImage(fichier, logo) {
  const max = logo ? 720 : 1920;
  const url = URL.createObjectURL(fichier);
  try {
    const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error('Image illisible : choisis un JPG, PNG ou WebP.')); i.src = url; });
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const data = logo ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.85);
    return (await api('/image', { data })).url;
  } finally { URL.revokeObjectURL(url); }
}
function champPhoto(zone, valeur, logo, fond) {
  const boite = zone.querySelector('.a-photo'), input = boite.querySelector('input[type=file]'), apercu = boite.querySelector('.a-photo-apercu');
  let actuel = valeur;
  const montrer = () => {
    apercu.style.background = logo ? (zone.querySelector('[name=avecfond]')?.checked ? zone.querySelector('[name=fond]').value : '#fff') : '';
    apercu.innerHTML = actuel ? `<img src="${esc(chemin(actuel))}" alt="">` : `<span>${logo ? 'Aucun logo : les initiales seront affichées' : 'Aucune photo'}</span>`;
  };
  input.addEventListener('change', async () => {
    const f = input.files[0]; if (!f) return;
    apercu.innerHTML = '<span>Envoi de l’image…</span>';
    try { actuel = await envoyerImage(f, logo); toast('Image envoyée : pense à enregistrer.'); } catch (e) { toast(e.message, true); }
    input.value = ''; montrer();
  });
  boite.querySelector('[data-action="retirer-photo"]')?.addEventListener('click', () => { actuel = ''; montrer(); });
  montrer();
  return { valeur: () => actuel, montrer };
}

// plusieurs photos : vignettes à réordonner (← →) ou retirer (✕) ; ajout de plusieurs fichiers d'un coup
function champPhotos(zone, depart) {
  const boite = zone.querySelector('.a-photos'), liste = boite.querySelector('.a-photos-liste'), input = boite.querySelector('input[type=file]');
  let photos = [...depart], envoi = '';
  const dessinerPhotos = () => {
    liste.innerHTML = photos.map((u, k) => `<figure class="a-photo-item">
        <img src="${esc(chemin(u))}" alt="Photo ${k + 1}">${k === 0 ? '<em>Principale</em>' : ''}
        <figcaption><button type="button" class="a-icone" data-ph="gauche" data-k="${k}" title="Avancer"${k ? '' : ' disabled'}>←</button><button type="button" class="a-icone" data-ph="droite" data-k="${k}" title="Reculer"${k < photos.length - 1 ? '' : ' disabled'}>→</button><button type="button" class="a-icone a-danger" data-ph="retirer" data-k="${k}" title="Retirer">✕</button></figcaption>
      </figure>`).join('') + (envoi ? `<div class="a-photo-item a-envoi"><span>${esc(envoi)}</span></div>` : '') + (!photos.length && !envoi ? '<p class="a-gris">Aucune photo : une voiture dessinée sera affichée.</p>' : '');
  };
  liste.addEventListener('click', ev => {
    const b = ev.target.closest('[data-ph]'); if (!b) return;
    const k = Number(b.dataset.k);
    if (b.dataset.ph === 'retirer') photos.splice(k, 1);
    else { const j = k + (b.dataset.ph === 'gauche' ? -1 : 1); [photos[k], photos[j]] = [photos[j], photos[k]]; }
    dessinerPhotos();
  });
  input.addEventListener('change', async () => {
    const fichiers = [...input.files].slice(0, Math.max(0, 10 - photos.length));
    if (input.files.length > fichiers.length) toast('10 photos maximum par livrée.', true);
    input.value = '';
    for (const [n, f] of fichiers.entries()) {
      envoi = `Envoi ${n + 1} / ${fichiers.length}…`; dessinerPhotos();
      try { photos.push(await envoyerImage(f, false)); } catch (e) { toast(e.message, true); }
    }
    envoi = ''; dessinerPhotos();
    if (fichiers.length) toast('Photos envoyées : pense à enregistrer.');
  });
  dessinerPhotos();
  return { valeurs: () => [...photos] };
}

/* ---------- livrées ---------- */
function vueLivrees() {
  const L = etat.contenu.livrees;
  $('vue-livrees').innerHTML = `
    <div class="a-barre"><p class="a-gris">La première livrée est l’image du haut de l’accueil. ★ = affichée dans « Dernières livrées » (3 max).</p>
      <button type="button" class="btn cta a-petit" data-action="nouvelle-livree">+ Ajouter une livrée</button></div>
    ${L.length ? `<div class="a-liste">${L.map((l, k) => `
      <div class="a-ligne a-livree">
        <span class="a-vignette">${l.image ? `<img src="${esc(chemin(l.image))}" alt="" loading="lazy">` : voitureSVG(l)}</span>
        <span class="a-princ"><b>${esc(l.nom)}${k === 0 ? ' <em>accueil</em>' : ''}</b><small>${[l.equipe, l.voiture, l.numero ? '#' + l.numero : ''].filter(Boolean).map(esc).join(' · ')}${l.image ? ((l.images || []).length > 1 ? ` · ${l.images.length} photos` : '') : ' · exemple sans photo'}</small></span>
        <span class="a-boutons">
          <button type="button" class="a-icone${l.vedette ? ' actif' : ''}" data-action="vedette" data-k="${k}" title="Afficher sur l’accueil" aria-pressed="${!!l.vedette}">★</button>
          <button type="button" class="a-icone" data-action="monter" data-k="${k}" title="Monter"${k ? '' : ' disabled'}>↑</button>
          <button type="button" class="a-icone" data-action="descendre" data-k="${k}" title="Descendre"${k < L.length - 1 ? '' : ' disabled'}>↓</button>
          <button type="button" class="btn contour a-petit" data-action="poster-discord" data-k="${k}" title="Publier cette livrée dans le salon des livrées du Discord">Poster sur Discord</button>
          <button type="button" class="btn contour a-petit" data-action="modifier-livree" data-k="${k}">Modifier</button>
        </span>
      </div>`).join('')}</div>` : '<p class="a-vide">Aucune livrée : ajoute ta première réalisation.</p>'}`;
}
function formLivree(k) {
  if (!etat.contenu.equipes.length) { toast('Crée d’abord une équipe (onglet Équipes).', true); etat.onglet = 'equipes'; dessiner(); return; }
  const l = k == null ? { nom: '', voiture: '', equipe: etat.contenu.equipes[0].nom, numero: '', image: '', description: '' } : copie(etat.contenu.livrees[k]);
  const voitures = Object.values(VOITURES_LMU).flat();
  panneau(`
    <span class="tag">${k == null ? 'Nouvelle livrée' : 'Modifier la livrée'}</span>
    <h2 id="panneau-titre">${k == null ? 'Ajouter une livrée' : esc(l.nom)}</h2>
    <form class="a-form">
      <div class="a-photos">
        <span class="a-etiquette">Photos de la livrée · la 1<sup>re</sup> est la photo principale (16:9 conseillé, 10 max)</span>
        <div class="a-photos-liste"></div>
        <div class="a-actions"><label class="btn contour a-petit a-fichier">Ajouter des photos<input type="file" accept="image/png,image/jpeg,image/webp" multiple></label></div>
      </div>
      <label>Nom de la livrée<input name="nom" required maxlength="60" value="${esc(l.nom)}" placeholder="Ex. EDS Endurance"></label>
      <div class="a-grille2">
        <label>Équipe<select name="equipe">${etat.contenu.equipes.map(e => `<option${e.nom === l.equipe ? ' selected' : ''}>${esc(e.nom)}</option>`).join('')}</select></label>
        <label>Numéro<input name="numero" maxlength="6" value="${esc(l.numero ?? '')}" placeholder="Ex. 95"></label>
      </div>
      <label>Voiture<input name="voiture" maxlength="60" list="voitures-lmu" value="${esc(l.voiture)}" placeholder="Ex. Porsche 963"></label>
      <datalist id="voitures-lmu">${voitures.map(v => `<option value="${esc(v)}">`).join('')}</datalist>
      <label>Description (facultatif)<textarea name="description" rows="3" maxlength="600" placeholder="Inspiration, sponsors, détails…">${esc(l.description || '')}</textarea></label>
      <label class="a-case"><input type="checkbox" name="vedette"${l.vedette ? ' checked' : ''}> Afficher dans « Dernières livrées » sur l’accueil</label>
      <div class="a-actions">
        <button class="btn" type="submit">Enregistrer</button>
        ${k == null ? '' : '<button class="btn contour a-danger" type="button" data-action="supprimer">Supprimer</button>'}
      </div>
    </form>`);
  const zone = $('panneau-contenu'), form = zone.querySelector('form');
  const photos = champPhotos(zone, l.images && l.images.length ? l.images : (l.image ? [l.image] : []));
  form.addEventListener('submit', async ev => {
    ev.preventDefault();
    const f = form.elements;
    const nouvelle = { ...l, nom: f.nom.value.trim(), equipe: f.equipe.value, numero: f.numero.value.trim().replace(/^#/, ''), voiture: f.voiture.value.trim(), description: f.description.value.trim(), images: photos.valeurs(), vedette: f.vedette.checked };
    nouvelle.image = nouvelle.images[0] || '';
    if (nouvelle.images.length < 2) delete nouvelle.images;
    if (!nouvelle.numero) delete nouvelle.numero;
    if (!nouvelle.vedette) delete nouvelle.vedette;
    if (nouvelle.image) { delete nouvelle.motif; }
    if (k == null) etat.contenu.livrees.unshift(nouvelle); else etat.contenu.livrees[k] = nouvelle;
    if (await enregistrer(k == null ? 'Livrée ajoutée, elle est en ligne.' : 'Livrée enregistrée.', `../livrees#equipe-${slugify(nouvelle.equipe)}`)) fermerPanneau();
  });
  zone.querySelector('[data-action="supprimer"]')?.addEventListener('click', async () => {
    if (!confirm(`Supprimer la livrée « ${l.nom} » du site ?`)) return;
    etat.contenu.livrees.splice(k, 1);
    if (await enregistrer('Livrée supprimée.')) fermerPanneau();
  });
}

/* ---------- équipes ---------- */
function vueEquipes() {
  const E = etat.contenu.equipes, L = etat.contenu.livrees;
  $('vue-equipes').innerHTML = `
    <div class="a-barre"><p class="a-gris">Chaque livrée est rangée dans une équipe, avec son logo. Tout ce que tu enregistres est en ligne tout de suite.</p>
      <button type="button" class="btn cta a-petit" data-action="nouvelle-equipe">+ Ajouter une équipe</button></div>
    ${E.length ? `<div class="a-liste">${E.map((e, k) => {
      const n = L.filter(l => l.equipe === e.nom).length;
      return `<div class="a-ligne a-equipe">
        <span class="a-logo-box">${logoEquipe(EQUIPES[k] || e, 'logo-eq')}</span>
        <span class="a-princ"><b>${esc(e.nom)}</b><small>${n} livrée${n > 1 ? 's' : ''}${e.lien ? ' · lien' : ''}</small></span>
        <span class="a-boutons">
          <button type="button" class="a-icone" data-action="monter-eq" data-k="${k}" title="Monter"${k ? '' : ' disabled'}>↑</button>
          <button type="button" class="a-icone" data-action="descendre-eq" data-k="${k}" title="Descendre"${k < E.length - 1 ? '' : ' disabled'}>↓</button>
          <button type="button" class="btn contour a-petit" data-action="modifier-equipe" data-k="${k}">Modifier</button>
        </span>
      </div>`;
    }).join('')}</div>` : '<p class="a-vide">Aucune équipe pour l’instant.</p>'}`;
}
function formEquipe(k) {
  const e = k == null ? { nom: '', logo: '', fond: '', couleur: '#111111', texte: '', lien: '' } : copie(etat.contenu.equipes[k]);
  const n = k == null ? 0 : etat.contenu.livrees.filter(l => l.equipe === e.nom).length;
  panneau(`
    <span class="tag">${k == null ? 'Nouvelle équipe' : 'Modifier l’équipe'}</span>
    <h2 id="panneau-titre">${k == null ? 'Ajouter une équipe' : esc(e.nom)}</h2>
    <form class="a-form">
      <label>Nom de l’équipe<input name="nom" required maxlength="60" value="${esc(e.nom)}" placeholder="Ex. EDS"></label>
      <div class="a-photo">
        <span class="a-etiquette">Logo (PNG transparent conseillé)</span>
        <div class="a-photo-apercu logo"></div>
        <div class="a-actions"><label class="btn contour a-petit a-fichier">Choisir un logo<input type="file" accept="image/png,image/jpeg,image/webp"></label>
        ${e.logo ? '<button type="button" class="btn contour a-petit" data-action="retirer-photo">Retirer</button>' : ''}</div>
      </div>
      <div class="a-grille2">
        <label class="a-case"><input type="checkbox" name="avecfond"${e.fond ? ' checked' : ''}> Logo clair : le poser sur un fond de couleur</label>
        <label>Couleur du fond<input type="color" name="fond" value="${esc(e.fond || '#0E1A4F')}"></label>
      </div>
      <label>Couleur des initiales (si pas de logo)<input type="color" name="couleur" value="${esc(e.couleur || '#111111')}"></label>
      <label>Présentation (facultatif)<textarea name="texte" rows="3" maxlength="400" placeholder="Quelques mots sur l’équipe, affichés en tête de sa partie dans la galerie">${esc(e.texte || '')}</textarea></label>
      <label>Lien (site, Discord, Instagram… commence par https://)<input name="lien" type="url" maxlength="300" value="${esc(e.lien || '')}" placeholder="https://"></label>
      <div class="a-actions">
        <button class="btn" type="submit">Enregistrer</button>
        ${k == null ? '' : `<button class="btn contour a-danger" type="button" data-action="supprimer"${n ? ` disabled title="Déplace ou supprime d’abord ses ${n} livrée(s)"` : ''}>Supprimer</button>`}
      </div>
      ${n ? `<p class="a-gris a-petit-texte">Pour supprimer cette équipe, déplace ou supprime d’abord ses ${n} livrée${n > 1 ? 's' : ''}.</p>` : ''}
    </form>`);
  const zone = $('panneau-contenu'), form = zone.querySelector('form');
  const logo = champPhoto(zone, e.logo, true);
  form.elements.avecfond.addEventListener('change', logo.montrer);
  form.elements.fond.addEventListener('input', logo.montrer);
  form.addEventListener('submit', async ev => {
    ev.preventDefault();
    const f = form.elements, nom = f.nom.value.trim();
    if (etat.contenu.equipes.some((x, i) => i !== k && x.nom.toLowerCase() === nom.toLowerCase())) return toast('Une équipe porte déjà ce nom.', true);
    const lien = f.lien.value.trim();
    if (lien && !/^https:\/\//i.test(lien)) return toast('Le lien doit commencer par https://', true);
    const nouvelle = { nom, logo: logo.valeur(), fond: f.avecfond.checked ? f.fond.value : '', couleur: f.couleur.value, texte: f.texte.value.trim(), lien };
    if (k == null) etat.contenu.equipes.push(nouvelle);
    else {
      if (e.nom !== nom) etat.contenu.livrees.forEach(l => { if (l.equipe === e.nom) l.equipe = nom; }); // renommage : ses livrées suivent
      etat.contenu.equipes[k] = nouvelle;
    }
    if (await enregistrer(k == null ? 'Équipe ajoutée, elle est en ligne.' : 'Équipe enregistrée.', `../livrees#equipe-${slugify(nom)}`)) fermerPanneau();
  });
  zone.querySelector('[data-action="supprimer"]')?.addEventListener('click', async () => {
    if (!confirm(`Supprimer l’équipe « ${e.nom} » ?`)) return;
    etat.contenu.equipes.splice(k, 1);
    if (await enregistrer('Équipe supprimée.')) fermerPanneau();
  });
}

/* ---------- fenêtre ---------- */
let retourFocus = null;
function panneau(html) {
  retourFocus = document.activeElement;
  $('panneau-contenu').innerHTML = html; $('panneau').hidden = false;
  document.documentElement.classList.add('zoom-ouvert');
  $('panneau').querySelector('.a-boite').scrollTop = 0;
  ($('panneau-contenu').querySelector('input:not([type=file]):not([type=checkbox]), select, textarea') || $('panneau').querySelector('.a-fermer')).focus({ preventScroll: true });
}
function fermerPanneau() {
  $('panneau').hidden = true; document.documentElement.classList.remove('zoom-ouvert');
  if (etat.onglet === 'demandes') dessiner();
  retourFocus?.focus?.();
}

/* =====================================================================
   TWITCH : chaîne, annonces de live sur Discord, bandeau « En live » du site
   ===================================================================== */
async function vueTwitch() {
  const vue = $('vue-twitch');
  if (!etat.twitch) { vue.innerHTML = '<p class="a-gris">Chargement…</p>'; try { etat.twitch = await api('/twitch'); } catch (e) { vue.innerHTML = `<p class="a-vide">${esc(e.message)}</p>`; return; } }
  const { reglages: r, etat: live, salons } = etat.twitch;
  const depuis = live.live && live.depuis ? new Date(live.depuis).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
  vue.innerHTML = `
    <div class="a-twitch">
      <div class="a-live-etat ${live.live ? 'en-live' : ''}"><span class="a-point" aria-hidden="true"></span>
        ${!r.login ? 'Aucune chaîne Twitch enregistrée.' : live.live ? `<b>En live depuis ${depuis}</b>${live.titre ? ` · ${esc(live.titre)}` : ''}` : `Hors ligne · <a href="${esc(live.url)}" target="_blank" rel="noopener">twitch.tv/${esc(r.login)}</a>`}</div>
      <form class="a-form" id="form-twitch">
        <label>Lien de ta chaîne Twitch<input name="lien" maxlength="120" value="${esc(r.login ? 'https://www.twitch.tv/' + r.login : '')}" placeholder="https://www.twitch.tv/tonpseudo"></label>
        <label class="a-case"><input type="checkbox" name="actif"${r.actif ? ' checked' : ''}> Annoncer mes lives sur Discord</label>
        <div class="a-grille2">
          <label>Salon Discord des annonces<select name="salon"><option value="">— Choisir un salon —</option>${salons.map(c => `<option value="${esc(c.id)}"${c.id === r.salon ? ' selected' : ''}>#${esc(c.nom)}</option>`).join('')}</select></label>
          <label>Mention<select name="mention">${[['aucune', 'Personne'], ['here', '@here (membres en ligne)'], ['everyone', '@everyone (tout le serveur)']].map(([v, t]) => `<option value="${v}"${v === r.mention ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
        </div>
        <div class="a-actions">
          <button class="btn" type="submit">Enregistrer</button>
          <button class="btn contour" type="button" data-action="twitch-test">Envoyer un test</button>
        </div>
        <p class="a-gris a-petit-texte">Le bot vérifie toutes les 2 minutes : l’annonce part en général 2 à 4 minutes après le début du live, et le message passe en « Live terminé » à la fin. Pendant le live, un bandeau « En live sur Twitch » s’affiche aussi en haut de l’accueil du site.</p>
      </form>
    </div>`;
  const form = $('form-twitch');
  form.addEventListener('submit', async ev => {
    ev.preventDefault();
    const f = form.elements, b = form.querySelector('[type=submit]');
    if (f.actif.checked && !f.salon.value) return toast('Choisis le salon Discord où annoncer tes lives.', true);
    b.disabled = true;
    try {
      const j = await api('/twitch', { lien: f.lien.value.trim(), salon: f.salon.value, mention: f.mention.value, actif: f.actif.checked });
      Object.assign(etat.twitch, { reglages: j.reglages, etat: j.etat });
      toast(j.reglages.actif ? 'Enregistré : tes prochains lives seront annoncés sur Discord.' : 'Enregistré.'); vueTwitch();
    } catch (e) { toast(e.message, true); } finally { b.disabled = false; }
  });
  form.querySelector('[data-action="twitch-test"]').addEventListener('click', async ev => {
    const b = ev.currentTarget; b.disabled = true;
    try { await api('/twitch/test', {}); toast('Message de test envoyé sur Discord ✓'); } catch (e) { toast(e.message, true); } finally { b.disabled = false; }
  });
}

/* ---------- « Poster sur Discord » : publie la livrée dans le salon des livrées du Discord ---------- */
async function posterSurDiscord(b, l) {
  if (!l || b.disabled) return;
  const texte = b.textContent;
  b.disabled = true; b.textContent = 'Envoi…';
  try {
    await api('/annoncer', { nom: l.nom, equipe: l.equipe });
    toast(`« ${l.nom} » postée sur Discord ✓`);
    b.textContent = 'Postée ✓';
    setTimeout(() => { b.textContent = texte; b.disabled = false; }, 4000);
  } catch (e) { toast(e.message, true); b.textContent = texte; b.disabled = false; }
}

/* ---------- clics ---------- */
function brancherPanel() {
  document.querySelector('.a-onglets').addEventListener('click', ev => {
    const b = ev.target.closest('[data-onglet]'); if (!b) return;
    etat.onglet = b.dataset.onglet;
    if (etat.onglet === 'twitch') etat.twitch = null; // état du live toujours à jour
    dessiner();
  });
  $('ecran-panel').addEventListener('click', async ev => {
    const b = ev.target.closest('button'); if (!b) return;
    const k = Number(b.dataset.k), L = etat.contenu.livrees, E = etat.contenu.equipes;
    if (b.dataset.filtre) { etat.filtre = b.dataset.filtre; dessiner(); }
    else if (b.dataset.code) ouvrirDemande(b.dataset.code);
    else if (b.dataset.action === 'rafraichir') rafraichirDemandes();
    else if (b.dataset.action === 'nouvelle-livree') formLivree(null);
    else if (b.dataset.action === 'modifier-livree') formLivree(k);
    else if (b.dataset.action === 'poster-discord') posterSurDiscord(b, L[k]);
    else if (b.dataset.action === 'nouvelle-equipe') formEquipe(null);
    else if (b.dataset.action === 'modifier-equipe') formEquipe(k);
    else if (b.dataset.action === 'vedette') {
      if (!L[k].vedette && L.filter(l => l.vedette).length >= 3) return toast('Déjà 3 livrées sur l’accueil : retire d’abord une ★.', true);
      L[k].vedette = !L[k].vedette; if (!L[k].vedette) delete L[k].vedette; enregistrer();
    }
    else if (b.dataset.action === 'monter' || b.dataset.action === 'descendre') { const j = k + (b.dataset.action === 'monter' ? -1 : 1); [L[k], L[j]] = [L[j], L[k]]; enregistrer('Ordre enregistré.'); }
    else if (b.dataset.action === 'monter-eq' || b.dataset.action === 'descendre-eq') { const j = k + (b.dataset.action === 'monter-eq' ? -1 : 1); [E[k], E[j]] = [E[j], E[k]]; enregistrer('Ordre enregistré.'); }
  });
  $('panneau').addEventListener('click', ev => { if (ev.target === $('panneau') || ev.target.closest('.a-fermer')) fermerPanneau(); });
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && !$('panneau').hidden) fermerPanneau(); });
  // nouvelles demandes : vérifiées toutes les minutes quand la page est ouverte
  setInterval(() => { if (!$('ecran-panel').hidden && document.visibilityState === 'visible') rafraichirDemandes(true); }, 60000);
}

document.addEventListener('DOMContentLoaded', () => { brancherConnexion(); brancherPanel(); demarrer(); });
