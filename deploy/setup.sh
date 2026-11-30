#!/usr/bin/env bash
# Installation du site Aero CC Design sur le VPS (hébergé par 144 Studio), à lancer en root, une seule fois.
# Usage : bash /var/www/aerocc/deploy/setup.sh mondomaine.fr ton@email.fr
# Ne touche ni au site EDS ni à 144studio.fr : ajoute seulement un bloc Nginx pour le domaine de Corentin.
set -euo pipefail

DOMAINE="${1:-}"
EMAIL="${2:-}"
DIR="/var/www/aerocc"
CONF="/etc/nginx/sites-available/aerocc"
[ -n "$DOMAINE" ] || { echo "Usage : bash $DIR/deploy/setup.sh mondomaine.fr ton@email.fr"; exit 1; }
DOMAINE="${DOMAINE#www.}"

echo "== 1/4 Outils (nginx, git, certbot)"
command -v nginx >/dev/null || { apt-get update && apt-get install -y nginx; }
command -v git >/dev/null || apt-get install -y git
command -v certbot >/dev/null || apt-get install -y certbot python3-certbot-nginx

echo "== 2/4 Configuration Nginx pour $DOMAINE"
[ -f "$CONF" ] && cp "$CONF" "$CONF.bak"
sed -e "s/__DOMAINE__/$DOMAINE/g" "$DIR/deploy/nginx-aerocc.conf" > "$CONF"
ln -sf "$CONF" /etc/nginx/sites-enabled/aerocc
if ! nginx -t; then
  [ -f "$CONF.bak" ] && cp "$CONF.bak" "$CONF" || rm -f "$CONF" /etc/nginx/sites-enabled/aerocc
  echo "Configuration Nginx refusée : rien n'a été changé."
  exit 1
fi
systemctl reload nginx

echo "== 3/4 Certificat HTTPS"
NOMS=(-d "$DOMAINE")
if getent hosts "www.$DOMAINE" >/dev/null; then NOMS+=(-d "www.$DOMAINE"); else echo "   (www.$DOMAINE ne pointe pas encore ici : certificat sans www)"; fi
echo "   $DOMAINE pointe vers : $(getent hosts "$DOMAINE" | awk '{print $1}' | head -1) ; ce serveur : $(hostname -I | awk '{print $1}')"
if [ -n "$EMAIL" ]; then
  certbot --nginx "${NOMS[@]}" --redirect --non-interactive --agree-tos --keep-until-expiring -m "$EMAIL"
else
  certbot --nginx "${NOMS[@]}" --redirect --non-interactive --agree-tos --keep-until-expiring --register-unsafely-without-email
fi

echo "== 4/4 Mise à jour automatique depuis GitHub (toutes les 2 minutes, Nginx rechargé si besoin)"
cat > /etc/cron.d/aerocc <<CRON
*/2 * * * * root cd $DIR && A=\$(git rev-parse HEAD) && git pull -q --ff-only && [ "\$A" != "\$(git rev-parse HEAD)" ] && nginx -t -q && systemctl reload nginx || true
CRON
chmod 644 /etc/cron.d/aerocc

sleep 1
if curl -s https://"$DOMAINE"/api/aerocc/infos | grep -q invite; then
  echo; echo "Terminé : https://$DOMAINE est en ligne et le devis est relié au bot."
else
  echo; echo "Site en ligne : https://$DOMAINE , mais le bot ne répond pas sur /api/aerocc/ (vérifie journalctl -u 144studio-bots -n 40)."
fi
