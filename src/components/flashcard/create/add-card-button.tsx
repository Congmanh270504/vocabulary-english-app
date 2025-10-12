"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AddCardButtonProps {
  onAdd: () => void;
}

export function AddCardButton({ onAdd }: AddCardButtonProps) {
  return (
    <div className="relative h-12 group">
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 ease-out">
        <div className="relative">
          <div className="absolute inset-0 bg-blue-500 rounded-full blur-xl opacity-30 animate-pulse"></div>
          <Button
            onClick={onAdd}
            size="icon"
            className="relative h-10 w-10 rounded-full bg-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-300 ease-out"
          >
            <Plus className="w-5 h-5 text-white" />
          </Button>
        </div>
      </div>
    </div>
  );
}
