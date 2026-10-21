import React, { useState } from "react";
import { categoryStyle } from "../lib/categories.js";

// Shows the listing photo, or the category icon if there's no photo
// (or it fails to load).
export default function ListingImage({ item, className = "", iconSize = 28 }) {
  const [failed, setFailed] = useState(false);
  const { icon: Icon, bg, fg } = categoryStyle(item.category);

  if (item.image_url && !failed) {
    return (
      <img
        src={item.image_url}
        alt={item.title}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={`object-cover ${className}`}
      />
    );
  }

  return (
    <div className={`flex items-center justify-center ${bg} ${fg} ${className}`}>
      <Icon size={iconSize} />
    </div>
  );
}
