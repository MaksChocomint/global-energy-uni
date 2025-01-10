"use client";

import Container from "@/components/Container";
import BackgroundBlock from "@/components/Content/BackgroundBlock";
import Controls from "@/components/UI/Controls";
import { useRouter } from "next/navigation";

const ContentMain = () => {
  const router = useRouter();

  return (
    <div className="w-full min-h-screen flex flex-col text-white">
      <Container styles="w-full h-full my-4 flex flex-col gap-4">
        <Controls />
        <BackgroundBlock
          img="/block-1.JPG"
          title="Блок 1: Анализ направления и технологий"
          handleClick={() => {
            router.push("/content/block-1/1");
          }}
        ></BackgroundBlock>
        <BackgroundBlock
          img="/block-2.jpeg"  // Новая картинка для второго блока
          title="Блок 2: Исследование рынка и конкурентов"
          handleClick={() => {
            router.push("/content/block-2/1");
          }}
        ></BackgroundBlock>
        <BackgroundBlock
          img="/block-3.jpeg"  // Новая картинка для третьего блока
          title="Блок 3: Разработка стратегии и планирование"
          handleClick={() => {
            router.push("/content/block-3/1");
          }}
        ></BackgroundBlock>
      </Container>
    </div>
  );
};

export default ContentMain;