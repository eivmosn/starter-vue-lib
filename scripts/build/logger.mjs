import ansis from 'ansis'

// 终端输出样式统一放在这里，构建流程里只关心“输出什么”。
export const theme = {
  accent: ansis.hex('#2563eb'),
  success: ansis.hex('#059669'),
  warn: ansis.hex('#d97706'),
  danger: ansis.hex('#dc2626'),
  muted: ansis.hex('#64748b'),
}

export function formatLabel(label, color) {
  return color.bold(` ${label} `)
}

export function logInfo(message) {
  console.log(`${formatLabel('build', theme.accent)} ${message}`)
}

export function logSuccess(message) {
  console.log(`${formatLabel('done', theme.success)} ${message}`)
}

export function logWarn(message) {
  console.log(`${formatLabel('note', theme.warn)} ${message}`)
}

export function logError(message) {
  console.error(`${formatLabel('fail', theme.danger)} ${message}`)
}

export function logDivider() {
  console.log(theme.muted('─'.repeat(72)))
}

export function logStep(current, total, message) {
  const counter = theme.muted(`[${current}/${total}]`)
  console.log(`${formatLabel('step', theme.accent)} ${counter} ${message}`)
}
