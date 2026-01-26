"use client";

import { forwardRef, useEffect, useMemo } from "react";
import { Transformer } from "react-konva";
import type Konva from "konva";
import { useEditorStore } from "@/lib/store/editor-store";

interface TransformHandlerProps {
  selectedElementIds: string[];
}

export const TransformHandler = forwardRef<Konva.Transformer, TransformHandlerProps>(
  function TransformHandler({ selectedElementIds }, ref) {
    const elements = useEditorStore((state) => state.elements);

    // Determine if we should lock aspect ratio (only for single image selection)
    const shouldLockRatio = useMemo(() => {
      if (selectedElementIds.length !== 1) return false;
      const element = elements.find((el) => el.id === selectedElementIds[0]);
      return element?.type === "image";
    }, [selectedElementIds, elements]);

    useEffect(() => {
      const transformer = (ref as React.RefObject<Konva.Transformer>)?.current;
      if (!transformer) return;

      const stage = transformer.getStage();
      if (!stage) return;

      // Find all selected nodes
      const nodes = selectedElementIds
        .map((id) => stage.findOne(`[name=${id}]`))
        .filter(Boolean) as Konva.Node[];

      transformer.nodes(nodes);
      transformer.getLayer()?.batchDraw();
    }, [selectedElementIds, ref]);

    if (selectedElementIds.length === 0) {
      return null;
    }

    // Only show corner anchors for images to enforce aspect ratio
    const enabledAnchors = shouldLockRatio
      ? ["top-left", "top-right", "bottom-left", "bottom-right"]
      : [
          "top-left",
          "top-right",
          "bottom-left",
          "bottom-right",
          "middle-left",
          "middle-right",
          "top-center",
          "bottom-center",
        ];

    return (
      <Transformer
        ref={ref}
        boundBoxFunc={(oldBox, newBox) => {
          // Limit minimum size
          if (newBox.width < 5 || newBox.height < 5) {
            return oldBox;
          }
          return newBox;
        }}
        anchorSize={8}
        anchorCornerRadius={2}
        anchorStroke="#0066ff"
        anchorFill="#ffffff"
        borderStroke="#0066ff"
        borderStrokeWidth={1}
        rotateAnchorOffset={25}
        enabledAnchors={enabledAnchors}
        keepRatio={shouldLockRatio}
        rotateEnabled={true}
        padding={2}
      />
    );
  }
);
