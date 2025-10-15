"use client";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Shuffle,
  Settings,
  Maximize,
  MoreVertical,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ControlBarProps {
  trackProgress: boolean;
  onTrackProgressChange: (value: boolean) => void;
  currentIndex: number;
  totalCards: number;
  onPrevious: () => void;
  onNext: () => void;
  isPlaying: boolean;
  onPlayToggle: () => void;
  onShuffle: () => void;
  onSettings: () => void;
  onFullscreen: () => void;
}

export function ControlBar({
  trackProgress,
  onTrackProgressChange,
  currentIndex,
  totalCards,
  onPrevious,
  onNext,
  isPlaying,
  onPlayToggle,
  onShuffle,
  onSettings,
  onFullscreen,
}: ControlBarProps) {
  return (
    <TooltipProvider>
      <div className="bg-white rounded-2xl shadow-md px-6 py-4 flex items-center justify-between">
        {/* Track Progress Toggle */}
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-blue-600">
            Track progress
          </span>
          <Switch
            checked={trackProgress}
            onCheckedChange={onTrackProgressChange}
            className="data-[state=checked]:bg-blue-600"
          />
        </div>

        {/* Navigation Controls */}
        <div className="flex items-center gap-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onPrevious}
                disabled={currentIndex === 0}
                className="hover:bg-gray-100 disabled:opacity-30"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Previous card</p>
            </TooltipContent>
          </Tooltip>

          <span className="text-sm font-medium text-gray-700 min-w-[60px] text-center">
            {currentIndex + 1} / {totalCards}
          </span>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onNext}
                disabled={currentIndex === totalCards - 1}
                className="hover:bg-gray-100 disabled:opacity-30"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Next card</p>
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Desktop - Show all buttons */}
          <div className="hidden md:flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="secondary"
                  size="icon"
                  className={cn("rounded-full h-10 w-10", {
                    "bg-rose-100 hover:bg-rose-100 focus:bg-rose-100":
                      isPlaying,
                  })}
                  onClick={onPlayToggle}
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5 text-gray-600" />
                  ) : (
                    <Play className="w-5 h-5 text-gray-600" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{isPlaying ? "Pause slideshow" : "Start slideshow"}</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="hover:bg-gray-100"
                  onClick={onShuffle}
                >
                  <Shuffle className="w-5 h-5 text-gray-600" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Shuffle cards</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="hover:bg-gray-100"
                  onClick={onSettings}
                >
                  <Settings className="w-5 h-5 text-gray-600" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Settings</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="hover:bg-gray-100"
                  onClick={onFullscreen}
                >
                  <Maximize className="w-5 h-5 text-gray-600" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Fullscreen mode</p>
              </TooltipContent>
            </Tooltip>
          </div>

          {/* Mobile - Show dropdown menu */}
          <div className="md:hidden flex items-center gap-2">
            {/* Dropdown for other actions */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="hover:bg-gray-100"
                >
                  <MoreVertical className="w-5 h-5 text-gray-600" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={onPlayToggle}>
                  {isPlaying ? (
                    <div className="flex  gap-4">
                      <Pause className="w-5 h-5 text-gray-600" /> Pause
                    </div>
                  ) : (
                    <div className="flex  gap-4">
                      <Play className="w-5 h-5 text-gray-600" /> Play
                    </div>
                  )}
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={onShuffle}
                  className="cursor-pointer"
                >
                  <Shuffle className="w-4 h-4 mr-2" />
                  Shuffle cards
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={onSettings}
                  className="cursor-pointer"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={onFullscreen}
                  className="cursor-pointer"
                >
                  <Maximize className="w-4 h-4 mr-2" />
                  Fullscreen mode
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
