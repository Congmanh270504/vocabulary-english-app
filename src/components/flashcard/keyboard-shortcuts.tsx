"use client";

import { ChevronUp, ChevronDown } from "lucide-react";
import { Kbd } from "@/components/ui/kbd";
interface KeyboardShortcutsProps {
  showKeyboardShortcuts: boolean;
  onToggle: () => void;
}

export function KeyboardShortcuts({
  showKeyboardShortcuts,
  onToggle,
}: KeyboardShortcutsProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-semibold text-gray-900">Keyboard shortcuts</h3>
        <button
          onClick={onToggle}
          className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
        >
          {showKeyboardShortcuts ? "Hide" : "View"}
          {showKeyboardShortcuts ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>
      </div>

      {showKeyboardShortcuts && (
        <div className="space-y-3 pt-2 animate-in slide-in-from-top-2 duration-200">
          <div className="grid grid-cols-1 md:grid-cols-2 md:gap-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">Previous</span>
              <Kbd>←</Kbd>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">Next</span>
              <Kbd>→</Kbd>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">Play</span>
              <Kbd>P</Kbd>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">Flip</span>
              <Kbd>Space</Kbd>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">Star</span>
              <Kbd>S</Kbd>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">Edit</span>
              <Kbd>E</Kbd>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">Shuffle</span>
              <Kbd>H</Kbd>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">Audio</span>
              <Kbd>A</Kbd>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">Answer with term</span>
              <Kbd>T</Kbd>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">Answer with definition</span>
              <Kbd>D</Kbd>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
