/**
 * What an `<img>` element tells about its load. Not `HTMLImageElement`, as the bundler
 * integrations use the types of this package without the DOM library.
 */
export interface ImageLoadState {
  complete: boolean
  currentSrc: string
  naturalWidth: number
  decode(): Promise<void>
}

/**
 * Tell how the load of an image ended, when its `load` or `error` event may have fired
 * before anyone listened, e.g. before hydration.
 * @param image - `<img>` element.
 * @param callback - Gets `true` for a loaded image and `false` for a failed one.
 * Not called while the image has nothing loaded yet: its events are still to come.
 */
export function checkImageLoad(
  image: ImageLoadState | null | undefined,
  callback: (loaded: boolean) => void
) {
  if (!image?.complete) {
    return
  }

  if (image.naturalWidth > 0) {
    callback(true)
    return
  }

  // An image without a source is complete as well.
  if (image.currentSrc) {
    // A loaded SVG without a size has no natural width in Firefox 140 and older:
    // only `decode()` tells it from a failed image.
    image.decode().then(
      () => callback(true),
      () => callback(false)
    )
  }
}
