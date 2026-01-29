"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import type Konva from "konva";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { exportCanvas } from "@/lib/canvas/export";
import type { ExportFormat, ExportOptions } from "@/lib/store/types";
import { useEditorStore } from "@/lib/store/editor-store";

interface ExportButtonProps {
  stageRef: React.RefObject<Konva.Stage | null>;
}

export function ExportButton({ stageRef }: ExportButtonProps) {
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState<ExportFormat>("png");
  const [quality, setQuality] = useState(0.92);
  const [scale, setScale] = useState(1);
  const [exporting, setExporting] = useState(false);
  const clearSelection = useEditorStore((state) => state.clearSelection);

  const handleExport = async () => {
    if (!stageRef.current) return;

    setExporting(true);
    try {
      // Clear selection before export to hide any gizmos/bounding boxes
      clearSelection();

      // Wait for React to re-render and Konva to update
      await new Promise((resolve) => requestAnimationFrame(resolve));
      stageRef.current.batchDraw();

      const options: ExportOptions = { format, quality, scale };
      await exportCanvas(stageRef.current, options, "marketing-imgen");
      setOpen(false);
    } catch (error) {
      console.error("Export failed:", error);
    } finally {
      setExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Export Image</DialogTitle>
          <DialogDescription>
            Choose format and quality settings for your export.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label className="text-right">Format</Label>
            <div className="col-span-3">
              <Select
                value={format}
                onValueChange={(v) => v && setFormat(v as ExportFormat)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="png">PNG (lossless)</SelectItem>
                  <SelectItem value="jpeg">JPEG (smaller file)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {format === "jpeg" && (
            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">Quality</Label>
              <div className="col-span-3 flex items-center gap-4">
                <Slider
                  value={[quality * 100]}
                  onValueChange={(v) => setQuality((typeof v === "number" ? v : v[0]) / 100)}
                  min={10}
                  max={100}
                  step={1}
                  className="flex-1"
                />
                <span className="w-12 text-sm text-muted-foreground">
                  {Math.round(quality * 100)}%
                </span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-4 items-center gap-4">
            <Label className="text-right">Scale</Label>
            <div className="col-span-3">
              <Select
                value={String(scale)}
                onValueChange={(v) => v && setScale(Number(v))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1x (Original)</SelectItem>
                  <SelectItem value="2">2x (Retina)</SelectItem>
                  <SelectItem value="3">3x (High DPI)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleExport} disabled={exporting}>
            {exporting ? "Exporting..." : "Export"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
