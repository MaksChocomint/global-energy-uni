import { useRouter } from "next/navigation";
import React from "react";
import { TiArrowLeftThick } from "react-icons/ti";

const BackArrow = () => {
  const router = useRouter();

  return (
    <button
      onClick={() => router.back()}
      className="p-2 border bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 hover:bg-gray-50 active:scale-95"
    >
      <TiArrowLeftThick
        size={32}
        className="text-gray-700 hover:text-gray-900"
      />
    </button>
  );
};

export default BackArrow;
