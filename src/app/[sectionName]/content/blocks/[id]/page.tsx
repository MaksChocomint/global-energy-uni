"use client";
import { useParams } from "next/navigation";
import BlockDisplay from "@/components/Content/BlockDisplay";
import { useState } from "react";

const ContentPage = () => {
  // Используем useParams для получения параметров маршрута
  const params = useParams();

  // Убедимся, что blockId является строкой
  const blockId = typeof params.id === "string" ? params.id : "";

  // Если blockId отсутствует, можно вывести сообщение об ошибке или перенаправить
  if (!blockId) {
    return <div>Ошибка: ID блока не найден</div>;
  }

  return (
    <div className="w-full min-h-screen flex flex-col items-center">
      <BlockDisplay blockId={blockId} />
    </div>
  );
};

export default ContentPage;
