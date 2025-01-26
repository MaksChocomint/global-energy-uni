"use client";

import Container from "@/components/Container";
import { Section } from "@prisma/client"; // Импортируем тип Section из Prisma
import axios from "axios";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { RiAdminFill } from "react-icons/ri";
import { SectionCard } from "@/components/SectionCard";
import AdminButton from "@/components/Admin/AdminButton";

const Main = () => {
  const [sections, setSections] = useState<Section[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSections = async () => {
      try {
        const res = await axios.get(`/api/noTopicsSections`);

        if (res.status !== 200) throw new Error("Sections not found");

        setSections(res.data);
        setIsLoading(false);
      } catch (error) {
        console.error("Error loading data:", error);
        setIsLoading(false);
      }
    };

    fetchSections();
  }, []);

  return (
    <Container styles="p-6 w-full h-screen relative">
      <div className="w-full relative">
        <AdminButton />
      </div>
      {isLoading ? (
        <div className="animate-pulse flex space-x-4 mt-24">
          <div className="w-full grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-8 justify-center items-center">
            <div className="h-64 bg-gray-300 rounded"></div>
            <div className="h-64 bg-gray-300 rounded"></div>
            <div className="h-64 bg-gray-300 rounded"></div>
            <div className="h-64 bg-gray-300 rounded"></div>
            <div className="h-64 bg-gray-300 rounded"></div>
            <div className="h-64 bg-gray-300 rounded"></div>
            <div className="h-64 bg-gray-300 rounded"></div>
            <div className="h-64 bg-gray-300 rounded"></div>
            <div className="h-64 bg-gray-300 rounded"></div>
          </div>
        </div>
      ) : (
        <div className="mt-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-8 justify-center items-center">
            {sections.map((section) => (
              <SectionCard key={section.id} section={section} />
            ))}
          </div>
        </div>
      )}
    </Container>
  );
};

export default Main;
