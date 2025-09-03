"use client";

import Container from "@/components/Container";
import BackgroundBlock from "@/components/Content/BackgroundBlock";
import Controls from "@/components/UI/Controls";
import { useSectionStore } from "@/store/store";
import { fetchSection } from "@/utils/fetchSection";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";

const ContentMain = ({
  params,
}: {
  params: Promise<{ sectionName: string }>; // params теперь Promise
}) => {
  const { sectionName } = use(params);
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true); // Состояние для загрузки
  const { section, setSection } = useSectionStore();
  let blockCounter = 0;

  useEffect(() => {
    if (section === null) {
      fetchSection(sectionName, setIsLoading, setSection);
    }
    setIsLoading(false);
  }, [section]);

  return (
    <div className="w-full min-h-screen flex flex-col text-white">
      <Container styles="w-full h-full my-4 flex flex-col gap-4">
        <Controls />
        {isLoading ? (
          <div className="flex justify-center items-center h-screen">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
          </div>
        ) : section?.blocks && section.blocks.length > 0 ? (
          section.blocks.map((block) => {
            blockCounter += 1;
            return (
              <BackgroundBlock
                key={block.id}
                img={block.imageUrl || "/block-1.JPG"}
                title={`Блок ${blockCounter} : ${block.name}`}
                handleClick={() => {
                  router.push(
                    `${window.location.pathname}/blocks/${block.id}`,
                    {
                      scroll: false,
                    }
                  );
                }}
              ></BackgroundBlock>
            );
          })
        ) : (
          <div className="flex justify-center items-center h-screen">
            <p className="text-2xl text-gray-500">
              В этом разделе пока нет блоков.
            </p>
          </div>
        )}
      </Container>
    </div>
  );
};

export default ContentMain;
