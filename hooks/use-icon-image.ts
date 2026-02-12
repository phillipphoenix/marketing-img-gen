import { useMemo, useState, useEffect } from "react";
import { buildIconSvg } from "@/lib/icons/icon-svg";

/**
 * Convert an icon name into an HTMLImageElement for use with Konva <Image>.
 * Returns null while the image is loading or if the icon name is invalid.
 */
export function useIconImage(
  iconName: string | undefined,
  options: { color: string; strokeWidth: number; size: number }
): HTMLImageElement | null {
  const { color, strokeWidth, size } = options;

  const dataUri = useMemo(() => {
    if (!iconName) return null;
    const svg = buildIconSvg(iconName, { color, strokeWidth, size });
    if (!svg) return null;
    return `data:image/svg+xml;base64,${btoa(svg)}`;
  }, [iconName, color, strokeWidth, size]);

  const [image, setImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!dataUri) {
      setImage(null);
      return;
    }
    const img = new window.Image();
    img.onload = () => setImage(img);
    img.src = dataUri;
  }, [dataUri]);

  return image;
}
