import type { App, Plugin } from 'vue'
import { VeButton } from './components/button'
import { VeInput } from './components/input'
import { VeTree } from './components/tree'

const components = [VeButton, VeInput, VeTree] as const

export { VeButton, VeInput, VeTree }
export type { ButtonProps, ButtonType } from './components/button'
export type { InputProps } from './components/input'
export type { TreeNodeData, TreeProps } from './components/tree'

export const install: Plugin['install'] = (app: App) => {
  components.forEach((component) => {
    app.use(component)
  })
}

export default {
  install,
} satisfies Plugin
