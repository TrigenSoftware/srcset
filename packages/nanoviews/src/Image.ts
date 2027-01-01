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
   * Image variant for the `src` attribute and intrinsic size, or a plain url, which has no size.
   */
  src?: Signalish<SrcSetEntry | string | undefined>
  /**
   * Variants for the `srcset` attribute: array to build a width descriptors string
   * from the variants of the `src` format, or a ready `srcset` string.
   * A plain url in `src` names no format, so every variant is taken: give it a single format.
   */
  srcSet?: Signalish<SrcSetEntry[] | string | undefined>
  /**
   * Data-url shown as a background until the image loads or fails.
   * Once loaded, it does not come back: rebuild the image with a block, like `swap_`, for a new image source.
   */
  placeholder?: Signalish<string | undefined>
  /**
   * Load the image eagerly with high priority.
   */
  priority?: Signalish<boolean | undefined>
  /**
   * Set by the component until the image loads or fails.
   */
  'data-loading'?: never
  /**
   * Set by the component once the image failed to load.
   */
  'data-failed'?: never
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
  onError,
  ...props
}: ImageProps) => {
  // `true` once the image is loaded, or the source that failed to load:
  // a new source has not failed yet.
  const $outcome = signal<string | true>()
  const $element = signal<HTMLImageElement | null>(null)
  const $imageProps = computed(() => getImageProps($get(src), $get(srcSet)))
  const $source = computed(() => `${$imageProps().src} ${$imageProps().srcSet}`)
  const $failed = computed(() => $outcome() === $source())
  const $pending = computed(() => !$failed() && $outcome() !== true)
  const $size = computed(() => {
    const entry = $get(src)
    const finalWidth = $get(width)
    const finalHeight = $get(height)

    // The intrinsic pair applies only as a whole: with a single explicit
    // dimension, filling the other from the variant would skew the ratio.
    return finalWidth === undefined && finalHeight === undefined && entry && typeof entry !== 'string'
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

    return url && $pending()
      ? {
        backgroundImage: `url(${url})`,
        backgroundSize: 'cover',
        ...style
      }
      : style
  }

  // An image from the cache may be complete before its load event fires:
  // drop the placeholder before the first paint instead of flashing it.
  // A failure needs no check: without hydration its event is never missed.
  effect$(() => {
    const element = $element()

    if (element?.complete && element.naturalWidth > 0) {
      $outcome(true)
    }
  })

  return img({
    ...props,
    ref: [$element, ref],
    onLoad(event) {
      $outcome(true)
      onLoad?.(event)
    },
    onError(event) {
      $outcome($source())
      onError?.(event)
    },
    width: () => $size().width,
    height: () => $size().height,
    loading: when(priority, 'eager', or(loading, 'lazy')),
    decoding: or(decoding, 'async'),
    fetchPriority: when(priority, 'high', fetchPriority),
    'data-loading': () => ($pending() ? '' : undefined),
    'data-failed': () => ($failed() ? '' : undefined),
    style: $imageStyle,
    // Attributes apply in key order, and a browser may start the request
    // as soon as `src` is set: everything that shapes it goes first.
    srcSet: () => $imageProps().srcSet,
    src: () => $imageProps().src
  })
})
