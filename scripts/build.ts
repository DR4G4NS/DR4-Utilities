import { copyFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { page } from '../src/page'

// Only the runtime used on this page. Never ship the kit's samples, workspace or review images.
export const kit = [
  'system.css',
  'system.js',
  'layout/layout.css',
  'layout/layout.js',
  'icons/icon.css',
  'ui/cards.css',
  'ui/base.css',
  'ui/ui.js',
  'motion/motion.css',
  'motion/motion.js',
  'backgrounds/backgrounds.css',
  'backgrounds/backgrounds.js',
  'moments/lib.js',
  'moments/moments.js',
  'moments/pinned-chapters/moment.css',
  'moments/pinned-chapters/moment.js',
]

function copy(from: string, to: string) {
  const file = join('dist', to)
  mkdirSync(dirname(file), { recursive: true })
  copyFileSync(from, file)
}

export async function build() {
  const bundle = await Bun.build({
    entrypoints: ['src/client.ts'],
    target: 'browser',
    minify: true,
  })
  if (!bundle.success) throw new AggregateError(bundle.logs, 'No se pudo crear la web')
  const html = page()
  rmSync('dist', { force: true, recursive: true })
  for (const file of kit) copy('assets/' + file, 'assets/' + file)
  for (const folder of ['apps', 'media', 'icons']) {
    for (const file of readdirSync('public/' + folder)) {
      if (/^[\w-]+\.(webp|svg|png|json)$/.test(file))
        copy(`public/${folder}/${file}`, `${folder}/${file}`)
    }
  }
  // Smaller variants for the hero and the miniature screens in Aegis.
  await Promise.all([
    new Bun.Image(Bun.file('public/apps/aegis.png')).resize(128).png().write('dist/apps/aegis.png'),
    new Bun.Image(Bun.file('public/media/sol.webp'))
      .resize(360)
      .webp({ quality: 90 })
      .write('dist/media/sol-360.webp'),
    new Bun.Image(Bun.file('public/media/snap-portada.png'))
      .resize(270)
      .png()
      .write('dist/media/snap-portada-270.png'),
  ])
  for (const [font, axis] of [
    ['bricolage-grotesque', 'standard'],
    ['figtree', 'wght'],
    ['dm-mono', '400'],
  ]) {
    const base = `node_modules/@fontsource${axis === '400' ? '' : '-variable'}/${font}`
    copy(`${base}/files/${font}-latin-${axis}-normal.woff2`, `fonts/${font}.woff2`)
    copy(`${base}/LICENSE`, `fonts/${font}-LICENSE.txt`)
  }
  copy('node_modules/lucide-static/LICENSE', 'icons/lucide-LICENSE.txt')
  copy('public/favicon.svg', 'favicon.svg')
  if (await Bun.file('public/share.jpg').exists()) copy('public/share.jpg', 'share.jpg')
  await Bun.write(
    'dist/styles.css',
    (await Bun.file('src/styles.css').text()) + '\n' + (await Bun.file('src/interactions.css').text()),
  )
  await Bun.write('dist/site.js', bundle.outputs[0])
  await Bun.write('dist/index.html', html)
  await Bun.write('dist/.nojekyll', '')
  console.log('DR4 Utilities · dist/index.html')
}
if (import.meta.main) await build()
