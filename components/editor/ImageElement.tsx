"use client";

import { useRef, useEffect, useState } from "react";
import { Image, Group } from "react-konva";
import useImage from "use-image";
import type Konva from "konva";
import type { ImageElement as ImageElementType } from "@/lib/store/types";

interface ImageElementProps {
  element: ImageElementType;
  isSelected: boolean;
  onClick: (e: Konva.KonvaEventObject<MouseEvent>) => void;
  onDragMove?: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onTransformEnd: (e: Konva.KonvaEventObject<Event>) => void;
}

export function ImageElement({
  element,
  isSelected,
  onClick,
  onDragMove,
  onDragEnd,
  onTransformEnd,
}: ImageElementProps) {
  const [image] = useImage(element.src, "anonymous");
  const imageRef = useRef<Konva.Image>(null);
  const groupRef = useRef<Konva.Group>(null);

  // Apply 3D transforms by rendering to an off-screen canvas
  const [transformedImage, setTransformedImage] = useState<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!image || (element.rotateX === 0 && element.rotateY === 0)) {
      setTransformedImage(null);
      return;
    }

    // Create off-screen canvas for 3D transform
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Calculate the projected size after 3D rotation
    const perspective = element.perspective;
    const rotateX = (element.rotateX * Math.PI) / 180;
    const rotateY = (element.rotateY * Math.PI) / 180;

    // Add padding for the 3D effect
    const padding = Math.max(element.width, element.height) * 0.3;
    canvas.width = element.width + padding * 2;
    canvas.height = element.height + padding * 2;

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);

    // Apply perspective transform approximation
    const scaleX = Math.cos(rotateY);
    const scaleY = Math.cos(rotateX);
    const skewX = Math.sin(rotateY) * 0.5;
    const skewY = Math.sin(rotateX) * 0.5;

    ctx.transform(scaleX, skewY, skewX, scaleY, 0, 0);
    ctx.drawImage(
      image,
      -element.width / 2,
      -element.height / 2,
      element.width,
      element.height
    );
    ctx.restore();

    setTransformedImage(canvas);
  }, [image, element.rotateX, element.rotateY, element.width, element.height, element.perspective]);

  // Determine corner radius (single value or array)
  const cornerRadius = Array.isArray(element.cornerRadius)
    ? element.cornerRadius
    : element.cornerRadius;

  // Calculate crop if present
  const cropConfig = element.crop
    ? {
        crop: {
          x: element.crop.x,
          y: element.crop.y,
          width: element.crop.width,
          height: element.crop.height,
        },
      }
    : {};

  // Choose which image to render
  const displayImage = transformedImage || image;

  if (!displayImage) {
    return null;
  }

  return (
    <Group
      ref={groupRef}
      x={element.x}
      y={element.y}
      rotation={element.rotation}
      scaleX={element.scaleX}
      scaleY={element.scaleY}
      opacity={element.opacity}
      draggable={!element.locked}
      onClick={onClick}
      onDragMove={onDragMove}
      onDragEnd={onDragEnd}
      onTransformEnd={onTransformEnd}
    >
      <Image
        ref={imageRef}
        image={displayImage}
        width={transformedImage ? transformedImage.width : element.width}
        height={transformedImage ? transformedImage.height : element.height}
        x={transformedImage ? -(transformedImage.width - element.width) / 2 : 0}
        y={transformedImage ? -(transformedImage.height - element.height) / 2 : 0}
        cornerRadius={cornerRadius}
        {...cropConfig}
        name={element.id}
      />
    </Group>
  );
}
