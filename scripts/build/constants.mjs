import { resolve } from 'node:path'
import { browserslistToTargets } from 'lightningcss'

// 构建目录和源码约定集中放在这里，避免各模块各自拼路径。
export const root = process.cwd()
export const esDir = resolve(root, 'es')
export const libDir = resolve(root, 'lib')
export const srcDir = resolve(root, 'src')
export const utilityNames = ['utils']
export const utilityNameSet = new Set(utilityNames)

// tsdown 的共享配置，确保每个子构建的外部依赖策略一致。
export const sharedConfig = {
  cwd: root,
  platform: 'neutral',
  fromVite: true,
  exports: false,
  deps: {
    neverBundle: ['naive-ui', /^\.\.\/utils(?:\/.*)?$/],
  },
  fixedExtension: true,
  clean: false,
  logLevel: 'silent',
}

// lightningcss 的浏览器目标，用于 CSS 压缩和前缀处理。
export const cssTargets = browserslistToTargets([
  '>= 0.25%',
  'not dead',
  'Chrome >= 64',
  'Safari >= 12',
  'iOS >= 12',
])

export function resolveOutputDir(name) {
  return {
    es: resolve(esDir, name),
    lib: resolve(libDir, name),
  }
}

export function relativePath(filePath) {
  return filePath.replace(`${root}/`, '')
}
