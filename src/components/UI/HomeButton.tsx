import { useRouter } from "next/navigation";
import React from "react";
import { TiHome } from "react-icons/ti";

const HomeButton = () => {
  const router = useRouter();

  return (
    <button
      onClick={() => router.push("/")}
      className="p-2 border bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 hover:bg-gray-50 active:scale-95"
    >
      <TiHome size={28} className="text-gray-700 hover:text-gray-900" />
    </button>
  );
};

export default HomeButton;
