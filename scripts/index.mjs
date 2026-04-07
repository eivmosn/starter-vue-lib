import { utilityNames } from './build/constants.mjs'
import { formatLabel, logError, logInfo, logSuccess, theme } from './build/logger.mjs'
import {
  cleanOutput,
  copyDeclarationsToLib,
  normalizeOutputs,
  writeLibPackageJson,
  writeRootIndexFiles,
  writeRootStyleFiles,
} from './build/output.mjs'
import { getComponents } from './build/source.mjs'
import { buildComponent, buildUtility } from './build/tasks.mjs'

// 主流程只负责编排：发现入口、清理旧产物、执行构建、写入最终入口。
async function main() {
  const components = await getComponents()
  const utilities = utilityNames.filter((name) => components.length || name)
  const totalSteps = utilities.length + components.length

  console.log('')
  logInfo(
    `starting component library build ${theme.muted(`(${components.length} components, ${utilities.length} utilities)`)}`,
  )

  await cleanOutput()

  for (const [index, utility] of utilities.entries()) {
    await buildUtility(utility, index + 1, totalSteps)
  }

  for (const [index, component] of components.entries()) {
    await buildComponent(component, utilities.length + index + 1, totalSteps)
  }

  await normalizeOutputs()
  await writeRootIndexFiles(components)
  await writeRootStyleFiles(components)
  await copyDeclarationsToLib()
  await writeLibPackageJson()

  console.log('')
  logSuccess(`build complete: emitted ${theme.accent.bold('es/')} and ${theme.accent.bold('lib/')}`)
  console.log(
    `${formatLabel('summary', theme.success)} ${theme.muted('components:')} ${components.join(', ')}`,
  )
  console.log(
    `${formatLabel('summary', theme.success)} ${theme.muted('utilities:')} ${utilities.join(', ')}`,
  )
  console.log('')
}

try {
  await main()
} catch (error) {
  console.log('')
  logError(error instanceof Error ? error.message : String(error))
  console.log('')
  throw error
}
