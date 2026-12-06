import {
  type CollectionEntry,
  getCollection
} from 'astro:content'
import { OGImageRoute } from 'astro-og-canvas'
import {
  getOgTitle,
  hasOgImage
} from '../../og-image.ts'

const fonts = './node_modules/@fontsource'
const ink: [number, number, number] = [28, 26, 23]
const entries = await getCollection('docs', hasOgImage)

/**
 * Get the crumbs of a page: the docs, the section, which is the docs
 * directory, as each sidebar group is one, and the page name.
 * @param entry - Docs entry.
 * @returns Crumbs in capitals.
 */
function getCrumbs({ id, data }: CollectionEntry<'docs'>) {
  const section = id.replace(/\/.*/, '').replaceAll('-', ' ')
  const crumbs = ['Docs', section, data.sidebar.label ?? data.title].map(crumb => crumb.toUpperCase())

  // The index page of a section is named after it
  return [...new Set(crumbs)]
}

// The image that social networks and chats show for a link to a page, at /og/<page id>.jpg
export const {
  getStaticPaths,
  GET
} = await OGImageRoute({
  pages: Object.fromEntries(entries.map(entry => [
    entry.id,
    {
      title: getOgTitle(entry),
      description: getCrumbs(entry).join(' · ')
    }
  ])),
  // The route has the extension, so `trailingSlash` does not apply to it
  getSlug: id => id,
  getImageOptions: (_id, { title, description }) => ({
    title,
    description,
    // CanvasKit draws no SVG, so this is src/assets/srcset-light.svg, 104 px wide, with the name
    // in Inter ExtraBold and the domain in JetBrains Mono Medium, at the size the image shows them
    logo: {
      path: './src/assets/og-logo.png'
    },
    bgGradient: [[251, 251, 248]],
    padding: 64,
    font: {
      title: {
        color: ink,
        // A long title is smaller to fit in three lines
        size: title.length > 48 ? 80 : 88,
        lineHeight: 0.98,
        weight: 'ExtraBold',
        families: ['Inter']
      },
      description: {
        color: ink,
        size: 20,
        lineHeight: 1.2,
        weight: 'Bold',
        families: ['JetBrains Mono']
      }
    },
    fonts: [
      `${fonts}/inter/files/inter-latin-800-normal.woff2`,
      `${fonts}/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2`
    ],
    format: 'JPEG',
    quality: 90
  })
})
