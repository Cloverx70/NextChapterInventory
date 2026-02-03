/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useRef, useState } from "react";

import Image from "next/image";

export default function FilePicker({
  file,
  onFileSelect,
  onRemove,
  url,
}: {
  file?: File;
  onFileSelect: (file: File) => void;
  onRemove: () => void;
  url?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [removedExisting, setRemovedExisting] = useState(false);

  // normalize url: empty string -> undefined
  const safeUrl = url?.trim() ? url.trim() : undefined;

  useEffect(() => {
    setRemovedExisting(false);
  }, [safeUrl]);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const src = preview ?? (!removedExisting ? safeUrl : undefined);

  return (
    <div className="w-full">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) {
            setRemovedExisting(false);
            onFileSelect(f);
          }
          e.currentTarget.value = "";
        }}
      />

      {!src ? (
        <div
          className="w-full h-40 border border-dashed flex items-center justify-center cursor-pointer"
          onClick={() => inputRef.current?.click()}
        >
          <span className="text-sm text-muted-foreground">
            Click to select image
          </span>
        </div>
      ) : (
        <div className="relative w-full h-40 border rounded-md overflow-hidden">
          <Image
            src={src}
            alt="preview"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 600px"
          />

          <div className="absolute top-2 right-2 flex gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="bg-black/70 text-white text-xs px-2 py-1 rounded"
            >
              Change
            </button>

            <button
              type="button"
              onClick={() => {
                setRemovedExisting(true);
                onRemove();
              }}
              className="bg-black/70 text-white text-xs px-2 py-1 rounded cursor-pointer active:bg-black"
            >
              Remove
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
