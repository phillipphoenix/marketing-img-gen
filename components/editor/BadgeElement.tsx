"use client";

import { useRef, useMemo } from "react";
import { Group, Rect, Text, Path, Circle, Line } from "react-konva";
import type Konva from "konva";
import type { BadgeElement as BadgeElementType } from "@/lib/store/types";
import { getIconNodeData, type IconNodeElement } from "@/lib/icons/icon-data";

interface BadgeElementProps {
  element: BadgeElementType;
  isSelected: boolean;
  onClick: (e: Konva.KonvaEventObject<MouseEvent>) => void;
  onDragMove?: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onTransformEnd: (e: Konva.KonvaEventObject<Event>) => void;
}

const VIEWBOX_SIZE = 24;

// Render a single SVG element as Konva primitive
function renderIconNode(
  node: IconNodeElement,
  index: number,
  color: string,
  strokeWidth: number,
  scale: number,
  offsetX: number,
  offsetY: number
): React.ReactNode {
  const [tag, attrs] = node;

  switch (tag) {
    case "path": {
      return (
        <Path
          key={index}
          data={attrs.d as string}
          stroke={color}
          strokeWidth={strokeWidth}
          scaleX={scale}
          scaleY={scale}
          x={offsetX}
          y={offsetY}
          lineCap="round"
          lineJoin="round"
        />
      );
    }
    case "circle": {
      const cx = (attrs.cx as number) * scale + offsetX;
      const cy = (attrs.cy as number) * scale + offsetY;
      const r = (attrs.r as number) * scale;
      return (
        <Circle
          key={index}
          x={cx}
          y={cy}
          radius={r}
          stroke={color}
          strokeWidth={strokeWidth}
          lineCap="round"
          lineJoin="round"
        />
      );
    }
    case "line": {
      const points = [
        (attrs.x1 as number) * scale + offsetX,
        (attrs.y1 as number) * scale + offsetY,
        (attrs.x2 as number) * scale + offsetX,
        (attrs.y2 as number) * scale + offsetY,
      ];
      return (
        <Line
          key={index}
          points={points}
          stroke={color}
          strokeWidth={strokeWidth}
          lineCap="round"
          lineJoin="round"
        />
      );
    }
    case "rect": {
      const x = (attrs.x as number) * scale + offsetX;
      const y = (attrs.y as number) * scale + offsetY;
      const width = (attrs.width as number) * scale;
      const height = (attrs.height as number) * scale;
      const rx = attrs.rx ? (attrs.rx as number) * scale : 0;
      return (
        <Rect
          key={`icon-rect-${index}`}
          x={x}
          y={y}
          width={width}
          height={height}
          cornerRadius={rx}
          stroke={color}
          strokeWidth={strokeWidth}
          lineCap="round"
          lineJoin="round"
        />
      );
    }
    case "polyline": {
      const pointsStr = attrs.points as string;
      const points = pointsStr.split(/[\s,]+/).map((p, i) => {
        const val = parseFloat(p) * scale;
        return i % 2 === 0 ? val + offsetX : val + offsetY;
      });
      return (
        <Line
          key={index}
          points={points}
          stroke={color}
          strokeWidth={strokeWidth}
          lineCap="round"
          lineJoin="round"
        />
      );
    }
    case "polygon": {
      const pointsStr = attrs.points as string;
      const points = pointsStr.split(/[\s,]+/).map((p, i) => {
        const val = parseFloat(p) * scale;
        return i % 2 === 0 ? val + offsetX : val + offsetY;
      });
      return (
        <Line
          key={index}
          points={points}
          stroke={color}
          strokeWidth={strokeWidth}
          closed
          lineCap="round"
          lineJoin="round"
        />
      );
    }
    default:
      return null;
  }
}

export function BadgeElement({
  element,
  onClick,
  onDragMove,
  onDragEnd,
  onTransformEnd,
}: BadgeElementProps) {
  const groupRef = useRef<Konva.Group>(null);
  const textRef = useRef<Konva.Text>(null);

  // Get icon node data if needed
  const iconNodes = useMemo(() => {
    if (element.contentType === "text" || !element.iconName) return null;
    return getIconNodeData(element.iconName);
  }, [element.contentType, element.iconName]);

  // Calculate badge dimensions based on content type
  const dimensions = useMemo(() => {
    const iconSize = element.iconSize || element.fontSize;
    const gap = element.iconGap || 6;
    const charWidth = element.fontSize * 0.6;
    const textWidth = element.text.length * charWidth;
    const textHeight = element.fontSize;

    let contentWidth = 0;
    let contentHeight = textHeight;

    switch (element.contentType) {
      case "icon":
        contentWidth = iconSize;
        contentHeight = iconSize;
        break;
      case "icon-text":
        contentWidth = iconSize + gap + textWidth;
        contentHeight = Math.max(iconSize, textHeight);
        break;
      case "text":
      default:
        contentWidth = textWidth;
        contentHeight = textHeight;
        break;
    }

    return {
      width: contentWidth + element.paddingX * 2,
      height: contentHeight + element.paddingY * 2,
      contentWidth,
      contentHeight,
      textWidth,
      textHeight,
      iconSize,
      gap,
    };
  }, [
    element.text,
    element.fontSize,
    element.paddingX,
    element.paddingY,
    element.contentType,
    element.iconSize,
    element.iconGap,
  ]);

  // Calculate icon and text positions
  const positions = useMemo(() => {
    const { width, height, iconSize, gap, textWidth, textHeight, contentHeight } = dimensions;
    const isIconLeft = element.iconPosition !== "right";

    // Center the content area
    const contentStartX = element.paddingX - width / 2;
    const contentCenterY = -height / 2 + element.paddingY + contentHeight / 2;

    let iconX = 0;
    let textX = 0;

    if (element.contentType === "icon") {
      iconX = contentStartX;
    } else if (element.contentType === "icon-text") {
      if (isIconLeft) {
        iconX = contentStartX;
        textX = contentStartX + iconSize + gap + textWidth / 2;
      } else {
        textX = contentStartX + textWidth / 2;
        iconX = contentStartX + textWidth + gap;
      }
    } else {
      textX = 0; // Centered
    }

    return {
      iconX,
      iconY: contentCenterY - iconSize / 2,
      textX,
      textY: contentCenterY - textHeight / 2,
    };
  }, [dimensions, element.contentType, element.iconPosition, element.paddingX]);

  // Icon rendering
  const iconScale = dimensions.iconSize / VIEWBOX_SIZE;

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
        offsetX={dimensions.width / 2}
        offsetY={dimensions.height / 2}
      />

      {/* Icon (for icon and icon-text content types) */}
      {(element.contentType === "icon" || element.contentType === "icon-text") &&
        iconNodes?.map((node, index) =>
          renderIconNode(
            node,
            index,
            element.textColor,
            1.5,
            iconScale,
            positions.iconX,
            positions.iconY
          )
        )}

      {/* Text (for text and icon-text content types) */}
      {(element.contentType === "text" || element.contentType === "icon-text") && (
        <Text
          ref={textRef}
          text={element.text}
          fontFamily={element.fontFamily}
          fontSize={element.fontSize}
          fontStyle={element.fontWeight >= 600 ? "bold" : "normal"}
          fill={element.textColor}
          width={element.contentType === "text" ? dimensions.width : undefined}
          height={element.contentType === "text" ? dimensions.height : undefined}
          align={element.contentType === "text" ? "center" : "left"}
          verticalAlign={element.contentType === "text" ? "middle" : undefined}
          x={element.contentType === "text" ? 0 : positions.textX - dimensions.textWidth / 2}
          y={element.contentType === "text" ? 0 : positions.textY}
          offsetX={element.contentType === "text" ? dimensions.width / 2 : 0}
          offsetY={element.contentType === "text" ? dimensions.height / 2 : 0}
        />
      )}
    </Group>
  );
}
