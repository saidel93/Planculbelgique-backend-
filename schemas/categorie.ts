import { defineType, defineField } from 'sanity'

export default defineType({
  name: 'categorie',
  title: '💝 Catégories',
  type: 'document',
  groups: [
    { name: 'base', title: '📋 Infos', default: true },
    { name: 'content', title: '✍️ Texte de la page' },
    { name: 'seo', title: '🔍 SEO' },
  ],
  fields: [
    defineField({ name: 'nom', title: 'Nom', type: 'string', group: 'base', validation: (r) => r.required() }),
    defineField({
      name: 'slug', title: 'Identifiant URL', type: 'slug', group: 'base',
      options: { source: 'nom', maxLength: 96 },
      description: 'Adresse de la page : /categories/<identifiant>',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'emoji', title: 'Emoji', type: 'string', group: 'base' }),
    defineField({ name: 'description', title: 'Description courte', type: 'text', rows: 2, group: 'base' }),
    defineField({
      name: 'topContent', title: '⬆️ Texte au-dessus des profils', type: 'text', rows: 6, group: 'content',
    }),
    defineField({
      name: 'bottomContent', title: '⬇️ Texte sous les profils', type: 'text', rows: 10, group: 'content',
    }),
    defineField({
      name: 'seoTitle', title: '🔍 Titre SEO', type: 'string', group: 'seo', validation: (r) => r.max(70),
    }),
    defineField({
      name: 'seoDescription', title: '📝 Description SEO', type: 'text', rows: 2, group: 'seo', validation: (r) => r.max(160),
    }),
  ],
  preview: {
    select: { title: 'nom', emoji: 'emoji', slug: 'slug.current' },
    prepare: ({ title, emoji, slug }: any) => ({
      title: `${emoji || ''} ${title || ''}`.trim(),
      subtitle: slug ? `/categories/${slug}` : '⚠️ pas d’identifiant URL',
    }),
  },
})
