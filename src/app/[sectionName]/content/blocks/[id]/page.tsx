"use client";
import { useParams } from "next/navigation";
import BlockDisplay from "@/components/Content/BlockDisplay";

const ContentPage = () => {
  // Используем useParams для получения параметров маршрута
  const params = useParams();

  // Убедимся, что blockId является строкой
  const blockId = typeof params.id === "string" ? params.id : "";
  const sectionName =
    typeof params.sectionName === "string" ? params.sectionName : "";

  if (!blockId) {
    return <div>Ошибка: ID блока не найден</div>;
  }

  return (
    <div className="w-full min-h-screen flex flex-col items-center">
      <BlockDisplay blockId={blockId} sectionName={sectionName} />
    </div>
  );
};

export default ContentPage;
