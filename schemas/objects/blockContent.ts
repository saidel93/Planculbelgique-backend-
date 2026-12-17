import { defineArrayMember, defineType } from 'sanity'

// Texte enrichi du blog : titres H2/H3/H4, gras, italique, listes, citations et liens.
// Les titres H2 et H3 servent à créer le sommaire de l’article.
export default defineType({
  name: 'blockContent',
  title: 'Contenu',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        { title: 'Paragraphe', value: 'normal' },
        { title: 'Titre H2 (sommaire)', value: 'h2' },
        { title: 'Titre H3 (sommaire)', value: 'h3' },
        { title: 'Titre H4', value: 'h4' },
        { title: 'Citation', value: 'blockquote' },
      ],
      lists: [
        { title: 'Liste à puces', value: 'bullet' },
        { title: 'Liste numérotée', value: 'number' },
      ],
      marks: {
        decorators: [
          { title: 'Gras', value: 'strong' },
          { title: 'Italique', value: 'em' },
        ],
        annotations: [
          {
            name: 'link',
            type: 'object',
            title: 'Lien',
            fields: [
              {
                name: 'href',
                type: 'url',
                title: 'Adresse',
                description: 'Lien interne (ex : /villes/bruxelles, /blog/mon-article) ou externe (https://…).',
                validation: (Rule: any) => Rule.uri({ allowRelative: true, scheme: ['http', 'https', 'mailto'] }),
              },
            ],
          },
        ],
      },
    }),
  ],
})
