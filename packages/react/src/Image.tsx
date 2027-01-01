'use client'
import {
  type ComponentProps,
  type Ref,
  type RefCallback,
  useCallback,
  useLayoutEffect,
  useRef,
  useState
} from 'react'
import {
  type SrcSetEntry,
  checkImageLoad,
  getImageProps
} from '@srcset/runtime'

function applyRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === 'function') {
    // React 19 callback refs may return a cleanup function: pass it through.
    return ref(node)
  }

  if (ref) {
    ref.current = node
  }

  return undefined
}

export interface ImageProps extends Omit<ComponentProps<'img'>, 'src' | 'srcSet' | 'children'> {
  /**
   * Image variant for the `src` attribute and intrinsic size, or a plain url, which has no size.
   */
  src?: SrcSetEntry | string
  /**
   * Variants for the `srcset` attribute: array to build a width descriptors string
   * from the variants of the `src` format, or a ready `srcset` string.
   * A plain url in `src` names no format, so every variant is taken: give it a single format.
   */
  srcSet?: SrcSetEntry[] | string
  /**
   * Data-url shown as a background until the image loads or fails.
   * Once loaded, it does not come back: remount with a `key` for a new image source.
   */
  placeholder?: string
  /**
   * Load the image eagerly with high priority.
   */
  priority?: boolean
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
 * @param props - Image props.
 */
export function Image({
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
  style,
  onLoad,
  onError,
  ...props
}: ImageProps) {
  // `true` once the image is loaded, or the source that failed to load:
  // a new source has not failed yet.
  const [outcome, setOutcome] = useState<string | true>()
  const imageRef = useRef<HTMLImageElement>(null)
  const imageProps = getImageProps(src, srcSet)
  const source = `${imageProps.src} ${imageProps.srcSet}`
  const failed = outcome === source
  const pending = !failed && outcome !== true
  const showPlaceholder = Boolean(placeholder) && pending
  // A callback ref that changes is called again, and the consumer's `ref` with it:
  // keep it while `ref` is the same.
  const refCallback = useCallback<RefCallback<HTMLImageElement>>(
    (node) => {
      imageRef.current = node

      return applyRef(ref, node)
    },
    [ref]
  )
  let finalWidth = width
  let finalHeight = height

  // The intrinsic pair applies only as a whole: with a single explicit
  // dimension, filling the other from the variant would skew the ratio.
  if (width === undefined && height === undefined && src && typeof src !== 'string') {
    finalWidth = src.width
    finalHeight = src.height
  }

  // The load or error event may have fired before hydration.
  useLayoutEffect(() => {
    checkImageLoad(imageRef.current, (loaded) => {
      setOutcome(loaded || source)
    })
  }, [source])

  return (
    <img
      {...props}
      ref={refCallback}
      width={finalWidth}
      height={finalHeight}
      loading={priority ? 'eager' : loading ?? 'lazy'}
      decoding={decoding ?? 'async'}
      fetchPriority={priority ? 'high' : fetchPriority}
      data-loading={pending ? '' : undefined}
      data-failed={failed ? '' : undefined}
      onLoad={(event) => {
        setOutcome(true)
        onLoad?.(event)
      }}
      onError={(event) => {
        setOutcome(source)
        onError?.(event)
      }}
      style={showPlaceholder
        ? {
          backgroundImage: `url(${placeholder})`,
          backgroundSize: 'cover',
          ...style
        }
        : style}
      // A browser may start the request as soon as `src` is set:
      // everything that shapes it goes first.
      srcSet={imageProps.srcSet}
      src={imageProps.src}
    />
  )
}
