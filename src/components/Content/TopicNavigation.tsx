import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Topic } from "@/types/blockTypes";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";

interface TopicNavigationProps {
  topics: Topic[];
  currentPage: number;
  totalPages: number;
  onNavigate: (page: number) => void;
}

const TopicNavigation: React.FC<TopicNavigationProps> = ({
  topics,
  currentPage,
  totalPages,
  onNavigate,
}) => {
  const router = useRouter();
  const pathname = usePathname();

  const handleNavigation = (page: number) => {
    if (page < 1 || page > totalPages) return; // Проверяем, что страница в допустимых пределах
    onNavigate(page);

    // Формируем новый путь
    const newPathnameSegments = pathname.split("/");
    newPathnameSegments.pop(); // Удаляем последний сегмент (текущую страницу)
    const newPathname = newPathnameSegments.join("/") + "/"; // Собираем новый путь

    router.push(`${newPathname + page}`); // Переходим на новую страницу
  };

  return (
    <div className="flex justify-between items-center mb-4 font-bold">
      <div className="flex space-x-2">
        {/* Кнопки для перехода на предыдущую и следующую страницу */}
        <button
          onClick={() => handleNavigation(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 py-1 mx-1 rounded-md bg-white "
        >
          <FiArrowLeft />
        </button>

        {/* Кнопки для перехода на конкретную страницу */}
        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i}
            className={`px-3 py-1 mx-1 rounded-md ${
              currentPage === i + 1 ? "bg-gray-200" : "bg-white"
            }`}
            onClick={() => handleNavigation(i + 1)}
          >
            {i + 1}
          </button>
        ))}

        {/* Кнопка для перехода на следующую страницу */}
        <button
          onClick={() => handleNavigation(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 py-1 mx-1 rounded-md bg-white "
        >
          <FiArrowRight />
        </button>
      </div>
    </div>
  );
};

export default TopicNavigation;
