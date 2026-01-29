import type Konva from "konva";
import { saveAs } from "file-saver";
import type { ExportOptions } from "@/lib/store/types";

export async function exportCanvas(
  stage: Konva.Stage,
  options: ExportOptions,
  filename: string = "marketing-imgen"
): Promise<void> {
  const { format, quality, scale } = options;
  const mimeType = format === "png" ? "image/png" : "image/jpeg";

  // Hide UI layer (transformer, guides) during export - it's the last layer
  const layers = stage.getLayers();
  const uiLayer = layers[layers.length - 1];
  const wasVisible = uiLayer?.visible();
  uiLayer?.visible(false);

  // Save current stage scale and reset to 1 for export
  // (stage may be scaled down to fit in viewport)
  const originalScaleX = stage.scaleX();
  const originalScaleY = stage.scaleY();
  stage.scaleX(1);
  stage.scaleY(1);

  // Get the data URL with the specified scale for higher resolution
  const dataURL = stage.toDataURL({
    mimeType,
    quality: format === "jpeg" ? quality : undefined,
    pixelRatio: scale,
  });

  // Restore original stage scale
  stage.scaleX(originalScaleX);
  stage.scaleY(originalScaleY);

  // Restore UI layer visibility
  uiLayer?.visible(wasVisible ?? true);

  // Convert data URL to blob
  const response = await fetch(dataURL);
  const blob = await response.blob();

  // Generate filename with extension
  const extension = format === "png" ? "png" : "jpg";
  const fullFilename = `${filename}.${extension}`;

  // Download the file
  saveAs(blob, fullFilename);
}

export function getCanvasDataURL(
  stage: Konva.Stage,
  format: "png" | "jpeg" = "png",
  quality: number = 0.92,
  scale: number = 1
): string {
  const mimeType = format === "png" ? "image/png" : "image/jpeg";

  // Hide UI layer during export
  const layers = stage.getLayers();
  const uiLayer = layers[layers.length - 1];
  const wasVisible = uiLayer?.visible();
  uiLayer?.visible(false);

  // Save current stage scale and reset to 1 for export
  const originalScaleX = stage.scaleX();
  const originalScaleY = stage.scaleY();
  stage.scaleX(1);
  stage.scaleY(1);

  const dataURL = stage.toDataURL({
    mimeType,
    quality: format === "jpeg" ? quality : undefined,
    pixelRatio: scale,
  });

  // Restore original stage scale
  stage.scaleX(originalScaleX);
  stage.scaleY(originalScaleY);

  // Restore UI layer visibility
  uiLayer?.visible(wasVisible ?? true);

  return dataURL;
}

export async function copyCanvasToClipboard(stage: Konva.Stage): Promise<void> {
  // Hide UI layer during export
  const layers = stage.getLayers();
  const uiLayer = layers[layers.length - 1];
  const wasVisible = uiLayer?.visible();
  uiLayer?.visible(false);

  // Save current stage scale and reset to 1 for export
  const originalScaleX = stage.scaleX();
  const originalScaleY = stage.scaleY();
  stage.scaleX(1);
  stage.scaleY(1);

  const dataURL = stage.toDataURL({
    mimeType: "image/png",
    pixelRatio: 2,
  });

  // Restore original stage scale
  stage.scaleX(originalScaleX);
  stage.scaleY(originalScaleY);

  // Restore UI layer visibility
  uiLayer?.visible(wasVisible ?? true);

  const response = await fetch(dataURL);
  const blob = await response.blob();

  try {
    await navigator.clipboard.write([
      new ClipboardItem({
        "image/png": blob,
      }),
    ]);
  } catch (error) {
    console.error("Failed to copy to clipboard:", error);
    throw error;
  }
}
