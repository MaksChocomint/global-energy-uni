"use client";
import { useRouter } from "next/navigation";
import React from "react";
import { Fade } from "react-awesome-reveal";
import { useSectionStore } from "@/store/store"; // Импортируем Zustand хранилище

const Info = () => {
  const router = useRouter();
  const { section } = useSectionStore(); // Получаем данные секции из Zustand

  // Если данные секции еще не загружены, отображаем индикатор загрузки
  if (!section) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <Fade triggerOnce>
      <div className="text-center text-black">
        <div className="w-full min-h-screen flex flex-col justify-center items-center">
          <h1 className="text-4xl mb-4">
            {section.name} {/* Используем название секции */}
          </h1>
          <h2 className="text-2xl mb-8">
            {section.subtitle} {/* Используем подзаголовок секции */}
          </h2>
          <button
            className="btn btn1"
            onClick={() => {
              router.push(`${window.location.pathname}/content`, {
                scroll: false,
              });
            }}
          >
            Подробнее
          </button>
        </div>
      </div>
    </Fade>
  );
};

export default Info;
