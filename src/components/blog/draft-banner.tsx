/** Shown on a draft's own page. The /publish check looks for "DRAFT" in it. */
export function DraftBanner() {
  return (
    <p className="bg-destructive/10 px-4 py-2 text-center text-sm text-destructive">
      <strong className="font-semibold tracking-wide">DRAFT</strong>: not listed on the blog yet. Only people with the link can see it.
    </p>
  );
}
