import '@testing-library/jest-dom/vitest'
import {
  vi,
  beforeEach,
  afterEach
} from 'vitest'
import { cleanup } from '@testing-library/svelte'

beforeEach(() => {
  // happy-dom loads no images, but reports them as complete.
  vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(false)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})
