import { defineType, defineField } from 'sanity'

export default defineType({
  name: 'profile',
  title: '👤 Profils',
  type: 'document',
  groups: [
    { name: 'base', title: '📋 Infos de base', default: true },
    { name: 'seo', title: '🔍 SEO & titre' },
    { name: 'photos', title: '📸 Photos' },
    { name: 'details', title: '🏷️ Détails' },
    { name: 'status', title: '⚙️ Statut' },
  ],
  fields: [
    defineField({ name: 'nom', title: 'Prénom', type: 'string', group: 'base', validation: (r) => r.required() }),
    defineField({
      name: 'slug', title: 'URL du profil', type: 'slug', group: 'base',
      options: { source: (doc: any) => `${doc.nom || 'profil'}-${doc.age || ''}`, maxLength: 96 },
      description: 'Cliquez « Generate » pour créer l’URL à partir du prénom et de l’âge.',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'age', title: 'Âge', type: 'number', group: 'base', validation: (r) => r.required().min(18).max(99) }),
    defineField({
      name: 'ville', title: 'Ville', type: 'reference', to: [{ type: 'ville' }], group: 'base',
      description: 'Le profil apparaît sur la page de cette ville.', options: { disableNew: true },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'categorie', title: 'Catégorie', type: 'reference', to: [{ type: 'categorie' }], group: 'base',
      description: 'Le profil apparaît sur la page de cette catégorie.', validation: (r) => r.required(),
    }),
    defineField({ name: 'tagline', title: 'Slogan (1 phrase courte)', type: 'string', group: 'base', validation: (r) => r.max(120) }),
    defineField({ name: 'bio', title: 'Bio complète', type: 'text', rows: 8, group: 'base' }),
    defineField({
      name: 'affiliateUrl', title: '🔗 Lien d’affiliation (optionnel)', type: 'url', group: 'base',
      description: 'Si vide, le lien global des Réglages du site est utilisé.',
    }),

    defineField({
      name: 'heroTitle', title: '🎯 Titre principal (affiché en grand)', type: 'string', group: 'seo',
      description: 'Si vide, le prénom et l’âge sont utilisés.', validation: (r) => r.max(80),
    }),
    defineField({
      name: 'seoTitle', title: '🔍 Titre SEO', type: 'string', group: 'seo',
      description: 'Exemple : « Sophie, 27 ans – Rencontre à Bruxelles ». Si vide, généré automatiquement.',
      validation: (r) => r.max(70),
    }),
    defineField({
      name: 'seoDescription', title: '📝 Description SEO', type: 'text', rows: 2, group: 'seo',
      description: 'Si vide, les premiers mots de la bio sont utilisés. Maximum 160 caractères.',
      validation: (r) => r.max(160),
    }),

    defineField({
      name: 'photo', title: '📸 Photo principale (upload)', type: 'image', group: 'photos', options: { hotspot: true },
      description: 'Priorité sur le lien URL ci-dessous.',
      fields: [{ name: 'alt', title: 'Texte alternatif (SEO)', type: 'string' }],
    }),
    defineField({
      name: 'photoUrl', title: '🌐 Photo principale (lien URL)', type: 'url', group: 'photos',
      description: 'Utilisé seulement si aucune photo n’est uploadée.',
    }),
    defineField({
      name: 'photos', title: '📸 Galerie (upload)', type: 'array', group: 'photos',
      of: [{ type: 'image', options: { hotspot: true } }],
    }),
    defineField({
      name: 'photosUrls', title: '🌐 Galerie (liens URL)', type: 'array', group: 'photos',
      description: 'Utilisé seulement si aucune galerie n’est uploadée.',
      of: [{
        type: 'object',
        fields: [
          { name: 'url', title: 'Lien (https://…)', type: 'url' },
          { name: 'alt', title: 'Description', type: 'string' },
        ],
        preview: { select: { title: 'url' } },
      }],
    }),

    defineField({ name: 'tags', title: 'Intérêts / tags', type: 'array', group: 'details', of: [{ type: 'string' }], options: { layout: 'tags' } }),
    defineField({
      name: 'verifie', title: 'Badges de vérification', type: 'object', group: 'details',
      fields: [
        { name: 'photo', title: '📸 Photo vérifiée', type: 'boolean', initialValue: false },
        { name: 'email', title: '📧 Email vérifié', type: 'boolean', initialValue: false },
        { name: 'telephone', title: '📱 Téléphone vérifié', type: 'boolean', initialValue: false },
        { name: 'premium', title: '⭐ Membre premium', type: 'boolean', initialValue: false },
      ],
    }),

    defineField({ name: 'online', title: '🟢 En ligne maintenant', type: 'boolean', group: 'status', initialValue: false }),
    defineField({ name: 'vedette', title: '⭐ En vedette (page d’accueil)', type: 'boolean', group: 'status', initialValue: false }),
    defineField({ name: 'membreDepuis', title: 'Membre depuis (ex : jan. 2026)', type: 'string', group: 'status' }),
    defineField({ name: 'derniereActivite', title: 'Dernière activité (ex : 1 h)', type: 'string', group: 'status' }),
  ],
  preview: {
    select: { title: 'nom', age: 'age', online: 'online', vedette: 'vedette', ville: 'ville.nom', cat: 'categorie.nom', slug: 'slug.current', media: 'photo' },
    prepare: ({ title, age, online, vedette, ville, cat, slug, media }: any) => ({
      title: `${vedette ? '⭐ ' : ''}${online ? '🟢 ' : ''}${title || '?'}, ${age || '?'} ans`,
      subtitle: [
        !slug && '⚠️ pas d’URL',
        ville ? `📍 ${ville}` : '⚠️ sans ville',
        cat ? `${cat}` : '⚠️ sans catégorie',
      ].filter(Boolean).join(' · '),
      media,
    }),
  },
})
