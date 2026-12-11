import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';

/** Responsive image with a branded, accessible fallback when a source is unavailable. */
export default function EditorialImage({ src, alt = '', className = '', loading = 'lazy', fetchPriority }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [src]);

  if (failed || !src) {
    return <div className={`editorial-image-fallback ${className}`.trim()} role="img" aria-label={alt || 'Blogify editorial image'}>
      <BookOpen aria-hidden="true" size={25} strokeWidth={1.6} />
      <span>Blogify</span>
    </div>;
  }

  return <img
    className={className}
    src={src}
    alt={alt}
    loading={loading}
    decoding="async"
    fetchPriority={fetchPriority}
    onError={() => setFailed(true)}
  />;
}
