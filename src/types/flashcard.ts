import { List, User, Word } from "@/generated/prisma";

export interface ListWithCard extends List {
  words: Word[];
}

export interface ListWithCardUser extends List {
  words: Word[];
  user: User;
}
