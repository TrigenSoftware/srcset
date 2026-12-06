import {
  describe,
  it,
  expect
} from 'vitest'
import {
  render,
  screen
} from '@nanoviews/testing-library'
import { signal } from 'nanoviews/store'
import { Picture } from './Picture.ts'
import { Image } from './Image.ts'
import {
  createSrc,
  createSrcSet
} from '../test/src.mock.ts'

const srcSet = [
  ...createSrcSet('jpg', [320, 640]),
  ...createSrcSet('webp', [320, 640]),
  ...createSrcSet('avif', [320, 640])
]

describe('nanoviews', () => {
  describe('Picture', () => {
    it('should render sources ordered by format efficiency', () => {
      const { container } = render(Picture({
        srcSet
      })(
        Image({
          alt: 'photo'
        })
      ))
      const sources = [...container.querySelectorAll('source')]

      expect(sources.map(source => source.type)).toEqual([
        'image/avif',
        'image/webp',
        'image/jpeg'
      ])
      expect(sources[0]).toHaveAttribute(
        'srcset',
        '/images/image@320w.avif 320w, /images/image@640w.avif 640w'
      )
    })

    it('should apply sizes to every source', () => {
      const { container } = render(Picture({
        srcSet,
        sizes: '(max-width: 600px) 100vw, 50vw'
      })(
        Image({
          alt: 'photo'
        })
      ))
      const sources = [...container.querySelectorAll('source')]

      expect(sources.length).toBeGreaterThan(0)
      sources.forEach((source) => {
        expect(source).toHaveAttribute('sizes', '(max-width: 600px) 100vw, 50vw')
      })
    })

    it('should render img child inside picture', () => {
      const { container } = render(Picture({
        srcSet
      })(
        Image({
          alt: 'photo',
          src: createSrc('jpg', 640)
        })
      ))
      const image = screen.getByAltText('photo')

      expect(image.closest('picture')).toBe(container.querySelector('picture'))
      expect(image).toHaveAttribute('src', '/images/image@640w.jpg')
    })

    it('should pass picture attributes through', () => {
      const { container } = render(Picture({
        class: 'hero',
        srcSet
      })(
        Image({
          alt: 'photo'
        })
      ))

      expect(container.querySelector('picture')).toHaveClass('hero')
    })

    it('should follow srcSet signal', () => {
      const $srcSet = signal([
        ...createSrcSet('jpg', [320, 640]),
        ...createSrcSet('webp', [320, 640])
      ])
      const { container } = render(Picture({
        srcSet: $srcSet
      })(
        Image({
          alt: 'photo'
        })
      ))
      const webp = container.querySelector('source[type="image/webp"]')

      $srcSet([
        ...createSrcSet('jpg', [640, 1280]),
        ...createSrcSet('webp', [640, 1280]),
        ...createSrcSet('avif', [640, 1280])
      ])

      const picture = container.querySelector('picture')!

      expect([...picture.children].map(child => child.getAttribute('type') ?? child.tagName)).toEqual([
        'image/avif',
        'image/webp',
        'image/jpeg',
        'IMG'
      ])
      // Sources are tracked by type: the webp one is updated in place.
      expect(container.querySelector('source[type="image/webp"]')).toBe(webp)
      expect(webp).toHaveAttribute(
        'srcset',
        '/images/image@640w.webp 640w, /images/image@1280w.webp 1280w'
      )
    })
  })
})
