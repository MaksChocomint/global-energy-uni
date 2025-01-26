import { motion } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React from "react";
import { Section } from "@prisma/client"; // Импортируем тип Section из Prisma

interface SectionCardProps {
  section: Section; // Используем тип Section из Prisma
}

export const SectionCard: React.FC<SectionCardProps> = ({ section }) => {
  const router = useRouter();

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="relative h-64 group w-full bg-gray-300 flex items-center justify-center rounded-lg cursor-pointer"
      onClick={() => router.push(`/${section.linkName}`)}
    >
      <Image
        src={section?.imageUrl || "/block-1.JPG"}
        alt="Background Image"
        layout="fill"
        objectFit="cover"
        objectPosition="center"
        quality={100}
        className="absolute inset-0 z-0 transition-transform duration-500 ease-in-out group-hover:blur-sm group-hover:scale-105"
      />
      <div className="relative z-10 flex items-center h-full">
        <div className="w-2/3 bg-sky-800 bg-opacity-70 p-4 transition-all duration-500 ease-in-out group-hover:bg-opacity-80 group-hover:scale-105">
          <h2 className="font-bold text-3xl text-white">{section.name}</h2>
        </div>
      </div>
    </motion.div>
  );
};
