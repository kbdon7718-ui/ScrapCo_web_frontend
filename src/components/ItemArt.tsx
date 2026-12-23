"use client";

import { useState } from "react";

import { artFor } from "@/lib/scrapCatalog";

/**
 * Item illustration. Shows a light still image and switches to the animated
 * version while `animate` is true or the pointer is over it. Animated files
 * are only downloaded when they are first needed.
 */
export default function ItemArt({
  name,
  size = 48,
  animate = false,
  hoverAnimate = true,
  className = "",
}: {
  name: string;
  size?: number;
  animate?: boolean;
  hoverAnimate?: boolean;
  className?: string;
}) {
  const art = artFor(name);
  const [hover, setHover] = useState(false);
  const playing = Boolean(art.animated) && (animate || (hoverAnimate && hover));

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={playing ? art.animated! : art.still}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      draggable={false}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      className={"select-none object-contain " + className}
      style={{ width: size, height: size }}
    />
  );
}
