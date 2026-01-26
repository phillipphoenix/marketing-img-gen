"use client";

import { useState, useCallback, useEffect } from "react";
import Cropper from "react-easy-crop";
import type { Point, Area } from "react-easy-crop";
import { useEditorStore } from "@/lib/store/editor-store";
import type { ImageElement, CropData } from "@/lib/store/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SliderWithInput } from "@/components/ui/slider-with-input";

type CropMode = "interactive" | "per-side";

interface DirectionalCrop {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

interface ImageCropModalProps {
  element: ImageElement | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ImageCropModal({
  element,
  open,
  onOpenChange,
}: ImageCropModalProps) {
  const [cropMode, setCropMode] = useState<CropMode>("interactive");
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [directionalCrop, setDirectionalCrop] = useState<DirectionalCrop>({
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  });
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });

  const updateElement = useEditorStore((state) => state.updateElement);
  const setCropData = useEditorStore((state) => state.setCrop);

  // Load image dimensions when element changes
  useEffect(() => {
    if (element?.originalSrc) {
      const img = new Image();
      img.onload = () => {
        setImageSize({ width: img.naturalWidth, height: img.naturalHeight });
      };
      img.src = element.originalSrc;
    }
  }, [element?.originalSrc]);

  const onCropComplete = useCallback(
    (croppedArea: Area, croppedAreaPixels: Area) => {
      setCroppedAreaPixels(croppedAreaPixels);
    },
    []
  );

  const handleDirectionalCropChange = (
    side: keyof DirectionalCrop,
    value: number
  ) => {
    setDirectionalCrop((prev) => ({ ...prev, [side]: value }));
  };

  const handleApplyCrop = useCallback(async () => {
    if (!element) return;

    // Calculate crop area based on mode
    let cropArea: Area;

    if (cropMode === "interactive") {
      if (!croppedAreaPixels) return;
      cropArea = croppedAreaPixels;
    } else {
      // Per-side mode: calculate from directional values
      const { top, right, bottom, left } = directionalCrop;
      cropArea = {
        x: left,
        y: top,
        width: imageSize.width - left - right,
        height: imageSize.height - top - bottom,
      };

      // Validate crop area
      if (cropArea.width <= 0 || cropArea.height <= 0) {
        console.error("Invalid crop area: width and height must be positive");
        return;
      }
    }

    try {
      // Load the original image
      const image = new Image();
      image.crossOrigin = "anonymous";

      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = reject;
        image.src = element.originalSrc;
      });

      // Create a canvas for the cropped image
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      canvas.width = cropArea.width;
      canvas.height = cropArea.height;

      // Draw the cropped portion
      ctx.drawImage(
        image,
        cropArea.x,
        cropArea.y,
        cropArea.width,
        cropArea.height,
        0,
        0,
        cropArea.width,
        cropArea.height
      );

      // Get the cropped image as data URL
      const croppedImageUrl = canvas.toDataURL("image/png");

      // Update the element with the cropped image
      const cropData: CropData = {
        x: cropArea.x,
        y: cropArea.y,
        width: cropArea.width,
        height: cropArea.height,
      };

      // Update element with new cropped source and dimensions
      updateElement(element.id, {
        src: croppedImageUrl,
        width: cropArea.width,
        height: cropArea.height,
      });

      setCropData(element.id, cropData);

      // Reset and close
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setDirectionalCrop({ top: 0, right: 0, bottom: 0, left: 0 });
      onOpenChange(false);
    } catch (error) {
      console.error("Error cropping image:", error);
    }
  }, [element, cropMode, croppedAreaPixels, directionalCrop, imageSize, updateElement, setCropData, onOpenChange]);

  const handleReset = () => {
    if (!element) return;

    // Reset to original image
    updateElement(element.id, {
      src: element.originalSrc,
    });
    setCropData(element.id, undefined);

    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setDirectionalCrop({ top: 0, right: 0, bottom: 0, left: 0 });
  };

  const handleClose = () => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setDirectionalCrop({ top: 0, right: 0, bottom: 0, left: 0 });
    onOpenChange(false);
  };

  const handleModeChange = (v: string[]) => {
    if (v[0]) {
      setCropMode(v[0] as CropMode);
    }
  };

  // Calculate remaining size for per-side mode preview
  const remainingWidth = Math.max(0, imageSize.width - directionalCrop.left - directionalCrop.right);
  const remainingHeight = Math.max(0, imageSize.height - directionalCrop.top - directionalCrop.bottom);

  if (!element) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Crop Image</DialogTitle>
          <DialogDescription>
            {cropMode === "interactive"
              ? "Drag to reposition, scroll or use the slider to zoom"
              : "Specify how many pixels to crop from each edge"}
          </DialogDescription>
        </DialogHeader>

        {/* Mode Toggle */}
        <div className="flex items-center gap-4">
          <Label>Mode</Label>
          <ToggleGroup value={[cropMode]} onValueChange={handleModeChange}>
            <ToggleGroupItem value="interactive" className="text-sm">
              Interactive
            </ToggleGroupItem>
            <ToggleGroupItem value="per-side" className="text-sm">
              Per-Side
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        {cropMode === "interactive" ? (
          <>
            <div className="relative h-96 bg-muted rounded-lg overflow-hidden">
              <Cropper
                image={element.originalSrc}
                crop={crop}
                zoom={zoom}
                aspect={undefined}
                onCropChange={setCrop}
                onCropComplete={onCropComplete}
                onZoomChange={setZoom}
                showGrid={true}
                style={{
                  containerStyle: {
                    borderRadius: "0.5rem",
                  },
                }}
              />
            </div>

            <div className="flex items-center gap-4">
              <Label className="w-16">Zoom</Label>
              <Slider
                value={[zoom]}
                onValueChange={(v) => setZoom(typeof v === "number" ? v : v[0])}
                min={1}
                max={3}
                step={0.1}
                className="flex-1"
              />
              <span className="w-16 text-sm text-muted-foreground text-right">
                {zoom.toFixed(1)}x
              </span>
            </div>
          </>
        ) : (
          <>
            {/* Per-Side Crop Preview */}
            <div className="relative h-64 bg-muted rounded-lg overflow-hidden flex items-center justify-center">
              <div className="relative">
                {/* Original image with overlay showing crop areas */}
                <img
                  src={element.originalSrc}
                  alt="Preview"
                  className="max-h-56 max-w-full object-contain"
                  style={{
                    clipPath: `inset(${(directionalCrop.top / imageSize.height) * 100}% ${(directionalCrop.right / imageSize.width) * 100}% ${(directionalCrop.bottom / imageSize.height) * 100}% ${(directionalCrop.left / imageSize.width) * 100}%)`,
                  }}
                />
              </div>
            </div>

            {/* Per-Side Controls */}
            <div className="grid grid-cols-2 gap-4">
              <SliderWithInput
                label="Top"
                value={directionalCrop.top}
                onChange={(v) => handleDirectionalCropChange("top", v)}
                min={0}
                max={Math.max(0, imageSize.height - directionalCrop.bottom - 1)}
                step={1}
                unit="px"
                liveInput
              />
              <SliderWithInput
                label="Bottom"
                value={directionalCrop.bottom}
                onChange={(v) => handleDirectionalCropChange("bottom", v)}
                min={0}
                max={Math.max(0, imageSize.height - directionalCrop.top - 1)}
                step={1}
                unit="px"
                liveInput
              />
              <SliderWithInput
                label="Left"
                value={directionalCrop.left}
                onChange={(v) => handleDirectionalCropChange("left", v)}
                min={0}
                max={Math.max(0, imageSize.width - directionalCrop.right - 1)}
                step={1}
                unit="px"
                liveInput
              />
              <SliderWithInput
                label="Right"
                value={directionalCrop.right}
                onChange={(v) => handleDirectionalCropChange("right", v)}
                min={0}
                max={Math.max(0, imageSize.width - directionalCrop.left - 1)}
                step={1}
                unit="px"
                liveInput
              />
            </div>

            {/* Size Info */}
            <div className="text-sm text-muted-foreground">
              Original: {imageSize.width} x {imageSize.height}px | Result:{" "}
              {remainingWidth} x {remainingHeight}px
            </div>
          </>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={handleReset}>
            Reset
          </Button>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleApplyCrop}>Apply Crop</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
