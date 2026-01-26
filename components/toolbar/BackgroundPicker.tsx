"use client";

import { useEditorStore } from "@/lib/store/editor-store";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { GradientDirectionPicker } from "./GradientDirectionPicker";
import { Palette } from "lucide-react";

export function BackgroundPicker() {
  const background = useEditorStore((state) => state.background);
  const setBackgroundType = useEditorStore((state) => state.setBackgroundType);
  const setBackgroundColor = useEditorStore((state) => state.setBackgroundColor);
  const setGradientFrom = useEditorStore((state) => state.setGradientFrom);
  const setGradientTo = useEditorStore((state) => state.setGradientTo);

  const previewStyle =
    background.type === "solid"
      ? { backgroundColor: background.color }
      : {
          background: `linear-gradient(${getGradientAngle(background.gradient.direction)}, ${background.gradient.from}, ${background.gradient.to})`,
        };

  return (
    <Popover>
      <PopoverTrigger
        render={<Button variant="outline" size="sm" className="gap-2" />}
      >
        <div
          className="w-4 h-4 rounded border border-border"
          style={previewStyle}
        />
        <Palette className="w-4 h-4" />
        <span>Background</span>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <Tabs
          value={background.type}
          onValueChange={(v) => v && setBackgroundType(v as "solid" | "gradient")}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="solid">Solid</TabsTrigger>
            <TabsTrigger value="gradient">Gradient</TabsTrigger>
          </TabsList>

          <TabsContent value="solid" className="mt-4 space-y-4">
            <div className="space-y-2">
              <Label>Color</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={background.color}
                  onChange={(e) => setBackgroundColor(e.target.value)}
                  className="w-10 h-10 rounded border border-border cursor-pointer"
                />
                <Input
                  value={background.color}
                  onChange={(e) => setBackgroundColor(e.target.value)}
                  placeholder="#ffffff"
                  className="flex-1"
                />
              </div>
            </div>

            {/* Color presets */}
            <div className="space-y-2">
              <Label>Presets</Label>
              <div className="grid grid-cols-8 gap-1">
                {solidPresets.map((color) => (
                  <button
                    key={color}
                    className="w-6 h-6 rounded border border-border hover:scale-110 transition-transform"
                    style={{ backgroundColor: color }}
                    onClick={() => setBackgroundColor(color)}
                    title={color}
                  />
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="gradient" className="mt-4 space-y-4">
            <div className="space-y-2">
              <Label>From</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={background.gradient.from}
                  onChange={(e) => setGradientFrom(e.target.value)}
                  className="w-10 h-10 rounded border border-border cursor-pointer"
                />
                <Input
                  value={background.gradient.from}
                  onChange={(e) => setGradientFrom(e.target.value)}
                  placeholder="#667eea"
                  className="flex-1"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>To</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={background.gradient.to}
                  onChange={(e) => setGradientTo(e.target.value)}
                  className="w-10 h-10 rounded border border-border cursor-pointer"
                />
                <Input
                  value={background.gradient.to}
                  onChange={(e) => setGradientTo(e.target.value)}
                  placeholder="#764ba2"
                  className="flex-1"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Direction</Label>
              <GradientDirectionPicker />
            </div>

            {/* Gradient presets */}
            <div className="space-y-2">
              <Label>Presets</Label>
              <div className="grid grid-cols-4 gap-2">
                {gradientPresets.map((preset, i) => (
                  <button
                    key={i}
                    className="h-8 rounded border border-border hover:scale-105 transition-transform"
                    style={{
                      background: `linear-gradient(135deg, ${preset.from}, ${preset.to})`,
                    }}
                    onClick={() => {
                      setGradientFrom(preset.from);
                      setGradientTo(preset.to);
                    }}
                    title={`${preset.from} → ${preset.to}`}
                  />
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}

function getGradientAngle(direction: string): string {
  const angles: Record<string, string> = {
    "to-top": "0deg",
    "to-top-right": "45deg",
    "to-right": "90deg",
    "to-bottom-right": "135deg",
    "to-bottom": "180deg",
    "to-bottom-left": "225deg",
    "to-left": "270deg",
    "to-top-left": "315deg",
  };
  return angles[direction] || "135deg";
}

const solidPresets = [
  "#ffffff",
  "#f8f9fa",
  "#e9ecef",
  "#dee2e6",
  "#ced4da",
  "#adb5bd",
  "#6c757d",
  "#343a40",
  "#212529",
  "#000000",
  "#f8d7da",
  "#f5c6cb",
  "#f1aeb5",
  "#ea868f",
  "#e35d6a",
  "#dc3545",
  "#fff3cd",
  "#ffe69c",
  "#ffda6a",
  "#ffcd39",
  "#ffc107",
  "#ffca2c",
  "#d4edda",
  "#c3e6cb",
  "#a3cfbb",
  "#75b798",
  "#479f76",
  "#198754",
  "#d1ecf1",
  "#bee5eb",
  "#9eeaf9",
  "#6edff6",
  "#3dd5f3",
  "#0dcaf0",
  "#cfe2ff",
  "#9ec5fe",
  "#6ea8fe",
  "#3d8bfd",
  "#0d6efd",
  "#0b5ed7",
];

const gradientPresets = [
  { from: "#667eea", to: "#764ba2" },
  { from: "#f093fb", to: "#f5576c" },
  { from: "#4facfe", to: "#00f2fe" },
  { from: "#43e97b", to: "#38f9d7" },
  { from: "#fa709a", to: "#fee140" },
  { from: "#a8edea", to: "#fed6e3" },
  { from: "#ff9a9e", to: "#fecfef" },
  { from: "#a18cd1", to: "#fbc2eb" },
  { from: "#ffecd2", to: "#fcb69f" },
  { from: "#ff8177", to: "#cf556c" },
  { from: "#0c0c0c", to: "#3a3a3a" },
  { from: "#1a1a2e", to: "#16213e" },
];
