import { Card } from "@/components/ui/card";
import { BookOpen } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ListWithCardOwner } from "@/types/flashcard";

export function FlashcardSetCard({ set }: { set: ListWithCardOwner }) {
  return (
    <Card className="group cursor-pointer transition-all hover:border-primary/50 hover:shadow-md">
      <div className="flex items-start gap-4 p-5">
        {/* Flashcard Icon */}
        <div className="flex-shrink-0">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
            <BookOpen className="h-6 w-6" />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="mb-2 font-semibold text-foreground leading-tight line-clamp-2">
            {set.title}
          </h3>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>
              {set.description ? set.description : "Flashcard set"}
              <span className="mx-1.5">•</span>
              {set._count.words} {set._count.words === 1 ? "term" : "terms"}
            </span>
            <span>•</span>
            <span className="flex items-center gap-2">
              by{" "}
              <Avatar>
                <AvatarImage src={set.user.img || ""} />
                <AvatarFallback>CN</AvatarFallback>
              </Avatar>{" "}
              {set.user.username}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
