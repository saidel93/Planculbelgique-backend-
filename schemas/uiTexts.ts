import { defineType, defineField } from 'sanity'

// Document unique : identifiant « ui-texts »
export default defineType({
  name: 'uiTexts',
  title: 'Textes de l’accueil',
  type: 'document',
  fields: [
    defineField({ name: 'homeSubtitle', title: 'Sous-titre de l’accueil', type: 'string' }),
  ],
  preview: { prepare: () => ({ title: '🏷️ Textes de l’accueil' }) },
})
