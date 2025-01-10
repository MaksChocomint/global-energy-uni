import React, { useState, useEffect, useRef } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import Container from "../Container";
import ChartComponent from "./ChartComponent";
import { Topic, Chart, Text } from "@/types/blockTypes";
import Controls from "../UI/Controls";
import TopicNavigation from "./TopicNavigation";

interface BlockDisplayProps {
  initialPage: number;
  blockId: string;
}

type Item = Chart | Text;

const BlockDisplay: React.FC<BlockDisplayProps> = ({
  initialPage,
  blockId,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const newPathnameRef = useRef<string>(""); // Используем useRef для сохранения значения

  useEffect(() => {
    // Разбиваем путь на массив сегментов
    let newPathnameSegments: string[] = pathname.split("/");

    // Удаляем последний элемент массива
    newPathnameSegments.pop();

    // Объединяем сегменты обратно в строку
    newPathnameRef.current = newPathnameSegments.join("/") + "/";
  }, [pathname]);

  const [topics, setTopics] = useState<Topic[]>([]);
  const [totalTopics, setTotalTopics] = useState(0);
  const [page, setPage] = useState(initialPage);
  const [isLoading, setIsLoading] = useState(true); // Состояние загрузки
  const [blockNotFound, setBlockNotFound] = useState(false); // Состояние "блок не найден"
  const limit = 3;

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const res = await fetch(
          `/api/blocks/${blockId}?page=${page}&limit=${limit}`,
          {
            method: "GET",
          }
        );

        if (!res.ok) {
          // Если блок не найден (например, статус 404)
          setBlockNotFound(true);
          setIsLoading(false);
          return;
        }

        const data = await res.json();
        setTopics(data.topics);
        setTotalTopics(data.totalTopics);
        setIsLoading(false);
      } catch (error) {
        console.error("Ошибка при загрузке данных:", error);
        setBlockNotFound(true);
        setIsLoading(false);
      }
    };

    fetchTopics();
  }, [page, blockId]);

  const totalPages = Math.ceil(totalTopics / limit);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    router.push(`${newPathnameRef.current + newPage}`); // Используем newPathnameRef.current
  };

  const sortByDate = (items: Item[]): Item[] => {
    return items.sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  };

  return (
    <Container styles="p-6">
      {/* Controls всегда отображается */}
      <Controls />

      {/* Условный рендеринг для остального контента */}
      {isLoading ? (
        <div className="text-xl">Загрузка...</div>
      ) : blockNotFound ? (
        <div className="text-xl">Пока такого блока нет</div>
      ) : topics.length === 0 ? (
        <div className="text-xl">В этом блоке пока нет данных</div>
      ) : (
        <>
          <TopicNavigation
            topics={topics}
            currentPage={page}
            totalPages={totalPages}
            onNavigate={handlePageChange}
          />
          {topics.map((topic: Topic) => (
            <div key={topic.id} className="mb-6">
              <h1 className="text-2xl font-bold mb-6">{topic.blockName}</h1>
              <h2 className="text-xl font-semibold mb-2">{topic.name}</h2>
              {sortByDate([...topic.texts, ...topic.charts]).map(
                (item, index) => {
                  const key =
                    "content" in item ? `text-${item.id}` : `chart-${item.id}`;
                  if ("content" in item) {
                    return (
                      <div key={key} className="mb-8">
                        <p className="mb-8 text-justify text-lg">
                          {item.content}
                        </p>
                      </div>
                    );
                  }
                  return (
                    <div key={key} className="bg-white mb-16">
                      <ChartComponent chart={item as Chart} />
                    </div>
                  );
                }
              )}
            </div>
          ))}
          <div className="flex items-center justify-center mt-10 w-full">
            <TopicNavigation
              topics={topics}
              currentPage={page}
              totalPages={totalPages}
              onNavigate={handlePageChange}
            />
          </div>
        </>
      )}
    </Container>
  );
};

export default BlockDisplay;
