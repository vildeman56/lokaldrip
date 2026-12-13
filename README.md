# Lokaldrip

Marketplace streetwear à La Réunion — Next.js + Supabase.

## Développement
1. Installer Node.js 20 ou plus récent.
2. Copier `.env.example` vers `.env.local`.
3. Renseigner l'URL Supabase et la clé publishable.
4. Lancer `npm install`, puis `npm run dev`.

## Fonctionnalités en cours
Catalogue, recherche, connexion e-mail, publication d'annonces, photos et favoris.

Ne jamais exposer une clé Supabase `service_role` ou `sb_secret_*` dans le navigateur ou dans une variable `NEXT_PUBLIC_*`.
