"use client";

import { useMemo } from "react";
import { Group, Path, Circle, Line, Rect } from "react-konva";
import type Konva from "konva";
import type { IconElement as IconElementType } from "@/lib/store/types";
import { getIconNodeData, type IconNodeElement } from "@/lib/icons/icon-data";

interface IconElementProps {
  element: IconElementType;
  isSelected: boolean;
  onClick: (e: Konva.KonvaEventObject<MouseEvent>) => void;
  onDragMove?: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onTransformEnd: (e: Konva.KonvaEventObject<Event>) => void;
}

// Lucide icons use a 24x24 viewBox
const VIEWBOX_SIZE = 24;

// Render a single SVG element as Konva primitive
function renderIconNode(
  node: IconNodeElement,
  index: number,
  color: string,
  strokeWidth: number,
  scale: number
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
          lineCap="round"
          lineJoin="round"
        />
      );
    }
    case "circle": {
      const cx = (attrs.cx as number) * scale;
      const cy = (attrs.cy as number) * scale;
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
        (attrs.x1 as number) * scale,
        (attrs.y1 as number) * scale,
        (attrs.x2 as number) * scale,
        (attrs.y2 as number) * scale,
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
      const x = (attrs.x as number) * scale;
      const y = (attrs.y as number) * scale;
      const width = (attrs.width as number) * scale;
      const height = (attrs.height as number) * scale;
      const rx = attrs.rx ? (attrs.rx as number) * scale : 0;
      return (
        <Rect
          key={index}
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
      const points = pointsStr.split(/[\s,]+/).map((p) => parseFloat(p) * scale);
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
      const points = pointsStr.split(/[\s,]+/).map((p) => parseFloat(p) * scale);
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
    case "ellipse": {
      const cx = (attrs.cx as number) * scale;
      const cy = (attrs.cy as number) * scale;
      const rx = (attrs.rx as number) * scale;
      const ry = (attrs.ry as number) * scale;
      // Konva doesn't have native ellipse, use scaleX/scaleY on Circle
      const avgRadius = (rx + ry) / 2;
      return (
        <Circle
          key={index}
          x={cx}
          y={cy}
          radius={avgRadius}
          scaleX={rx / avgRadius}
          scaleY={ry / avgRadius}
          stroke={color}
          strokeWidth={strokeWidth}
          lineCap="round"
          lineJoin="round"
        />
      );
    }
    default:
      console.warn(`Unsupported SVG element: ${tag}`);
      return null;
  }
}

export function IconElement({
  element,
  onClick,
  onDragMove,
  onDragEnd,
  onTransformEnd,
}: IconElementProps) {
  // Get icon node data
  const iconNodes = useMemo(() => {
    return getIconNodeData(element.iconName);
  }, [element.iconName]);

  // Calculate scale from 24x24 viewBox to element size
  const scale = element.size / VIEWBOX_SIZE;

  // Offset to center the icon around origin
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
      // Offset to center the group
      offsetX={offset}
      offsetY={offset}
    >
      {/* Invisible rect for hit detection */}
      <Rect
        width={element.size}
        height={element.size}
        fill="transparent"
      />
      {/* Render icon nodes */}
      {iconNodes?.map((node, index) =>
        renderIconNode(
          node,
          index,
          element.color,
          element.strokeWidth,
          scale
        )
      )}
    </Group>
  );
}
