"use client";

import { Keyboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Kbd } from "@/components/ui/kbd";
export function KeyboardShortcut() {
  const shortcuts = [
    { key: "Ctrl + Enter", description: "Create flashcard set" },
    { key: "Ctrl + S", description: "Save changes" },
    { key: "Ctrl + K", description: "Add new card" },
    { key: "Ctrl + D", description: "Delete card" },
    { key: "Esc", description: "Cancel/Close" },
  ];

  return (
    <Tooltip>
      <Popover>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            >
              <Keyboard className="w-5 h-5" />
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent>
          <p>Keyboard Shortcuts</p>
        </TooltipContent>
        <PopoverContent className="w-80" align="end">
          <div className="space-y-4">
            <h3 className="font-semibold text-sm text-gray-900">
              Keyboard Shortcuts
            </h3>
            <div className="space-y-2">
              {shortcuts.map((shortcut, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                >
                  <span className="text-sm text-gray-600">
                    {shortcut.description}
                  </span>
                  <Kbd>{shortcut.key}</Kbd>
                </div>
              ))}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </Tooltip>
  );
}
