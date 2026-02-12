"use client";

import { Group, Image, Rect } from "react-konva";
import type Konva from "konva";
import type { IconElement as IconElementType } from "@/lib/store/types";
import { useIconImage } from "@/hooks/use-icon-image";

interface IconElementProps {
  element: IconElementType;
  isSelected: boolean;
  onClick: (e: Konva.KonvaEventObject<MouseEvent>) => void;
  onDragMove?: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onTransformEnd: (e: Konva.KonvaEventObject<Event>) => void;
}

export function IconElement({
  element,
  isSelected,
  onClick,
  onDragMove,
  onDragEnd,
  onTransformEnd,
}: IconElementProps) {
  const iconImage = useIconImage(element.iconName, {
    color: element.color,
    strokeWidth: element.strokeWidth,
    size: element.size,
  });

  const offset = element.size / 2;

  return (
    <Group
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
      name={element.id}
      offsetX={offset}
      offsetY={offset}
    >
      {/* Invisible rect for hit detection */}
      <Rect
        width={element.size}
        height={element.size}
        fill="transparent"
      />
      {/* Render icon as image */}
      {iconImage && (
        <Image
          image={iconImage}
          width={element.size}
          height={element.size}
        />
      )}
      {/* Selection border */}
      {isSelected && (
        <Rect
          x={0}
          y={0}
          width={element.size}
          height={element.size}
          fill="rgba(0, 102, 255, 0.05)"
          stroke="#0066ff"
          strokeWidth={1}
          dash={[4, 4]}
          listening={false}
        />
      )}
    </Group>
  );
}
