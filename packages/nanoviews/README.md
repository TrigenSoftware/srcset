# @srcset/nanoviews

[![ESM-only package][package]][package-url]
[![NPM version][npm]][npm-url]
[![Node version][node]][node-url]
[![Install size][size]][size-url]
[![Build status][build]][build-url]
[![Coverage status][coverage]][coverage-url]

[package]: https://img.shields.io/badge/package-ESM--only-ffe536.svg
[package-url]: https://nodejs.org/api/esm.html

[npm]: https://img.shields.io/npm/v/%40srcset%2Fnanoviews.svg
[npm-url]: https://npmjs.com/package/@srcset/nanoviews

[node]: https://img.shields.io/node/v/%40srcset%2Fnanoviews.svg
[node-url]: https://nodejs.org

[size]: https://img.shields.io/bundlejs/size/%40srcset%2Fnanoviews
[size-url]: https://bundlejs.com/?q=%40srcset%2Fnanoviews

[build]: https://img.shields.io/github/actions/workflow/status/TrigenSoftware/srcset/tests.yml?branch=main
[build-url]: https://github.com/TrigenSoftware/srcset/actions

[coverage]: https://coveralls.io/repos/github/TrigenSoftware/srcset/badge.svg?branch=main
[coverage-url]: https://coveralls.io/github/TrigenSoftware/srcset?branch=main

[Nanoviews](https://nanoviews.js.org) components for responsive images: Picture and Image.

- 🖼 `<picture>` sources grouped by mime type and ordered by format efficiency
- 🚀 Lazy loading and async decoding by default, `priority` for above-the-fold images
- 🌫 Blur-up placeholder background until the image loads
- 📐 Anti-CLS: intrinsic size from the image variant
- 📡 Every prop takes a plain value or a signal

## Install

```bash
# pnpm
pnpm add @srcset/nanoviews @srcset/runtime
# yarn
yarn add @srcset/nanoviews @srcset/runtime
# npm
npm i @srcset/nanoviews @srcset/runtime
```

## Usage

```ts
import { src, srcSet, placeholder } from './photo.jpg'
import { component$ } from 'nanoviews'
import { Picture, Image } from '@srcset/nanoviews'

const Hero = component$(() => (
  Picture({
    srcSet
  })(
    Image({
      alt: 'Hero photo',
      src,
      placeholder
    })
  )
))
```

## Documentation

For more details, guides and API references, check out the [documentation website](https://srcset.js.org/components/).
