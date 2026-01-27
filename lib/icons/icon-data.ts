import * as LucideIcons from "lucide-react";

// Type for icon node elements from lucide
export type IconNodeElement = [
  tag: string,
  attrs: Record<string, string | number>
];

export type IconNodeData = IconNodeElement[];

// Cache for icon node data
const iconCache = new Map<string, IconNodeData>();

// Convert kebab-case to PascalCase for icon component lookup
function toPascalCase(str: string): string {
  return str
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
}

/**
 * Get the icon node data for a given icon name.
 * Icon names can be in kebab-case (e.g., "arrow-right") or
 * PascalCase (e.g., "ArrowRight").
 */
export function getIconNodeData(iconName: string): IconNodeData | null {
  // Check cache first
  if (iconCache.has(iconName)) {
    return iconCache.get(iconName)!;
  }

  // Convert to PascalCase if needed
  const pascalName = iconName.includes("-")
    ? toPascalCase(iconName)
    : iconName.charAt(0).toUpperCase() + iconName.slice(1);

  // Look up the icon component
  const IconComponent = (LucideIcons as Record<string, unknown>)[pascalName];

  if (!IconComponent) {
    console.warn(`Icon "${iconName}" not found in lucide-react`);
    return null;
  }

  // Extract iconNode from the component
  // Lucide icons have a static property called iconNode
  const iconNode = (IconComponent as { iconNode?: IconNodeData }).iconNode;

  if (!iconNode) {
    console.warn(`Icon "${iconName}" does not have iconNode data`);
    return null;
  }

  // Cache and return
  iconCache.set(iconName, iconNode);
  return iconNode;
}

/**
 * Check if an icon exists
 */
export function iconExists(iconName: string): boolean {
  const pascalName = iconName.includes("-")
    ? toPascalCase(iconName)
    : iconName.charAt(0).toUpperCase() + iconName.slice(1);
  return pascalName in LucideIcons;
}

/**
 * Get all available icon names
 */
export function getAllIconNames(): string[] {
  return Object.keys(LucideIcons).filter((key) => {
    const value = (LucideIcons as Record<string, unknown>)[key];
    return (
      typeof value === "object" &&
      value !== null &&
      "iconNode" in (value as Record<string, unknown>)
    );
  });
}
