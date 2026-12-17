import { defineType, defineField } from 'sanity'

// Document unique : identifiant « site-settings »
export default defineType({
  name: 'settings',
  title: 'Réglages du site',
  type: 'document',
  groups: [
    { name: 'general', title: '⚙️ Général', default: true },
    { name: 'pages', title: '📄 Pages (SEO)' },
  ],
  fields: [
    defineField({ name: 'siteName', title: 'Nom du site', type: 'string', group: 'general' }),
    defineField({
      name: 'siteDescription', title: 'Description du site (meta description globale)', type: 'text', rows: 2,
      group: 'general', validation: (r) => r.max(160),
    }),
    defineField({
      name: 'affiliateUrl', title: '🔗 Lien d’affiliation global', type: 'url', group: 'general',
      description: 'Utilisé pour tous les profils qui n’ont pas leur propre lien.',
    }),
    defineField({ name: 'homeSeoTitle', title: '🔍 Titre SEO de l’accueil', type: 'string', group: 'pages', validation: (r) => r.max(70) }),
    defineField({ name: 'homeSeoDescription', title: '📝 Description SEO de l’accueil', type: 'text', rows: 2, group: 'pages', validation: (r) => r.max(160) }),
    defineField({ name: 'categoriesSeoTitle', title: '🔍 Titre SEO — Catégories', type: 'string', group: 'pages', validation: (r) => r.max(70) }),
    defineField({ name: 'categoriesSeoDescription', title: '📝 Description SEO — Catégories', type: 'text', rows: 2, group: 'pages', validation: (r) => r.max(160) }),
    defineField({ name: 'regionsSeoTitle', title: '🔍 Titre SEO — Villes', type: 'string', group: 'pages', validation: (r) => r.max(70) }),
    defineField({ name: 'regionsSeoDescription', title: '📝 Description SEO — Villes', type: 'text', rows: 2, group: 'pages', validation: (r) => r.max(160) }),
  ],
  preview: { prepare: () => ({ title: '⚙️ Réglages du site' }) },
})
