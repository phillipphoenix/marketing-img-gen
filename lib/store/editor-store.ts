import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import type {
  CanvasElement,
  CanvasBackground,
  CanvasSize,
  ImageElement,
  TextElement,
  BadgeElement,
  IconElement,
  GradientDirection,
  PositionAnchor,
  HorizontalAlignment,
  VerticalAlignment,
  CropData,
} from "./types";
import { defaultPreset } from "./canvas-presets";

interface EditorState {
  // Canvas state
  canvas: CanvasSize;
  background: CanvasBackground;
  elements: CanvasElement[];
  selectedElementIds: string[];
  history: { elements: CanvasElement[]; background: CanvasBackground }[];
  historyIndex: number;

  // Position settings
  positionPadding: number;

  // Snap settings
  snapToCenter: boolean;

  // Canvas actions
  setCanvasSize: (width: number, height: number, presetName: string) => void;
  setBackgroundType: (type: "solid" | "gradient") => void;
  setBackgroundColor: (color: string) => void;
  setGradientFrom: (color: string) => void;
  setGradientTo: (color: string) => void;
  setGradientDirection: (direction: GradientDirection) => void;
  setCanvasCornerRadius: (radius: number) => void;

  // Element actions
  addElement: (element: CanvasElement) => void;
  updateElement: (id: string, updates: Partial<CanvasElement>) => void;
  removeElement: (id: string) => void;
  removeSelectedElements: () => void;
  duplicateElement: (id: string) => void;
  moveElement: (id: string, deltaX: number, deltaY: number) => void;
  reorderElement: (id: string, direction: "forward" | "backward" | "front" | "back") => void;

  // Selection actions
  selectElement: (id: string, addToSelection?: boolean) => void;
  deselectElement: (id: string) => void;
  clearSelection: () => void;
  selectAll: () => void;

  // Image-specific actions
  addImage: (src: string, width: number, height: number) => void;
  setCrop: (id: string, crop: CropData | undefined) => void;
  setImageCornerRadius: (id: string, radius: number | [number, number, number, number]) => void;
  set3DRotation: (id: string, rotateX: number, rotateY: number) => void;

  // Text-specific actions
  addText: (text?: string) => void;
  updateTextContent: (id: string, text: string) => void;

  // Badge-specific actions
  addBadge: (text?: string) => void;

  // Icon-specific actions
  addIcon: (iconName?: string) => void;

  // Positioning actions
  positionElement: (id: string, anchor: PositionAnchor, padding?: number) => void;
  alignSelectedElements: (alignment: HorizontalAlignment | VerticalAlignment) => void;
  distributeSelectedElements: (direction: "horizontal" | "vertical") => void;
  setPositionPadding: (padding: number) => void;

  // Snap actions
  setSnapToCenter: (enabled: boolean) => void;

  // History actions
  undo: () => void;
  redo: () => void;
  saveToHistory: () => void;
}

const defaultBackground: CanvasBackground = {
  type: "solid",
  color: "#ffffff",
  gradient: {
    from: "#667eea",
    to: "#764ba2",
    direction: "to-bottom-right",
  },
  cornerRadius: 0,
};

export const useEditorStore = create<EditorState>()(
  immer((set, get) => ({
    // Initial state
    canvas: {
      width: defaultPreset.width,
      height: defaultPreset.height,
      presetName: defaultPreset.name,
    },
    background: defaultBackground,
    elements: [],
    selectedElementIds: [],
    history: [],
    historyIndex: -1,
    positionPadding: 40,
    snapToCenter: true,

    // Canvas actions
    setCanvasSize: (width, height, presetName) =>
      set((state) => {
        state.canvas = { width, height, presetName };
      }),

    setBackgroundType: (type) =>
      set((state) => {
        state.background.type = type;
      }),

    setBackgroundColor: (color) =>
      set((state) => {
        state.background.color = color;
      }),

    setGradientFrom: (color) =>
      set((state) => {
        state.background.gradient.from = color;
      }),

    setGradientTo: (color) =>
      set((state) => {
        state.background.gradient.to = color;
      }),

    setGradientDirection: (direction) =>
      set((state) => {
        state.background.gradient.direction = direction;
      }),

    setCanvasCornerRadius: (radius) =>
      set((state) => {
        state.background.cornerRadius = radius;
      }),

    // Element actions
    addElement: (element) =>
      set((state) => {
        state.elements.push(element);
        state.selectedElementIds = [element.id];
      }),

    updateElement: (id, updates) =>
      set((state) => {
        const index = state.elements.findIndex((el) => el.id === id);
        if (index !== -1) {
          state.elements[index] = { ...state.elements[index], ...updates } as CanvasElement;
        }
      }),

    removeElement: (id) =>
      set((state) => {
        state.elements = state.elements.filter((el) => el.id !== id);
        state.selectedElementIds = state.selectedElementIds.filter((eid) => eid !== id);
      }),

    removeSelectedElements: () =>
      set((state) => {
        state.elements = state.elements.filter(
          (el) => !state.selectedElementIds.includes(el.id)
        );
        state.selectedElementIds = [];
      }),

    duplicateElement: (id) =>
      set((state) => {
        const element = state.elements.find((el) => el.id === id);
        if (element) {
          const newElement = {
            ...element,
            id: crypto.randomUUID(),
            x: element.x + 20,
            y: element.y + 20,
          } as CanvasElement;
          state.elements.push(newElement);
          state.selectedElementIds = [newElement.id];
        }
      }),

    moveElement: (id, deltaX, deltaY) =>
      set((state) => {
        const element = state.elements.find((el) => el.id === id);
        if (element && !element.locked) {
          element.x += deltaX;
          element.y += deltaY;
        }
      }),

    reorderElement: (id, direction) =>
      set((state) => {
        const index = state.elements.findIndex((el) => el.id === id);
        if (index === -1) return;

        const element = state.elements[index];
        state.elements.splice(index, 1);

        switch (direction) {
          case "forward":
            state.elements.splice(Math.min(index + 1, state.elements.length), 0, element);
            break;
          case "backward":
            state.elements.splice(Math.max(index - 1, 0), 0, element);
            break;
          case "front":
            state.elements.push(element);
            break;
          case "back":
            state.elements.unshift(element);
            break;
        }
      }),

    // Selection actions
    selectElement: (id, addToSelection = false) =>
      set((state) => {
        if (addToSelection) {
          if (!state.selectedElementIds.includes(id)) {
            state.selectedElementIds.push(id);
          }
        } else {
          state.selectedElementIds = [id];
        }
      }),

    deselectElement: (id) =>
      set((state) => {
        state.selectedElementIds = state.selectedElementIds.filter((eid) => eid !== id);
      }),

    clearSelection: () =>
      set((state) => {
        state.selectedElementIds = [];
      }),

    selectAll: () =>
      set((state) => {
        state.selectedElementIds = state.elements.map((el) => el.id);
      }),

    // Image-specific actions
    addImage: (src, width, height) => {
      const { canvas } = get();
      // Scale image to fit within canvas, max 80% of canvas size
      const maxWidth = canvas.width * 0.8;
      const maxHeight = canvas.height * 0.8;
      const scale = Math.min(maxWidth / width, maxHeight / height, 1);
      const scaledWidth = width * scale;
      const scaledHeight = height * scale;

      const element: ImageElement = {
        id: crypto.randomUUID(),
        type: "image",
        src,
        originalSrc: src,
        x: (canvas.width - scaledWidth) / 2,
        y: (canvas.height - scaledHeight) / 2,
        width: scaledWidth,
        height: scaledHeight,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        opacity: 1,
        locked: false,
        cornerRadius: 0,
        rotateX: 0,
        rotateY: 0,
        perspective: 1000,
      };

      get().addElement(element);
    },

    setCrop: (id, crop) =>
      set((state) => {
        const element = state.elements.find((el) => el.id === id);
        if (element && element.type === "image") {
          (element as ImageElement).crop = crop;
        }
      }),

    setImageCornerRadius: (id, radius) =>
      set((state) => {
        const element = state.elements.find((el) => el.id === id);
        if (element && element.type === "image") {
          (element as ImageElement).cornerRadius = radius;
        }
      }),

    set3DRotation: (id, rotateX, rotateY) =>
      set((state) => {
        const element = state.elements.find((el) => el.id === id);
        if (element && element.type === "image") {
          (element as ImageElement).rotateX = rotateX;
          (element as ImageElement).rotateY = rotateY;
        }
      }),

    // Text-specific actions
    addText: (text = "Double click to edit") => {
      const { canvas } = get();
      const element: TextElement = {
        id: crypto.randomUUID(),
        type: "text",
        text,
        x: canvas.width / 2,
        y: canvas.height / 2,
        width: 300,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        opacity: 1,
        locked: false,
        fontFamily: "Inter",
        fontSize: 48,
        fontWeight: 600,
        fill: "#000000",
        textAlign: "center",
        lineHeight: 1.2,
        letterSpacing: 0,
      };

      get().addElement(element);
    },

    updateTextContent: (id, text) =>
      set((state) => {
        const element = state.elements.find((el) => el.id === id);
        if (element && element.type === "text") {
          (element as TextElement).text = text;
        }
      }),

    // Badge-specific actions
    addBadge: (text = "BADGE") => {
      const { canvas } = get();
      const element: BadgeElement = {
        id: crypto.randomUUID(),
        type: "badge",
        text,
        x: canvas.width / 2,
        y: canvas.height / 2,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        opacity: 1,
        locked: false,
        fontFamily: "Inter",
        fontSize: 14,
        fontWeight: 600,
        textColor: "#ffffff",
        backgroundColor: "#000000",
        paddingX: 12,
        paddingY: 6,
        cornerRadius: 4,
        borderWidth: 0,
        borderColor: "#000000",
        contentType: "text",
        iconName: undefined,
        iconSize: undefined,
        iconPosition: "left",
        iconGap: 6,
      };

      get().addElement(element);
    },

    // Icon-specific actions
    addIcon: (iconName = "Star") => {
      const { canvas } = get();
      const element: IconElement = {
        id: crypto.randomUUID(),
        type: "icon",
        iconName,
        x: canvas.width / 2,
        y: canvas.height / 2,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        opacity: 1,
        locked: false,
        size: 48,
        color: "#000000",
        strokeWidth: 2,
      };

      get().addElement(element);
    },

    // Positioning actions
    positionElement: (id, anchor, padding = 40) =>
      set((state) => {
        const element = state.elements.find((el) => el.id === id);
        if (!element) return;

        const { canvas } = state;
        let width = 0;
        let height = 0;

        // Calculate element dimensions based on type
        if (element.type === "image") {
          width = (element as ImageElement).width * element.scaleX;
          height = (element as ImageElement).height * element.scaleY;
        } else if (element.type === "text") {
          // Approximate text dimensions
          const textEl = element as TextElement;
          width = textEl.width || textEl.text.length * textEl.fontSize * 0.6;
          height = textEl.fontSize * textEl.lineHeight;
        } else if (element.type === "badge") {
          const badgeEl = element as BadgeElement;
          width = badgeEl.text.length * badgeEl.fontSize * 0.6 + badgeEl.paddingX * 2;
          height = badgeEl.fontSize + badgeEl.paddingY * 2;
        } else if (element.type === "icon") {
          const iconEl = element as IconElement;
          width = iconEl.size * element.scaleX;
          height = iconEl.size * element.scaleY;
        }

        // Calculate position based on anchor
        const positions: Record<PositionAnchor, { x: number; y: number }> = {
          "top-left": { x: padding, y: padding },
          "top-center": { x: (canvas.width - width) / 2, y: padding },
          "top-right": { x: canvas.width - width - padding, y: padding },
          "middle-left": { x: padding, y: (canvas.height - height) / 2 },
          "middle-center": { x: (canvas.width - width) / 2, y: (canvas.height - height) / 2 },
          "middle-right": { x: canvas.width - width - padding, y: (canvas.height - height) / 2 },
          "bottom-left": { x: padding, y: canvas.height - height - padding },
          "bottom-center": { x: (canvas.width - width) / 2, y: canvas.height - height - padding },
          "bottom-right": { x: canvas.width - width - padding, y: canvas.height - height - padding },
        };

        const pos = positions[anchor];
        element.x = pos.x;
        element.y = pos.y;
      }),

    alignSelectedElements: (alignment) =>
      set((state) => {
        if (state.selectedElementIds.length < 2) return;

        const selectedElements = state.elements.filter((el) =>
          state.selectedElementIds.includes(el.id)
        );

        // Calculate bounding box
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;

        for (const el of selectedElements) {
          let width = 0;
          let height = 0;

          if (el.type === "image") {
            width = (el as ImageElement).width * el.scaleX;
            height = (el as ImageElement).height * el.scaleY;
          } else if (el.type === "text") {
            const textEl = el as TextElement;
            width = textEl.width || textEl.text.length * textEl.fontSize * 0.6;
            height = textEl.fontSize * textEl.lineHeight;
          } else if (el.type === "badge") {
            const badgeEl = el as BadgeElement;
            width = badgeEl.text.length * badgeEl.fontSize * 0.6 + badgeEl.paddingX * 2;
            height = badgeEl.fontSize + badgeEl.paddingY * 2;
          } else if (el.type === "icon") {
            const iconEl = el as IconElement;
            width = iconEl.size * el.scaleX;
            height = iconEl.size * el.scaleY;
          }

          minX = Math.min(minX, el.x);
          minY = Math.min(minY, el.y);
          maxX = Math.max(maxX, el.x + width);
          maxY = Math.max(maxY, el.y + height);
        }

        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;

        // Apply alignment
        for (const el of selectedElements) {
          let width = 0;
          let height = 0;

          if (el.type === "image") {
            width = (el as ImageElement).width * el.scaleX;
            height = (el as ImageElement).height * el.scaleY;
          } else if (el.type === "text") {
            const textEl = el as TextElement;
            width = textEl.width || textEl.text.length * textEl.fontSize * 0.6;
            height = textEl.fontSize * textEl.lineHeight;
          } else if (el.type === "badge") {
            const badgeEl = el as BadgeElement;
            width = badgeEl.text.length * badgeEl.fontSize * 0.6 + badgeEl.paddingX * 2;
            height = badgeEl.fontSize + badgeEl.paddingY * 2;
          } else if (el.type === "icon") {
            const iconEl = el as IconElement;
            width = iconEl.size * el.scaleX;
            height = iconEl.size * el.scaleY;
          }

          switch (alignment) {
            case "left":
              el.x = minX;
              break;
            case "center":
              el.x = centerX - width / 2;
              break;
            case "right":
              el.x = maxX - width;
              break;
            case "top":
              el.y = minY;
              break;
            case "middle":
              el.y = centerY - height / 2;
              break;
            case "bottom":
              el.y = maxY - height;
              break;
          }
        }
      }),

    distributeSelectedElements: (direction) =>
      set((state) => {
        if (state.selectedElementIds.length < 3) return;

        const selectedElements = state.elements
          .filter((el) => state.selectedElementIds.includes(el.id))
          .sort((a, b) => (direction === "horizontal" ? a.x - b.x : a.y - b.y));

        const first = selectedElements[0];
        const last = selectedElements[selectedElements.length - 1];

        if (direction === "horizontal") {
          const totalSpace = last.x - first.x;
          const spacing = totalSpace / (selectedElements.length - 1);

          selectedElements.forEach((el, i) => {
            el.x = first.x + spacing * i;
          });
        } else {
          const totalSpace = last.y - first.y;
          const spacing = totalSpace / (selectedElements.length - 1);

          selectedElements.forEach((el, i) => {
            el.y = first.y + spacing * i;
          });
        }
      }),

    setPositionPadding: (padding) =>
      set((state) => {
        state.positionPadding = padding;
      }),

    // Snap actions
    setSnapToCenter: (enabled) =>
      set((state) => {
        state.snapToCenter = enabled;
      }),

    // History actions
    saveToHistory: () =>
      set((state) => {
        // Remove any future history if we're not at the end
        state.history = state.history.slice(0, state.historyIndex + 1);
        state.history.push({
          elements: JSON.parse(JSON.stringify(state.elements)),
          background: JSON.parse(JSON.stringify(state.background)),
        });
        state.historyIndex = state.history.length - 1;

        // Limit history to 50 entries
        if (state.history.length > 50) {
          state.history.shift();
          state.historyIndex--;
        }
      }),

    undo: () =>
      set((state) => {
        if (state.historyIndex > 0) {
          state.historyIndex--;
          const historyEntry = state.history[state.historyIndex];
          state.elements = JSON.parse(JSON.stringify(historyEntry.elements));
          state.background = JSON.parse(JSON.stringify(historyEntry.background));
        }
      }),

    redo: () =>
      set((state) => {
        if (state.historyIndex < state.history.length - 1) {
          state.historyIndex++;
          const historyEntry = state.history[state.historyIndex];
          state.elements = JSON.parse(JSON.stringify(historyEntry.elements));
          state.background = JSON.parse(JSON.stringify(historyEntry.background));
        }
      }),
  }))
);

// Selectors for better performance
export const useSelectedElements = () =>
  useEditorStore((state) =>
    state.elements.filter((el) => state.selectedElementIds.includes(el.id))
  );

export const useSelectedElement = () =>
  useEditorStore((state) => {
    if (state.selectedElementIds.length === 1) {
      return state.elements.find((el) => el.id === state.selectedElementIds[0]);
    }
    return undefined;
  });
