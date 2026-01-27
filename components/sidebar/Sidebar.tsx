"use client";

import { useEditorStore, useSelectedElement } from "@/lib/store/editor-store";
import type { ImageElement, TextElement, BadgeElement, IconElement } from "@/lib/store/types";
import { ImageProperties } from "./ImageProperties";
import { TextProperties } from "./TextProperties";
import { BadgeProperties } from "./BadgeProperties";
import { IconProperties } from "./IconProperties";
import { PositionControls } from "./PositionControls";
import { AlignmentControls } from "./AlignmentControls";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";

interface SidebarProps {
  onCropImage: (element: ImageElement) => void;
}

export function Sidebar({ onCropImage }: SidebarProps) {
  const selectedElement = useSelectedElement();
  const selectedElementIds = useEditorStore((state) => state.selectedElementIds);

  return (
    <div className="w-72 border-l bg-background flex flex-col">
      <div className="p-3 border-b">
        <h2 className="font-semibold">Properties</h2>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-4">
          {!selectedElement && selectedElementIds.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">
              Select an element to edit its properties
            </p>
          )}

          {selectedElementIds.length > 1 && (
            <>
              <p className="text-sm text-muted-foreground">
                {selectedElementIds.length} elements selected
              </p>
              <AlignmentControls />
            </>
          )}

          {selectedElement && selectedElementIds.length === 1 && (
            <>
              {selectedElement.type === "image" && (
                <ImageProperties
                  element={selectedElement as ImageElement}
                  onCropClick={() => onCropImage(selectedElement as ImageElement)}
                />
              )}

              {selectedElement.type === "text" && (
                <TextProperties element={selectedElement as TextElement} />
              )}

              {selectedElement.type === "badge" && (
                <BadgeProperties element={selectedElement as BadgeElement} />
              )}

              {selectedElement.type === "icon" && (
                <IconProperties element={selectedElement as IconElement} />
              )}

              <Separator />

              <PositionControls />
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
