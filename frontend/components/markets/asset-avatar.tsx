"use client";

import { useState } from "react";

/**
 * Round asset logo (CoinGecko-hosted) with a monogram fallback. Uses a plain
 * <img> because the logos are remote CDN URLs discovered at runtime; on load
 * error or when no logo exists, it shows the asset's initial on a tinted disc.
 */
export function AssetAvatar({
  src,
  symbol,
  size = 28,
}: {
  src: string | null;
  symbol: string;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);
  const letter = (symbol.replace(/x$/, "").charAt(0) || "?").toUpperCase();
  const showImg = src && !failed;

  return (
    <span
      className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-panel font-semibold text-muted"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
      aria-hidden
    >
      {showImg ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          className="size-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        letter
      )}
    </span>
  );
}
