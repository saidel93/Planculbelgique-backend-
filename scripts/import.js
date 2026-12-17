/**
 * Importe les données de départ dans le dataset Sanity.
 *
 *   npm run import-all            → réglages, textes, traductions et 24 villes
 *   npm run import-all:test       → idem + 24 profils de test (noms aléatoires)
 *
 * Les documents avec le même _id sont remplacés. À utiliser sur un dataset neuf.
 * Prérequis : .env rempli, et « npx sanity login » fait une fois.
 */
const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

// Lecture du .env (sans dépendance supplémentaire)
const envFile = path.join(__dirname, '../.env')
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}

const projectId = process.env.SANITY_STUDIO_PROJECT_ID
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'
if (!projectId || projectId === 'votre_project_id') {
  console.error('\n❌ SANITY_STUDIO_PROJECT_ID manquant. Copiez .env.example en .env et ajoutez votre Project ID.\n')
  process.exit(1)
}

const dataDir = path.join(__dirname, '../data')
const files = ['site-content.ndjson', 'cities.ndjson']
if (process.argv.includes('--with-test-profiles')) files.push('test-profiles.ndjson')

const lines = []
for (const file of files) {
  const docs = fs.readFileSync(path.join(dataDir, file), 'utf8').split(/\r?\n/).filter((l) => l.trim())
  lines.push(...docs)
  console.log(`  ${file} : ${docs.length} document(s)`)
}

const ndjson = path.join(dataDir, '_import.ndjson')
fs.writeFileSync(ndjson, lines.join('\n') + '\n')
console.log(`\n📥 Import de ${lines.length} document(s) dans « ${projectId} / ${dataset} »…\n`)

try {
  execSync(`npx sanity dataset import "${ndjson}" ${dataset} --replace`, { stdio: 'inherit', env: process.env })
  console.log('\n✅ Import terminé.\n')
} catch (e) {
  console.error('\n❌ Import échoué. Avez-vous fait « npx sanity login » ?\n')
  process.exitCode = 1
} finally {
  fs.rmSync(ndjson, { force: true })
}
