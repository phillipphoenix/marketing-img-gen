"use client";

import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { useEditorStore } from "@/lib/store/editor-store";

export function AddIconButton() {
  const addIcon = useEditorStore((state) => state.addIcon);

  return (
    <Button variant="outline" size="sm" onClick={() => addIcon()}>
      <Sparkles className="w-4 h-4 mr-2" />
      Add Icon
    </Button>
  );
}
