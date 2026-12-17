import { defineConfig, definePlugin } from 'sanity'
import { structureTool } from 'sanity/structure'
import { visionTool } from '@sanity/vision'
import { schemaTypes } from './schemas'
import { JsonImportTool } from './plugins/JsonImportTool'

// ─────────────────────────────────────────────────────────────────────────────
// Le Project ID vient du fichier .env (SANITY_STUDIO_PROJECT_ID).
// ─────────────────────────────────────────────────────────────────────────────
const projectId = process.env.SANITY_STUDIO_PROJECT_ID || ''
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'

if (!projectId || projectId === 'votre_project_id') {
  throw new Error(
    '❌ SANITY_STUDIO_PROJECT_ID manquant. Copiez .env.example en .env et mettez votre Project ID (sanity.io/manage).'
  )
}

// Documents uniques (un seul exemplaire, sans « créer », sans suppression)
const SINGLETONS = new Set(['settings', 'uiTexts'])
const SINGLETON_ACTIONS = new Set(['publish', 'discardChanges', 'restore'])

const jsonImportPlugin = definePlugin({
  name: 'json-import',
  tools: [{ name: 'json-import', title: '📥 Import JSON', component: JsonImportTool }],
})

export default defineConfig({
  name: 'planculbelgique',
  title: 'PlanCul Belgique — Admin',
  projectId,
  dataset,

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('PlanCul Belgique')
          .items([
            // ── Profils ─────────────────────────────────────────────────
            S.listItem()
              .title('👤 Profils')
              .child(
                S.list()
                  .title('Profils')
                  .items([
                    S.listItem()
                      .title('Tous les profils')
                      .child(
                        S.documentTypeList('profile')
                          .title('Tous les profils')
                          .defaultOrdering([{ field: '_createdAt', direction: 'desc' }])
                      ),
                    S.listItem()
                      .title('⭐ En vedette (page d’accueil)')
                      .child(
                        S.documentList()
                          .title('Profils en vedette')
                          .schemaType('profile')
                          .filter('_type == "profile" && vedette == true')
                      ),
                    S.listItem()
                      .title('⚠️ À corriger (sans URL, ville ou catégorie)')
                      .child(
                        S.documentList()
                          .title('Profils incomplets')
                          .schemaType('profile')
                          .filter('_type == "profile" && (!defined(slug.current) || !defined(ville) || !defined(categorie))')
                      ),
                    S.divider(),
                    S.listItem()
                      .title('🏙️ Par ville')
                      .child(
                        S.documentTypeList('ville')
                          .title('Choisir une ville')
                          .child((villeId) =>
                            S.documentList()
                              .title('Profils de la ville')
                              .schemaType('profile')
                              .filter('_type == "profile" && ville._ref == $villeId')
                              .params({ villeId })
                              .initialValueTemplates([S.initialValueTemplateItem('profile-by-ville', { villeId })])
                          )
                      ),
                    S.listItem()
                      .title('💝 Par catégorie')
                      .child(
                        S.documentTypeList('categorie')
                          .title('Choisir une catégorie')
                          .child((catId) =>
                            S.documentList()
                              .title('Profils de la catégorie')
                              .schemaType('profile')
                              .filter('_type == "profile" && categorie._ref == $catId')
                              .params({ catId })
                              .initialValueTemplates([S.initialValueTemplateItem('profile-by-categorie', { catId })])
                          )
                      ),
                  ])
              ),

            S.listItem()
              .title('🏙️ Villes')
              .child(S.documentTypeList('ville').title('Villes').defaultOrdering([{ field: 'nom', direction: 'asc' }])),

            S.listItem()
              .title('💝 Catégories')
              .child(S.documentTypeList('categorie').title('Catégories')),

            S.divider(),

            S.listItem()
              .title('📝 Blog')
              .child(
                S.documentTypeList('blog')
                  .title('Articles du blog')
                  .defaultOrdering([{ field: 'datePublication', direction: 'desc' }])
              ),

            S.listItem()
              .title('📧 Leads (emails)')
              .child(
                S.documentTypeList('lead')
                  .title('Emails collectés')
                  .defaultOrdering([{ field: 'createdAt', direction: 'desc' }])
              ),

            S.divider(),

            S.listItem()
              .title('⚙️ Réglages du site')
              .id('settings')
              .child(S.document().schemaType('settings').documentId('site-settings')),

            S.listItem()
              .title('🏷️ Textes de l’accueil')
              .id('uiTexts')
              .child(S.document().schemaType('uiTexts').documentId('ui-texts')),

            S.listItem()
              .title('🌐 Traductions')
              .child(S.documentTypeList('translations').title('Traductions')),
          ]),
    }),
    visionTool(),
    jsonImportPlugin(),
  ],

  schema: {
    types: schemaTypes,
    templates: (prev) => [
      ...prev.filter((t) => !SINGLETONS.has(t.schemaType)),
      {
        id: 'profile-by-ville',
        title: 'Profil dans cette ville',
        schemaType: 'profile',
        parameters: [{ name: 'villeId', type: 'string' }],
        value: (params: { villeId: string }) => ({ ville: { _type: 'reference', _ref: params.villeId } }),
      },
      {
        id: 'profile-by-categorie',
        title: 'Profil dans cette catégorie',
        schemaType: 'profile',
        parameters: [{ name: 'catId', type: 'string' }],
        value: (params: { catId: string }) => ({ categorie: { _type: 'reference', _ref: params.catId } }),
      },
    ],
  },

  document: {
    newDocumentOptions: (prev, { creationContext }) =>
      creationContext.type === 'global'
        ? prev.filter((item) => !SINGLETONS.has(item.templateId) && item.templateId !== 'profile-by-categorie' && item.templateId !== 'profile-by-ville')
        : prev,
    actions: (prev, { schemaType }) =>
      SINGLETONS.has(schemaType) ? prev.filter(({ action }) => action && SINGLETON_ACTIONS.has(action)) : prev,
  },
})
