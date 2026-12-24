# Aero CC Design — site de Corentin (livrées Le Mans Ultimate sur commande)

Site vitrine statique hébergé par **144 Studio** sur le VPS IONOS (dossier `/var/www/aerocc`, à côté de 144studio.fr et du site EDS).
Pas de base de données, pas de cookies, polices hébergées sur le site.
Seul le devis passe par un serveur : le bot **Aero CC Design** (programme des bots 144 Studio, dépôt `144studio-site`,
dossier `deploy/bots/`) reçoit la demande (`/api/aerocc/`, relayé par nginx), donne le code de ticket, prévient Corentin
et ouvre les tickets sur son Discord. EDS Bot n'est plus utilisé pour ce site.
Corentin ne vend pas de livrées toutes faites : il travaille **uniquement sur commande**, **uniquement sur Le Mans Ultimate**.

| Fichier | Rôle |
|---|---|
| `index.html` | Accueil : accroche, dernières livrées, équipes, tarifs, « comment commander » |
| `livrees.html` | Galerie des réalisations, rangée et filtrable par équipe |
| `a-propos.html` | Présentation de Corentin + étapes |
| `partenaires.html` | Partenaires (144 Studio, logo dans `images/partenaires/`) |
| `contact.html` | Devis (plusieurs voitures + estimation) → code de ticket, liens, FAQ |
| `livrees.js` | **Les équipes et les réalisations**, le logo animé d'entrée, le formulaire |
| `styles.css` | Styles communs (Montserrat Light 300 et ExtraLight 200 ; titre de l'accueil en 800, boutons de commande en 700) |
| `404.html` | Page « Sortie de piste » |
| `fonts/` | Montserrat (200 à 800, un seul fichier, licence OFL) |
| `deploy/` | Nginx et script d'installation sur le serveur |
| `images/` | Logos (`logo-rose.png`, `logo-blanc.png`, `favicon.png`), calques du logo animé (`intro-*.png`), logos d'équipes (`equipes/`) |

## Panel de Corentin : https://designedbyc.fr/admin/

- **Connexion** : « Se connecter avec Discord ». Seuls Corentin (`aero_cc`) et Nathan (propriétaire) entrent ; session de 30 jours.
  Autres comptes : réglage `AEROCC_ADMINS` dans `/etc/144studio-bots.env` (bots 144 Studio).
- **Demandes** : toutes les demandes de devis du site (voitures, estimation, idée), statut, note perso,
  réponse envoyée dans son ticket Discord ou par e-mail (ouvre sa messagerie avec le message prêt).
- **Livrées** : ajouter / modifier / supprimer, photo (réduite automatiquement), description, ordre, ★ pour l'accueil.
- **Équipes** : nom, logo, fond derrière un logo clair, présentation, lien.

Le contenu enregistré dans le panel remplace les listes `EQUIPES` et `LIVREES` de `livrees.js` (qui restent comme contenu de secours).
Il est gardé par les bots 144 Studio sur le serveur (`/var/lib/144studio-bots/aerocc-contenu.json` et `aerocc-images/`, à sauvegarder), pas sur GitHub.

## Ajouter une équipe (sans le panel)

Dans la liste `EQUIPES` en haut de `livrees.js` :

```js
{ nom: 'Nova Racing', logo: 'images/equipes/nova.png', couleur: '#111111' },
```

- `logo` : PNG transparent conseillé, à mettre dans `images/equipes/`. Sans logo, les initiales s'affichent sur un carré de la `couleur` choisie.
- `fond` : couleur derrière le logo (ex. `#0E1A4F` pour le logo blanc d'EDS).
- `texte` et `lien` : présentation et lien affichés en tête de la partie de l'équipe dans la galerie.

Exemple réel : l'équipe EDS (`images/equipes/eds.png`) et sa livrée #95 (`images/livrees/eds-95.jpg`).

## Ajouter une réalisation (sans le panel)

Dans la liste `LIVREES` de `livrees.js` :

```js
{ nom: 'Rosso Corsa', voiture: 'Ferrari 499P', equipe: 'Nova Racing', numero: 7, image: 'images/livrees/rosso-corsa.jpg', vedette: true },
```

- `equipe` : écrit exactement comme dans `EQUIPES` (la livrée est rangée dans cette équipe, avec son logo).
- `image` : capture 16:9 de la livrée (dans `images/livrees/`, JPG ~1920×1080), agrandie au clic. Sans image, un visuel de démonstration est dessiné.
- La première livrée de la liste sert aussi d'image en haut de l'accueil.
- `vedette: true` : affichée sur l'accueil (3 max).

## Logo animé à l'entrée

Il se joue une fois par visite (à la première page ouverte), se passe d'un clic ou d'une touche,
et devient un simple fondu si l'appareil demande moins d'animations. Calques : `images/intro-c.png`, `intro-ligne.png`, `intro-texte.png`.

## Tarifs

Prix **par voiture** selon le nombre de voitures du devis : 1 à 5 → 30 €, 6 à 9 → 27 €, pack 10 ou plus → 25 €.
Ils sont dans `TARIFS` en haut de `livrees.js` (cartes de l'accueil + estimation du devis) **et** dans `ACC_TARIFS` de `bot.js`
(le bot recalcule le prix envoyé à Corentin) : changer les deux.

## Commande → code de ticket → Discord

1. Le client remplit le devis de `contact.html` (une ou plusieurs voitures, avec le nombre de chaque) : le bot enregistre la demande
   et affiche un code (ex. `ACC-7K2F9`, valable 30 jours).
2. Corentin reçoit la demande en MP tout de suite, avec la liste des voitures et l'estimation.
3. Sur Discord, le client tape `/commande` et colle son code : un salon privé s'ouvre dans la catégorie « 🎨 Commandes Aero CC »,
   visible seulement par lui et Corentin, avec la demande du site. Le bouton « 🔒 Fermer le ticket » supprime le salon.

Réglages dans `/etc/144studio-bots.env` (tous facultatifs) : voir `deploy/bots/README.md` du dépôt 144studio-site.

## À remplacer avant la mise en ligne

- Les équipes et livrées d'exemple (Écurie Alpha, Nova Racing, Team Volt) par les vraies, comme EDS.
- Une photo dans `a-propos.html` si Corentin le souhaite.

## Couleurs

Rouge `#FF1F49` (logo) · Rouge foncé `#E8163F` (survol) · Noir `#111111` · Blanc · Gris clair `#F4F4F4`

## Mise en ligne (VPS IONOS, hébergé par 144 Studio)

1. Acheter le domaine de Corentin chez IONOS et faire pointer `mondomaine.fr` **et** `www.mondomaine.fr`
   (enregistrements A) vers l'adresse du VPS, comme pour 144studio.fr.
2. Une seule fois, en SSH sur le serveur :

```
git clone https://github.com/nathanmaisonnat-web/aerocc-site /var/www/aerocc
bash /var/www/aerocc/deploy/setup.sh mondomaine.fr ton@email.fr
```

Le script ajoute un bloc Nginx pour le domaine (sans toucher à EDS ni à 144studio.fr), le HTTPS (certbot),
et la mise à jour automatique : chaque modification envoyée sur la branche `main` est en ligne en 2 minutes.

Après une modif de `styles.css` ou `livrees.js` : changer le numéro `?v=` dans les pages HTML pour forcer le rechargement.

Adresses propres : `designedbyc.fr/livrees` (et non `/livrees.html`) ; les anciennes adresses en `.html` redirigent.
Les liens entre les pages s'écrivent donc sans `.html` (`href="livrees"`, `href="./"` pour l'accueil).
Les règles Nginx du site sont dans `deploy/nginx-regles.conf` : rechargées toutes seules après chaque mise à jour
(si la configuration est valide). Seul `deploy/nginx-aerocc.conf` (le domaine) demande de relancer `setup.sh`.

L'aperçu privé `https://endurance-driving-school.fr/apercu/corentin/` (onglet « 🎨 Mon site » de l'espace membres EDS)
affiche ce même dossier `/var/www/aerocc`.

## Sécurité

- **En-têtes** (`deploy/nginx-regles.conf`) : CSP stricte (scripts, images, polices et appels uniquement depuis designedbyc.fr),
  HSTS, Permissions-Policy, anti-iframe, version de Nginx cachée. Une `location` qui a son propre `add_header` perd ces en-têtes :
  ne pas en ajouter (utiliser `expires` pour le cache).
- **Scripts écrits dans les pages** (logo animé d'entrée, page 404) : autorisés par leur empreinte sha256 dans la CSP.
  Si l'un d'eux change, recalculer l'empreinte (`echo -n '<contenu du script>' | openssl dgst -sha256 -binary | base64`) et la remplacer dans la CSP.
- **Panel** : modifications refusées si elles viennent d'un autre site ; rien n'est lu sans session ; l'accès donné par un nom
  d'utilisateur Discord est lié au compte de la première connexion (un nom repris par quelqu'un d'autre n'ouvre pas le panel).
- **Tickets** : 8 codes faux par heure et par compte Discord au plus (impossible de deviner le code d'un autre client).
