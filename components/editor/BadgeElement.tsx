"use client";

import { useRef, useMemo } from "react";
import { Group, Rect, Text } from "react-konva";
import type Konva from "konva";
import type { BadgeElement as BadgeElementType } from "@/lib/store/types";

interface BadgeElementProps {
  element: BadgeElementType;
  isSelected: boolean;
  onClick: (e: Konva.KonvaEventObject<MouseEvent>) => void;
  onDragMove?: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onTransformEnd: (e: Konva.KonvaEventObject<Event>) => void;
}

export function BadgeElement({
  element,
  isSelected,
  onClick,
  onDragMove,
  onDragEnd,
  onTransformEnd,
}: BadgeElementProps) {
  const groupRef = useRef<Konva.Group>(null);
  const textRef = useRef<Konva.Text>(null);

  // Calculate badge dimensions based on text
  const dimensions = useMemo(() => {
    // Approximate text width (more accurate after render)
    const charWidth = element.fontSize * 0.6;
    const textWidth = element.text.length * charWidth;
    const textHeight = element.fontSize;

    return {
      width: textWidth + element.paddingX * 2,
      height: textHeight + element.paddingY * 2,
      textWidth,
      textHeight,
    };
  }, [element.text, element.fontSize, element.paddingX, element.paddingY]);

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
      name={element.id}
    >
      {/* Background rect */}
      <Rect
        width={dimensions.width}
        height={dimensions.height}
        fill={element.backgroundColor}
        cornerRadius={element.cornerRadius}
        stroke={element.borderWidth > 0 ? element.borderColor : undefined}
        strokeWidth={element.borderWidth}
        // Offset to center the group around the origin
        offsetX={dimensions.width / 2}
        offsetY={dimensions.height / 2}
      />
      {/* Text centered in the badge */}
      <Text
        ref={textRef}
        text={element.text}
        fontFamily={element.fontFamily}
        fontSize={element.fontSize}
        fontStyle={element.fontWeight >= 600 ? "bold" : "normal"}
        fill={element.textColor}
        width={dimensions.width}
        height={dimensions.height}
        align="center"
        verticalAlign="middle"
        offsetX={dimensions.width / 2}
        offsetY={dimensions.height / 2}
      />
    </Group>
  );
}
