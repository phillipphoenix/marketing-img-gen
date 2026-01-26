"use client";

import { useEditorStore } from "@/lib/store/editor-store";
import { Button } from "@/components/ui/button";
import { Magnet } from "lucide-react";
import { cn } from "@/lib/utils";

export function SnapToggle() {
  const snapToCenter = useEditorStore((state) => state.snapToCenter);
  const setSnapToCenter = useEditorStore((state) => state.setSnapToCenter);

  return (
    <Button
      variant={snapToCenter ? "default" : "outline"}
      size="sm"
      onClick={() => setSnapToCenter(!snapToCenter)}
      className={cn(
        "gap-1.5",
        snapToCenter && "bg-primary text-primary-foreground"
      )}
      title={
        snapToCenter
          ? "Snap to center enabled - elements snap to canvas center"
          : "Snap to center disabled"
      }
    >
      <Magnet className="w-4 h-4" />
      Snap
    </Button>
  );
}
