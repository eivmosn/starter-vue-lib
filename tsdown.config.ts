import { defineConfig } from 'tsdown'

export default defineConfig({
  platform: 'neutral',
  exports: false,
  fromVite: true,
  dts: { vue: true },
  fixedExtension: true,
})
