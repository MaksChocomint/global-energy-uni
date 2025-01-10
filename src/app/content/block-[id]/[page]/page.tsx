"use client";
import { useParams, usePathname } from "next/navigation";
import BlockDisplay from "@/components/Content/BlockDisplay";

const ContentPage = () => {
  const params = useParams();
  const page = params.page;
  const pathname = usePathname();
  const blockId = pathname.split("/")[2].split("-")[1];

  return (
    <div className="w-full min-h-screen flex flex-col justify-center items-center">
      <BlockDisplay
        initialPage={parseInt(page as string, 10) || 1}
        blockId={blockId}
      />
    </div>
  );
};

export default ContentPage;
