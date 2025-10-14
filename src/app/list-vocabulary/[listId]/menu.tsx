"use client";

import { Card } from "@/components/ui/card";
import {
  Layers,
  RotateCw,
  FileText,
  Grid3x3,
  Rocket,
  MessageSquare,
} from "lucide-react";
import Link from "next/link";

export default function Menu({ listId }: { listId: string }) {
  const cards = [
    {
      id: 1,
      icon: Layers,
      label: "Flashcards",
      color: "bg-blue-500",
      url: `/list-vocabulary/${listId}/flash-cards`,
    },
    {
      id: 2,
      icon: RotateCw,
      label: "Learn",
      color: "bg-blue-500",
      url: `/list-vocabulary/${listId}/learn`,
    },
    {
      id: 3,
      icon: FileText,
      label: "Test",
      color: "bg-blue-600",
      url: `/list-vocabulary/${listId}/exam`,
    },
  ];
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <Link key={card.id} href={card.url}>
            <Card
              className="group relative overflow-hidden items-center bg-white/80 backdrop-blur-sm border-slate-200 hover:border-blue-300 transition-all duration-300 hover:shadow-xl hover:shadow-blue-100/50 hover:-translate-y-1 cursor-pointer animate-fade-in-up"
              style={{
                animationDelay: `${index * 100}ms`,
                animationFillMode: "both",
              }}
            >
              <div className="p-6 flex items-center gap-4">
                <div
                  className={`${card.color} p-3 rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
                >
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-lg font-semibold text-slate-800 group-hover:text-blue-600 transition-colors duration-300">
                  {card.label}
                </span>
              </div>

              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/5 to-blue-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
