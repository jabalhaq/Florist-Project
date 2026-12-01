"use client";

import React, { useEffect, useState } from "react";
import { Flower2 } from "lucide-react";

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function SafeImage({ src, alt, className = "" }: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F4E7E1] text-[#4A6B5D] ${className}`}
        aria-label={alt}
      >
        <Flower2 className="h-10 w-10 opacity-70" strokeWidth={1.5} />
        <span className="mt-2 px-3 text-center text-xs font-medium text-[#4A6B5D]/80">
          {alt}
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setHasError(true)}
    />
  );
}
