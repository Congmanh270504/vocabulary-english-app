import { List, User, Word, Star, Recent } from "@/generated/prisma";

export interface WordWithStars extends Word {
  stars: Star[];
}

export interface ListWithCard extends List {
  words: Word[];
}

export interface ListWithCardOwner extends List {
  user: User;
  _count: {
    words: number;
  };
}

export interface ListWithWordsAndStars extends List {
  words: WordWithStars[];
  user: User;
}

export interface RecentList extends Recent {
  list: List & ListWithCardOwner;
}
