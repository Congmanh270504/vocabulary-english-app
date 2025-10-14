"use client";

import React, { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Globe, Lock, Settings } from "lucide-react";
import { toast } from "sonner";
import { toggleFlashcardSetVisibility } from "@/actions/flashcard";

interface FlashcardSetWithCount {
  id: string;
  title: string;
  description: string | null;
  isPublic: boolean;
  userId: string;
  createdAt: Date | null;
  updatedAt: Date | null;
  words: any[];
  _count: {
    words: number;
  };
}

interface FlashCardToggleProps {
  setData: FlashcardSetWithCount;
  onToggle: (newIsPublic: boolean) => void;
}

export default function ToggleSetPublic({
  setData,
  onToggle,
}: FlashCardToggleProps) {
  const [isToggling, setIsToggling] = useState(false);

  const handleToggle = async () => {
    if (isToggling) return;

    try {
      setIsToggling(true);

      const result = await toggleFlashcardSetVisibility(setData.id);

      if (result.status === 200) {
        toast.success(result.message);
        onToggle(result.isPublic || false);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("Failed to update visibility");
      console.error(error);
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <div
      className={`flex items-center gap-2 transition-opacity ${
        isToggling ? "opacity-50" : "opacity-100"
      }`}
    >
      <Label
        htmlFor={`switch-${setData.id}`}
        className={`text-xs font-medium cursor-pointer flex items-center gap-1 transition-colors ${
          setData.isPublic ? "text-blue-700" : "text-gray-600"
        }`}
      >
        {setData.isPublic ? (
          <>
            <Globe className="w-3 h-3" />
            Public
          </>
        ) : (
          <>
            <Lock className="w-3 h-3" />
            Private
          </>
        )}
      </Label>
      <Switch
        id={`switch-${setData.id}`}
        checked={setData.isPublic}
        onCheckedChange={handleToggle}
        disabled={isToggling}
        aria-label={`Toggle visibility for ${setData.title}`}
        className="data-[state=checked]:bg-blue-600 scale-75"
      />
    </div>
  );
}
