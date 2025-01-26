"use client";
import { useEffect, useState, use } from "react"; // Добавляем use
import { useRouter } from "next/navigation";
import axios from "axios";
import Container from "@/components/Container";
import HomeSection from "@/components/Home/HomeSection";
import Image from "next/image";
import Controls from "@/components/UI/Controls";
import AdminButton from "@/components/Admin/AdminButton";
import { useSectionStore } from "@/store/store";
import { fetchSection } from "@/utils/fetchSection";

export default function SectionPage({
  params,
}: {
  params: Promise<{ sectionName: string }>; // params теперь Promise
}) {
  const { section, setSection } = useSectionStore();
  const [isLoading, setIsLoading] = useState(true); // Состояние для загрузки

  // Разворачиваем params с помощью use()
  const { sectionName } = use(params);

  // Функция для получения данных секции с использованием axios

  // При монтировании компонента извлекаем sectionName и загружаем данные
  useEffect(() => {
    if (sectionName) {
      fetchSection(sectionName, setIsLoading, setSection);
    }
  }, [sectionName]);

  return (
    <main className="relative w-full min-h-screen">
      <div className="absolute inset-0 -z-10">
        <Image
          src="/gorniy_logo.jpg"
          alt="Gorniy Logo"
          layout="fill"
          objectFit="cover"
          objectPosition="50% 60%"
          className="opacity-30 select-none"
          style={{ filter: "blur(8px)" }}
        />
      </div>
      <div className="absolute inset-0 "></div>
      <Container styles="relative z-10">
        <div className="w-full relative">
          <Controls />
          <AdminButton />
        </div>
        {/* Отображаем индикатор загрузки, если данные загружаются */}
        {isLoading ? (
          <div className="flex justify-center items-center h-screen">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
          </div>
        ) : (
          <HomeSection />
        )}
      </Container>
    </main>
  );
}
