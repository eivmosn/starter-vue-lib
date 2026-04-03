import type { App, Plugin } from 'vue'

type InstallableComponent<T> = T & Plugin & {
  name?: string
}

export function withInstall<T extends { name?: string }>(component: T) {
  const target = component as InstallableComponent<T>

  target.install = (app: App) => {
    if (target.name) {
      app.component(target.name, target)
    }
  }

  return target
}
