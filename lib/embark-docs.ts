/**
 * Backward-compatible re-export of the unified multi-product guide and help registry (`lib/guides.ts`).
 *
 * One engine serves content/platform/guides/, content/wheelhouse/guides/, content/embark/guides/
 * and content/embark/help/. Existing Embark importers continue to work without duplication.
 */
export * from './guides'
