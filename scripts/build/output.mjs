import { copyFile, mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { transform } from 'lightningcss'
import { cssTargets, esDir, libDir, relativePath, root, utilityNames } from './constants.mjs'
import { logDivider, logInfo, logSuccess, logWarn, theme } from './logger.mjs'

// tsdown 产物扩展名统一在所有子构建完成后处理。
export async function normalizeOutputs() {
  await renameByExtension(esDir, '.d.mts', '.d.ts')
  await renameByExtension(libDir, '.cjs', '.js')
  logInfo('normalized declaration and commonjs extensions')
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

// tsdown 会输出 style.css，组件包对外使用 index.css。
export async function processComponentCss(outDirName) {
  await renameCssFile(outDirName.es)
  await renameCssFile(outDirName.lib)
  await optimizeCssIfExists(resolve(outDirName.es, 'index.css'))
  await optimizeCssIfExists(resolve(outDirName.lib, 'index.css'))
}

async function renameCssFile(directory) {
  const stylePath = resolve(directory, 'style.css')
  const indexCssPath = resolve(directory, 'index.css')

  try {
    await rename(stylePath, indexCssPath)
    logInfo(`normalized css: ${theme.muted(relativePath(indexCssPath))}`)
  } catch {
    // 某些入口没有样式文件，这是正常情况。
  }
}

// CSS 后处理负责压缩和补前缀。
async function optimizeCssIfExists(filePath) {
  try {
    await readFile(filePath)
  } catch {
    return
  }

  await optimizeCssFile(filePath)
  logSuccess(`CSS ${theme.muted(relativePath(filePath))} -> minified + prefixed`)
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

// 源码里导入 ./Button.vue，发布产物里需要改成 ./Button.mjs / ./Button.js。
export async function rewriteIndexComponentImports(outDirName, vueEntries) {
  await rewriteComponentImports(resolve(outDirName.es, 'index.mjs'), vueEntries, 'mjs')
  await rewriteComponentImports(resolve(outDirName.lib, 'index.cjs'), vueEntries, 'js')
  await rewriteUtilityImports(resolve(outDirName.es, 'index.mjs'), 'mjs')
  await rewriteUtilityImports(resolve(outDirName.lib, 'index.cjs'), 'js')
}

async function rewriteComponentImports(filePath, vueEntries, extension) {
  let code

  try {
    code = await readFile(filePath, 'utf8')
  } catch {
    return
  }

  let nextCode = code

  for (const [entryName, entryPath] of vueEntries) {
    const source = `./${entryPath.split('/').at(-1)}`
    nextCode = nextCode.replaceAll(source, `./${entryName}.${extension}`)
  }

  if (nextCode !== code) {
    await writeFile(filePath, nextCode)
  }
}

async function rewriteUtilityImports(filePath, extension) {
  let code

  try {
    code = await readFile(filePath, 'utf8')
  } catch {
    return
  }

  let nextCode = code

  for (const utilityName of utilityNames) {
    const source = `../${utilityName}`
    const target = `../${utilityName}/index.${extension}`
    nextCode = nextCode.replaceAll(`"${source}"`, `"${target}"`)
    nextCode = nextCode.replaceAll(`'${source}'`, `'${target}'`)
  }

  if (nextCode !== code) {
    await writeFile(filePath, nextCode)
  }
}

// SFC 声明文件保持轻量，组件 index 类型会承载主要 API。
export async function writeVueDeclaration(filePath) {
  await writeFile(
    filePath,
    [
      "import type { DefineComponent } from 'vue'",
      '',
      'declare const component: DefineComponent<Record<string, never>, Record<string, never>, unknown>',
      '',
      'export default component',
      '',
    ].join('\n'),
  )
}

// lib 下需要单独声明 commonjs，避免受根 package.json 的 type: module 影响。
export async function writeLibPackageJson() {
  await mkdir(libDir, { recursive: true })
  await writeFile(
    resolve(libDir, 'package.json'),
    `${JSON.stringify({ type: 'commonjs' }, null, 2)}\n`,
  )
  logInfo('wrote lib/package.json for commonjs compatibility')
}

// 根入口只导出公开组件，不导出 utils 这类内部工具。
export async function writeRootIndexFiles(names) {
  const entryNames = [...names].sort((left, right) => left.localeCompare(right))

  await Promise.all([
    writeFile(
      resolve(esDir, 'index.mjs'),
      `${entryNames.map((name) => `export * from './${name}/index.mjs'`).join('\n')}\n`,
    ),
    writeFile(
      resolve(esDir, 'index.d.ts'),
      `${entryNames.map((name) => `export * from './${name}/index'`).join('\n')}\n`,
    ),
    writeFile(resolve(libDir, 'index.js'), createCommonJsRootIndex(entryNames)),
  ])

  logInfo(`wrote root index exports: ${theme.muted(entryNames.join(', '))}`)
}

// 根样式入口合并所有公开组件的 CSS，方便用户一次性引入。
export async function writeRootStyleFiles(names) {
  const entryNames = [...names].sort((left, right) => left.localeCompare(right))

  await writeRootStyleFile(libDir, entryNames)

  logInfo(`wrote root css bundle: ${theme.muted(entryNames.join(', '))}`)
}

async function writeRootStyleFile(directory, entryNames) {
  const chunks = []

  for (const name of entryNames) {
    const filePath = resolve(directory, name, 'index.css')

    try {
      const css = await readFile(filePath, 'utf8')
      if (css.trim()) {
        chunks.push(css.trim())
      }
    } catch {
      // 组件没有样式文件时跳过，不影响根样式聚合。
    }
  }

  await writeFile(resolve(directory, 'index.css'), chunks.length ? `${chunks.join('\n')}\n` : '')
}

function createCommonJsRootIndex(entryNames) {
  return [
    'Object.defineProperties(exports, {',
    '\t__esModule: { value: true },',
    '\t[Symbol.toStringTag]: { value: "Module" }',
    '});',
    'const __exportStar = (mod) => {',
    '\tfor (const key of Object.keys(mod)) {',
    '\t\tif (key !== "default" && key !== "__esModule" && !Object.prototype.hasOwnProperty.call(exports, key)) {',
    '\t\t\tObject.defineProperty(exports, key, { enumerable: true, get: () => mod[key] });',
    '\t\t}',
    '\t}',
    '};',
    ...entryNames.map((name) => `__exportStar(require('./${name}/index.js'));`),
    '',
  ].join('\n')
}

// CJS 产物目录也保留类型声明，兼容直接查看 lib 或老式字段引用的场景。
export async function copyDeclarationsToLib() {
  await copyDeclarationFiles(esDir, libDir)
  logInfo('copied declarations to lib')
}

async function copyDeclarationFiles(fromDir, toDir) {
  const entries = await readdir(fromDir, { withFileTypes: true })

  await mkdir(toDir, { recursive: true })

  await Promise.all(
    entries.map(async (entry) => {
      const fromPath = resolve(fromDir, entry.name)
      const toPath = resolve(toDir, entry.name)

      if (entry.isDirectory()) {
        await copyDeclarationFiles(fromPath, toPath)
        return
      }

      if (entry.name.endsWith('.d.ts')) {
        await copyFile(fromPath, toPath)
      }
    }),
  )
}

// 每次构建前清理旧产物，避免残留文件误导发布结果。
export async function cleanOutput() {
  await Promise.all([
    rm(esDir, { recursive: true, force: true }),
    rm(libDir, { recursive: true, force: true }),
    rm(resolve(root, 'dist'), { recursive: true, force: true }),
  ])
  logWarn('cleaned previous build output')
  logDivider()
}
