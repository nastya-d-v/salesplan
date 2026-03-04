'use client';

/** SVG-флаги вместо эмодзи — стабильное отображение на всех платформах (GitHub Pages, Vercel, Linux) */
export function FlagRu({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 24" className={className} aria-hidden>
      <rect width="36" height="24" fill="#fff" />
      <rect y="8" width="36" height="8" fill="#0039a6" />
      <rect y="16" width="36" height="8" fill="#d52b1e" />
    </svg>
  );
}

export function FlagUs({ className = 'w-6 h-6' }: { className?: string }) {
  const stripeH = 24 / 13;
  return (
    <svg viewBox="0 0 36 24" className={className} aria-hidden>
      {/* Красные и белые полосы */}
      {[0, 2, 4, 6, 8, 10, 12].map((i) => (
        <rect key={`r-${i}`} y={i * stripeH} width="36" height={stripeH} fill="#b22234" />
      ))}
      {[1, 3, 5, 7, 9, 11].map((i) => (
        <rect key={`w-${i}`} y={i * stripeH} width="36" height={stripeH} fill="#fff" />
      ))}
      {/* Синий кантон */}
      <rect width="14.4" height={7 * stripeH} fill="#3c3b6e" />
      {/* Упрощённые звёзды (5 рядов) */}
      {[0.8, 2.4, 4, 5.6, 7.2].map((cy, row) =>
        [1.2, 3.6, 6, 8.4, 10.8].map((cx, col) => (
          <circle key={`${row}-${col}`} cx={cx + (row % 2) * 1.2} cy={cy} r="0.4" fill="#fff" />
        ))
      )}
    </svg>
  );
}
