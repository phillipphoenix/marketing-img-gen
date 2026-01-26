"use client";

import { useEffect, useCallback } from "react";
import { useEditorStore } from "@/lib/store/editor-store";

export function useKeyboardShortcuts() {
  const removeSelectedElements = useEditorStore((state) => state.removeSelectedElements);
  const selectedElementIds = useEditorStore((state) => state.selectedElementIds);
  const elements = useEditorStore((state) => state.elements);
  const duplicateElement = useEditorStore((state) => state.duplicateElement);
  const moveElement = useEditorStore((state) => state.moveElement);
  const selectAll = useEditorStore((state) => state.selectAll);
  const undo = useEditorStore((state) => state.undo);
  const redo = useEditorStore((state) => state.redo);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Don't handle shortcuts if user is typing in an input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const isMod = e.metaKey || e.ctrlKey;

      // Delete selected elements
      if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedElementIds.length > 0) {
          e.preventDefault();
          removeSelectedElements();
        }
      }

      // Duplicate (Cmd/Ctrl + D)
      if (isMod && e.key === "d") {
        if (selectedElementIds.length === 1) {
          e.preventDefault();
          duplicateElement(selectedElementIds[0]);
        }
      }

      // Select all (Cmd/Ctrl + A)
      if (isMod && e.key === "a") {
        e.preventDefault();
        selectAll();
      }

      // Undo (Cmd/Ctrl + Z)
      if (isMod && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      }

      // Redo (Cmd/Ctrl + Shift + Z or Cmd/Ctrl + Y)
      if ((isMod && e.shiftKey && e.key === "z") || (isMod && e.key === "y")) {
        e.preventDefault();
        redo();
      }

      // Arrow keys to move elements
      const moveAmount = e.shiftKey ? 10 : 1;
      if (selectedElementIds.length > 0) {
        switch (e.key) {
          case "ArrowUp":
            e.preventDefault();
            selectedElementIds.forEach((id) => moveElement(id, 0, -moveAmount));
            break;
          case "ArrowDown":
            e.preventDefault();
            selectedElementIds.forEach((id) => moveElement(id, 0, moveAmount));
            break;
          case "ArrowLeft":
            e.preventDefault();
            selectedElementIds.forEach((id) => moveElement(id, -moveAmount, 0));
            break;
          case "ArrowRight":
            e.preventDefault();
            selectedElementIds.forEach((id) => moveElement(id, moveAmount, 0));
            break;
        }
      }
    },
    [
      selectedElementIds,
      removeSelectedElements,
      duplicateElement,
      selectAll,
      moveElement,
      undo,
      redo,
    ]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
}
