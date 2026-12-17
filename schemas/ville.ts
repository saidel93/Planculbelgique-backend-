import { defineType, defineField } from 'sanity'

export default defineType({
  name: 'ville',
  title: '🏙️ Villes',
  type: 'document',
  groups: [
    { name: 'base', title: '📋 Infos', default: true },
    { name: 'content', title: '✍️ Texte de la page' },
    { name: 'seo', title: '🔍 SEO' },
  ],
  fields: [
    defineField({ name: 'nom', title: 'Nom de la ville', type: 'string', group: 'base', validation: (r) => r.required() }),
    defineField({
      name: 'slug', title: 'Identifiant URL', type: 'slug', group: 'base',
      options: { source: 'nom', maxLength: 96 },
      description: 'Adresse de la page : /regions/<identifiant>. Une seule fiche par ville !',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'topContent', title: '⬆️ Texte au-dessus des profils', type: 'text', rows: 6, group: 'content',
      description: 'Optionnel. Introduction courte, affichée avant la liste des profils.',
    }),
    defineField({
      name: 'bottomContent', title: '⬇️ Texte sous les profils', type: 'text', rows: 10, group: 'content',
      description: 'Optionnel. Texte SEO affiché en bas de la page de la ville.',
    }),
    defineField({
      name: 'seoTitle', title: '🔍 Titre SEO', type: 'string', group: 'seo',
      description: 'Ex : « Rencontres à Bruxelles – Célibataires de Bruxelles ». Si vide, titre généré automatiquement.',
      validation: (r) => r.max(70),
    }),
    defineField({
      name: 'seoDescription', title: '📝 Description SEO', type: 'text', rows: 2, group: 'seo',
      description: 'Maximum 160 caractères.', validation: (r) => r.max(160),
    }),
  ],
  orderings: [{ title: 'Nom A→Z', name: 'nomAsc', by: [{ field: 'nom', direction: 'asc' }] }],
  preview: {
    select: { title: 'nom', slug: 'slug.current' },
    prepare: ({ title, slug }: any) => ({
      title,
      subtitle: slug ? `/regions/${slug}` : '⚠️ pas d’identifiant URL',
    }),
  },
})
