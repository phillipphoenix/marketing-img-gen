"use client";

import * as React from "react";
import { useState, useMemo } from "react";
import * as LucideIcons from "lucide-react";
import { Search, ChevronDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Input } from "./input";
import { ScrollArea } from "./scroll-area";
import { Button } from "./button";
import { iconCategories, uniqueIcons } from "@/lib/icons/icon-categories";
import { cn } from "@/lib/utils";

interface IconPickerProps {
  value: string;
  onChange: (iconName: string) => void;
  className?: string;
}

// Get a Lucide icon component by name
function getIconComponent(name: string): React.ComponentType<{ className?: string }> | null {
  const IconComponent = (LucideIcons as Record<string, unknown>)[name];
  if (typeof IconComponent === "object" && IconComponent !== null && "render" in IconComponent) {
    return IconComponent as React.ComponentType<{ className?: string }>;
  }
  return null;
}

export function IconPicker({ value, onChange, className }: IconPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Filter icons based on search
  const filteredIcons = useMemo(() => {
    if (!search && !selectedCategory) {
      return iconCategories[0].icons; // Show popular by default
    }

    if (selectedCategory && !search) {
      const category = iconCategories.find((c) => c.name === selectedCategory);
      return category?.icons || [];
    }

    const searchLower = search.toLowerCase();
    return uniqueIcons.filter((name) =>
      name.toLowerCase().includes(searchLower)
    );
  }, [search, selectedCategory]);

  // Get the current icon component
  const CurrentIcon = getIconComponent(value);

  const handleSelect = (iconName: string) => {
    onChange(iconName);
    setOpen(false);
    setSearch("");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className={cn(
          "inline-flex items-center justify-between gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 w-full",
          className
        )}
      >
        <span className="flex items-center gap-2">
          {CurrentIcon && <CurrentIcon className="w-4 h-4" />}
          <span>{value}</span>
        </span>
        <ChevronDown className="w-4 h-4 opacity-50" />
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="start">
        {/* Search input */}
        <div className="p-2 border-b">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setSelectedCategory(null);
              }}
              placeholder="Search icons..."
              className="pl-8"
            />
          </div>
        </div>

        {/* Category tabs */}
        {!search && (
          <div className="p-2 border-b overflow-x-auto">
            <div className="flex gap-1">
              {iconCategories.map((category) => (
                <Button
                  key={category.name}
                  variant={selectedCategory === category.name || (!selectedCategory && category.name === "Popular") ? "secondary" : "ghost"}
                  size="sm"
                  className="shrink-0 text-xs"
                  onClick={() => setSelectedCategory(category.name === selectedCategory ? null : category.name)}
                >
                  {category.name}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Icon grid */}
        <ScrollArea className="h-64">
          <div className="p-2">
            <div className="grid grid-cols-6 gap-1">
              {filteredIcons.map((iconName) => {
                const Icon = getIconComponent(iconName);
                if (!Icon) return null;
                return (
                  <button
                    key={iconName}
                    type="button"
                    className={cn(
                      "p-2 rounded hover:bg-accent flex items-center justify-center transition-colors",
                      value === iconName && "bg-accent ring-1 ring-primary"
                    )}
                    onClick={() => handleSelect(iconName)}
                    title={iconName}
                  >
                    <Icon className="w-5 h-5" />
                  </button>
                );
              })}
            </div>
            {filteredIcons.length === 0 && (
              <p className="text-center text-muted-foreground text-sm py-8">
                No icons found
              </p>
            )}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
