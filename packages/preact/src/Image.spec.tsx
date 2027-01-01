import {
  describe,
  it,
  expect,
  vi
} from 'vitest'
import {
  render,
  screen,
  fireEvent,
  waitFor
} from '@testing-library/preact'
import { createRef } from 'preact'
import { useState } from 'preact/hooks'
import { Image } from './Image.tsx'
import {
  createSrc,
  createSrcSet
} from '../test/src.mock.ts'

describe('preact', () => {
  describe('Image', () => {
    it('should render img from variant with intrinsic size', () => {
      render(
        <Image
          alt='photo'
          src={createSrc('jpg', 640, 480)}
        />
      )

      const image = screen.getByAltText('photo')

      expect(image).toHaveAttribute('src', '/images/image@640w.jpg')
      expect(image).toHaveAttribute('width', '640')
      expect(image).toHaveAttribute('height', '480')
    })

    it('should build srcset from variants of src format', () => {
      render(
        <Image
          alt='photo'
          src={createSrc('jpg', 640)}
          srcSet={[
            ...createSrcSet('jpg', [320, 640]),
            ...createSrcSet('webp', [320, 640])
          ]}
        />
      )

      expect(screen.getByAltText('photo')).toHaveAttribute(
        'srcset',
        '/images/image@320w.jpg 320w, /images/image@640w.jpg 640w'
      )
    })

    it('should accept srcset string as is', () => {
      render(
        <Image
          alt='photo'
          src={createSrc('jpg', 640)}
          srcSet='custom 2x'
        />
      )

      expect(screen.getByAltText('photo')).toHaveAttribute('srcset', 'custom 2x')
    })

    it('should render a plain url without intrinsic size', () => {
      render(
        <Image
          alt='photo'
          src='/images/photo.jpg'
        />
      )

      const image = screen.getByAltText('photo')

      expect(image).toHaveAttribute('src', '/images/photo.jpg')
      expect(image).not.toHaveAttribute('srcset')
      expect(image).not.toHaveAttribute('width')
      expect(image).not.toHaveAttribute('height')
    })

    it('should override intrinsic size with props', () => {
      render(
        <Image
          alt='photo'
          src={createSrc('jpg', 640, 480)}
          width={100}
          height={75}
        />
      )

      const image = screen.getByAltText('photo')

      expect(image).toHaveAttribute('width', '100')
      expect(image).toHaveAttribute('height', '75')
    })

    it('should not fill the other dimension for a single override', () => {
      render(
        <Image
          alt='photo'
          src={createSrc('jpg', 640, 480)}
          width={100}
        />
      )

      const image = screen.getByAltText('photo')

      expect(image).toHaveAttribute('width', '100')
      expect(image).not.toHaveAttribute('height')
    })

    it('should drop placeholder for an image completed before hydration', () => {
      const complete = vi.spyOn(window.HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true)
      const naturalWidth = vi.spyOn(window.HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(640)

      try {
        render(
          <Image
            alt='photo'
            src={createSrc('jpg', 640)}
            placeholder='data:image/webp;base64,abc'
          />
        )

        const image = screen.getByAltText('photo')

        expect(image).not.toHaveAttribute('data-loading')
        expect(image.style.backgroundImage).toBe('')
      } finally {
        complete.mockRestore()
        naturalWidth.mockRestore()
      }
    })

    it('should run callback ref cleanup on unmount', () => {
      const cleanup = vi.fn()
      const imgRef = vi.fn(() => cleanup)
      const { unmount } = render(
        <Image
          alt='photo'
          src={createSrc('jpg', 640)}
          imgRef={imgRef}
        />
      )

      expect(imgRef).toHaveBeenCalledOnce()

      unmount()

      expect(cleanup).toHaveBeenCalledOnce()
      // With a cleanup returned, Preact must not call the ref with `null`.
      expect(imgRef).toHaveBeenCalledOnce()
    })

    it('should not call the ref again for a new source', () => {
      const imgRef = vi.fn()
      const { rerender } = render(
        <Image
          imgRef={imgRef}
          alt='photo'
          src={createSrc('jpg', 640)}
        />
      )

      rerender(
        <Image
          imgRef={imgRef}
          alt='photo'
          src={createSrc('jpg', 320)}
        />
      )

      expect(imgRef).toHaveBeenCalledOnce()
    })

    it('should be lazy with async decoding by default', () => {
      render(
        <Image
          alt='photo'
          src={createSrc('jpg', 640)}
        />
      )

      const image = screen.getByAltText('photo')

      expect(image).toHaveAttribute('loading', 'lazy')
      expect(image).toHaveAttribute('decoding', 'async')
    })

    it('should load eagerly with high priority', () => {
      render(
        <Image
          alt='photo'
          priority
          src={createSrc('jpg', 640)}
          srcSet={createSrcSet('jpg', [320, 640])}
        />
      )

      const image = screen.getByAltText('photo')

      expect(image).toHaveAttribute('loading', 'eager')
      expect(image).toHaveAttribute('fetchpriority', 'high')
    })

    it('should keep camel-case fetchPriority when priority toggles off', () => {
      const { rerender } = render(
        <Image
          alt='photo'
          priority
          fetchPriority='low'
          src={createSrc('jpg', 640)}
        />
      )
      const image = screen.getByAltText('photo')

      expect(image).toHaveAttribute('fetchpriority', 'high')

      rerender(
        <Image
          alt='photo'
          fetchPriority='low'
          src={createSrc('jpg', 640)}
        />
      )

      expect(image).toHaveAttribute('fetchpriority', 'low')
    })

    it('should set attributes that shape the request before src', () => {
      render(
        <Image
          alt='photo'
          priority
          sizes='100vw'
          src={createSrc('jpg', 640)}
          srcSet={createSrcSet('jpg', [320, 640])}
          placeholder='data:image/webp;base64,abc'
        />
      )

      expect(screen.getByAltText('photo').getAttributeNames().slice(-2)).toEqual(['srcset', 'src'])
    })

    it('should show placeholder background until load', () => {
      render(
        <Image
          alt='photo'
          src={createSrc('jpg', 640)}
          placeholder='data:image/webp;base64,abc'
        />
      )

      const image = screen.getByAltText('photo')

      expect(image).toHaveAttribute('data-loading')
      expect(image.style.backgroundImage).toBe('url("data:image/webp;base64,abc")')

      fireEvent.load(image)

      expect(image).not.toHaveAttribute('data-loading')
      expect(image.style.backgroundImage).toBe('')
    })

    it('should call onLoad prop', () => {
      const onLoad = vi.fn()

      render(
        <Image
          alt='photo'
          src={createSrc('jpg', 640)}
          onLoad={onLoad}
        />
      )

      fireEvent.load(screen.getByAltText('photo'))

      expect(onLoad).toHaveBeenCalledOnce()
    })

    it('should pass class and imgRef through', () => {
      const ref = createRef<HTMLImageElement>()

      render(
        <Image
          className='hero'
          alt='photo'
          imgRef={ref}
          src={createSrc('jpg', 640)}
        />
      )

      expect(screen.getByAltText('photo')).toHaveClass('hero')
      expect(ref.current).toBeInstanceOf(HTMLImageElement)
    })

    describe('failed load', () => {
      it('should replace data-loading with data-failed', () => {
        render(
          <Image
            alt='photo'
            src={createSrc('jpg', 640)}
          />
        )

        const image = screen.getByAltText('photo')

        fireEvent.error(image)

        expect(image).toHaveAttribute('data-failed')
        expect(image).not.toHaveAttribute('data-loading')
      })

      it('should drop placeholder', () => {
        render(
          <Image
            alt='photo'
            src={createSrc('jpg', 640)}
            placeholder='data:image/webp;base64,abc'
          />
        )

        const image = screen.getByAltText('photo')

        fireEvent.error(image)

        expect(image.style.backgroundImage).toBe('')
      })

      it('should call onError prop', () => {
        const onError = vi.fn()

        render(
          <Image
            alt='photo'
            src={createSrc('jpg', 640)}
            onError={onError}
          />
        )

        fireEvent.error(screen.getByAltText('photo'))

        expect(onError).toHaveBeenCalledOnce()
      })

      it('should stay when rendered again with the same source', () => {
        const { rerender } = render(
          <Image
            alt='photo'
            src={createSrc('jpg', 640)}
          />
        )
        const image = screen.getByAltText('photo')

        fireEvent.error(image)
        rerender(
          <Image
            alt='photo'
            src={createSrc('jpg', 640)}
          />
        )

        expect(image).toHaveAttribute('data-failed')
      })

      it('should start over for a new source', () => {
        const { rerender } = render(
          <Image
            alt='photo'
            src={createSrc('jpg', 640)}
            placeholder='data:image/webp;base64,abc'
          />
        )
        const image = screen.getByAltText('photo')

        fireEvent.error(image)
        rerender(
          <Image
            alt='photo'
            src={createSrc('jpg', 320)}
            placeholder='data:image/webp;base64,abc'
          />
        )

        expect(image).not.toHaveAttribute('data-failed')
        expect(image).toHaveAttribute('data-loading')
        expect(image.style.backgroundImage).toBe('url("data:image/webp;base64,abc")')
      })

      it('should start over when onError sets a new source', () => {
        function Photo() {
          const [src, setSrc] = useState(createSrc('jpg', 640))

          return (
            <Image
              alt='photo'
              src={src}
              onError={() => setSrc(createSrc('jpg', 320))}
            />
          )
        }

        render(
          <Photo/>
        )

        const image = screen.getByAltText('photo')

        fireEvent.error(image)

        expect(image).toHaveAttribute('src', '/images/image@320w.jpg')
        expect(image).not.toHaveAttribute('data-failed')
        expect(image).toHaveAttribute('data-loading')
      })

      it('should end when the browser loads another candidate', () => {
        render(
          <Image
            alt='photo'
            src={createSrc('jpg', 640)}
            srcSet={createSrcSet('jpg', [320, 640])}
          />
        )

        const image = screen.getByAltText('photo')

        fireEvent.error(image)
        fireEvent.load(image)

        expect(image).not.toHaveAttribute('data-failed')
        expect(image).not.toHaveAttribute('data-loading')
      })

      it('should be found when it happened before hydration', async () => {
        vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true)
        vi.spyOn(HTMLImageElement.prototype, 'decode').mockRejectedValue(new Error('EncodingError'))
        render(
          <Image
            alt='photo'
            src={createSrc('jpg', 640)}
          />
        )

        await waitFor(() => expect(screen.getByAltText('photo')).toHaveAttribute('data-failed'))
      })
    })
  })
})
