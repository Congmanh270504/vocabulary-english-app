"use client";

import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

type ParsedCard = {
  word: string;
  definition: string;
};

export default function ImportFlashcardList({
  handleCloseImport,
}: {
  handleCloseImport: () => void;
}) {
  const [inputText, setInputText] = useState("");
  const [termDelimiter, setTermDelimiter] = useState("tab");
  const [cardDelimiter, setCardDelimiter] = useState("newline");
  const [customTermDelimiter, setCustomTermDelimiter] = useState("|");
  const [customCardDelimiter, setCustomCardDelimiter] = useState(" ");
  const [parsedCards, setParsedCards] = useState<ParsedCard[]>([]);
  const [error, setError] = useState(false);
  const getPlaceholder = () => {
    let termSep =
      termDelimiter === "tab"
        ? " "
        : termDelimiter === "comma"
        ? ", "
        : customTermDelimiter || "|";

    let cardSep =
      cardDelimiter === "newline"
        ? "\n"
        : cardDelimiter === "semicolon"
        ? "; "
        : customCardDelimiter || " | ";

    const examples = [
      `Word 1${termSep}Definition 1`,
      `Word 2${termSep}Definition 2`,
      `Word 3${termSep}Definition 3`,
    ];

    return examples.join(cardSep);
  };

  const parseInput = (
    text: string,
    termDel?: string,
    cardDel?: string,
    customTermDel?: string,
    customCardDel?: string
  ) => {
    if (!text.trim()) {
      setParsedCards([]);
      return;
    }

    const currentTermDelimiter = termDel || termDelimiter;
    const currentCardDelimiter = cardDel || cardDelimiter;
    const currentCustomTermDelimiter = customTermDel || customTermDelimiter;
    const currentCustomCardDelimiter = customCardDel || customCardDelimiter;

    let termSeparator =
      currentTermDelimiter === "tab"
        ? "\t"
        : currentTermDelimiter === "comma"
        ? ","
        : currentTermDelimiter === "custom-term"
        ? currentCustomTermDelimiter
        : "\t"; // default fallback

    let cardSeparator =
      currentCardDelimiter === "newline"
        ? "\n"
        : currentCardDelimiter === "semicolon"
        ? ";"
        : currentCardDelimiter === "custom-card"
        ? currentCustomCardDelimiter
        : "\n"; // default fallback

    console.log("cardSeparator:", cardSeparator);

    const lines = text.split(cardSeparator);
    console.log("lines:", lines);
    const cards: ParsedCard[] = [];

    lines.forEach((line) => {
      const trimmedLine = line.trim();
      if (trimmedLine) {
        const parts = trimmedLine.split(termSeparator);
        if (parts.length >= 2) {
          cards.push({
            word: parts[0].trim(),
            definition: parts.slice(1).join(termSeparator).trim(),
          });
        }
      }
    });

    setParsedCards(cards);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setInputText(text);
    parseInput(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const target = e.target as HTMLTextAreaElement;
      const start = target.selectionStart;
      const end = target.selectionEnd;

      // Insert tab character at cursor position
      const newValue =
        inputText.substring(0, start) + "\t" + inputText.substring(end);
      setInputText(newValue);
      parseInput(newValue);

      // Move cursor after the inserted tab
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 1;
      }, 0);
    }
  };

  const handleTermDelimiterChange = (value: string) => {
    console.log("Term delimiter changed:", value);
    setTermDelimiter(value);
    console.log("Custom term delimiter:", inputText);
    parseInput(inputText, value);
  };

  const handleCardDelimiterChange = (value: string) => {
    console.log("Card delimiter changed:", value);
    setCardDelimiter(value);
    console.log("Custom card delimiter:", inputText);
    parseInput(inputText, undefined, value);
  };

  const handleImport = () => {
    console.log("Importing flashcards:", parsedCards);
  };

  const handleCustomDelimiterChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    isCardDelimiter: boolean
  ) => {
    const value = e.target.value;
    if (isCardDelimiter) {
      if (value.trim() === customTermDelimiter.trim()) {
        setError(true);
        return;
      }
      setCustomCardDelimiter(value);
      setError(false);
      if (cardDelimiter === "custom-card") {
        console.log("value", value);
        parseInput(inputText, undefined, "custom-card", value);
      }
    } else {
      if (value.trim() === customCardDelimiter.trim()) {
        setError(true);
        return;
      }
      setCustomTermDelimiter(value);
      setError(false);
      if (termDelimiter === "custom-term") {
        parseInput(inputText, "custom-term", undefined, value);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto p-8">
        <div className="mb-8">
          <Button
            variant="ghost"
            size="icon"
            className="mb-4"
            onClick={handleCloseImport}
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
          <div className="mb-6">
            <h1 className="text-xl  text-slate-900 mb-2">
              Import your data.{" "}
              <span className=" text-slate-600">
                Copy and Paste your data here (from Word, Excel, Google Docs,
                etc.)
              </span>
            </h1>
          </div>

          <Textarea
            placeholder={getPlaceholder()}
            value={inputText}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            className="min-h-[200px] text-sm mb-6 border-slate-300 focus:border-slate-400"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-sm  text-slate-900 mb-4">
                Between term and definition
              </h3>
              <RadioGroup
                value={termDelimiter}
                onValueChange={handleTermDelimiterChange}
              >
                <div className="flex items-center space-x-2 mb-3">
                  <RadioGroupItem value="tab" id="term-tab" />
                  <Label htmlFor="term-tab" className=" cursor-pointer">
                    Tab
                  </Label>
                </div>
                <div className="flex items-center space-x-2 mb-3">
                  <RadioGroupItem value="comma" id="term-comma" />
                  <Label htmlFor="term-comma" className=" cursor-pointer">
                    Comma
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="custom-term" id="term-custom" />
                  <Label htmlFor="term-custom" className=" cursor-pointer">
                    Custom
                  </Label>
                  <Input
                    type="text"
                    placeholder="Custom"
                    value={customTermDelimiter}
                    onChange={(e) => {
                      handleCustomDelimiterChange(e, false);
                    }}
                    onFocus={() => setTermDelimiter("custom-term")}
                    className="w-32 h-8 bg-slate-50 border-slate-300"
                  />
                </div>
              </RadioGroup>
            </div>

            <div>
              <h3 className="text-sm  text-slate-900 mb-4">Between cards</h3>
              <RadioGroup
                value={cardDelimiter}
                onValueChange={handleCardDelimiterChange}
              >
                <div className="flex items-center space-x-2 mb-3">
                  <RadioGroupItem value="newline" id="card-newline" />
                  <Label htmlFor="card-newline" className=" cursor-pointer">
                    New line
                  </Label>
                </div>
                <div className="flex items-center space-x-2 mb-3">
                  <RadioGroupItem value="semicolon" id="card-semicolon" />
                  <Label htmlFor="card-semicolon" className=" cursor-pointer">
                    Semicolon
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="custom-card" id="card-custom" />
                  <Label htmlFor="card-custom" className=" cursor-pointer">
                    Custom
                  </Label>
                  <Input
                    type="text"
                    placeholder="Custom"
                    value={customCardDelimiter}
                    onChange={(e) => {
                      handleCustomDelimiterChange(e, true);
                    }}
                    onFocus={() => setCardDelimiter("custom-card")}
                    className="w-32 h-8 bg-slate-50 border-slate-300"
                  />
                </div>
              </RadioGroup>
            </div>
            {error && (
              <p className="text-sm text-red-600 col-span-1 md:col-span-2">
                Custom term and card delimiters must be different.
              </p>
            )}
          </div>

          <div className="border-t border-slate-200 pt-6">
            <h3 className="text-sm  text-slate-900 mb-2">
              Preview{" "}
              <span className=" text-slate-600">
                {parsedCards.length} cards
              </span>
            </h3>
            {parsedCards.length === 0 ? (
              <p className="text-sm text-slate-600">Nothing to preview yet.</p>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {parsedCards.map((card, index) => (
                  <div
                    key={index}
                    className="flex gap-4 p-3 bg-slate-50 rounded-md border border-slate-200"
                  >
                    <div className="flex-1">
                      <p className="text-xs text-slate-500 mb-1">Term</p>
                      <p className="text-sm text-slate-900">{card.word}</p>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-slate-500 mb-1">Definition</p>
                      <p className="text-sm text-slate-900">
                        {card.definition}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <Button variant="outline" className="px-6">
            Cancel Import
          </Button>
          <Button
            onClick={handleImport}
            disabled={parsedCards.length === 0}
            className="px-6 bg-slate-900 hover:bg-slate-800 text-white"
          >
            Import
          </Button>
        </div>
      </div>
    </div>
  );
}
