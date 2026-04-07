import ansis from 'ansis'
import { build } from 'tsdown'
import { relativePath, sharedConfig } from './constants.mjs'
import { logSuccess, theme } from './logger.mjs'

// 对 tsdown 做一层轻封装，让日志和共享配置保持一致。
export async function buildEntry({ entry, outDir, format, dts, outputOptions, config = {} }) {
  await build({
    ...sharedConfig,
    ...config,
    entry,
    outDir,
    format,
    dts,
    outputOptions,
  })

  logSuccess(
    `${theme.muted(format.toUpperCase())} ${theme.muted(formatEntry(entry))} ${ansis.dim('->')} ${theme.muted(relativePath(outDir))}`,
  )
}

function formatEntry(entry) {
  if (typeof entry === 'string') {
    return entry
  }

  return Object.entries(entry)
    .map(([name, filePath]) => `${name}:${filePath}`)
    .join(', ')
}
