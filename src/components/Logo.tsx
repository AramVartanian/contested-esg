/** Two piles of squares pulled apart: the same company, ranked high and ranked low. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" className={className}>
      <rect width="28" height="28" rx="7" fill="#17412F" />
      <g fill="#CDF3DF">
        <rect x="6" y="17" width="5" height="5" rx="1" />
        <rect x="6" y="11" width="5" height="5" rx="1" />
      </g>
      <g fill="#F9964A">
        <rect x="17" y="17" width="5" height="5" rx="1" />
        <rect x="17" y="11" width="5" height="5" rx="1" />
        <rect x="17" y="5" width="5" height="5" rx="1" />
      </g>
    </svg>
  )
}
