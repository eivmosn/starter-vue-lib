import { cp, mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import ansis from 'ansis'
import { browserslistToTargets, transform } from 'lightningcss'
import { build } from 'tsdown'

const root = process.cwd()
const esDir = resolve(root, 'es')
const libDir = resolve(root, 'lib')
const componentsDir = resolve(root, 'src/components')

const sharedConfig = {
  cwd: root,
  platform: 'neutral',
  fromVite: true,
  exports: false,
  deps: {
    neverBundle: ['naive-ui'],
  },
  fixedExtension: true,
  clean: false,
  logLevel: 'silent',
}

const cssTargets = browserslistToTargets([
  '>= 0.25%',
  'not dead',
  'Chrome >= 64',
  'Safari >= 12',
  'iOS >= 12',
])

const theme = {
  accent: ansis.hex('#2563eb'),
  success: ansis.hex('#059669'),
  warn: ansis.hex('#d97706'),
  danger: ansis.hex('#dc2626'),
  muted: ansis.hex('#64748b'),
}

function formatLabel(label, color) {
  return color.bold(` ${label} `)
}

function logInfo(message) {
  console.log(`${formatLabel('build', theme.accent)} ${message}`)
}

function logSuccess(message) {
  console.log(`${formatLabel('done', theme.success)} ${message}`)
}

function logWarn(message) {
  console.log(`${formatLabel('note', theme.warn)} ${message}`)
}

function logError(message) {
  console.error(`${formatLabel('fail', theme.danger)} ${message}`)
}

function logDivider() {
  console.log(theme.muted('─'.repeat(72)))
}

function logStep(current, total, message) {
  const counter = theme.muted(`[${current}/${total}]`)
  console.log(`${formatLabel('step', theme.accent)} ${counter} ${message}`)
}

async function getComponents() {
  const entries = await readdir(componentsDir, { withFileTypes: true })
  const componentNames = []

  for (const entry of entries) {
    if (!entry.isDirectory()) {
      continue
    }

    const files = await readdir(resolve(componentsDir, entry.name))
    if (files.includes('index.ts')) {
      componentNames.push(entry.name)
    }
  }

  return componentNames.sort()
}

async function renameByExtension(directory, fromExtension, toExtension) {
  const entries = await readdir(directory, { withFileTypes: true })

  await Promise.all(
    entries.map(async (entry) => {
      const currentPath = resolve(directory, entry.name)
      if (entry.isDirectory()) {
        await renameByExtension(currentPath, fromExtension, toExtension)
        return
      }

      if (entry.name.endsWith(fromExtension)) {
        await rename(currentPath, currentPath.slice(0, -fromExtension.length) + toExtension)
      }
    }),
  )
}

async function renameCssFile(directory) {
  const stylePath = resolve(directory, 'style.css')
  const indexCssPath = resolve(directory, 'index.css')

  try {
    await rename(stylePath, indexCssPath)
    logInfo(`normalized css: ${theme.muted(indexCssPath.replace(`${root}/`, ''))}`)
  } catch {
    // CSS is optional for a given entry.
  }
}

async function removeFile(filePath) {
  await rm(filePath, { force: true })
}

async function buildEntry({ entry, outDir, format, dts, outputOptions }) {
  await build({
    ...sharedConfig,
    entry,
    outDir,
    format,
    dts,
    outputOptions,
  })

  logSuccess(
    `${theme.muted(format.toUpperCase())} ${theme.muted(entry)} ${ansis.dim('->')} ${theme.muted(outDir.replace(`${root}/`, ''))}`,
  )
}

async function buildRoot(step, total) {
  logStep(step, total, 'Building library entry')

  await buildEntry({
    entry: 'src/index.ts',
    outDir: esDir,
    format: 'esm',
    dts: { vue: true },
  })

  await buildEntry({
    entry: 'src/index.ts',
    outDir: libDir,
    format: 'cjs',
    dts: false,
    outputOptions: {
      exports: 'named',
    },
  })

  await renameCssFile(libDir)
  await removeFile(resolve(esDir, 'style.css'))
  await optimizeCssIfExists(resolve(libDir, 'index.css'))
}

async function buildComponent(name, step, total) {
  logStep(step, total, `Building component: ${name}`)

  const entry = `src/components/${name}/index.ts`

  await buildEntry({
    entry,
    outDir: resolve(esDir, name),
    format: 'esm',
    dts: { vue: true },
  })

  await buildEntry({
    entry,
    outDir: resolve(libDir, name),
    format: 'cjs',
    dts: false,
    outputOptions: {
      exports: 'named',
    },
  })

  await renameCssFile(resolve(esDir, name))
  await renameCssFile(resolve(libDir, name))
  await optimizeCssIfExists(resolve(esDir, name, 'index.css'))
  await optimizeCssIfExists(resolve(libDir, name, 'index.css'))
}

async function normalizeOutputs() {
  await renameByExtension(esDir, '.d.mts', '.d.ts')
  await renameByExtension(libDir, '.cjs', '.js')
  await cp(resolve(esDir, 'index.d.ts'), resolve(libDir, 'index.d.ts'))
  logInfo('normalized declaration and commonjs extensions')
}

async function optimizeCssFile(filePath) {
  const source = await readFile(filePath)
  const { code } = transform({
    filename: filePath,
    code: source,
    minify: true,
    targets: cssTargets,
  })

  await writeFile(filePath, code)
}

async function optimizeCssIfExists(filePath) {
  try {
    await readFile(filePath)
  } catch {
    return
  }

  await optimizeCssFile(filePath)
  logSuccess(`CSS ${theme.muted(filePath.replace(`${root}/`, ''))} ${ansis.dim('->')} minified + prefixed`)
}

async function writeLibPackageJson() {
  await mkdir(libDir, { recursive: true })
  await writeFile(
    resolve(libDir, 'package.json'),
    `${JSON.stringify({ type: 'commonjs' }, null, 2)}\n`,
  )
  logInfo('wrote lib/package.json for commonjs compatibility')
}

async function cleanOutput() {
  await Promise.all([
    rm(esDir, { recursive: true, force: true }),
    rm(libDir, { recursive: true, force: true }),
    rm(resolve(root, 'dist'), { recursive: true, force: true }),
  ])
  logWarn('cleaned previous build output')
  logDivider()
}

async function verifyRootStyle() {
  const indexCssPath = resolve(libDir, 'index.css')
  const css = await readFile(indexCssPath, 'utf8')

  if (!css.trim()) {
    throw new Error('lib/index.css is empty')
  }

  logSuccess(`verified style asset: ${theme.muted('lib/index.css')}`)
}

try {
  const components = await getComponents()
  const totalSteps = components.length + 1

  console.log('')
  logInfo(`starting component library build ${theme.muted(`(${components.length} components)`)}`)

  await cleanOutput()
  await buildRoot(1, totalSteps)

  for (const [index, component] of components.entries()) {
    await buildComponent(component, index + 2, totalSteps)
  }

  await normalizeOutputs()
  await writeLibPackageJson()
  await verifyRootStyle()

  console.log('')
  logSuccess(`build complete: emitted ${theme.accent.bold('es/')} and ${theme.accent.bold('lib/')}`)
  console.log(
    `${formatLabel('summary', theme.success)} ${theme.muted('components:')} ${components.join(', ')}`,
  )
  console.log('')
} catch (error) {
  console.log('')
  logError(error instanceof Error ? error.message : String(error))
  console.log('')
  throw error
}
