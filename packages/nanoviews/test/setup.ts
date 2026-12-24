import '@nanoviews/testing-library/vitest'
import '@testing-library/jest-dom/vitest'
import {
  vi,
  beforeEach,
  afterEach
} from 'vitest'

beforeEach(() => {
  // happy-dom loads no images, but reports them as complete.
  vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(false)
})

afterEach(() => {
  vi.restoreAllMocks()
})
