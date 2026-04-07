import { resolve } from 'node:path'
import { resolveOutputDir, sharedConfig } from './constants.mjs'
import { buildEntry } from './entry.mjs'
import {
  processComponentCss,
  rewriteIndexComponentImports,
  writeVueDeclaration,
} from './output.mjs'
import { getComponentVueEntries } from './source.mjs'
import { logStep } from './logger.mjs'

// 构建 utils 这类内部工具目录，供组件产物引用。
export async function buildUtility(name, step, total) {
  logStep(step, total, `Building utility: ${name}`)

  const entry = `src/${name}/index.ts`
  const outDirName = resolveOutputDir(name)

  await buildEntry({
    entry,
    outDir: outDirName.es,
    format: 'esm',
    dts: { vue: true },
  })

  await buildEntry({
    entry,
    outDir: outDirName.lib,
    format: 'cjs',
    dts: false,
    outputOptions: {
      exports: 'named',
    },
  })
}

// 构建单个组件目录，先构建 SFC，再构建 index.ts。
export async function buildComponent(name, step, total) {
  logStep(step, total, `Building component: ${name}`)

  const outDirName = resolveOutputDir(name)
  const vueEntries = await getComponentVueEntries(name)
  const externals = createComponentExternals(vueEntries)

  await buildVueEntries(outDirName, vueEntries)
  await buildComponentIndex(name, outDirName, externals)
  await processComponentCss(outDirName)
  await rewriteIndexComponentImports(outDirName, vueEntries)
}

function createComponentExternals(vueEntries) {
  return vueEntries.map(([, filePath]) => `./${filePath.split('/').at(-1)}`)
}

async function buildVueEntries(outDirName, vueEntries) {
  for (const [entryName, entryPath] of vueEntries) {
    await buildEntry({
      entry: {
        [entryName]: entryPath,
      },
      outDir: outDirName.es,
      format: 'esm',
      dts: false,
    })

    await buildEntry({
      entry: {
        [entryName]: entryPath,
      },
      outDir: outDirName.lib,
      format: 'cjs',
      dts: false,
      outputOptions: {
        exports: 'named',
      },
    })

    await writeVueDeclaration(resolve(outDirName.es, `${entryName}.d.ts`))
  }
}

async function buildComponentIndex(componentName, outDirName, externals) {
  const entry = `src/${componentName}/index.ts`
  const config = {
    deps: {
      neverBundle: [...sharedConfig.deps.neverBundle, ...externals],
    },
  }

  await buildEntry({
    entry,
    outDir: outDirName.es,
    format: 'esm',
    dts: { vue: true },
    config,
  })

  await buildEntry({
    entry,
    outDir: outDirName.lib,
    format: 'cjs',
    dts: false,
    config,
    outputOptions: {
      exports: 'named',
    },
  })
}
