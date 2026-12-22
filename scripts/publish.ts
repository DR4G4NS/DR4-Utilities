import { $ } from 'bun'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

// GitHub Pages serves the generated site on its own branch. No source files,
// build reports, ignored screenshots or workstation data are staged here.
const root = resolve(import.meta.dir, '..')
const dist = join(root, 'dist')
const remote = 'https://github.com/DR4G4NS/DR4-Utilities.git'
const destination = (await $`git remote get-url origin`.text()).trim()
if (destination !== remote) throw Error('El destino de publicación no coincide con DR4 Utilities.')
const current = (await $`git ls-remote --heads origin gh-pages`.text()).trim().split(/\s/)[0]
const temporary = mkdtempSync(join(tmpdir(), 'dr4-pages-'))
const gitDir = join(root, '.git')
const git = $.env({
  ...process.env,
  GIT_INDEX_FILE: join(temporary, 'index'),
  GIT_DIR: gitDir,
  GIT_WORK_TREE: dist,
}).cwd(dist)
try {
  if (current) await $`git fetch origin gh-pages`.quiet()
  const files = [
    'index.html',
    'site.js',
    'styles.css',
    'favicon.svg',
    'share.jpg',
    '.nojekyll',
    'assets',
    'media',
    'apps',
    'icons',
    'fonts',
  ]
  await git`git read-tree --empty`
  await git`git add -f -- ${files}`
  const tree = (await git`git write-tree`.text()).trim()
  if (current && (await $`git show -s --format=%T ${current}`.text()).trim() === tree) {
    console.log('La versión publicada ya está al día.')
  } else {
    const source = (await $`git rev-parse --short HEAD`.text()).trim()
    const args = current ? ['-p', current] : []
    const commit = (
      await git`git commit-tree ${tree} ${args} -m ${'Web de DR4 Utilities · ' + source}`.text()
    ).trim()
    await $`git push origin ${commit + ':refs/heads/gh-pages'}`
  }
} finally {
  rmSync(temporary, { recursive: true, force: true })
}
