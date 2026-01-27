"use client";

import type Konva from "konva";
import { Separator } from "@/components/ui/separator";
import { CanvasSizeSelector } from "./CanvasSizeSelector";
import { BackgroundPicker } from "./BackgroundPicker";
import { AddImageButton } from "./AddImageButton";
import { AddTextButton } from "./AddTextButton";
import { AddBadgeButton } from "./AddBadgeButton";
import { AddIconButton } from "./AddIconButton";
import { SnapToggle } from "./SnapToggle";
import { ExportButton } from "./ExportButton";

interface ToolbarProps {
  stageRef: React.RefObject<Konva.Stage | null>;
}

export function Toolbar({ stageRef }: ToolbarProps) {
  return (
    <div className="flex items-center gap-2 p-3 border-b bg-background">
      <CanvasSizeSelector />

      <Separator orientation="vertical" className="h-6" />

      <BackgroundPicker />

      <Separator orientation="vertical" className="h-6" />

      <AddImageButton />
      <AddTextButton />
      <AddBadgeButton />
      <AddIconButton />

      <Separator orientation="vertical" className="h-6" />

      <SnapToggle />

      <div className="flex-1" />

      <ExportButton stageRef={stageRef} />
    </div>
  );
}
