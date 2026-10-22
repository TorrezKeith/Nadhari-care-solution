import React, { useState, useRef, useEffect } from "react";
import { categoryStyle } from "../lib/categories.js";

// Shows the listing photo (fading in once loaded), or the category icon
// if there's no photo or it fails to load.
export default function ListingImage({ item, className = "", iconSize = 28 }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef(null);
  const { icon: Icon, bg, fg } = categoryStyle(item.category);

  // Cached images can finish loading before React attaches onLoad
  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, []);

  if (item.image_url && !failed) {
    return (
      <div className={`relative overflow-hidden bg-brand-100 ${className}`}>
        <img
          ref={imgRef}
          src={item.image_url}
          alt={item.title}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-opacity duration-500 ease-out ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center ${bg} ${fg} ${className}`}>
      <Icon size={iconSize} />
    </div>
  );
}