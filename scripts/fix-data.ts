/**
 * Vérifie (et corrige si demandé) les données qui font disparaître des profils du site.
 *
 *   npm run check-data   → rapport seulement, rien n’est modifié
 *   npm run fix-data     → crée aussi les URL manquantes (slugs)
 *
 * Vérifie :
 *   1. Profils, villes et catégories SANS URL (slug)  → corrigé par fix-data
 *   2. Profils sans ville, ou liés à une ville supprimée / non publiée
 *   3. Profils sans catégorie, ou liés à une catégorie supprimée
 *   4. Villes en double (même nom ou même URL)         → à fusionner à la main
 *   5. Profils qui n’existent qu’en brouillon
 */
import { getCliClient } from 'sanity/cli'

const client = getCliClient({ apiVersion: '2024-01-01' })
const APPLY = process.argv.includes('--apply')

function slugify(str: string) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

const norm = (s?: string) => slugify(s || '')

type Doc = {
  _id: string
  _type: string
  nom?: string
  age?: number
  slug?: { current?: string }
  ville?: { _ref?: string }
  categorie?: { _ref?: string }
}

async function main() {
  console.log(`\n🔎 Projet ${client.config().projectId} / ${client.config().dataset} — mode ${APPLY ? 'CORRECTION' : 'VÉRIFICATION'}\n`)

  const all: Doc[] = await client.fetch(
    `*[_type in ["profile","ville","categorie"]]{_id,_type,nom,age,slug,ville,categorie}`
  )
  const published = all.filter((d) => !d._id.startsWith('drafts.'))
  const drafts = all.filter((d) => d._id.startsWith('drafts.'))
  const publishedIds = new Set(published.map((d) => d._id))

  const profiles = published.filter((d) => d._type === 'profile')
  const villes = published.filter((d) => d._type === 'ville')
  const categories = published.filter((d) => d._type === 'categorie')
  const villeIds = new Set(villes.map((v) => v._id))
  const categorieIds = new Set(categories.map((c) => c._id))
  const draftVilleIds = new Set(drafts.filter((d) => d._type === 'ville').map((d) => d._id.replace('drafts.', '')))

  let problems = 0
  const section = (title: string, rows: string[]) => {
    if (!rows.length) return console.log(`✅ ${title} : aucun problème`)
    problems += rows.length
    console.log(`\n⚠️  ${title} (${rows.length})`)
    rows.slice(0, 50).forEach((r) => console.log('   - ' + r))
    if (rows.length > 50) console.log(`   … et ${rows.length - 50} autres`)
  }

  // 1. URL manquantes
  const taken = new Set(published.filter((d) => d.slug?.current).map((d) => `${d._type}:${d.slug!.current}`))
  const noSlug = published.filter((d) => !d.slug?.current)
  section('Documents sans URL (slug) — invisibles ou cassés sur le site', noSlug.map((d) => `${d._type} « ${d.nom || '?'} » (${d._id})`))

  if (APPLY && noSlug.length) {
    const tx = client.transaction()
    for (const d of noSlug) {
      const base = slugify(d._type === 'profile' ? `${d.nom || 'profil'}-${d.age || ''}` : d.nom || d._type) || d._type
      let s = base
      let i = 2
      while (taken.has(`${d._type}:${s}`)) s = `${base}-${i++}`
      taken.add(`${d._type}:${s}`)
      const patch = { slug: { _type: 'slug', current: s } }
      tx.patch(d._id, (p) => p.set(patch))
      // Garde un brouillon ouvert synchronisé, sinon la publication effacerait l’URL
      if (drafts.some((x) => x._id === `drafts.${d._id}`)) tx.patch(`drafts.${d._id}`, (p) => p.set(patch))
      console.log(`   ✏️  ${d.nom || d._id} → ${s}`)
    }
    await tx.commit()
    console.log(`   ✅ ${noSlug.length} URL(s) créée(s)`)
  }

  // 2. Villes
  section(
    'Profils SANS ville — ils n’apparaissent sur aucune page de ville',
    profiles.filter((p) => !p.ville?._ref).map((p) => `« ${p.nom} » (${p._id})`)
  )
  section(
    'Profils liés à une ville SUPPRIMÉE ou NON PUBLIÉE — ouvrez la ville et cliquez « Publish »',
    profiles
      .filter((p) => p.ville?._ref && !villeIds.has(p.ville._ref))
      .map((p) => `« ${p.nom} » → ${p.ville!._ref}${draftVilleIds.has(p.ville!._ref!) ? ' (brouillon non publié)' : ' (introuvable)'}`)
  )

  // 3. Catégories
  section(
    'Profils sans catégorie ou avec une catégorie supprimée',
    profiles.filter((p) => !p.categorie?._ref || !categorieIds.has(p.categorie._ref)).map((p) => `« ${p.nom} » (${p._id})`)
  )

  // 4. Villes en double
  const byName = new Map<string, Doc[]>()
  for (const v of villes) byName.set(norm(v.nom), [...(byName.get(norm(v.nom)) || []), v])
  const dupRows: string[] = []
  for (const list of byName.values()) {
    if (list.length < 2) continue
    const counts = list.map((v) => `${v._id} [/${v.slug?.current || '?'}] = ${profiles.filter((p) => p.ville?._ref === v._id).length} profils`)
    dupRows.push(`« ${list[0].nom} » existe ${list.length} fois : ${counts.join(' | ')}`)
  }
  section('Villes en DOUBLE — gardez-en une, déplacez les profils, supprimez l’autre', dupRows)

  // 5. Profils jamais publiés
  section(
    'Profils jamais publiés (brouillons seulement) — ouvrez-les et cliquez « Publish »',
    drafts
      .filter((d) => d._type === 'profile' && !publishedIds.has(d._id.replace('drafts.', '')))
      .map((d) => `« ${d.nom || '?'} » (${d._id.replace('drafts.', '')})`)
  )

  console.log(`\n📊 ${profiles.length} profils publiés · ${villes.length} villes · ${categories.length} catégories · ${problems} problème(s)`)
  if (!APPLY && noSlug.length) console.log('👉 Lancez « npm run fix-data » pour créer les URL manquantes.')
  console.log('')
}

main().catch((e) => {
  console.error('❌', e.message)
  console.error('   Avez-vous fait « npx sanity login » avec le bon compte ?')
  process.exit(1)
})
