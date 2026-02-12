import * as lucideStatic from "lucide-static";

// Convert kebab-case or camelCase icon name to PascalCase for lucide-static lookup
function toPascalCase(str: string): string {
  return str
    .split(/[-_]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
}

/**
 * Get the raw SVG string for a named icon and customize its color,
 * stroke width, and rendered size.
 *
 * Returns null if the icon name is not found in lucide-static.
 */
export function buildIconSvg(
  iconName: string,
  options: { color: string; strokeWidth: number; size: number }
): string | null {
  const { color, strokeWidth, size } = options;

  const pascalName = iconName.includes("-")
    ? toPascalCase(iconName)
    : iconName.charAt(0).toUpperCase() + iconName.slice(1);

  const svg = (lucideStatic as Record<string, unknown>)[pascalName];
  if (typeof svg !== "string") return null;

  // Replace attributes in the root <svg> element
  return svg
    .replace(/width="24"/, `width="${size}"`)
    .replace(/height="24"/, `height="${size}"`)
    .replace(/stroke="currentColor"/, `stroke="${color}"`)
    .replace(/stroke-width="2"/, `stroke-width="${strokeWidth}"`);
}
