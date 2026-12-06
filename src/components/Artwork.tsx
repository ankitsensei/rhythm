import { useState } from "react";
import { artworkUrl } from "../lib/youtube";

type ArtworkProps = {
  videoId: string;
  thumbnail: string;
  alt: string;
  className?: string;
};

export default function Artwork({
  videoId,
  thumbnail,
  alt,
  className = "",
}: ArtworkProps) {
  const [src, setSrc] = useState(() => artworkUrl(videoId));

  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      onError={() => {
        if (src !== thumbnail) setSrc(thumbnail);
      }}
      className={className}
    />
  );
}
