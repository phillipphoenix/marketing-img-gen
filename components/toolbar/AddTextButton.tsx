"use client";

import { Button } from "@/components/ui/button";
import { Type } from "lucide-react";
import { useEditorStore } from "@/lib/store/editor-store";

export function AddTextButton() {
  const addText = useEditorStore((state) => state.addText);

  return (
    <Button variant="outline" size="sm" onClick={() => addText()}>
      <Type className="w-4 h-4 mr-2" />
      Add Text
    </Button>
  );
}
