import { useRouter } from "next/navigation";
import React from "react";
import { RiAdminFill } from "react-icons/ri";

const AdminButton = () => {
  const router = useRouter();

  return (
    <button
      className="p-1 rounded-2xl absolute right-6 top-6 border-2 border-transparent bg-gradient-to-tr from-blue-400 to-purple-400 bg-clip-padding hover:from-purple-400 hover:to-blue-400 hover:scale-105 transition-all duration-300"
      onClick={() => router.push("/admin")}
    >
      <div className="bg-white p-2 rounded-xl hover:bg-gray-100 transition-all duration-300">
        <RiAdminFill size={24} />
      </div>
    </button>
  );
};

export default AdminButton;
