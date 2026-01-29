"use client";

import { useRef, useCallback, useEffect, useState } from "react";
import { Stage, Layer } from "react-konva";
import type Konva from "konva";
import { useEditorStore } from "@/lib/store/editor-store";
import { CanvasBackground } from "./CanvasBackground";
import { ImageElement } from "./ImageElement";
import { TextElement } from "./TextElement";
import { BadgeElement } from "./BadgeElement";
import { IconElement } from "./IconElement";
import { TransformHandler } from "./TransformHandler";
import { SnapGuides } from "./SnapGuides";
import { calculateSnappedPosition } from "@/lib/utils/snapping";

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

      const snapResult = calculateSnappedPosition(
        element,
        node,
        canvas.width,
        canvas.height
      );

      // Apply snapping
      node.x(snapResult.x);
      node.y(snapResult.y);

      setShowVerticalGuide(snapResult.snappedVertical);
      setShowHorizontalGuide(snapResult.snappedHorizontal);
    },
    [snapToCenter, elements, canvas.width, canvas.height]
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

      // Reset scale and apply to width/height for images and text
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
      } else if (element?.type === "text") {
        // For text, convert scale to width (text wraps instead of stretching)
        const currentWidth = element.width || 200;
        node.scaleX(1);
        node.scaleY(1);
        updateElement(id, {
          x: node.x(),
          y: node.y(),
          width: Math.max(50, currentWidth * scaleX),
          rotation: node.rotation(),
          scaleX: 1,
          scaleY: 1,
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
                case "icon":
                  return (
                    <IconElement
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
