import { defineType, defineField } from 'sanity'

// Un document par site (siteSlug) et par langue (locale). Les clés sont lues par le menu et le pied de page.
export default defineType({
  name: 'translations',
  title: 'Traductions',
  type: 'document',
  fields: [
    defineField({ name: 'siteSlug', title: 'Slug du site', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'locale', title: 'Langue', type: 'string', initialValue: 'fr', validation: (r) => r.required() }),
    defineField({ name: 'site_name', title: 'Nom du site (menu)', type: 'string' }),
    defineField({ name: 'search_placeholder', title: 'Recherche – placeholder', type: 'string' }),
    defineField({ name: 'online_label', title: 'Libellé « en ligne »', type: 'string' }),
    defineField({ name: 'join_button', title: 'Bouton « Rejoindre »', type: 'string' }),
    defineField({ name: 'header_home', title: 'Menu – Accueil', type: 'string' }),
    defineField({ name: 'header_annonces', title: 'Menu – Annonces', type: 'string' }),
    defineField({ name: 'header_regions', title: 'Menu – Villes', type: 'string' }),
    defineField({ name: 'header_categories', title: 'Menu – Catégories', type: 'string' }),
    defineField({ name: 'header_blog', title: 'Menu – Blog', type: 'string' }),
  ],
  preview: { select: { title: 'siteSlug', subtitle: 'locale' } },
})
