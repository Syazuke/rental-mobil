"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export default function UnitGallery({ unitId, unitName, imageUrl, images = [] }) {
  const thumbs = images.includes(imageUrl) ? images : [imageUrl].filter(Boolean);
  const [shown, setShown] = useState(imageUrl);
  const [previous, setPrevious] = useState(null);

  function selectImage(src) {
    if (!src || src === shown) return;
    setPrevious(shown);
    setShown(src);
  }

  useEffect(() => {
    if (!previous) return;
    const timeout = setTimeout(() => setPrevious(null), 220);
    return () => clearTimeout(timeout);
  }, [previous]);

  return (
    <div>
      <div className="relative bg-surface rounded-[24px] overflow-hidden aspect-square mb-4 border border-line">
        <Image
          key={shown}
          src={shown}
          alt={unitName}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="vt-shared-image object-cover bg-surface"
          style={{ viewTransitionName: `vehicle-${unitId}` }}
        />
        {previous && (
          <Image
            key={previous}
            src={previous}
            alt=""
            aria-hidden="true"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="vt-shared-image gallery-previous object-cover bg-surface pointer-events-none"
          />
        )}
      </div>
      {thumbs.length > 1 && (
        <div className="grid grid-cols-3 gap-3">
          {thumbs.map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => selectImage(src)}
              aria-label={`Lihat foto ${unitName}`}
              aria-pressed={src === shown}
              className={`relative rounded-xl overflow-hidden aspect-square border-2 cursor-pointer ${src === shown ? "border-brand" : "border-transparent"} hover:border-brand transition`}
            >
              <Image
                src={src}
                alt={`Galeri ${unitName}`}
                fill
                sizes="(max-width: 1024px) 33vw, 16vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
