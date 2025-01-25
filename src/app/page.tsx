"use client";

import Container from "@/components/Container";
import { Section } from "@prisma/client";
import axios from "axios";
import { useRouter } from "next/navigation";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import { RiAdminFill } from "react-icons/ri";

const Main = () => {
  const [sections, setSections] = useState<Section[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSections = async () => {
      try {
        const res = await axios.get(`/api/noTopicsSections`);
        console.log(res.data);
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

  const router = useRouter();

  return (
    <Container styles="p-6 w-full h-screen relative">
      <div className="w-full relative">
        <button
          className="p-1 rounded-2xl absolute right-6 top-6 border-2 border-transparent bg-gradient-to-tr from-blue-400  to-purple-400 bg-clip-padding"
          onClick={() => {
            router.push("/admin");
          }}
        >
          <div className="bg-white p-2 rounded-xl">
            <RiAdminFill size={24} />
          </div>
        </button>
      </div>
      {isLoading ? (
        <div className="text-xl h-full w-full flex items-center justify-center">
          <div>Загрузка...</div>
        </div>
      ) : (
        <div className="mt-12">
          <h1 className="text-3xl font-bold text-center mb-16">
            Mining Chart Analytics
          </h1>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-8 justify-center items-center">
            {sections.map((section) => (
              <div
                key={section.id}
                className="relative h-64 group w-full bg-gray-300 flex items-center justify-center rounded-lg cursor-pointer"
                onClick={() => {
                  router.push(`/${section.linkName}`);
                }}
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
                    <h2 className="font-bold text-3xl text-white">
                      {section.name}
                    </h2>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Container>
  );
};

export default Main;
