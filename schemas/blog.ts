import { defineType, defineField } from 'sanity'

export default defineType({
  name: 'blog',
  title: '📝 Articles du blog',
  type: 'document',
  groups: [
    { name: 'base', title: '📋 Contenu', default: true },
    { name: 'seo', title: '🔍 SEO' },
  ],
  fields: [
    defineField({ name: 'titre', title: 'Titre (H1)', type: 'string', group: 'base', validation: (r) => r.required().max(110) }),
    defineField({
      name: 'slug', title: 'URL', type: 'slug', group: 'base', options: { source: 'titre', maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'extrait', title: 'Chapeau (résumé affiché sous le titre)', type: 'text', rows: 3, group: 'base',
      validation: (r) => r.max(300),
    }),
    defineField({ name: 'image', title: 'Image de couverture (upload)', type: 'image', group: 'base', options: { hotspot: true } }),
    defineField({ name: 'imageUrl', title: 'Image de couverture (lien URL)', type: 'url', group: 'base', description: 'Utilisé si aucune image n’est uploadée.' }),
    defineField({
      name: 'contenu', title: 'Contenu', type: 'blockContent', group: 'base',
      description: 'Utilisez des titres H2 et H3 : ils servent de sommaire. Ajoutez des liens vers vos villes et catégories.',
    }),
    defineField({ name: 'datePublication', title: 'Date de publication', type: 'datetime', group: 'base' }),
    defineField({ name: 'publie', title: 'Publié ?', type: 'boolean', group: 'base', initialValue: false }),
    defineField({ name: 'seoTitle', title: '🔍 Titre SEO', type: 'string', group: 'seo', validation: (r) => r.max(70) }),
    defineField({ name: 'seoDescription', title: '📝 Description SEO', type: 'text', rows: 2, group: 'seo', validation: (r) => r.max(160) }),
  ],
  orderings: [{ title: 'Plus récents', name: 'dateDesc', by: [{ field: 'datePublication', direction: 'desc' }] }],
  preview: {
    select: { title: 'titre', publie: 'publie', date: 'datePublication', media: 'image' },
    prepare: ({ title, publie, date, media }: any) => ({
      title: `${publie ? '✅' : '⏸'} ${title || ''}`,
      subtitle: date ? new Date(date).toLocaleDateString('fr-BE') : 'Pas de date',
      media,
    }),
  },
})
