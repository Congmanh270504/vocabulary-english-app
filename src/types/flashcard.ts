import { List, Word } from "@/generated/prisma";

export interface ListWithCard extends List {
  cards: Word[];
}
