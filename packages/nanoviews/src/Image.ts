import {
  type Signalish,
  $get,
  computed,
  or,
  signal,
  when
} from 'nanoviews/store'
import {
  type Attributes,
  component$,
  effect$,
  img
} from 'nanoviews'
import {
  type SrcSetEntry,
  getImageProps
} from '@srcset/runtime'

export interface ImageProps extends Omit<Attributes<'img'>, 'src' | 'srcSet'> {
  /**
   * Image variant for the `src` attribute and intrinsic size.
   */
  src?: Signalish<SrcSetEntry | undefined>
  /**
   * Variants for the `srcset` attribute: array to build a width descriptors string
   * from the variants of the `src` format, or a ready `srcset` string.
   */
  srcSet?: Signalish<SrcSetEntry[] | string | undefined>
  /**
   * Data-url shown as a background until the image loads.
   * Shown once per build: rebuild the image with a block, like `swap_`, for a new image source.
   */
  placeholder?: Signalish<string | undefined>
  /**
   * Load the image eagerly with high priority.
   */
  priority?: Signalish<boolean | undefined>
}

/**
 * `<img>` element from image variants: intrinsic size, lazy loading
 * and async decoding by default, optional blur-up placeholder.
 * Every prop takes a plain value or a signal.
 */
export const Image = component$(({
  ref,
  src,
  srcSet,
  placeholder,
  priority,
  width,
  height,
  loading,
  decoding,
  fetchPriority,
  style: $style,
  onLoad,
  ...props
}: ImageProps) => {
  const $loaded = signal(false)
  const $element = signal<HTMLImageElement | null>(null)
  const $imageProps = computed(() => getImageProps($get(src), $get(srcSet)))
  const $size = computed(() => {
    const entry = $get(src)
    const finalWidth = $get(width)
    const finalHeight = $get(height)

    // The intrinsic pair applies only as a whole: with a single explicit
    // dimension, filling the other from the variant would skew the ratio.
    return finalWidth === undefined && finalHeight === undefined && entry
      ? {
        width: entry.width,
        height: entry.height
      }
      : {
        width: finalWidth,
        height: finalHeight
      }
  })
  const $imageStyle = () => {
    const url = $get(placeholder)
    const style = $get($style)

    return url && !$loaded()
      ? {
        backgroundImage: `url(${url})`,
        backgroundSize: 'cover',
        ...style
      }
      : style
  }

  // An image from the cache may be complete before its load event fires:
  // drop the placeholder before the first paint instead of flashing it.
  effect$(() => {
    const element = $element()

    if (element?.complete && element.naturalWidth > 0) {
      $loaded(true)
    }
  })

  return img({
    ...props,
    ref(element) {
      $element(element)
      ref?.(element)
    },
    onLoad(event) {
      $loaded(true)
      onLoad?.(event)
    },
    width: () => $size().width,
    height: () => $size().height,
    // Attributes apply in key order, and a browser may start the request
    // as soon as `src` is set: everything that shapes it goes first.
    loading: when(priority, 'eager', or(loading, 'lazy')),
    decoding: or(decoding, 'async'),
    fetchPriority: when(priority, 'high', fetchPriority),
    src: () => $imageProps().src,
    srcSet: () => $imageProps().srcSet,
    'data-loading': () => ($loaded() ? undefined : ''),
    style: $imageStyle
  })
})
