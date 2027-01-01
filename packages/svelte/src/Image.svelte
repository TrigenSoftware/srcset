<script module lang="ts">
  import type { HTMLImgAttributes } from 'svelte/elements'
  import type { SrcSetEntry } from '@srcset/runtime'

  export interface ImageProps extends Omit<HTMLImgAttributes, 'src' | 'srcset' | 'children'> {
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
     * Once loaded, it does not come back: remount with a `#key` block for a new image source.
     */
    placeholder?: string
    /**
     * Load the image eagerly with high priority.
     */
    priority?: boolean
    /**
     * The `<img>` element, bindable: `<Image bind:ref={element}/>`.
     */
    ref?: HTMLImageElement | null
    /**
     * Set by the component until the image loads or fails.
     */
    'data-loading'?: never
    /**
     * Set by the component once the image failed to load.
     */
    'data-failed'?: never
  }
</script>

<script lang="ts">
  import {
    checkImageLoad,
    getImageProps
  } from '@srcset/runtime'

  let {
    src,
    srcSet,
    placeholder,
    priority,
    width,
    height,
    loading,
    decoding,
    fetchpriority,
    style,
    onload,
    onerror,
    ref = $bindable(null),
    ...props
  }: ImageProps = $props()
  // `true` once the image is loaded, or the source that failed to load:
  // a new source has not failed yet.
  let outcome = $state<string | true>()
  const imageProps = $derived(getImageProps(src, srcSet))
  const source = $derived(`${imageProps.src} ${imageProps.srcSet}`)
  const failed = $derived(outcome === source)
  const pending = $derived(!failed && outcome !== true)
  const showPlaceholder = $derived(Boolean(placeholder) && pending)
  // The intrinsic pair applies only as a whole: with a single explicit
  // dimension, filling the other from the variant would skew the ratio.
  const intrinsic = $derived(width === undefined && height === undefined && typeof src === 'object' ? src : undefined)

  // The load or error event may have fired before hydration.
  $effect(() => {
    const checked = source

    checkImageLoad(ref, (loaded) => {
      outcome = loaded || checked
    })
  })
</script>

<!--
  @component
  `<img>` element from image variants: intrinsic size, lazy loading
  and async decoding by default, optional blur-up placeholder.
-->

<!--
  A browser may start the request as soon as `src` is set:
  everything that shapes it goes first.
-->
<img
  {...props}
  bind:this={ref}
  width={intrinsic ? intrinsic.width : width}
  height={intrinsic ? intrinsic.height : height}
  loading={priority ? 'eager' : loading ?? 'lazy'}
  decoding={decoding ?? 'async'}
  fetchpriority={priority ? 'high' : fetchpriority}
  data-loading={pending ? '' : undefined}
  data-failed={failed ? '' : undefined}
  onload={(event) => {
    outcome = true
    onload?.(event)
  }}
  onerror={(event) => {
    outcome = source
    onerror?.(event)
  }}
  style={showPlaceholder
    ? `background-image:url(${placeholder});background-size:cover;${style ?? ''}`
    : style}
  srcset={imageProps.srcSet}
  src={imageProps.src}
/>
