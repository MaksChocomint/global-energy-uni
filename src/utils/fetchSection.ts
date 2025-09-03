import { Section } from "@/types/blockTypes";
import axios from "axios";

export const fetchSection = async (
  sectionName: string,
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>,
  setSection: (section: Section) => void
) => {
  try {
    setIsLoading(true);
    const response = await axios.get(`/api/sections/${sectionName}`);
    setSection(response.data);
  } catch (error) {
    console.error("Ошибка при загрузке секции:", error);
  } finally {
    setIsLoading(false);
  }
};
