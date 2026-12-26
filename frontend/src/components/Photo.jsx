import { useState } from "react";
import { toImageUrl } from "../api/client.js";

// Chưa có ảnh, hoặc ảnh không còn trên server, thì hiện hình ngôi nhà.
export function Photo({ path, alt }) {
  const [brokenPath, setBrokenPath] = useState(null);
  if (path && path !== brokenPath) {
    return (
      <img
        className="photo"
        src={toImageUrl(path)}
        alt={alt}
        loading="lazy"
        onError={() => setBrokenPath(path)}
      />
    );
  }
  return (
    <span className="photo photo--empty" aria-hidden="true">
      <svg viewBox="0 0 32 32" width="56" height="56">
        <path d="M5 16 16 6l11 10M9 13.5V26h14V13.5M13.5 26v-6h5v6" />
      </svg>
    </span>
  );
}
