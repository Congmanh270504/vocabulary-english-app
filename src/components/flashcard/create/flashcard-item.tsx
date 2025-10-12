"use client";

import { useEffect, useState } from "react";
import { Trash2, GripVertical, ImageIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { Word } from "@/generated/prisma";

interface FlashcardItemProps {
  card: Word;
  index: number;
  onUpdate: (id: string, field: keyof Word, value: string) => void;
  onDelete: (id: string) => void;
  isNew?: boolean | null;
  hasError?: boolean;
}

export function FlashcardItem({
  card,
  index,
  onUpdate,
  onDelete,
  isNew = false,
  hasError = false,
}: FlashcardItemProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isAnimating, setIsAnimating] = useState(isNew);

  useEffect(() => {
    if (isNew) {
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 500);
      return () => clearTimeout(timer);
    }
  }, [isNew]);
  return (
    <div
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`bg-white rounded-lg border shadow-sm transition-all duration-300 hover:shadow-md ${
          hasError ? "border-red-500 bg-red-50" : "border-gray-200"
        } ${
          isAnimating
            ? "animate-in fade-in slide-in-from-top-4 duration-500"
            : ""
        }`}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <GripVertical className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">{index}</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-gray-400 hover:text-gray-600"
            >
              <GripVertical className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-gray-400 hover:text-red-600 transition-colors"
              onClick={() => onDelete(card.id)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 p-4">
          <div className="space-y-2">
            <Input
              placeholder="Enter term"
              value={card.term}
              onChange={(e) => onUpdate(card.id, "term", e.target.value)}
              className={`border-0 focus-visible:ring-1 transition-all resize-none min-h-[60px] ${
                hasError && !card.term.trim()
                  ? "bg-red-100 focus-visible:ring-red-500"
                  : "bg-gray-50 focus-visible:ring-blue-500"
              }`}
            />
            <p
              className={`text-xs uppercase tracking-wide ${
                hasError && !card.term.trim() ? "text-red-500" : "text-gray-400"
              }`}
            >
              TERM{" "}
              {hasError && !card.term.trim() && (
                <span className="text-red-500">*</span>
              )}
            </p>
          </div>

          <div className="flex gap-4">
            <div className="flex-1 space-y-2">
              <Input
                placeholder="Enter definition"
                value={card.definition}
                onChange={(e) =>
                  onUpdate(card.id, "definition", e.target.value)
                }
                className={`border-0 focus-visible:ring-1 transition-all resize-none min-h-[60px] ${
                  hasError && !card.definition.trim()
                    ? "bg-red-100 focus-visible:ring-red-500"
                    : "bg-gray-50 focus-visible:ring-blue-500"
                }`}
              />
              <p
                className={`text-xs uppercase tracking-wide ${
                  hasError && !card.definition.trim()
                    ? "text-red-500"
                    : "text-gray-400"
                }`}
              >
                DEFINITION{" "}
                {hasError && !card.definition.trim() && (
                  <span className="text-red-500">*</span>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
