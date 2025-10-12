import { getFlashcardSet } from "@/actions/flashcard";
import { SpinnerCustom } from "@/components/ui/spinner";
import prisma from "@/lib/prisma";
import React from "react";

const Page = async () => {
 return <SpinnerCustom />;
};

export default Page;
