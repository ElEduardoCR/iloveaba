/**
 * Logotipo I ♥ ABA.
 * Reproduce el lockup real del catálogo: placa negra con la "I" y el corazón
 * arriba y "ABA" calado en blanco abajo.
 */

const HEART =
  "M50 97C41 84 26 70 16 58 7 47 3 40 3 32 3 17 15 6 29 6c10 0 17 5 21 13 4-8 11-13 21-13 14 0 26 11 26 26 0 8-4 15-13 26-10 12-25 26-34 39z";

export function LogoBadge({ className = "h-11" }: { className?: string }) {
  return (
    <svg viewBox="0 -10 128 132" className={className} role="img" aria-label="I love ABA">
      {/* contornos negros */}
      <rect x="8" y="4" width="34" height="64" rx="8" fill="#151513" />
      <g transform="translate(46 2) scale(0.62)">
        <path d={HEART} fill="#151513" stroke="#151513" strokeWidth="22" strokeLinejoin="round" />
      </g>
      <rect x="4" y="58" width="120" height="62" rx="13" fill="#151513" />
      {/* interiores */}
      <rect x="15" y="11" width="20" height="46" rx="4" fill="#ffffff" />
      <g transform="translate(46 2) scale(0.62)">
        <path d={HEART} fill="#e01b22" />
      </g>
      <text
        x="64"
        y="104"
        textAnchor="middle"
        fill="#ffffff"
        fontFamily="var(--font-archivo), Archivo, 'Helvetica Neue', Arial, sans-serif"
        fontSize="44"
        fontWeight="800"
        letterSpacing="-1.5"
      >
        ABA
      </text>
    </svg>
  );
}

/** Versión horizontal, para pie de página y espacios angostos. */
export function LogoInline({
  className = "",
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  const ink = tone === "dark" ? "#151513" : "#ffffff";
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span className="font-display font-extrabold leading-none" style={{ color: ink }}>
        I
      </span>
      <svg viewBox="0 0 100 100" className="h-[0.82em] w-[0.86em]" aria-hidden>
        <path fill="#e01b22" d={HEART} />
      </svg>
      <span className="font-display font-extrabold leading-none tracking-[-0.025em]" style={{ color: ink }}>
        ABA
      </span>
    </span>
  );
}

/** Sólo el corazón, para el favicon y los acentos. */
export function HeartMark({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <path fill="currentColor" d={HEART} />
    </svg>
  );
}
