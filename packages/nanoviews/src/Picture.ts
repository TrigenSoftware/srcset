import {
  type Signalish,
  $get,
  computed
} from 'nanoviews/store'
import {
  type Attributes,
  component$,
  picture,
  source,
  trackBy,
  for_
} from 'nanoviews'
import {
  type SrcSetEntry,
  getSourceProps
} from '@srcset/runtime'

export interface PictureProps extends Attributes<'picture'> {
  /**
   * Variants to render `<source>` elements from, grouped by mime type
   * and ordered by format efficiency.
   */
  srcSet: Signalish<SrcSetEntry[]>
  /**
   * `sizes` for the generated `<source>` elements: the `sizes` of the
   * child `<img>` does not apply to a selected `<source>`.
   * Should match the image `sizes`.
   */
  sizes?: Signalish<string | undefined>
}

/**
 * `<picture>` element with `<source>` per format group of the variants,
 * ordered by format efficiency (avif, webp, then the rest).
 * Children must contain an `<img>` element, e.g. the `Image` component:
 * `<picture>` renders nothing without it.
 * Every prop takes a plain value or a signal.
 */
export const Picture = component$((
  {
    srcSet,
    sizes,
    ...props
  }: PictureProps,
  children
) => {
  const $sources = computed(() => getSourceProps($get(srcSet)))

  return picture(props)(
    for_($sources, trackBy('type'))(
      ($source, _index, type) => source({
        type,
        srcSet: () => $source().srcSet,
        sizes
      })
    ),
    ...children
  )
})
