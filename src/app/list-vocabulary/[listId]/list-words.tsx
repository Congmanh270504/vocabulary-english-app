"use client";

import { useState, useMemo, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Star, Volume2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import { ListWithWordsAndStars } from "@/types/flashcard";
import { setStarWord } from "@/actions/star";
import { toast } from "sonner";
import { useStarContext } from "./layout-list-vocabulary";

interface ListWordsProps {
  listWords: ListWithWordsAndStars;
  userId: string;
}

export default function ListWords({ listWords, userId }: ListWordsProps) {
  const { starStates, updateStarState } = useStarContext();

  // Convert database data to component format using shared star state
  const cards = useMemo(() => {
    return listWords.words.map((word) => ({
      id: word.id, // Use string id directly
      term: word.term,
      definition: word.definition,
      starred: starStates[word.id] || false, // Use shared star state
    }));
  }, [listWords, starStates]);

  const [viewMode, setViewMode] = useState<
    "both" | "hide-term" | "hide-definition"
  >("both");
  const [selectedAll, setSelectedAll] = useState(false);

  const toggleStar = async (id: string) => {
    const currentCard = cards.find((card) => card.id === id);
    if (!currentCard) return;

    try {
      // Optimistic update using shared star context
      const newStarState = !currentCard.starred;
      updateStarState(id, newStarState);

      // Call server action to update star status
      const response = await setStarWord(id, newStarState, userId);

      if (response.status !== 200) {
        toast.error(response.message || "Failed to update star status");
        // Revert the change if the server action fails
        updateStarState(id, currentCard.starred);
      }
    } catch (error) {
      toast.error("Failed to update star status");
      // Revert the change if error occurs
      updateStarState(id, currentCard.starred);
    }
  };

  const speakTerm = (term: string) => {
    if ("speechSynthesis" in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      const justTerm = term.split("(")[0]; // dont read (v/n)

      const utterance = new SpeechSynthesisUtterance(justTerm);
      utterance.lang = "en-US";
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleSelectAll = async () => {
    const newSelectedAllState = !selectedAll;
    setSelectedAll(newSelectedAllState);

    // Update all cards' star state
    try {
      const updatePromises = cards.map(async (card) => {
        updateStarState(card.id, newSelectedAllState);
        return setStarWord(card.id, newSelectedAllState, userId);
      });

      await Promise.all(updatePromises);
    } catch (error) {
      toast.error("Failed to update star status for some items");
      // Revert if error occurs
      setSelectedAll(!newSelectedAllState);
      cards.forEach((card) => {
        updateStarState(card.id, !newSelectedAllState);
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-12">
      <div>
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold text-orange-500">
            Still learning ({cards.filter((card) => card.starred).length})
          </h1>
        </div>

        <p className="text-slate-600 mb-6">
          You've started learning these terms. Keep it up!
        </p>

        {/* View Mode Radio Buttons */}
        <Card className="p-4 mb-6 bg-white/80 backdrop-blur-sm border-slate-200">
          <RadioGroup
            value={viewMode}
            onValueChange={(value) => setViewMode(value as any)}
          >
            <div className="flex gap-6">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="both" id="both" />
                <Label htmlFor="both" className="cursor-pointer font-medium">
                  Show both
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="hide-term" id="hide-term" />
                <Label
                  htmlFor="hide-term"
                  className="cursor-pointer font-medium"
                >
                  Hide term
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="hide-definition" id="hide-definition" />
                <Label
                  htmlFor="hide-definition"
                  className="cursor-pointer font-medium"
                >
                  Hide definition
                </Label>
              </div>
            </div>
          </RadioGroup>
        </Card>

        {/* Flashcard List */}
        <div className="space-y-4">
          {cards.map(
            (card, index) =>
              card.starred && (
                <Card
                  key={card.id}
                  className="group bg-white/80 backdrop-blur-sm border-slate-200 hover:border-blue-300 hover:shadow-lg transition-all duration-300 animate-fade-in-up"
                  style={{
                    animationDelay: `${index * 50}ms`,
                    animationFillMode: "both",
                  }}
                >
                  <div className="p-6 flex items-center justify-between gap-6">
                    {/* Term */}
                    <div className="flex-1 min-w-0">
                      {viewMode !== "hide-term" ? (
                        <p className="text-lg font-medium text-slate-800">
                          {card.term}
                        </p>
                      ) : (
                        <p className="text-lg font-medium text-slate-400 select-none blur-sm">
                          {card.term}
                        </p>
                      )}
                    </div>

                    {/* Definition */}
                    <div className="flex-1 min-w-0">
                      {viewMode !== "hide-definition" ? (
                        <p className="text-lg text-slate-700">
                          {card.definition}
                        </p>
                      ) : (
                        <p className="text-lg text-slate-400 select-none blur-sm">
                          {card.definition}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleStar(card.id)}
                        className="transition-transform hover:scale-110 active:scale-95"
                        aria-label="Toggle star"
                      >
                        <Star
                          className={`w-6 h-6 transition-colors ${
                            card.starred
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-slate-400 hover:text-slate-600"
                          }`}
                        />
                      </button>
                      <button
                        onClick={() => speakTerm(card.term)}
                        className="transition-all hover:scale-110 active:scale-95 hover:text-blue-600"
                        aria-label="Play audio"
                      >
                        <Volume2 className="w-6 h-6 text-slate-600 hover:text-blue-600 transition-colors" />
                      </button>
                    </div>
                  </div>
                </Card>
              )
          )}
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold text-[#59E8B5]">
            Mastered ({cards.length})
          </h1>
          <Button
            variant="ghost"
            onClick={toggleSelectAll}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-800 transition-colors"
          >
            <Star
              className={`w-5 h-5 ${
                selectedAll ? "fill-yellow-400 text-yellow-400" : ""
              }`}
            />
            <span className="text-sm font-medium">Select all</span>
          </Button>
        </div>

        <p className="text-slate-600 mb-6">
          You've been getting these terms right!
        </p>

        {/* View Mode Radio Buttons */}
        <Card className="p-4 mb-6 bg-white/80 backdrop-blur-sm border-slate-200">
          <RadioGroup
            value={viewMode}
            onValueChange={(value) => setViewMode(value as any)}
          >
            <div className="flex gap-6">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="both" id="both" />
                <Label htmlFor="both" className="cursor-pointer font-medium">
                  Show both
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="hide-term" id="hide-term" />
                <Label
                  htmlFor="hide-term"
                  className="cursor-pointer font-medium"
                >
                  Hide term
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="hide-definition" id="hide-definition" />
                <Label
                  htmlFor="hide-definition"
                  className="cursor-pointer font-medium"
                >
                  Hide definition
                </Label>
              </div>
            </div>
          </RadioGroup>
        </Card>

        {/* Flashcard List */}
        <div className="space-y-4">
          {cards.map(
            (card, index) =>
              !card.starred && (
                <Card
                  key={card.id}
                  className="group bg-white/80 backdrop-blur-sm border-slate-200 hover:border-blue-300 hover:shadow-lg transition-all duration-300 animate-fade-in-up"
                  style={{
                    animationDelay: `${index * 50}ms`,
                    animationFillMode: "both",
                  }}
                >
                  <div className="p-6 flex items-center justify-between gap-6">
                    {/* Term */}
                    <div className="flex-1 min-w-0">
                      {viewMode !== "hide-term" ? (
                        <p className="text-lg font-medium text-slate-800">
                          {card.term}
                        </p>
                      ) : (
                        <p className="text-lg font-medium text-slate-400 select-none blur-sm">
                          {card.term}
                        </p>
                      )}
                    </div>

                    {/* Definition */}
                    <div className="flex-1 min-w-0">
                      {viewMode !== "hide-definition" ? (
                        <p className="text-lg text-slate-700">
                          {card.definition}
                        </p>
                      ) : (
                        <p className="text-lg text-slate-400 select-none blur-sm">
                          {card.definition}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleStar(card.id)}
                        className="transition-transform hover:scale-110 active:scale-95"
                        aria-label="Toggle star"
                      >
                        <Star
                          className={`w-6 h-6 transition-colors ${
                            card.starred
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-slate-400 hover:text-slate-600"
                          }`}
                        />
                      </button>
                      <button
                        onClick={() => speakTerm(card.term)}
                        className="transition-all hover:scale-110 active:scale-95 hover:text-blue-600"
                        aria-label="Play audio"
                      >
                        <Volume2 className="w-6 h-6 text-slate-600 hover:text-blue-600 transition-colors" />
                      </button>
                    </div>
                  </div>
                </Card>
              )
          )}
        </div>
      </div>
    </div>
  );
}
