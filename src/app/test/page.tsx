import { SpinnerCustom } from "@/components/ui/spinner";
import prisma from "@/lib/prisma";
import React from "react";

const Page = async () => {
//   const deleted = await prisma.list.deleteMany();
  return <SpinnerCustom />;
};

export default Page;
