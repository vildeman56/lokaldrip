# Notifications Lokaldrip

## Variables Netlify à configurer

Dans Netlify > Site configuration > Environment variables, ajouter :

- `SUPABASE_SERVICE_ROLE_KEY` : clé secrète/service role du projet Supabase. Serveur uniquement, jamais préfixée par NEXT_PUBLIC_.
- `NEXT_PUBLIC_VAPID_PUBLIC_KEY` : clé publique VAPID.
- `VAPID_PRIVATE_KEY` : clé privée VAPID, serveur uniquement.
- `VAPID_SUBJECT` : adresse de contact au format `mailto:...`.

Générer une paire de clés VAPID avec `npx web-push generate-vapid-keys`. Ne jamais publier ni partager la clé privée.

La clé Supabase publique déjà utilisée par le site reste `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

Après ajout des variables, relancer un déploiement Netlify.

## iPhone

Sur iPhone, les notifications web push nécessitent iOS/iPadOS 16.4 ou ultérieur et que le site soit ajouté à l'écran d'accueil. Ouvrir Lokaldrip dans Safari, utiliser Partager > Sur l'écran d'accueil, ouvrir l'icône installée, puis appuyer sur « Activer les notifications téléphone » et accepter la demande.

Sur les navigateurs compatibles de bureau et Android, l'autorisation doit également être acceptée. Les notifications intégrées au site fonctionnent indépendamment des notifications push.
