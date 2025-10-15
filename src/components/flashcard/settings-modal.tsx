"use client";

import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { KeyboardShortcuts } from "./keyboard-shortcuts";
import { Button } from "../ui/button";

interface SettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trackProgress: boolean;
  onTrackProgressChange: (value: boolean) => void;
  studyStarredOnly: boolean;
  onStudyStarredOnlyChange: (value: boolean) => void;
  frontLanguage: string;
  onFrontLanguageChange: (value: string) => void;
  textToSpeech: boolean;
  onTextToSpeechChange: (value: boolean) => void;
  showKeyboardShortcuts: boolean;
  onToggleKeyboardShortcuts: () => void;
  onRestart: () => void;
}

export function SettingsModal({
  open,
  onOpenChange,
  trackProgress,
  onTrackProgressChange,
  studyStarredOnly,
  onStudyStarredOnlyChange,
  frontLanguage,
  onFrontLanguageChange,
  textToSpeech,
  onTextToSpeechChange,
  showKeyboardShortcuts,
  onToggleKeyboardShortcuts,
  onRestart,
}: SettingsModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] p-0 max-h-[80vh] flex flex-col">
        <DialogHeader className="px-8 pt-8 pb-4 flex-shrink-0">
          <DialogTitle className="text-3xl font-bold text-gray-900">
            Options
          </DialogTitle>
        </DialogHeader>
        <div className="px-8 pb-8 space-y-6 overflow-y-auto flex-1 min-h-0">
          {/* Track Progress */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 mb-1">
                Track progress (Preview)
              </h3>
              <p className="text-sm text-gray-600">
                Sort your flashcards to keep track of what you know and what
                you're still learning. Turn progress tracking off if you want to
                quickly review your flashcards.
              </p>
            </div>
            <Switch
              checked={trackProgress}
              onCheckedChange={onTrackProgressChange}
              className="data-[state=checked]:bg-blue-600 mt-1"
            />
          </div>

          {/* Study Only Starred Terms */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">
                Study only starred terms (Preview)
              </h3>
            </div>
            <Switch
              checked={studyStarredOnly}
              onCheckedChange={onStudyStarredOnlyChange}
              className="data-[state=checked]:bg-blue-600"
            />
          </div>

          {/* Front Language */}
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-semibold text-gray-900">Front</h3>
            <Select value={frontLanguage} onValueChange={onFrontLanguageChange}>
              <SelectTrigger className="w-[140px] bg-gray-100 border-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="English">English</SelectItem>
                <SelectItem value="Spanish">Spanish</SelectItem>
                <SelectItem value="French">French</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Keyboard Shortcuts */}
          <KeyboardShortcuts
            showKeyboardShortcuts={showKeyboardShortcuts}
            onToggle={onToggleKeyboardShortcuts}
          />

          {/* 
        //   Text to Speech
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">Text to speech</h3>
            </div>
            <Switch
              checked={textToSpeech}
              onCheckedChange={onTextToSpeechChange}
              className="data-[state=checked]:bg-blue-600"
            />
          </div> */}

          {/* Restart Flashcards */}
          <div className="flex flex-col gap-4">
            {/* <Button variant="outline">Privacy Policy</Button> */}

            <Button onClick={onRestart} variant="destructive">
              Restart Flashcards
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
