"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { ImagePlus } from "lucide-react";
import { useEditorStore } from "@/lib/store/editor-store";

export function AddImageButton() {
  const inputRef = useRef<HTMLInputElement>(null);
  const addImage = useEditorStore((state) => state.addImage);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check if file is an image
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    // Read file as data URL
    const reader = new FileReader();
    reader.onload = (event) => {
      const src = event.target?.result as string;

      // Create an image to get dimensions
      const img = new Image();
      img.onload = () => {
        addImage(src, img.width, img.height);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);

    // Reset input for re-uploading same file
    e.target.value = "";
  };

  return (
    <>
      <Button variant="outline" size="sm" onClick={handleClick}>
        <ImagePlus className="w-4 h-4 mr-2" />
        Add Image
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </>
  );
}
