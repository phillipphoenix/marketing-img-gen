import type { PositionAnchor } from "@/lib/store/types";

export interface Dimensions {
  width: number;
  height: number;
}

export interface Position {
  x: number;
  y: number;
}

export function calculatePosition(
  canvasSize: Dimensions,
  elementSize: Dimensions,
  anchor: PositionAnchor,
  padding: number = 40
): Position {
  const { width: canvasWidth, height: canvasHeight } = canvasSize;
  const { width: elementWidth, height: elementHeight } = elementSize;

  const positions: Record<PositionAnchor, Position> = {
    "top-left": {
      x: padding,
      y: padding,
    },
    "top-center": {
      x: (canvasWidth - elementWidth) / 2,
      y: padding,
    },
    "top-right": {
      x: canvasWidth - elementWidth - padding,
      y: padding,
    },
    "middle-left": {
      x: padding,
      y: (canvasHeight - elementHeight) / 2,
    },
    "middle-center": {
      x: (canvasWidth - elementWidth) / 2,
      y: (canvasHeight - elementHeight) / 2,
    },
    "middle-right": {
      x: canvasWidth - elementWidth - padding,
      y: (canvasHeight - elementHeight) / 2,
    },
    "bottom-left": {
      x: padding,
      y: canvasHeight - elementHeight - padding,
    },
    "bottom-center": {
      x: (canvasWidth - elementWidth) / 2,
      y: canvasHeight - elementHeight - padding,
    },
    "bottom-right": {
      x: canvasWidth - elementWidth - padding,
      y: canvasHeight - elementHeight - padding,
    },
  };

  return positions[anchor];
}

export function centerInCanvas(
  canvasSize: Dimensions,
  elementSize: Dimensions
): Position {
  return {
    x: (canvasSize.width - elementSize.width) / 2,
    y: (canvasSize.height - elementSize.height) / 2,
  };
}

export function fitToCanvas(
  canvasSize: Dimensions,
  elementSize: Dimensions,
  maxRatio: number = 0.8
): Dimensions {
  const maxWidth = canvasSize.width * maxRatio;
  const maxHeight = canvasSize.height * maxRatio;
  const scale = Math.min(maxWidth / elementSize.width, maxHeight / elementSize.height, 1);

  return {
    width: elementSize.width * scale,
    height: elementSize.height * scale,
  };
}
