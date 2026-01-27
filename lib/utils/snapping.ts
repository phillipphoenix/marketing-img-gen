import type Konva from "konva";
import type {
  ImageElement,
  TextElement,
  BadgeElement,
  IconElement,
} from "@/lib/store/types";

export const SNAP_THRESHOLD = 8;

export type CanvasElement = ImageElement | TextElement | BadgeElement | IconElement;

export interface ElementDimensions {
  width: number;
  height: number;
}

export interface SnapResult {
  x: number;
  y: number;
  snappedVertical: boolean;
  snappedHorizontal: boolean;
}

/**
 * Get the dimensions of an element, accounting for scale
 */
export function getElementDimensions(element: CanvasElement): ElementDimensions {
  if (element.type === "image") {
    return {
      width: element.width * element.scaleX,
      height: element.height * element.scaleY,
    };
  }

  if (element.type === "text") {
    // Approximate text dimensions
    const width = element.width || element.text.length * element.fontSize * 0.6;
    const height = element.fontSize * element.lineHeight;
    return {
      width: width * element.scaleX,
      height: height * element.scaleY,
    };
  }

  if (element.type === "badge") {
    const charWidth = element.fontSize * 0.6;
    const width = element.text.length * charWidth + element.paddingX * 2;
    const height = element.fontSize + element.paddingY * 2;
    return {
      width: width * element.scaleX,
      height: height * element.scaleY,
    };
  }

  if (element.type === "icon") {
    return {
      width: element.size * element.scaleX,
      height: element.size * element.scaleY,
    };
  }

  return { width: 0, height: 0 };
}

/**
 * Check if an element type uses centered positioning
 * - Centered: position (x, y) is the visual center of the element
 * - Top-left: position (x, y) is the top-left corner
 */
export function isElementCentered(element: CanvasElement): boolean {
  // Badge and icon use offsetX/offsetY to center content around position
  return element.type === "badge" || element.type === "icon";
}

/**
 * Calculate the visual center of an element
 */
export function getElementCenter(
  element: CanvasElement,
  nodeX: number,
  nodeY: number
): { centerX: number; centerY: number } {
  const { width, height } = getElementDimensions(element);

  if (isElementCentered(element)) {
    // For centered elements, position IS the center
    return { centerX: nodeX, centerY: nodeY };
  }

  // For top-left positioned elements (image, text), calculate center
  return {
    centerX: nodeX + width / 2,
    centerY: nodeY + height / 2,
  };
}

/**
 * Calculate snapped position for an element
 */
export function calculateSnappedPosition(
  element: CanvasElement,
  node: Konva.Node,
  canvasWidth: number,
  canvasHeight: number,
  threshold: number = SNAP_THRESHOLD
): SnapResult {
  const { width, height } = getElementDimensions(element);
  const { centerX, centerY } = getElementCenter(element, node.x(), node.y());
  const canvasCenterX = canvasWidth / 2;
  const canvasCenterY = canvasHeight / 2;

  let snappedX = node.x();
  let snappedY = node.y();
  let snappedVertical = false;
  let snappedHorizontal = false;

  // Snap to vertical center (element's horizontal center aligns with canvas center)
  if (Math.abs(centerX - canvasCenterX) < threshold) {
    if (isElementCentered(element)) {
      snappedX = canvasCenterX;
    } else {
      snappedX = canvasCenterX - width / 2;
    }
    snappedVertical = true;
  }

  // Snap to horizontal center (element's vertical center aligns with canvas center)
  if (Math.abs(centerY - canvasCenterY) < threshold) {
    if (isElementCentered(element)) {
      snappedY = canvasCenterY;
    } else {
      snappedY = canvasCenterY - height / 2;
    }
    snappedHorizontal = true;
  }

  return {
    x: snappedX,
    y: snappedY,
    snappedVertical,
    snappedHorizontal,
  };
}
