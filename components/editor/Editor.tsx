"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import type Konva from "konva";
import type { ImageElement } from "@/lib/store/types";
import { Toolbar } from "@/components/toolbar/Toolbar";
import { Sidebar } from "@/components/sidebar/Sidebar";
import { ImageCropModal } from "@/components/modals/ImageCropModal";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";

// Dynamically import Canvas to avoid SSR issues with Konva
const Canvas = dynamic(
  () => import("./Canvas").then((mod) => mod.Canvas),
  { ssr: false }
);

export function Editor() {
  const stageRef = useRef<Konva.Stage>(null);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropElement, setCropElement] = useState<ImageElement | null>(null);

  // Enable keyboard shortcuts
  useKeyboardShortcuts();

  const handleCropImage = (element: ImageElement) => {
    setCropElement(element);
    setCropModalOpen(true);
  };

  const handleCropModalClose = (open: boolean) => {
    setCropModalOpen(open);
    if (!open) {
      setCropElement(null);
    }
  };

  return (
    <div className="h-screen flex flex-col">
      <Toolbar stageRef={stageRef} />

      <div className="flex-1 flex overflow-hidden">
        <Canvas stageRef={stageRef} />
        <Sidebar onCropImage={handleCropImage} />
      </div>

      <ImageCropModal
        element={cropElement}
        open={cropModalOpen}
        onOpenChange={handleCropModalClose}
      />
    </div>
  );
}
