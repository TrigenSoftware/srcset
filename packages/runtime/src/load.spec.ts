import {
  vi,
  describe,
  it,
  expect
} from 'vitest'
import {
  type ImageLoadState,
  checkImageLoad
} from './load.ts'

function createImage(state: Partial<ImageLoadState>): ImageLoadState {
  return {
    complete: true,
    currentSrc: '/images/image.jpg',
    naturalWidth: 0,
    decode: vi.fn(() => Promise.resolve()),
    ...state
  }
}

describe('runtime', () => {
  describe('load', () => {
    describe('checkImageLoad', () => {
      it('should report a loaded image at once', () => {
        const callback = vi.fn()

        checkImageLoad(createImage({
          naturalWidth: 640
        }), callback)

        expect(callback).toHaveBeenCalledExactlyOnceWith(true)
      })

      it('should report a failed image', async () => {
        const callback = vi.fn()

        checkImageLoad(createImage({
          decode: () => Promise.reject(new Error('EncodingError'))
        }), callback)

        await vi.waitFor(() => expect(callback).toHaveBeenCalledExactlyOnceWith(false))
      })

      it('should report a loaded svg without a natural size as loaded', async () => {
        const callback = vi.fn()

        checkImageLoad(createImage({
          currentSrc: '/images/image.svg'
        }), callback)

        await vi.waitFor(() => expect(callback).toHaveBeenCalledExactlyOnceWith(true))
      })

      it('should not report an image on its way', () => {
        const callback = vi.fn()
        const image = createImage({
          complete: false
        })

        checkImageLoad(image, callback)

        expect(callback).not.toHaveBeenCalled()
        expect(image.decode).not.toHaveBeenCalled()
      })

      it('should not report an image without a source', () => {
        const callback = vi.fn()
        const image = createImage({
          currentSrc: ''
        })

        checkImageLoad(image, callback)

        expect(callback).not.toHaveBeenCalled()
        expect(image.decode).not.toHaveBeenCalled()
      })

      it('should not report a missing element', () => {
        const callback = vi.fn()

        checkImageLoad(null, callback)

        expect(callback).not.toHaveBeenCalled()
      })
    })
  })
})
