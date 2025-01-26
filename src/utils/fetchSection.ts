import { Section } from "@prisma/client";
import axios from "axios";

export const fetchSection = async (sectionName: string, setIsLoading: React.Dispatch<React.SetStateAction<boolean>>, setSection:(section: Section) => void) => {
    
    try {
      setIsLoading(true); // Начинаем загрузку
      const response = await axios.get(`/api/sections/${sectionName}`);
      setSection(response.data); // Сохраняем данные секции в Zustand
    } catch (error) {
      console.error("Ошибка при загрузке секции:", error);
    } finally {
      setIsLoading(false); // Завершаем загрузку
    }
  };