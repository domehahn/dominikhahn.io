/**
 * Draft visibility. Drafts are visible in `astro dev` and in builds with SHOW_DRAFTS=true
 * (local review only). Production builds never include drafts — the release workflow
 * and tests/e2e/drafts.spec.ts verify this.
 */
export const showDrafts: boolean = import.meta.env.DEV || import.meta.env.SHOW_DRAFTS === 'true';

export function isPublishable(entry: { data: { draft: boolean } }): boolean {
  return showDrafts || !entry.data.draft;
}
