"use client";

import { useEditorStore } from "@/lib/store/editor-store";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  AlignLeft,
  AlignCenterHorizontal,
  AlignRight,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
} from "lucide-react";

export function AlignmentControls() {
  const selectedElementIds = useEditorStore((state) => state.selectedElementIds);
  const alignSelectedElements = useEditorStore((state) => state.alignSelectedElements);
  const distributeSelectedElements = useEditorStore((state) => state.distributeSelectedElements);

  // Only show when multiple elements are selected
  if (selectedElementIds.length < 2) return null;

  return (
    <div className="space-y-3">
      <Label>Alignment</Label>

      <div className="space-y-2">
        <p className="text-xs text-muted-foreground">Horizontal</p>
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => alignSelectedElements("left")}
            title="Align left"
          >
            <AlignLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => alignSelectedElements("center")}
            title="Align center"
          >
            <AlignCenterHorizontal className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => alignSelectedElements("right")}
            title="Align right"
          >
            <AlignRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs text-muted-foreground">Vertical</p>
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => alignSelectedElements("top")}
            title="Align top"
          >
            <AlignStartVertical className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => alignSelectedElements("middle")}
            title="Align middle"
          >
            <AlignCenterVertical className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => alignSelectedElements("bottom")}
            title="Align bottom"
          >
            <AlignEndVertical className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {selectedElementIds.length >= 3 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">Distribute</p>
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => distributeSelectedElements("horizontal")}
            >
              Horizontal
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => distributeSelectedElements("vertical")}
            >
              Vertical
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
