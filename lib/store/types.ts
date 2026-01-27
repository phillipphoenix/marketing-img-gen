// Canvas element types
export type GradientDirection =
  | "to-top"
  | "to-top-right"
  | "to-right"
  | "to-bottom-right"
  | "to-bottom"
  | "to-bottom-left"
  | "to-left"
  | "to-top-left";

export interface Gradient {
  from: string;
  to: string;
  direction: GradientDirection;
}

export interface CanvasBackground {
  type: "solid" | "gradient";
  color: string;
  gradient: Gradient;
  cornerRadius: number;
}

export interface CanvasSize {
  width: number;
  height: number;
  presetName: string;
}

// Base element properties shared by all elements
export interface BaseElement {
  id: string;
  x: number;
  y: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
  locked: boolean;
}

// Image element with optional crop and 3D rotation
export interface CropData {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ImageElement extends BaseElement {
  type: "image";
  src: string;
  originalSrc: string;
  width: number;
  height: number;
  cornerRadius: number | [number, number, number, number];
  crop?: CropData;
  // 3D rotation properties
  rotateX: number;
  rotateY: number;
  perspective: number;
}

// Text element with font properties
export type FontFamily = "Inter" | "Libre Baskerville" | "JetBrains Mono";
export type FontWeight = 400 | 500 | 600 | 700;
export type TextAlign = "left" | "center" | "right";

export interface TextElement extends BaseElement {
  type: "text";
  text: string;
  fontFamily: FontFamily;
  fontSize: number;
  fontWeight: FontWeight;
  fill: string;
  textAlign: TextAlign;
  lineHeight: number;
  letterSpacing: number;
  width?: number;
}

// Badge content type
export type BadgeContentType = "text" | "icon" | "icon-text";

// Badge element (rect + text/icon)
export interface BadgeElement extends BaseElement {
  type: "badge";
  text: string;
  fontFamily: FontFamily;
  fontSize: number;
  fontWeight: FontWeight;
  textColor: string;
  backgroundColor: string;
  paddingX: number;
  paddingY: number;
  cornerRadius: number | [number, number, number, number];
  borderWidth: number;
  borderColor: string;
  // Icon support
  contentType: BadgeContentType;
  iconName?: string;
  iconSize?: number;
  iconPosition?: "left" | "right";
  iconGap?: number;
}

// Icon element
export interface IconElement extends BaseElement {
  type: "icon";
  iconName: string;
  size: number;
  color: string;
  strokeWidth: number;
}

// Union type for all canvas elements
export type CanvasElement = ImageElement | TextElement | BadgeElement | IconElement;

// Export options
export type ExportFormat = "png" | "jpeg";

export interface ExportOptions {
  format: ExportFormat;
  quality: number; // 0.0 - 1.0 for JPEG
  scale: number; // 1x, 2x, 3x
}

// Alignment options
export type HorizontalAlignment = "left" | "center" | "right";
export type VerticalAlignment = "top" | "middle" | "bottom";

// Position grid (9-point)
export type PositionAnchor =
  | "top-left"
  | "top-center"
  | "top-right"
  | "middle-left"
  | "middle-center"
  | "middle-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";
