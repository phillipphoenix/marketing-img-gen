"use client";

import { useRef, useCallback, useEffect, useState } from "react";
import { Stage, Layer } from "react-konva";
import type Konva from "konva";
import { useEditorStore } from "@/lib/store/editor-store";
import { CanvasBackground } from "./CanvasBackground";
import { ImageElement } from "./ImageElement";
import { TextElement } from "./TextElement";
import { BadgeElement } from "./BadgeElement";
import { TransformHandler } from "./TransformHandler";
import { SnapGuides } from "./SnapGuides";
import type { ImageElement as ImageElementType, TextElement as TextElementType, BadgeElement as BadgeElementType } from "@/lib/store/types";

const SNAP_THRESHOLD = 8;

interface CanvasProps {
  stageRef: React.RefObject<Konva.Stage | null>;
}

export function Canvas({ stageRef }: CanvasProps) {
  const canvas = useEditorStore((state) => state.canvas);
  const elements = useEditorStore((state) => state.elements);
  const selectedElementIds = useEditorStore((state) => state.selectedElementIds);
  const selectElement = useEditorStore((state) => state.selectElement);
  const clearSelection = useEditorStore((state) => state.clearSelection);
  const updateElement = useEditorStore((state) => state.updateElement);
  const snapToCenter = useEditorStore((state) => state.snapToCenter);

  const transformerRef = useRef<Konva.Transformer>(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const [showVerticalGuide, setShowVerticalGuide] = useState(false);
  const [showHorizontalGuide, setShowHorizontalGuide] = useState(false);

  // Calculate scale to fit canvas in viewport
  const scale = Math.min(
    containerSize.width > 0 ? (containerSize.width - 48) / canvas.width : 1,
    containerSize.height > 0 ? (containerSize.height - 48) / canvas.height : 1,
    1
  );

  // Update container size on mount and resize
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setContainerSize({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Handle stage click (deselect when clicking empty area)
  const handleStageClick = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      // If clicked on empty area (stage), clear selection
      if (e.target === e.target.getStage()) {
        clearSelection();
      }
    },
    [clearSelection]
  );

  // Handle element selection
  const handleElementClick = useCallback(
    (id: string, e: Konva.KonvaEventObject<MouseEvent>) => {
      e.cancelBubble = true;
      const addToSelection = e.evt.shiftKey || e.evt.metaKey;
      selectElement(id, addToSelection);
    },
    [selectElement]
  );

  // Helper to get element dimensions
  const getElementDimensions = useCallback((element: ImageElementType | TextElementType | BadgeElementType) => {
    if (element.type === "image") {
      return {
        width: element.width * element.scaleX,
        height: element.height * element.scaleY,
      };
    } else if (element.type === "text") {
      // Approximate text dimensions
      const width = element.width || element.text.length * element.fontSize * 0.6;
      const height = element.fontSize * element.lineHeight;
      return { width: width * element.scaleX, height: height * element.scaleY };
    } else if (element.type === "badge") {
      const charWidth = element.fontSize * 0.6;
      const width = element.text.length * charWidth + element.paddingX * 2;
      const height = element.fontSize + element.paddingY * 2;
      return { width: width * element.scaleX, height: height * element.scaleY };
    }
    return { width: 0, height: 0 };
  }, []);

  // Handle element drag move (for snapping)
  const handleDragMove = useCallback(
    (id: string, e: Konva.KonvaEventObject<DragEvent>) => {
      if (!snapToCenter) {
        setShowVerticalGuide(false);
        setShowHorizontalGuide(false);
        return;
      }

      const node = e.target;
      const element = elements.find((el) => el.id === id);
      if (!element) return;

      const { width: elementWidth, height: elementHeight } = getElementDimensions(element);

      // Calculate element center based on element type
      // For badges and text, they're centered at their position
      // For images, position is top-left
      let elementCenterX: number;
      let elementCenterY: number;

      if (element.type === "image") {
        elementCenterX = node.x() + elementWidth / 2;
        elementCenterY = node.y() + elementHeight / 2;
      } else {
        // Badges and text are centered at their position
        elementCenterX = node.x();
        elementCenterY = node.y();
      }

      const canvasCenterX = canvas.width / 2;
      const canvasCenterY = canvas.height / 2;

      let snappedX = node.x();
      let snappedY = node.y();
      let snapV = false;
      let snapH = false;

      // Snap to vertical center
      if (Math.abs(elementCenterX - canvasCenterX) < SNAP_THRESHOLD) {
        if (element.type === "image") {
          snappedX = canvasCenterX - elementWidth / 2;
        } else {
          snappedX = canvasCenterX;
        }
        snapV = true;
      }

      // Snap to horizontal center
      if (Math.abs(elementCenterY - canvasCenterY) < SNAP_THRESHOLD) {
        if (element.type === "image") {
          snappedY = canvasCenterY - elementHeight / 2;
        } else {
          snappedY = canvasCenterY;
        }
        snapH = true;
      }

      // Apply snapping
      node.x(snappedX);
      node.y(snappedY);

      setShowVerticalGuide(snapV);
      setShowHorizontalGuide(snapH);
    },
    [snapToCenter, elements, canvas.width, canvas.height, getElementDimensions]
  );

  // Handle element drag end
  const handleDragEnd = useCallback(
    (id: string, e: Konva.KonvaEventObject<DragEvent>) => {
      updateElement(id, {
        x: e.target.x(),
        y: e.target.y(),
      });
      // Hide guides when drag ends
      setShowVerticalGuide(false);
      setShowHorizontalGuide(false);
    },
    [updateElement]
  );

  // Handle transform end
  const handleTransformEnd = useCallback(
    (id: string, e: Konva.KonvaEventObject<Event>) => {
      const node = e.target;
      const scaleX = node.scaleX();
      const scaleY = node.scaleY();

      // Reset scale and apply to width/height for images
      const element = elements.find((el) => el.id === id);
      if (element?.type === "image") {
        node.scaleX(1);
        node.scaleY(1);
        updateElement(id, {
          x: node.x(),
          y: node.y(),
          width: Math.max(5, node.width() * scaleX),
          height: Math.max(5, node.height() * scaleY),
          rotation: node.rotation(),
        });
      } else {
        updateElement(id, {
          x: node.x(),
          y: node.y(),
          scaleX,
          scaleY,
          rotation: node.rotation(),
        });
      }
    },
    [elements, updateElement]
  );

  return (
    <div
      ref={containerRef}
      className="flex-1 flex items-center justify-center bg-muted/30 overflow-hidden"
    >
      <div
        style={{
          width: canvas.width * scale,
          height: canvas.height * scale,
          boxShadow: "0 4px 24px rgba(0, 0, 0, 0.15)",
        }}
      >
        <Stage
          ref={stageRef}
          width={canvas.width}
          height={canvas.height}
          scaleX={scale}
          scaleY={scale}
          onClick={handleStageClick}
        >
          {/* Background layer */}
          <Layer>
            <CanvasBackground />
          </Layer>
          {/* Elements layer with clipping to hide overflow */}
          <Layer
            clipX={0}
            clipY={0}
            clipWidth={canvas.width}
            clipHeight={canvas.height}
          >
            {elements.map((element) => {
              const isSelected = selectedElementIds.includes(element.id);

              switch (element.type) {
                case "image":
                  return (
                    <ImageElement
                      key={element.id}
                      element={element}
                      isSelected={isSelected}
                      onClick={(e) => handleElementClick(element.id, e)}
                      onDragMove={(e) => handleDragMove(element.id, e)}
                      onDragEnd={(e) => handleDragEnd(element.id, e)}
                      onTransformEnd={(e) => handleTransformEnd(element.id, e)}
                    />
                  );
                case "text":
                  return (
                    <TextElement
                      key={element.id}
                      element={element}
                      isSelected={isSelected}
                      onClick={(e) => handleElementClick(element.id, e)}
                      onDragMove={(e) => handleDragMove(element.id, e)}
                      onDragEnd={(e) => handleDragEnd(element.id, e)}
                      onTransformEnd={(e) => handleTransformEnd(element.id, e)}
                    />
                  );
                case "badge":
                  return (
                    <BadgeElement
                      key={element.id}
                      element={element}
                      isSelected={isSelected}
                      onClick={(e) => handleElementClick(element.id, e)}
                      onDragMove={(e) => handleDragMove(element.id, e)}
                      onDragEnd={(e) => handleDragEnd(element.id, e)}
                      onTransformEnd={(e) => handleTransformEnd(element.id, e)}
                    />
                  );
                default:
                  return null;
              }
            })}
          </Layer>
          {/* UI layer for transformer and guides (no clipping so handles are visible) */}
          <Layer>
            <SnapGuides
              showVertical={showVerticalGuide}
              showHorizontal={showHorizontalGuide}
            />
            <TransformHandler
              ref={transformerRef}
              selectedElementIds={selectedElementIds}
            />
          </Layer>
        </Stage>
      </div>
    </div>
  );
}
