import React from "react";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";

interface TopicNavigationProps {
  currentPage: number;
  totalPages: number;
  onNavigate: (page: number) => void;
}

const TopicNavigation: React.FC<TopicNavigationProps> = ({
  currentPage,
  totalPages,
  onNavigate,
}) => {
  return (
    <div className="py-4">
      <div className="flex justify-center items-center font-bold">
        <button
          onClick={() => onNavigate(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 py-1 mx-1 rounded-md bg-white"
        >
          <FiArrowLeft />
        </button>

        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i}
            className={`px-3 py-1 mx-1 rounded-md ${
              currentPage === i + 1 ? "bg-gray-200" : "bg-white"
            }`}
            onClick={() => onNavigate(i + 1)}
          >
            {i + 1}
          </button>
        ))}

        <button
          onClick={() => onNavigate(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 py-1 mx-1 rounded-md bg-white"
        >
          <FiArrowRight />
        </button>
      </div>
    </div>
  );
};

export default TopicNavigation;
