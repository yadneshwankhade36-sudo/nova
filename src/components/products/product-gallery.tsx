"use client";

import Image from "next/image";
import { useState } from "react";

export function ProductGallery({ images, name }: { images: { id: string; url: string; alt: string }[]; name: string }) {
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState<Set<string>>(new Set());
  const usable = images.filter((i) => !failed.has(i.id));

  if (usable.length === 0) {
    return <div className="flex aspect-square items-center justify-center rounded-xl2 bg-canvas text-sm text-muted">No image available</div>;
  }
  const current = usable[Math.min(active, usable.length - 1)];

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-xl2 bg-canvas">
        <Image
          src={current.url}
          alt={current.alt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
          onError={() => setFailed((prev) => new Set(prev).add(current.id))}
        />
      </div>
      {usable.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto no-scrollbar">
          {usable.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show image ${i + 1} of ${name}`}
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${i === active ? "border-ink" : "border-transparent opacity-70 hover:opacity-100"}`}
            >
              <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
