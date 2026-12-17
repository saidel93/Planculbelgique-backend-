import { defineType, defineField } from 'sanity'

// Emails collectés par la fenêtre du site (/api/lead). Lecture seule : écrits automatiquement par le site.
export default defineType({
  name: 'lead',
  title: '📧 Leads',
  type: 'document',
  readOnly: true,
  fields: [
    defineField({ name: 'email', title: 'Email', type: 'string' }),
    defineField({ name: 'profileName', title: 'Profil consulté', type: 'string' }),
    defineField({ name: 'city', title: 'Ville', type: 'string' }),
    defineField({ name: 'country', title: 'Pays', type: 'string' }),
    defineField({ name: 'website', title: 'Site web', type: 'string' }),
    defineField({ name: 'createdAt', title: 'Date', type: 'datetime' }),
  ],
  orderings: [{ title: 'Plus récents', name: 'createdAtDesc', by: [{ field: 'createdAt', direction: 'desc' }] }],
  preview: {
    select: { title: 'email', profile: 'profileName', date: 'createdAt', website: 'website' },
    prepare: ({ title, profile, date, website }: any) => ({
      title: title || '(sans email)',
      subtitle: [profile && `via ${profile}`, website, date && new Date(date).toLocaleDateString('fr-BE')].filter(Boolean).join(' · '),
    }),
  },
})
