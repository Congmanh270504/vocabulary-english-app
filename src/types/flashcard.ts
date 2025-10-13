import { List, User, Word, Star } from "@/generated/prisma";

export interface WordWithStars extends Word {
  stars: Star[];
}

export interface ListWithCard extends List {
  words: Word[];
}

export interface ListWithCardUser extends List {
  words: Word[];
  user: User;
}

export interface ListWithWordsAndStars extends List {
  words: WordWithStars[];
  user: User;
}
