import Image, { type ImageProps } from "next/image";
import type { ContentImage } from "@/lib/content/types";

type PhotoProps = { image: ContentImage } & Omit<ImageProps, "src" | "alt" | "width" | "height" | "placeholder">;

/** next/image for CMS images: known dimensions, blur preview, and the editor's focal point. */
export function Photo({ image, style, ...props }: PhotoProps) {
  const { hotspot, blur } = image;
  return (
    <Image
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      {...(blur ? { placeholder: "blur" as const, blurDataURL: blur } : {})}
      style={{ objectPosition: hotspot ? `${hotspot.x * 100}% ${hotspot.y * 100}%` : undefined, ...style }}
      {...props}
    />
  );
}
