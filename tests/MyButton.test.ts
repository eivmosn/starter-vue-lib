import { expect, test } from 'vitest'
import { render } from 'vitest-browser-vue'
import { VeButton } from '../src'

test('button', () => {
  const page = render(VeButton, {
    props: {
      type: 'primary',
      label: 'save',
    },
  })

  expect(page.getByRole('button').element().textContent).toBe('save')
  expect(page.getByRole('button').element().className).toContain('ve-button--primary')
})
