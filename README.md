# Offline curriculum search (mobile prototype)

The currently wired Expo screens load bundled sample paragraphs on-device and perform lexical (keyword) retrieval. The grade and board are demo-selection labels only: all selections use the same small illustrative corpus. The demo does not validate curriculum alignment, citations or page numbers, and does not generate answers using an LLM.

## Current path

`App.js → SelectionScreen → DownloadScreen → OfflineDataService → StorageService → SearchScreen → SimpleSearchService`

No model downloading, ONNX inference, FAISS parsing or Supabase calls are required by this active path. Alternative services in the repository are experimental and are not wired into these screens. Do not enable them using real datasets or credentials without separate validation.

## Local development

The package declares Expo SDK 54 alongside older React Native / Expo native dependencies. Dependency alignment is a remaining blocker: review the Expo compatibility report and align dependencies in a disposable development checkout before trying a test device. Do not treat the existing lockfile as a verified device build.

For an already compatible installed development environment, `npm start` starts Metro; `npm run android` or `npm run ios` requires the corresponding native toolchain. Web support is unverified.

## Offline regression checks

With Node.js 22:

```sh
node --test tests/offline-search.test.cjs
```

Tests execute the screen-used service methods using synthetic in-memory FileSystem and AsyncStorage adapters. They verify selection changes, invalid corpus handling, query ranking and no-match behavior without network calls. They do not verify Metro, Android/iOS builds, native filesystem compatibility, curriculum accuracy, privacy on a physical device or model quality.

## Release blockers

- Align Expo and native dependencies and test a clean install/build on Android and iOS.
- Independently verify and license curriculum text before displaying it as official content.
- Validate genuine model/tokenizer/index compatibility and retrieval quality if enabling the experimental model-backed services.
- Require explicit, configured and reviewed data-access rules before enabling network downloads.
- Measure latency/memory on real devices; no benchmark claims are made here.

This is a local educational search prototype, not production-certified software or a deployed app.
