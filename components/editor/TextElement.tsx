"use client";

import { useRef, useEffect, useCallback } from "react";
import { Text, Group } from "react-konva";
import type Konva from "konva";
import type { TextElement as TextElementType } from "@/lib/store/types";
import { useEditorStore } from "@/lib/store/editor-store";

interface TextElementProps {
  element: TextElementType;
  isSelected: boolean;
  onClick: (e: Konva.KonvaEventObject<MouseEvent>) => void;
  onDragMove?: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onTransformEnd: (e: Konva.KonvaEventObject<Event>) => void;
}

export function TextElement({
  element,
  isSelected,
  onClick,
  onDragMove,
  onDragEnd,
  onTransformEnd,
}: TextElementProps) {
  const textRef = useRef<Konva.Text>(null);
  const updateTextContent = useEditorStore((state) => state.updateTextContent);
  const updateElement = useEditorStore((state) => state.updateElement);

  // Handle double-click to edit text
  const handleDblClick = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      const textNode = textRef.current;
      if (!textNode) return;

      // Get stage and text position
      const stage = textNode.getStage();
      if (!stage) return;

      const textPosition = textNode.getAbsolutePosition();
      const stageBox = stage.container().getBoundingClientRect();
      const scale = stage.scaleX();

      // Create textarea for editing
      const textarea = document.createElement("textarea");
      document.body.appendChild(textarea);

      textarea.value = element.text;
      textarea.style.position = "absolute";
      textarea.style.top = `${stageBox.top + textPosition.y * scale}px`;
      textarea.style.left = `${stageBox.left + textPosition.x * scale}px`;
      textarea.style.width = `${(element.width || textNode.width()) * scale}px`;
      textarea.style.height = `${textNode.height() * scale + 20}px`;
      textarea.style.fontSize = `${element.fontSize * scale}px`;
      textarea.style.fontFamily = element.fontFamily;
      textarea.style.fontWeight = String(element.fontWeight);
      textarea.style.border = "none";
      textarea.style.padding = "0px";
      textarea.style.margin = "0px";
      textarea.style.overflow = "hidden";
      textarea.style.background = "transparent";
      textarea.style.outline = "2px solid #0066ff";
      textarea.style.outlineOffset = "2px";
      textarea.style.resize = "none";
      textarea.style.lineHeight = String(element.lineHeight);
      textarea.style.letterSpacing = `${element.letterSpacing}px`;
      textarea.style.textAlign = element.textAlign;
      textarea.style.color = element.fill;
      textarea.style.transformOrigin = "left top";
      textarea.style.zIndex = "9999";

      textarea.focus();
      textarea.select();

      // Hide the konva text during editing
      textNode.hide();
      stage.draw();

      const removeTextarea = () => {
        textarea.parentNode?.removeChild(textarea);
        textNode.show();
        stage.draw();
      };

      const handleOutsideClick = (evt: MouseEvent) => {
        if (evt.target !== textarea) {
          updateTextContent(element.id, textarea.value);
          removeTextarea();
          window.removeEventListener("click", handleOutsideClick);
        }
      };

      textarea.addEventListener("keydown", (evt) => {
        // Enter without shift = save
        if (evt.key === "Enter" && !evt.shiftKey) {
          evt.preventDefault();
          updateTextContent(element.id, textarea.value);
          removeTextarea();
          window.removeEventListener("click", handleOutsideClick);
        }
        // Escape = cancel
        if (evt.key === "Escape") {
          removeTextarea();
          window.removeEventListener("click", handleOutsideClick);
        }
      });

      // Listen for clicks outside
      setTimeout(() => {
        window.addEventListener("click", handleOutsideClick);
      }, 100);
    },
    [element, updateTextContent]
  );

  // Update element width after text changes
  useEffect(() => {
    if (textRef.current && !element.width) {
      const width = textRef.current.width();
      if (width > 0) {
        updateElement(element.id, { width });
      }
    }
  }, [element.text, element.id, element.width, updateElement]);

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
      onDblClick={handleDblClick}
      onDragMove={onDragMove}
      onDragEnd={onDragEnd}
      onTransformEnd={onTransformEnd}
    >
      <Text
        ref={textRef}
        text={element.text}
        fontFamily={element.fontFamily}
        fontSize={element.fontSize}
        fontStyle={element.fontWeight >= 600 ? "bold" : "normal"}
        fill={element.fill}
        align={element.textAlign}
        width={element.width}
        lineHeight={element.lineHeight}
        letterSpacing={element.letterSpacing}
        name={element.id}
      />
    </Group>
  );
}
