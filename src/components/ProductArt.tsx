import type { ArtKey } from "@/lib/catalog";

/**
 * Ilustraciones de producto.
 * Son marcadores vectoriales, no fotos: sustituirlas por foto real de envase
 * cuando el cliente las mande.
 */

type Props = { art: ArtKey; label: string; className?: string };

function Etiqueta({ x, y, w, h, label, size }: { x: number; y: number; w: number; h: number; label: string; size: number }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx="3" fill="#FAFAF8" />
      <rect x={x + w * 0.12} y={y + h * 0.18} width={w * 0.76} height={h * 0.14} rx={h * 0.07} fill="#E01B22" />
      <text
        x={x + w / 2}
        y={y + h * 0.62}
        textAnchor="middle"
        fill="#151513"
        fontFamily="var(--font-archivo), Archivo, Arial, sans-serif"
        fontSize={size}
        fontWeight="800"
      >
        {label.length > 14 ? `${label.slice(0, 13)}…` : label}
      </text>
      <rect x={x + w * 0.2} y={y + h * 0.74} width={w * 0.6} height={h * 0.08} rx={h * 0.04} fill="#CFCFC8" />
    </>
  );
}

export default function ProductArt({ art, label, className = "size-full" }: Props) {
  switch (art) {
    case "cubeta":
      return (
        <svg viewBox="0 0 170 160" className={className} role="img" aria-label={`Cubeta de ${label}`}>
          <path d="M34 36C42 6 128 6 136 36" fill="none" stroke="#2B2A26" strokeWidth="7" strokeLinecap="round" />
          <rect x="16" y="30" width="138" height="18" rx="6" fill="#E01B22" />
          <path d="M22 48h126l-12 96a12 12 0 0 1-12 10H46a12 12 0 0 1-12-10z" fill="#151513" />
          <Etiqueta x={42} y={66} w={86} h={56} label={label} size={11} />
        </svg>
      );
    case "garrafa":
      return (
        <svg viewBox="0 0 140 210" className={className} role="img" aria-label={`Garrafa de ${label}`}>
          <rect x="54" y="6" width="26" height="16" rx="4" fill="#E01B22" />
          <rect x="58" y="20" width="18" height="16" rx="2" fill="#2B2A26" />
          <path d="M92 62h12a14 14 0 0 1 14 14v16a14 14 0 0 1-14 14H92" fill="none" stroke="#151513" strokeWidth="11" strokeLinecap="round" />
          <path d="M36 34h56a12 12 0 0 1 12 12v142a10 10 0 0 1-10 10H34a10 10 0 0 1-10-10V46a12 12 0 0 1 12-12z" fill="#151513" />
          <Etiqueta x={26} y={86} w={74} h={64} label={label} size={10} />
        </svg>
      );
    case "botella":
      return (
        <svg viewBox="0 0 120 190" className={className} role="img" aria-label={`Botella de ${label}`}>
          <rect x="49" y="8" width="22" height="16" rx="4" fill="#E01B22" />
          <rect x="53" y="22" width="14" height="18" rx="2" fill="#2B2A26" />
          <path d="M42 38h36a12 12 0 0 1 12 12v118a8 8 0 0 1-8 8H38a8 8 0 0 1-8-8V50a12 12 0 0 1 12-12z" fill="#151513" />
          <Etiqueta x={32} y={80} w={56} h={58} label={label} size={8} />
        </svg>
      );
    case "escoba":
      return (
        <svg viewBox="0 0 130 190" className={className} role="img" aria-label={`Escoba ${label}`}>
          <rect x="60" y="8" width="10" height="96" rx="5" fill="#2B2A26" />
          <path d="M38 104h54l10 58a8 8 0 0 1-8 9H36a8 8 0 0 1-8-9z" fill="#151513" />
          <rect x="34" y="112" width="62" height="13" rx="4" fill="#E01B22" />
          <path d="M36 138h58M34 152h62" stroke="#5C5C56" strokeWidth="3" strokeLinecap="round" />
          <text x="65" y="184" textAnchor="middle" fill="#5C5C56" fontFamily="var(--font-archivo), Archivo, Arial, sans-serif" fontSize="13" fontWeight="700">
            {label}
          </text>
        </svg>
      );
    case "trapeador":
      return (
        <svg viewBox="0 0 130 190" className={className} role="img" aria-label={`Trapeador ${label}`}>
          <rect x="60" y="6" width="10" height="92" rx="5" fill="#2B2A26" />
          <rect x="44" y="96" width="42" height="14" rx="4" fill="#E01B22" />
          <path
            d="M42 110c2 24 6 32 4 48M53 110c1 26 4 34 3 48M65 110c0 26 0 36 0 48M77 110c-1 26-4 34-3 48M88 110c-2 24-6 32-4 48"
            stroke="#151513"
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
          />
          <text x="65" y="184" textAnchor="middle" fill="#5C5C56" fontFamily="var(--font-archivo), Archivo, Arial, sans-serif" fontSize="13" fontWeight="700">
            {label}
          </text>
        </svg>
      );
    case "recogedor":
      return (
        <svg viewBox="0 0 170 150" className={className} role="img" aria-label={`Recogedor ${label}`}>
          <rect x="118" y="6" width="10" height="74" rx="5" fill="#2B2A26" transform="rotate(16 123 43)" />
          <path d="M26 70h96l16 46a8 8 0 0 1-7.6 10.4H30A8 8 0 0 1 22 118z" fill="#151513" />
          <path d="M26 70h96l4 12H24z" fill="#E01B22" />
          <text x="80" y="112" textAnchor="middle" fill="#FAFAF8" fontFamily="var(--font-archivo), Archivo, Arial, sans-serif" fontSize="16" fontWeight="800">
            {label}
          </text>
        </svg>
      );
    case "papel":
      return (
        <svg viewBox="0 0 170 150" className={className} role="img" aria-label={`Papel ${label}`}>
          <ellipse cx="60" cy="42" rx="40" ry="15" fill="#151513" />
          <path d="M20 42v62c0 8 18 15 40 15s40-7 40-15V42z" fill="#151513" />
          <ellipse cx="60" cy="42" rx="14" ry="5.5" fill="#FAFAF8" />
          <rect x="108" y="52" width="52" height="60" rx="4" fill="#2B2A26" />
          <rect x="114" y="62" width="40" height="10" rx="5" fill="#E01B22" />
          <text x="134" y="92" textAnchor="middle" fill="#FAFAF8" fontFamily="var(--font-archivo), Archivo, Arial, sans-serif" fontSize="11" fontWeight="800">
            {label.split(" ")[0]}
          </text>
          <rect x="20" y="72" width="80" height="12" rx="6" fill="#E01B22" />
        </svg>
      );
    case "detergente":
      return (
        <svg viewBox="0 0 150 170" className={className} role="img" aria-label={`Detergente ${label}`}>
          <path d="M30 24h90a8 8 0 0 1 8 8v112a8 8 0 0 1-8 8H30a8 8 0 0 1-8-8V32a8 8 0 0 1 8-8z" fill="#151513" />
          <path d="M52 16h46l-6 10H58z" fill="#2B2A26" />
          <Etiqueta x={32} y={58} w={86} h={62} label={label} size={11} />
        </svg>
      );
    case "cepillo":
      return (
        <svg viewBox="0 0 170 150" className={className} role="img" aria-label={`Cepillo ${label}`}>
          <rect x="112" y="4" width="10" height="72" rx="5" fill="#2B2A26" transform="rotate(18 117 40)" />
          <rect x="24" y="62" width="106" height="30" rx="10" fill="#151513" />
          <rect x="30" y="68" width="94" height="10" rx="5" fill="#E01B22" />
          <path d="M32 92v22M48 92v26M64 92v26M80 92v26M96 92v26M112 92v22" stroke="#5C5C56" strokeWidth="6" strokeLinecap="round" />
          <text x="77" y="140" textAnchor="middle" fill="#5C5C56" fontFamily="var(--font-archivo), Archivo, Arial, sans-serif" fontSize="14" fontWeight="700">
            {label}
          </text>
        </svg>
      );
  }
}
