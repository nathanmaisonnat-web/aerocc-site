/* =====================================================================
   PANEL DE CORENTIN : demandes de devis, livrées, équipes.
   Parle au bot Aero CC Design (bots 144 Studio) par /api/aerocc/admin/ (connexion avec Discord).
   Utilise les outils de ../livrees.js (esc, carteHTML, logoEquipe, VOITURES_LMU, TARIFS…).
   ===================================================================== */
const API = '/api/aerocc/admin';
const etat = { contenu: null, demandes: [], statuts: [], etapes: null, paiements: null, onglet: 'suivi', filtre: 'actives', recherche: '', moi: '' };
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
// adresse du client dans un lien mailto: encodée, pour qu'une adresse piégée (« a@b.fr?bcc=… ») n'ajoute pas de destinataire caché
const adresseMail = e => encodeURIComponent(String(e || '')).replace(/%40/g, '@');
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
    etat.moi = moi.nom; etat.statuts = moi.statuts; etat.etapes = moi.etapes || null; etat.paiements = moi.paiements || null;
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
  for (const o of ['suivi', 'demandes', 'livrees', 'equipes', 'twitch']) $(`vue-${o}`).hidden = o !== etat.onglet;
  majPastille();
  pourAffichage();
  ({ suivi: vueSuivi, demandes: vueDemandes, livrees: vueLivrees, equipes: vueEquipes, twitch: vueTwitch })[etat.onglet]();
}

/* =====================================================================
   DEMANDES DE DEVIS : liste, fiche complète, suivi voiture par voiture, paiement
   ===================================================================== */
const ETAPES_DEF = ['à faire', 'en dessin', 'aperçu envoyé', 'retouches', 'livrée'];
const etapes = () => etat.etapes || ETAPES_DEF;
const LIVREE = () => etapes().length - 1;
const ACTIVES = d => !STATUTS_FINIS.includes(d.statut);
const ENGAGEES = d => ['accepté', 'terminé'].includes(d.statut);
const aujourdhui = () => new Date().toLocaleDateString('sv-SE');
const resumeVoitures = d => (d.voitures || []).map(v => (v.qte > 1 ? `${v.nom} ×${v.qte}` : v.nom)).join(', ');
const avancement = d => { const s = d.suivi || []; return { faites: s.filter(l => l.etape === LIVREE()).length, total: s.length }; };
const reste = d => (d.statut === 'refusé' || d.sujet === 'question' ? 0 : Math.max(0, (d.prixTotal || 0) - ((d.paiement && d.paiement.recu) || 0)));
const enRetard = d => !!d.echeance && d.echeance < aujourdhui() && ACTIVES(d);
const dateCourte = iso => iso ? new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : '';
function echeanceTxt(d) {
  if (!d.echeance) return '';
  const j = Math.round((new Date(d.echeance + 'T12:00:00') - new Date(aujourdhui() + 'T12:00:00')) / 864e5);
  if (!ACTIVES(d)) return `<span class="a-ech">${dateCourte(d.echeance)}</span>`;
  return `<span class="a-ech${j < 0 ? ' retard' : j <= 3 ? ' proche' : ''}">${j < 0 ? `en retard (${-j} j)` : j === 0 ? 'aujourd’hui' : j === 1 ? 'demain' : `dans ${j} j`} · ${dateCourte(d.echeance)}</span>`;
}
const badgePaiement = d => {
  if (d.sujet === 'question' || d.statut === 'refusé') return '';
  const s = (d.paiement && d.paiement.statut) || 'non payé';
  return `<span class="a-paye" data-p="${esc(s)}">${s === 'payé' ? '✓ payé' : s === 'acompte' ? `acompte ${prixTxt(d.paiement.recu)}` : 'non payé'}</span>`;
};
const barre = (f, t) => `<span class="a-barre-av" role="img" aria-label="${f} sur ${t} livrées"><i style="width:${t ? Math.round(f / t * 100) : 0}%"></i></span>`;

function vueDemandes() {
  const q = etat.recherche.trim().toLowerCase();
  const FILTRES = [['actives', 'À traiter', ACTIVES], ['encaisser', 'À encaisser', d => ENGAGEES(d) && reste(d) > 0], ['retard', 'En retard', enRetard], ['finies', 'Terminées', d => !ACTIVES(d)], ['toutes', 'Toutes', () => true]];
  const f = FILTRES.find(x => x[0] === etat.filtre) || FILTRES[0];
  const liste = etat.demandes.filter(f[2]).filter(d => !q || [d.nom, d.code, d.email, d.equipe, resumeVoitures(d), d.note].join(' ').toLowerCase().includes(q))
    .sort((a, b) => (b.priorite - a.priorite) || (etat.filtre === 'actives' && a.echeance && b.echeance ? a.echeance.localeCompare(b.echeance) : 0) || b.at - a.at);
  const nb = k => etat.demandes.filter(FILTRES.find(x => x[0] === k)[2]).length;
  $('vue-demandes').innerHTML = `
    <div class="a-barre">
      <div class="a-filtres">${FILTRES.map(([k, t]) => `<button type="button" data-filtre="${k}" aria-pressed="${etat.filtre === k}">${t}${k !== 'toutes' && nb(k) ? ` <b>${nb(k)}</b>` : ''}</button>`).join('')}</div>
      <div class="a-actions">
        <button type="button" class="btn a-petit" data-action="nouvelle-demande">+ Ajouter une demande</button>
        <button type="button" class="btn contour a-petit" data-action="rafraichir">Actualiser</button>
      </div>
    </div>
    <input class="a-recherche" type="search" id="recherche" placeholder="Rechercher : client, code, voiture, équipe…" value="${esc(etat.recherche)}" aria-label="Rechercher une demande">
    ${liste.length ? `<div class="a-liste">${liste.map(d => {
      const av = avancement(d);
      return `
      <button type="button" class="a-ligne a-demande${enRetard(d) ? ' a-retard' : ''}" data-code="${esc(d.code)}">
        <span class="a-statut" data-statut="${esc(d.statut)}">${esc(d.statut)}</span>
        <span class="a-princ"><b>${d.priorite ? '<span class="a-etoile" title="Prioritaire">★</span> ' : ''}${esc(d.nom)}${d.equipe ? ` <span class="a-gris">· ${esc(d.equipe)}</span>` : ''}</b>
          <small>${esc(d.code)} · ${quand(d.at)}${d.manuel ? ' · ajoutée à la main' : ''}${d.ticketOuvert ? ' · <em>ticket ouvert</em>' : ''}</small>
          ${av.total ? `<span class="a-av">${barre(av.faites, av.total)}<small>${av.faites}/${av.total} livrée${av.faites > 1 ? 's' : ''}</small>${echeanceTxt(d)}</span>` : echeanceTxt(d)}</span>
        <span class="a-droite">${d.sujet === 'question' ? 'Question' : `${d.nb} voiture${d.nb > 1 ? 's' : ''}<small>${prixTxt(d.prixTotal)}</small>${badgePaiement(d)}`}</span>
      </button>`;
    }).join('')}</div>`
    : `<p class="a-vide">${!etat.demandes.length ? 'Aucune demande pour l’instant. Elles arrivent ici dès qu’un client remplit le devis du site (et tu reçois aussi un MP).' : q ? 'Aucune demande ne correspond à ta recherche.' : 'Rien dans cette liste.'}</p>`}`;
  const r = $('recherche');
  r.addEventListener('input', () => { etat.recherche = r.value; const pos = r.selectionStart; vueDemandes(); const n = $('recherche'); n.focus(); n.setSelectionRange(pos, pos); });
}

function modeleReponse(d) {
  const prenom = String(d.nom).split(' ')[0];
  if (d.sujet === 'question') return `Bonjour ${prenom},\n\nMerci pour votre message !\n\n\n\nCorentin — Aero CC Design`;
  return `Bonjour ${prenom},\n\nMerci pour votre demande ! Pour ${d.nb} livrée${d.nb > 1 ? 's' : ''} (${resumeVoitures(d)}), le prix est de ${prixTxt(d.prixTotal)}.\n\nDélai : \n\nJe vous envoie un premier aperçu dès que possible et on ajuste ensemble jusqu'à ce qu'elle vous plaise.\n\nCorentin — Aero CC Design`;
}
// liste des voitures du jeu, par catégorie, pour ajouter une voiture à une demande
const optionsVoitures = () => Object.entries(VOITURES_LMU).map(([c, l]) => `<optgroup label="${esc(c)}">${l.map(v => `<option>${esc(v)}</option>`).join('')}</optgroup>`).join('') + '<option value="__autre">Autre (à écrire)…</option>';
let prevenirClient = (() => { try { return localStorage.getItem('accPrevenir') !== 'non'; } catch { return true; } })();

function ouvrirDemande(code, garder) {
  const d = etat.demandes.find(x => x.code === code); if (!d) return;
  const boite = $('panneau').querySelector('.a-boite'), haut = garder ? boite.scrollTop : 0;
  const ticket = d.ticketOuvert ? `<a class="a-lien" href="${esc(d.ticket)}" target="_blank" rel="noopener">Ouvrir le ticket Discord ↗</a>`
    : d.ferme ? '<span class="a-gris">Ticket fermé</span>' : d.manuel ? '<span class="a-gris">Demande ajoutée à la main</span>' : '<span class="a-gris">Pas encore de ticket : le client n’a pas tapé /commande sur Discord</span>';
  const av = avancement(d), pa = d.paiement || { statut: 'non payé', recu: 0 };
  const estim = (d.nb || 0) * (d.prixU || 0);
  panneau(`
    <span class="tag">${d.sujet === 'question' ? 'Question' : 'Demande de devis'} · ${esc(d.code)}</span>
    <h2 id="panneau-titre"><button type="button" class="a-etoile-btn${d.priorite ? ' actif' : ''}" data-act="priorite" aria-pressed="${d.priorite}" title="${d.priorite ? 'Retirer la priorité' : 'Marquer prioritaire'}">★</button> ${esc(d.nom)}</h2>
    <p class="a-gris">${quand(d.at)} · ${({ site: 'devis du site', discord: 'Discord', mp: 'message privé', autre: 'ajoutée à la main' })[d.source] || 'devis du site'}</p>
    <div class="a-grille2">
      <label>Statut<select data-champ="statut">${etat.statuts.map(s => `<option${s === d.statut ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select></label>
      <label>Échéance (date promise)<input type="date" data-champ="echeance" value="${esc(d.echeance)}"></label>
    </div>
    <div class="a-info"><span>Discord</span>${ticket}</div>

    ${d.sujet === 'question' ? '' : `
    <h3>Suivi des voitures <span class="a-compte">${av.faites}/${av.total} livrée${av.faites > 1 ? 's' : ''}</span></h3>
    ${barre(av.faites, av.total)}
    <label class="a-case a-prevenir"><input type="checkbox" id="prevenir"${prevenirClient && d.ticketOuvert ? ' checked' : ''}${d.ticketOuvert ? '' : ' disabled'}> Prévenir le client dans son ticket Discord quand une voiture avance${d.ticketOuvert ? '' : ' (pas de ticket ouvert)'}</label>
    <div class="a-suivi">${(d.suivi || []).map((l, k) => `
      <div class="a-voiture${l.etape === LIVREE() ? ' faite' : ''}" data-id="${esc(l.id)}">
        <div class="a-voiture-h"><b>${k + 1}. ${esc(l.voiture)}</b><small>${esc(classeDe(l.voiture) || 'autre')}${l.maj ? ` · ${quand(l.maj)}` : ''}</small>
          <button type="button" class="a-icone a-mini" data-act="retirer" title="Retirer cette voiture" aria-label="Retirer ${esc(l.voiture)}">×</button></div>
        <div class="a-etapes" role="group" aria-label="Étape de ${esc(l.voiture)}">${etapes().map((e, i) => `<button type="button" data-etape="${i}" aria-pressed="${i === l.etape}" class="${i < l.etape ? 'passe' : ''}">${esc(e)}</button>`).join('')}</div>
        <input class="a-note-voiture" data-act="note-voiture" maxlength="300" placeholder="Note sur cette voiture (numéro, sponsors, lien de l’aperçu…)" value="${esc(l.note)}">
      </div>`).join('') || '<p class="a-gris">Aucune voiture dans cette demande.</p>'}</div>
    <form class="a-ajout" id="ajout-voiture">
      <select name="voiture" aria-label="Voiture à ajouter">${optionsVoitures()}</select>
      <input name="autre" placeholder="Nom de la voiture" maxlength="60" hidden>
      <input name="qte" type="number" min="1" max="20" value="1" aria-label="Nombre">
      <button class="btn contour a-petit" type="submit">+ Ajouter</button>
    </form>

    <h3>Paiement</h3>
    <div class="a-paiement">
      <label>Prix total (€)<input type="number" min="0" step="0.5" inputmode="decimal" data-champ="prixFinal" value="${d.prixFinal ?? ''}" placeholder="${esc(String(d.prixTotal || estim))}"></label>
      <label>Déjà reçu (€)<input type="number" min="0" step="0.5" inputmode="decimal" data-champ="recu" value="${pa.recu || ''}" placeholder="0"></label>
      <label>État<select data-champ="paiement">${(etat.paiements || ['non payé', 'acompte', 'payé']).map(s => `<option${s === pa.statut ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select></label>
    </div>
    <p class="a-gris a-petit-texte">${d.prixFinal == null ? `Prix utilisé : ${prixTxt(d.prixTotal)} (${d.reponses.some(r => r.prix) ? 'dernier prix envoyé au client' : 'estimation du site'}). ` : ''}Reste à encaisser : <b class="rouge">${prixTxt(reste(d))}</b>${pa.statut !== 'payé' && d.prixTotal ? ' · <button type="button" class="a-lien-btn" data-act="tout-paye">Marquer comme payé</button>' : ''}</p>`}

    <h3>Client</h3>
    <dl class="a-fiche">
      ${d.email ? `<dt>E-mail</dt><dd><a class="a-lien" href="mailto:${esc(adresseMail(d.email))}">${esc(d.email)}</a></dd>` : ''}
      ${d.equipe ? `<dt>Équipe</dt><dd>${esc(d.equipe)}</dd>` : ''}
      ${d.couleurs ? `<dt>Couleurs</dt><dd>${esc(d.couleurs)}</dd>` : ''}
      ${d.nb ? `<dt>Voitures</dt><dd>${(d.voitures || []).map(v => `${v.qte > 1 ? `<b>${v.qte} ×</b> ` : ''}${esc(v.nom)}`).join('<br>')}</dd>
      <dt>Estimation du site</dt><dd>${d.nb} × ${prixTxt(d.prixU)} = ${prixTxt(estim)}</dd>` : ''}
    </dl>
    <h3>${d.sujet === 'question' ? 'Sa question' : 'Son idée'}</h3>
    <p class="a-message">${esc(d.message)}</p>
    <label>Note perso (visible par toi seul)<textarea data-champ="note" rows="2" placeholder="Ex. a payé, aperçu envoyé le 12…">${esc(d.note)}</textarea></label>
    ${d.reponses.length ? `<h3>Réponses envoyées</h3><ul class="a-historique">${d.reponses.map(r => `<li><small>${quand(r.at)} · ${r.via === 'discord' ? 'Discord' : 'e-mail'}${r.prix ? ` · ${prixTxt(r.prix)}` : ''}</small>${esc(r.texte)}</li>`).join('')}</ul>` : ''}
    <h3>Répondre</h3>
    <form class="a-repondre">
      <label>Message<textarea name="texte" rows="9" required>${esc(modeleReponse(d))}</textarea></label>
      <label>Prix proposé (€, facultatif)<input name="prix" type="number" min="0" step="0.5" inputmode="decimal" value="${d.nb ? d.prixTotal : ''}"></label>
      <div class="a-actions">
        <button class="btn" type="submit" data-via="discord"${d.ticketOuvert ? '' : ' disabled title="Le client n’a pas de ticket Discord ouvert"'}>Envoyer dans son ticket Discord</button>
        <button class="btn contour" type="submit" data-via="email"${d.email ? '' : ' disabled title="Pas d’e-mail pour ce client"'}>Répondre par e-mail</button>
      </div>
      <p class="a-gris a-petit-texte">« Répondre par e-mail » ouvre ta messagerie avec le message prêt, et le note ici.</p>
    </form>
    ${d.journal && d.journal.length ? `<h3>Historique</h3><ul class="a-journal">${[...d.journal].reverse().map(j => `<li><small>${quand(j.at)}${j.qui ? ` · ${esc(j.qui)}` : ''}</small>${esc(j.texte)}</li>`).join('')}</ul>` : ''}
    <div class="a-actions a-bas"><button type="button" class="btn contour a-petit a-danger" data-act="supprimer">Supprimer la demande</button></div>`, garder);
  if (garder) boite.scrollTop = haut;
  const zone = $('panneau-contenu');
  const maj = champs => majDemande(d.code, champs);
  zone.querySelector('[data-champ="statut"]').addEventListener('change', ev => maj({ statut: ev.target.value }));
  zone.querySelector('[data-champ="echeance"]').addEventListener('change', ev => maj({ echeance: ev.target.value }));
  zone.querySelector('[data-champ="note"]').addEventListener('change', ev => maj({ note: ev.target.value }));
  zone.querySelector('[data-act="priorite"]').addEventListener('click', () => maj({ priorite: !d.priorite }));
  zone.querySelector('[data-act="supprimer"]').addEventListener('click', async () => {
    if (!confirm(`Supprimer la demande ${d.code} de ${d.nom} ? Elle disparaît du panel (le ticket Discord n’est pas touché).`)) return;
    try { await api('/demande/supprimer', { code: d.code }); etat.demandes = etat.demandes.filter(x => x.code !== d.code); fermerPanneau(); toast('Demande supprimée.'); } catch (e) { toast(e.message, true); }
  });
  if (d.sujet !== 'question') {
    const pv = $('prevenir');
    pv.addEventListener('change', () => { prevenirClient = pv.checked; try { localStorage.setItem('accPrevenir', pv.checked ? 'oui' : 'non'); } catch {} });
    zone.querySelectorAll('.a-voiture').forEach(el => {
      const id = el.dataset.id;
      el.querySelector('.a-etapes').addEventListener('click', ev => {
        const b = ev.target.closest('[data-etape]'); if (!b || b.getAttribute('aria-pressed') === 'true') return;
        maj({ voiture: { id, etape: Number(b.dataset.etape), prevenir: pv.checked } });
      });
      el.querySelector('[data-act="note-voiture"]').addEventListener('change', ev => maj({ voiture: { id, note: ev.target.value } }));
      el.querySelector('[data-act="retirer"]').addEventListener('click', () => { if (confirm('Retirer cette voiture de la demande ?')) maj({ retirerVoiture: id }); });
    });
    const fa = $('ajout-voiture');
    fa.elements.voiture.addEventListener('change', () => { const autre = fa.elements.voiture.value === '__autre'; fa.elements.autre.hidden = !autre; if (autre) fa.elements.autre.focus(); });
    fa.addEventListener('submit', ev => {
      ev.preventDefault();
      const nom = fa.elements.voiture.value === '__autre' ? fa.elements.autre.value.trim() : fa.elements.voiture.value;
      if (!nom) return toast('Écris le nom de la voiture.', true);
      maj({ ajouterVoiture: nom, qte: Number(fa.elements.qte.value) || 1 });
    });
    zone.querySelector('[data-champ="prixFinal"]').addEventListener('change', ev => maj({ prixFinal: ev.target.value }));
    zone.querySelector('[data-champ="recu"]').addEventListener('change', ev => maj({ paiement: { recu: Number(ev.target.value) || 0 } }));
    zone.querySelector('[data-champ="paiement"]').addEventListener('change', ev => maj({ paiement: { statut: ev.target.value } }));
    zone.querySelector('[data-act="tout-paye"]')?.addEventListener('click', () => maj({ paiement: { statut: 'payé' } }));
  }
  const form = zone.querySelector('.a-repondre');
  form.addEventListener('submit', async ev => {
    ev.preventDefault();
    const via = ev.submitter?.dataset.via || 'email', texte = form.elements.texte.value.trim(), prix = form.elements.prix.value;
    ev.submitter && (ev.submitter.disabled = true);
    try {
      const j = await api('/repondre', { code: d.code, texte, prix, via });
      remplacer(j.demande);
      if (via === 'email') location.href = `mailto:${adresseMail(d.email)}?subject=${encodeURIComponent(`Votre ${d.sujet === 'question' ? 'question' : 'devis'} ${d.code} — Aero CC Design`)}&body=${encodeURIComponent(texte)}`;
      toast(via === 'discord' ? 'Envoyé dans son ticket Discord.' : 'Réponse notée : ta messagerie s’ouvre.');
      ouvrirDemande(d.code);
    } catch (e) { toast(e.message, true); ev.submitter && (ev.submitter.disabled = false); }
  });
}
function remplacer(d) {
  const k = etat.demandes.findIndex(x => x.code === d.code);
  if (k >= 0) etat.demandes[k] = d; else etat.demandes.unshift(d);
  if ($('panneau').hidden) dessiner(); else majPastille();
}
async function majDemande(code, champs) {
  try {
    const j = await api('/demande', { code, ...champs });
    remplacer(j.demande);
    if (!$('panneau').hidden) ouvrirDemande(code, true);
    const v = champs.voiture;
    toast(v && 'etape' in v ? `${j.demande.suivi.find(l => l.id === v.id)?.voiture || 'Voiture'} : ${etapes()[v.etape]}${j.prevenu ? ' · client prévenu sur Discord' : ''}` : 'Enregistré.');
  } catch (e) { toast(e.message, true); }
}
function majPastille() { const n = etat.demandes.filter(d => d.statut === 'nouveau').length; $('nb-nouvelles').hidden = !n; $('nb-nouvelles').textContent = n; }
async function rafraichirDemandes(silencieux) {
  try {
    etat.demandes = (await api('/demandes')).demandes;
    if ($('panneau').hidden && ['demandes', 'suivi'].includes(etat.onglet) && !(silencieux && document.activeElement === $('recherche'))) dessiner(); else majPastille();
    if (!silencieux) toast('À jour.');
  } catch (e) { if (!silencieux) toast(e.message, true); }
}

/* ---------- demande ajoutée à la main (commande reçue sur Discord, en MP…) ---------- */
function formNouvelleDemande() {
  panneau(`
    <span class="tag">Nouvelle demande</span>
    <h2 id="panneau-titre">Ajouter une commande</h2>
    <p class="a-gris">Pour une commande reçue ailleurs que sur le site (Discord, message privé…), afin de la suivre ici comme les autres.</p>
    <form class="a-form" id="form-nouvelle">
      <div class="a-grille2">
        <label>Client (nom ou pseudo)<input name="nom" required maxlength="80"></label>
        <label>Équipe<input name="equipe" maxlength="80"></label>
        <label>E-mail (facultatif)<input name="email" type="email" maxlength="120"></label>
        <label>Reçue par<select name="source"><option value="discord">Discord</option><option value="mp">Message privé</option><option value="autre">Autre</option></select></label>
      </div>
      <div class="a-etiquette">Voitures</div>
      <div class="a-lignes-nv" id="lignes-nv"></div>
      <button type="button" class="btn contour a-petit" id="plus-voiture" style="justify-self:start">+ Une autre voiture</button>
      <div class="a-grille2">
        <label>Prix total (€, facultatif)<input name="prixFinal" type="number" min="0" step="0.5" inputmode="decimal"></label>
        <label>Échéance (facultatif)<input name="echeance" type="date"></label>
      </div>
      <label>Couleurs / idée<textarea name="message" rows="4" maxlength="2000"></textarea></label>
      <div class="a-actions"><button class="btn" type="submit">Ajouter la demande</button></div>
    </form>`);
  const lignes = $('lignes-nv');
  const ligne = () => { lignes.insertAdjacentHTML('beforeend', `<div class="a-ajout"><select name="v">${optionsVoitures()}</select><input name="autre" placeholder="Nom de la voiture" maxlength="60" hidden><input name="q" type="number" min="1" max="20" value="1" aria-label="Nombre"></div>`);
    const l = lignes.lastElementChild; l.querySelector('select').addEventListener('change', e => { l.querySelector('[name=autre]').hidden = e.target.value !== '__autre'; }); };
  ligne();
  $('plus-voiture').addEventListener('click', ligne);
  const f = $('form-nouvelle');
  f.addEventListener('submit', async ev => {
    ev.preventDefault();
    const voitures = [...lignes.children].map(l => ({ nom: l.querySelector('select').value === '__autre' ? l.querySelector('[name=autre]').value.trim() : l.querySelector('select').value, qte: Number(l.querySelector('[name=q]').value) || 1 })).filter(v => v.nom);
    const e = f.elements, b = f.querySelector('[type=submit]'); b.disabled = true;
    try {
      const j = await api('/demande/nouvelle', { nom: e.nom.value, equipe: e.equipe.value, email: e.email.value, source: e.source.value, voitures, prixFinal: e.prixFinal.value, echeance: e.echeance.value, message: e.message.value });
      etat.demandes.unshift(j.demande); toast(`Demande ${j.demande.code} ajoutée.`); ouvrirDemande(j.demande.code);
    } catch (err) { toast(err.message, true); b.disabled = false; }
  });
}

/* =====================================================================
   SUIVI : tableau de bord (atelier voiture par voiture, argent, statistiques)
   ===================================================================== */
function vueSuivi() {
  const D = etat.demandes.filter(d => d.sujet !== 'question');
  const vivantes = D.filter(d => d.statut !== 'refusé');
  const lignes = vivantes.flatMap(d => (d.suivi || []).map(l => ({ ...l, d })));
  const enCours = lignes.filter(l => l.etape < LIVREE() && ACTIVES(l.d));
  const moisCle = t => new Date(t).toLocaleDateString('sv-SE').slice(0, 7), ceMois = moisCle(Date.now());
  const livreesMois = lignes.filter(l => l.etape === LIVREE() && l.livree && moisCle(l.livree) === ceMois).length;
  const aEncaisser = D.filter(ENGAGEES).reduce((a, d) => a + reste(d), 0);
  const encaisse = D.reduce((a, d) => a + ((d.paiement && d.paiement.recu) || 0), 0);
  const retard = D.filter(enRetard);
  const envoyes = D.filter(d => d.statut === 'devis envoyé').length;
  const decides = D.filter(d => ['accepté', 'terminé', 'refusé'].includes(d.statut));
  const taux = decides.length ? Math.round(decides.filter(ENGAGEES).length / decides.length * 100) : null;
  const delais = D.filter(d => d.statut === 'terminé').map(d => { const fin = Math.max(...(d.suivi || []).map(l => l.livree || 0)); return fin ? (fin - d.at) / 864e5 : null; }).filter(x => x != null);
  const kpi = (n, t, s, cls = '') => `<div class="a-kpi ${cls}"><b>${n}</b><span>${t}</span>${s ? `<small>${s}</small>` : ''}</div>`;
  // atelier : une colonne par étape (hors « livrée »), puis les dernières livrées
  const colonnes = etapes().slice(0, -1).map((e, i) => {
    const l = enCours.filter(x => x.etape === i).sort((a, b) => (b.d.priorite - a.d.priorite) || (a.d.echeance || '9').localeCompare(b.d.echeance || '9'));
    return `<div class="a-col"><h4>${esc(e)} <span>${l.length}</span></h4>${l.map(carteAtelier).join('') || '<p class="a-gris a-petit-texte">—</p>'}</div>`;
  }).join('');
  const dernieres = lignes.filter(l => l.etape === LIVREE() && l.livree).sort((a, b) => b.livree - a.livree).slice(0, 6);
  // voitures les plus demandées et catégories
  const compte = new Map(), cats = new Map();
  for (const d of vivantes) for (const v of d.voitures || []) { compte.set(v.nom, (compte.get(v.nom) || 0) + v.qte); const c = classeDe(v.nom) || 'Autre'; cats.set(c, (cats.get(c) || 0) + v.qte); }
  const top = [...compte].sort((a, b) => b[1] - a[1]).slice(0, 8), maxTop = top[0] ? top[0][1] : 1;
  const totCat = [...cats.values()].reduce((a, b) => a + b, 0) || 1;
  // 6 derniers mois
  const mois = []; for (let k = 5; k >= 0; k--) { const t = new Date(); t.setDate(1); t.setMonth(t.getMonth() - k); mois.push(t.toLocaleDateString('sv-SE').slice(0, 7)); }
  const parMois = mois.map(m => {
    const recues = D.filter(d => moisCle(d.at) === m);
    return { m, demandes: recues.length, voitures: recues.reduce((a, d) => a + (d.nb || 0), 0),
      livrees: lignes.filter(l => l.livree && moisCle(l.livree) === m).length,
      encaisse: D.filter(d => d.paiement && d.paiement.date && moisCle(d.paiement.date) === m).reduce((a, d) => a + d.paiement.recu, 0) };
  });
  const maxM = Math.max(1, ...parMois.map(x => x.encaisse));
  $('vue-suivi').innerHTML = `
    <div class="a-kpis">
      ${kpi(enCours.length, 'voitures en cours', `${lignes.filter(l => l.etape === 0 && ACTIVES(l.d)).length} pas encore commencées`)}
      ${kpi(livreesMois, 'livrées ce mois-ci', `${lignes.filter(l => l.etape === LIVREE()).length} au total`)}
      ${kpi(prixTxt(aEncaisser), 'à encaisser', 'commandes acceptées ou terminées', aEncaisser ? 'rouge' : '')}
      ${kpi(prixTxt(encaisse), 'encaissé au total', `${prixTxt(parMois[5].encaisse)} ce mois-ci`)}
      ${kpi(retard.length, 'en retard', retard.length ? retard.map(d => esc(d.nom)).slice(0, 3).join(', ') : 'aucune échéance dépassée', retard.length ? 'rouge' : '')}
      ${kpi(taux == null ? '—' : taux + ' %', 'devis acceptés', `${envoyes} devis en attente de réponse${delais.length ? ` · ${Math.round(delais.reduce((a, b) => a + b, 0) / delais.length)} j en moyenne` : ''}`)}
    </div>
    <div class="a-barre"><h3 style="margin:0">Atelier · voiture par voiture</h3>
      <div class="a-actions"><button type="button" class="btn contour a-petit" data-action="export-csv">Exporter (Excel / CSV)</button></div></div>
    <div class="a-atelier">${colonnes}</div>
    ${dernieres.length ? `<h3>Dernières livrées</h3><div class="a-livrees-recentes">${dernieres.map(l => `<button type="button" class="a-tuile" data-code="${esc(l.d.code)}"><b>✓ ${esc(l.voiture)}</b><small>${esc(l.d.nom)} · ${quand(l.livree)}</small></button>`).join('')}</div>` : ''}
    <div class="a-stats">
      <section><h3>Voitures les plus demandées</h3>${top.length ? `<ul class="a-barres">${top.map(([n, k]) => `<li><span>${esc(n)}</span><i style="--p:${k / maxTop}"></i><b>${k}</b></li>`).join('')}</ul>` : '<p class="a-gris">Pas encore de données.</p>'}
        ${cats.size ? `<p class="a-cats">${[...cats].sort((a, b) => b[1] - a[1]).map(([c, k]) => `<span>${esc(c)} <b>${Math.round(k / totCat * 100)} %</b></span>`).join('')}</p>` : ''}</section>
      <section><h3>6 derniers mois</h3><table class="a-table"><thead><tr><th>Mois</th><th>Demandes</th><th>Voitures</th><th>Livrées</th><th>Encaissé</th></tr></thead><tbody>
        ${parMois.map(x => `<tr><td>${new Date(x.m + '-15').toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' })}</td><td>${x.demandes}</td><td>${x.voitures}</td><td>${x.livrees}</td><td><span class="a-mini-barre" style="--p:${x.encaisse / maxM}"></span>${prixTxt(x.encaisse)}</td></tr>`).join('')}
      </tbody></table></section>
    </div>`;
}
function carteAtelier(l) {
  const d = l.d, suiv = etapes()[l.etape + 1];
  return `<div class="a-carte-at${enRetard(d) ? ' a-retard' : ''}">
    <button type="button" class="a-carte-corps" data-code="${esc(d.code)}"><b>${d.priorite ? '<span class="a-etoile">★</span> ' : ''}${esc(l.voiture)}</b><small>${esc(d.nom)}${d.equipe ? ` · ${esc(d.equipe)}` : ''}</small>${l.note ? `<small class="a-note-at">${esc(l.note)}</small>` : ''}${echeanceTxt(d)}</button>
    ${suiv ? `<button type="button" class="a-avancer" data-action="avancer" data-c="${esc(d.code)}" data-id="${esc(l.id)}" data-etape="${l.etape + 1}" title="Passer à « ${esc(suiv)} »">→ ${esc(suiv)}</button>` : ''}
  </div>`;
}
// export de toutes les demandes (une ligne par voiture) pour Excel
function exporterCSV() {
  const cel = v => { const s = String(v ?? ''); return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const L = [['Code', 'Reçue le', 'Client', 'Équipe', 'E-mail', 'Statut', 'Voiture', 'Catégorie', 'Étape', 'Livrée le', 'Note voiture', 'Prix total', 'Reçu', 'Paiement', 'Échéance']];
  for (const d of etat.demandes.filter(x => x.sujet !== 'question')) {
    const base = [d.code, new Date(d.at).toLocaleDateString('fr-FR'), d.nom, d.equipe, d.email, d.statut];
    const fin = [d.prixTotal, (d.paiement && d.paiement.recu) || 0, (d.paiement && d.paiement.statut) || 'non payé', d.echeance ? d.echeance.split('-').reverse().join('/') : ''];
    const s = d.suivi && d.suivi.length ? d.suivi : [{ voiture: '', etape: null }];
    for (const l of s) L.push([...base, l.voiture, classeDe(l.voiture), l.etape == null ? '' : etapes()[l.etape], l.livree ? new Date(l.livree).toLocaleDateString('fr-FR') : '', l.note || '', ...fin]);
  }
  const blob = new Blob(['﻿' + L.map(r => r.map(cel).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `aerocc-demandes-${aujourdhui()}.csv`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('Fichier téléchargé : il s’ouvre dans Excel.');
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
function panneau(html, garder) {
  if (!garder || $('panneau').hidden) retourFocus = document.activeElement;
  $('panneau-contenu').innerHTML = html; $('panneau').hidden = false;
  document.documentElement.classList.add('zoom-ouvert');
  if (garder) return; // mise à jour de la fenêtre déjà ouverte : on reste où on était
  $('panneau').querySelector('.a-boite').scrollTop = 0;
  ($('panneau-contenu').querySelector('input:not([type=file]):not([type=checkbox]), select, textarea') || $('panneau').querySelector('.a-fermer')).focus({ preventScroll: true });
}
function fermerPanneau() {
  $('panneau').hidden = true; document.documentElement.classList.remove('zoom-ouvert');
  if (['demandes', 'suivi'].includes(etat.onglet)) dessiner();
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
    else if (b.dataset.action === 'avancer') {
      b.disabled = true;
      await majDemande(b.dataset.c, { voiture: { id: b.dataset.id, etape: Number(b.dataset.etape), prevenir: prevenirClient } });
    }
    else if (b.dataset.code) ouvrirDemande(b.dataset.code);
    else if (b.dataset.action === 'rafraichir') rafraichirDemandes();
    else if (b.dataset.action === 'nouvelle-demande') formNouvelleDemande();
    else if (b.dataset.action === 'export-csv') exporterCSV();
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
