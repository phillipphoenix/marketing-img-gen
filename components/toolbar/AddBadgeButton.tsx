"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "lucide-react";
import { useEditorStore } from "@/lib/store/editor-store";

export function AddBadgeButton() {
  const addBadge = useEditorStore((state) => state.addBadge);

  return (
    <Button variant="outline" size="sm" onClick={() => addBadge()}>
      <Badge className="w-4 h-4 mr-2" />
      Add Badge
    </Button>
  );
}
