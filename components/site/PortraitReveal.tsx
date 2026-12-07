"use client";

import {
  useRef,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

type PortraitRevealProps = {
  srcSet: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes: string;
  children?: ReactNode;
};

function asPercent(value: number) {
  return `${Math.round(value * 100) / 100}%`;
}

export function PortraitReveal({
  srcSet,
  src,
  alt,
  width,
  height,
  sizes,
  children,
}: PortraitRevealProps) {
  const frameRef = useRef<HTMLDivElement>(null);

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType && event.pointerType !== "mouse") {
      return;
    }

    const frame = frameRef.current;
    if (!frame) {
      return;
    }

    const rect = frame.getBoundingClientRect();
    frame.style.setProperty(
      "--reveal-x",
      asPercent(((event.clientX - rect.left) / rect.width) * 100),
    );
    frame.style.setProperty(
      "--reveal-y",
      asPercent(((event.clientY - rect.top) / rect.height) * 100),
    );
  }

  function resetSpotlight() {
    const frame = frameRef.current;
    if (!frame) {
      return;
    }

    frame.style.setProperty("--reveal-x", "50%");
    frame.style.setProperty("--reveal-y", "42%");
  }

  return (
    <div
      ref={frameRef}
      className="rail-portrait"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetSpotlight}
    >
      <picture className="rail-portrait-base">
        <source type="image/webp" srcSet={srcSet} sizes={sizes} />
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      </picture>
      <picture className="rail-portrait-color">
        <source type="image/webp" srcSet={srcSet} sizes={sizes} />
        <img
          src={src}
          alt=""
          width={width}
          height={height}
          loading="lazy"
          fetchPriority="low"
          decoding="async"
        />
      </picture>
      {children}
    </div>
  );
}
