"use client";

import { useMemo } from "react";
import { makeQrMatrix } from "@/lib/velora/qr";

export default function VeloraQrCode({ value, className = "" }: { value: string; className?: string }) {
  const matrix = useMemo(() => makeQrMatrix(value), [value]);
  const quiet = 4;
  const size = matrix.length + quiet * 2;
  const path = useMemo(() => {
    const parts: string[] = [];
    matrix.forEach((row, y) => row.forEach((dark, x) => {
      if (dark) parts.push(`M${x + quiet} ${y + quiet}h1v1h-1z`);
    }));
    return parts.join("");
  }, [matrix]);

  return (
    <svg className={className} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Cod QR VELORA" shapeRendering="crispEdges">
      <rect width={size} height={size} fill="#fff" />
      <path d={path} fill="#111" />
    </svg>
  );
}
