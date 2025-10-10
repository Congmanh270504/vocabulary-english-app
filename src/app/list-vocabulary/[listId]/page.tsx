import React from "react";
interface PageProps {
  params: Promise<{
    listId: string;
  }>;
}

const Page = async ({ params }: PageProps) => {
  const { listId } = await params;

  return <div>List ID: {listId}</div>;
};

export default Page;
