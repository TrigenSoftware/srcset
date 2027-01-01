# Changelog

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [2.1.1](https://github.com/TrigenSoftware/srcset/compare/v2.1.0...v2.1.1) (2027-01-01)

### Bug Fixes

* forbid `data-loading` and `data-failed` in the types of `Image` props ([#87](https://github.com/TrigenSoftware/srcset/issues/87)) ([cb9d403](https://github.com/TrigenSoftware/srcset/commit/cb9d403db77f759cc990cc8026bf8f013682ea40))

## [2.1.0](https://github.com/TrigenSoftware/srcset/compare/v2.0.0...v2.1.0) (2027-01-01)

### Features

* accept a plain url as `src` of `Image` ([#85](https://github.com/TrigenSoftware/srcset/issues/85)) ([e1747a3](https://github.com/TrigenSoftware/srcset/commit/e1747a34e05008e74ffccc137c6923250266f897))

## [2.0.0](https://github.com/TrigenSoftware/srcset/compare/v1.1.0...v2.0.0) (2026-12-24)

### ⚠ BREAKING CHANGES

* the `nanoviews` peer dependency is 2 or newer,
  Nanoviews 1 is not supported any more.

### Features

* mark an image that failed to load with `data-failed` ([#76](https://github.com/TrigenSoftware/srcset/issues/76)) ([a322ef3](https://github.com/TrigenSoftware/srcset/commit/a322ef3df0c8f5ba1edf679b6cd3a9d55c4d02f1)), closes [#74](https://github.com/TrigenSoftware/srcset/issues/74)
* require Nanoviews 2 ([#81](https://github.com/TrigenSoftware/srcset/issues/81)) ([f5dd00d](https://github.com/TrigenSoftware/srcset/commit/f5dd00db64f7b4c58ab61c4319ec4a71986b93e3))

### Bug Fixes

* respect lazy loading and download one file in Safari ([#75](https://github.com/TrigenSoftware/srcset/issues/75)) ([301635a](https://github.com/TrigenSoftware/srcset/commit/301635a5a83fde0cd63f941a10fad620cbca0cc4))

## [1.1.0](https://github.com/TrigenSoftware/srcset/compare/v1.0.0...v1.1.0) (2026-12-06)

### Features

* add Nanoviews components ([#56](https://github.com/TrigenSoftware/srcset/issues/56)) ([607e028](https://github.com/TrigenSoftware/srcset/commit/607e0289f0a5839351ebfb20c2d19fdb2e16c9fa))
