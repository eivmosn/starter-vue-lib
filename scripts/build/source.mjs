import { readdir } from 'node:fs/promises'
import { basename, extname, resolve } from 'node:path'
import { srcDir, utilityNameSet } from './constants.mjs'

// 组件目录来自 src/*，但会排除 utils 这类内部工具目录。
export async function getComponents() {
  const entries = await readdir(srcDir, { withFileTypes: true })
  const componentNames = []

  for (const entry of entries) {
    if (!entry.isDirectory() || utilityNameSet.has(entry.name)) {
      continue
    }

    const files = await readdir(resolve(srcDir, entry.name))
    if (files.includes('index.ts')) {
      componentNames.push(entry.name)
    }
  }

  return componentNames.sort()
}

// 组件目录内的 Vue SFC 会被构建成同级的 Button.mjs / Button.js。
export async function getComponentVueEntries(name) {
  const componentDir = resolve(srcDir, name)
  const entries = await readdir(componentDir, { withFileTypes: true })

  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.vue'))
    .map((entry) => [basename(entry.name, extname(entry.name)), `src/${name}/${entry.name}`])
    .sort(([left], [right]) => left.localeCompare(right))
}
