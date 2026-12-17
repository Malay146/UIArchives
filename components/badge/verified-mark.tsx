/**
 * The Verified mark: the maker added the UIArchives badge to their site,
 * linking back to this listing. Plain inline SVG so it works anywhere,
 * server or client.
 */
export function VerifiedMark({ className = "size-4", label = true }: { className?: string; label?: boolean }) {
  return (
    <span
      className="inline-flex shrink-0 align-[-2px] text-[#1d72f2] dark:text-[#5b9dff]"
      title="Verified: the maker added the UIArchives badge to their site"
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
        <path
          fill="currentColor"
          d="M8 .9l1.7 1.3 2.1-.2.7 2 1.9.9-.2 2.1L15.5 8l-1.3 1.7.2 2.1-2 .7-.9 1.9-2.1-.2L8 15.1l-1.7-1.3-2.1.2-.7-2-1.9-.9.2-2.1L.5 8l1.3-1.7-.2-2.1 2-.7.9-1.9 2.1.2z"
        />
        <path fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" d="M5.2 8.2l1.9 1.9 3.8-4" />
      </svg>
      {label && <span className="sr-only">Verified</span>}
    </span>
  );
}
