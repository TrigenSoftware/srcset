import {
  describe,
  it,
  expect,
  vi
} from 'vitest'
import {
  render,
  screen,
  fireEvent
} from '@nanoviews/testing-library'
import { signal } from 'nanoviews/store'
import { Image } from './Image.ts'
import {
  createSrc,
  createSrcSet
} from '../test/src.mock.ts'

describe('nanoviews', () => {
  describe('Image', () => {
    it('should render img from variant with intrinsic size', () => {
      render(Image({
        alt: 'photo',
        src: createSrc('jpg', 640, 480)
      }))

      const image = screen.getByAltText('photo')

      expect(image).toHaveAttribute('src', '/images/image@640w.jpg')
      expect(image).toHaveAttribute('width', '640')
      expect(image).toHaveAttribute('height', '480')
    })

    it('should build srcset from variants of src format', () => {
      render(Image({
        alt: 'photo',
        src: createSrc('jpg', 640),
        srcSet: [
          ...createSrcSet('jpg', [320, 640]),
          ...createSrcSet('webp', [320, 640])
        ]
      }))

      expect(screen.getByAltText('photo')).toHaveAttribute(
        'srcset',
        '/images/image@320w.jpg 320w, /images/image@640w.jpg 640w'
      )
    })

    it('should accept srcset string as is', () => {
      render(Image({
        alt: 'photo',
        src: createSrc('jpg', 640),
        srcSet: 'custom 2x'
      }))

      expect(screen.getByAltText('photo')).toHaveAttribute('srcset', 'custom 2x')
    })

    it('should render a plain url without intrinsic size', () => {
      render(Image({
        alt: 'photo',
        src: '/images/photo.jpg'
      }))

      const image = screen.getByAltText('photo')

      expect(image).toHaveAttribute('src', '/images/photo.jpg')
      expect(image).not.toHaveAttribute('srcset')
      expect(image).not.toHaveAttribute('width')
      expect(image).not.toHaveAttribute('height')
    })

    it('should override intrinsic size with props', () => {
      render(Image({
        alt: 'photo',
        src: createSrc('jpg', 640, 480),
        width: 100,
        height: 75
      }))

      const image = screen.getByAltText('photo')

      expect(image).toHaveAttribute('width', '100')
      expect(image).toHaveAttribute('height', '75')
    })

    it('should not fill the other dimension for a single override', () => {
      render(Image({
        alt: 'photo',
        src: createSrc('jpg', 640, 480),
        width: 100
      }))

      const image = screen.getByAltText('photo')

      expect(image).toHaveAttribute('width', '100')
      expect(image).not.toHaveAttribute('height')
    })

    it('should follow src and srcSet signals', () => {
      const $src = signal(createSrc('jpg', 640, 480))
      const $srcSet = signal(createSrcSet('jpg', [320, 640]))

      render(Image({
        alt: 'photo',
        src: $src,
        srcSet: $srcSet
      }))

      const image = screen.getByAltText('photo')

      $src(createSrc('jpg', 1280, 960))
      $srcSet(createSrcSet('jpg', [640, 1280]))

      expect(image).toHaveAttribute('src', '/images/image@1280w.jpg')
      expect(image).toHaveAttribute('srcset', '/images/image@640w.jpg 640w, /images/image@1280w.jpg 1280w')
      expect(image).toHaveAttribute('width', '1280')
      expect(image).toHaveAttribute('height', '960')
    })

    it('should be lazy with async decoding by default', () => {
      render(Image({
        alt: 'photo',
        src: createSrc('jpg', 640)
      }))

      const image = screen.getByAltText('photo')

      expect(image).toHaveAttribute('loading', 'lazy')
      expect(image).toHaveAttribute('decoding', 'async')
    })

    it('should load eagerly with high priority', () => {
      render(Image({
        alt: 'photo',
        priority: true,
        src: createSrc('jpg', 640),
        srcSet: createSrcSet('jpg', [320, 640])
      }))

      const image = screen.getByAltText('photo')

      expect(image).toHaveAttribute('loading', 'eager')
      expect(image).toHaveAttribute('fetchpriority', 'high')
    })

    it('should follow priority signal', () => {
      const $priority = signal(true)

      render(Image({
        alt: 'photo',
        priority: $priority,
        fetchPriority: 'low',
        src: createSrc('jpg', 640)
      }))

      const image = screen.getByAltText('photo')

      expect(image).toHaveAttribute('loading', 'eager')
      expect(image).toHaveAttribute('fetchpriority', 'high')

      $priority(false)

      expect(image).toHaveAttribute('loading', 'lazy')
      expect(image).toHaveAttribute('fetchpriority', 'low')
    })

    it('should set attributes that shape the request before src', () => {
      render(Image({
        alt: 'photo',
        priority: true,
        sizes: '100vw',
        src: createSrc('jpg', 640),
        srcSet: createSrcSet('jpg', [320, 640]),
        placeholder: 'data:image/webp;base64,abc'
      }))

      expect(screen.getByAltText('photo').getAttributeNames().slice(-2)).toEqual(['srcset', 'src'])
    })

    it('should show placeholder background until load', () => {
      render(Image({
        alt: 'photo',
        src: createSrc('jpg', 640),
        placeholder: 'data:image/webp;base64,abc'
      }))

      const image = screen.getByAltText('photo')

      expect(image).toHaveAttribute('data-loading')
      expect(image.style.backgroundImage).toBe('url("data:image/webp;base64,abc")')

      fireEvent.load(image)

      expect(image).not.toHaveAttribute('data-loading')
      expect(image.style.backgroundImage).toBe('')
    })

    it('should merge style with placeholder background', () => {
      render(Image({
        alt: 'photo',
        src: createSrc('jpg', 640),
        placeholder: 'data:image/webp;base64,abc',
        style: {
          borderRadius: '8px'
        }
      }))

      const image = screen.getByAltText('photo')

      expect(image.style.backgroundSize).toBe('cover')
      expect(image.style.borderRadius).toBe('8px')

      fireEvent.load(image)

      expect(image.style.backgroundSize).toBe('')
      expect(image.style.borderRadius).toBe('8px')
    })

    it('should drop placeholder for an image completed before mount', () => {
      const complete = vi.spyOn(window.HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true)
      const naturalWidth = vi.spyOn(window.HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(640)

      try {
        render(Image({
          alt: 'photo',
          src: createSrc('jpg', 640),
          placeholder: 'data:image/webp;base64,abc'
        }))

        const image = screen.getByAltText('photo')

        expect(image).not.toHaveAttribute('data-loading')
        expect(image.style.backgroundImage).toBe('')
      } finally {
        complete.mockRestore()
        naturalWidth.mockRestore()
      }
    })

    it('should call onLoad prop', () => {
      const onLoad = vi.fn()

      render(Image({
        alt: 'photo',
        src: createSrc('jpg', 640),
        onLoad
      }))

      fireEvent.load(screen.getByAltText('photo'))

      expect(onLoad).toHaveBeenCalledOnce()
    })

    it('should pass class and ref through', () => {
      const $image = signal<HTMLImageElement | null>(null)
      const { unmount } = render(Image({
        ref: $image,
        class: 'hero',
        alt: 'photo',
        src: createSrc('jpg', 640)
      }))

      expect(screen.getByAltText('photo')).toHaveClass('hero')
      expect($image()).toBeInstanceOf(HTMLImageElement)

      unmount()

      expect($image()).toBeNull()
    })

    it('should pass a list of refs through', () => {
      const $image = signal<HTMLImageElement | null>(null)
      const onRef = vi.fn()
      const { unmount } = render(Image({
        ref: [$image, onRef],
        alt: 'photo',
        src: createSrc('jpg', 640)
      }))
      const image = screen.getByAltText('photo')

      expect($image()).toBe(image)
      expect(onRef).toHaveBeenCalledExactlyOnceWith(image)

      unmount()

      expect($image()).toBeNull()
      expect(onRef).toHaveBeenLastCalledWith(null)
    })

    describe('failed load', () => {
      it('should replace data-loading with data-failed', () => {
        render(Image({
          alt: 'photo',
          src: createSrc('jpg', 640)
        }))

        const image = screen.getByAltText('photo')

        fireEvent.error(image)

        expect(image).toHaveAttribute('data-failed')
        expect(image).not.toHaveAttribute('data-loading')
      })

      it('should drop placeholder', () => {
        render(Image({
          alt: 'photo',
          src: createSrc('jpg', 640),
          placeholder: 'data:image/webp;base64,abc'
        }))

        const image = screen.getByAltText('photo')

        fireEvent.error(image)

        expect(image.style.backgroundImage).toBe('')
      })

      it('should call onError prop', () => {
        const onError = vi.fn()

        render(Image({
          alt: 'photo',
          src: createSrc('jpg', 640),
          onError
        }))

        fireEvent.error(screen.getByAltText('photo'))

        expect(onError).toHaveBeenCalledOnce()
      })

      it('should stay when src gets the same source', () => {
        const $src = signal(createSrc('jpg', 640))

        render(Image({
          alt: 'photo',
          src: $src
        }))

        const image = screen.getByAltText('photo')

        fireEvent.error(image)
        $src(createSrc('jpg', 640))

        expect(image).toHaveAttribute('data-failed')
      })

      it('should start over for a new source', () => {
        const $src = signal(createSrc('jpg', 640))

        render(Image({
          alt: 'photo',
          src: $src,
          placeholder: 'data:image/webp;base64,abc'
        }))

        const image = screen.getByAltText('photo')

        fireEvent.error(image)
        $src(createSrc('jpg', 320))

        expect(image).not.toHaveAttribute('data-failed')
        expect(image).toHaveAttribute('data-loading')
        expect(image.style.backgroundImage).toBe('url("data:image/webp;base64,abc")')
      })

      it('should start over when onError sets a new source', () => {
        const $src = signal(createSrc('jpg', 640))

        render(Image({
          alt: 'photo',
          src: $src,
          onError: () => {
            $src(createSrc('jpg', 320))
          }
        }))

        const image = screen.getByAltText('photo')

        fireEvent.error(image)

        expect(image).toHaveAttribute('src', '/images/image@320w.jpg')
        expect(image).not.toHaveAttribute('data-failed')
        expect(image).toHaveAttribute('data-loading')
      })

      it('should end when the browser loads another candidate', () => {
        render(Image({
          alt: 'photo',
          src: createSrc('jpg', 640),
          srcSet: createSrcSet('jpg', [320, 640])
        }))

        const image = screen.getByAltText('photo')

        fireEvent.error(image)
        fireEvent.load(image)

        expect(image).not.toHaveAttribute('data-failed')
        expect(image).not.toHaveAttribute('data-loading')
      })
    })
  })
})
