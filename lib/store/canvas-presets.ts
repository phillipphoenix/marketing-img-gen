export interface CanvasPreset {
  name: string;
  width: number;
  height: number;
  category: "linkedin" | "instagram" | "twitter" | "youtube" | "custom";
}

export const canvasPresets: CanvasPreset[] = [
  {
    name: "LinkedIn Post",
    width: 1200,
    height: 627,
    category: "linkedin",
  },
  {
    name: "LinkedIn Story",
    width: 1080,
    height: 1920,
    category: "linkedin",
  },
  {
    name: "Instagram Square",
    width: 1080,
    height: 1080,
    category: "instagram",
  },
  {
    name: "Instagram Portrait",
    width: 1080,
    height: 1350,
    category: "instagram",
  },
  {
    name: "Instagram Story",
    width: 1080,
    height: 1920,
    category: "instagram",
  },
  {
    name: "X/Twitter Post",
    width: 1200,
    height: 675,
    category: "twitter",
  },
  {
    name: "YouTube Thumbnail",
    width: 1280,
    height: 720,
    category: "youtube",
  },
];

export const defaultPreset = canvasPresets[0];

export function getPresetByName(name: string): CanvasPreset | undefined {
  return canvasPresets.find((preset) => preset.name === name);
}

export function createCustomPreset(width: number, height: number): CanvasPreset {
  return {
    name: "Custom",
    width,
    height,
    category: "custom",
  };
}
