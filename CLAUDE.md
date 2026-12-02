# CLAUDE.md — site Aero CC Design (designedbyc.fr)

Site vitrine statique de Corentin, « Aero CC Design » : livrées Le Mans Ultimate, **uniquement sur commande**.
Réalisé et hébergé par 144 Studio (Nathan). Détails : `README.md`.
Réponds et écris en français (interface, commentaires, messages de commit).
Dépôt **public** : rien de privé ni de secret ici.

## Périmètre
- Ce dépôt = uniquement le site (HTML/CSS/JS statique, cloné dans `/var/www/aerocc` sur le VPS).
- Le devis, le panel `/admin/` (API `/api/aerocc/`) et le bot Discord « Aero CC Design » sont dans
  `nathanmaisonnat-web/144studio-site`, dossier `deploy/bots/` (`sites/aerocc.js`, service `144studio-bots`, port 3145).
  Toute modification côté API ou bot se fait là-bas.
- EDS Bot n'est plus utilisé pour ce site : ne rien rebrancher dessus (le port 3000 dans `nginx-regles.conf` n'est qu'un secours).
- Le site doit rester transférable à Corentin : aucune dépendance à EDS ni à un autre projet.

## Mise en ligne = push sur `main`
- Le serveur fait `git pull` toutes les 2 minutes, puis recharge nginx si `nginx -t` passe : tout ce qui arrive sur `main` est en ligne.
- `deploy/nginx-regles.conf` est rechargé automatiquement : toujours le garder valide.
  `deploy/nginx-aerocc.conf` (le domaine) n'est appliqué qu'en relançant `deploy/setup.sh` en SSH.
- Ne jamais modifier les fichiers, services, crons ou blocs nginx d'EDS ou de 144studio.fr.

## Conventions
- Adresses propres, sans `.html` : liens écrits `href="livrees"`, `href="./"` pour l'accueil.
- Après une modification de `styles.css` ou `livrees.js` : incrémenter le `?v=` dans toutes les pages HTML.
- Tarifs par voiture à changer ensemble : `TARIFS` dans `livrees.js` (ici) et `TARIFS` dans
  `deploy/bots/sites/aerocc.js` (144studio-site).
- Le contenu saisi par Corentin dans son panel remplace les listes `EQUIPES` et `LIVREES` de `livrees.js`, qui restent en secours.
- Style : Montserrat locale (200 à 800), rouge `#FF1F49`, rouge foncé `#E8163F`, noir `#111111`, blanc, gris clair `#F4F4F4`.
  Pas de police ni de script externe, pas de cookies.
- Images : livrées en 16:9 (JPG ~1920×1080) dans `images/livrees/`, logos d'équipes en PNG transparent dans `images/equipes/`.
