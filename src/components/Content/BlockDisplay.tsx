import React, { useState, useEffect, use } from "react";
import Container from "../Container";
import ChartComponent from "./ChartComponent";
import { Topic, Chart, Text, Block } from "@/types/blockTypes";
import Controls from "../UI/Controls";
import TopicNavigation from "./TopicNavigation";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import { FaFileDownload } from "react-icons/fa";
import axios from "axios";
import { fetchSection } from "@/utils/fetchSection";
import { useRouter } from "next/navigation";
import { useSectionStore } from "@/store/store";

type Item = Chart | Text;

const BlockDisplay = ({
  blockId,
  sectionName,
}: {
  blockId: string;
  sectionName: string; // params теперь Promise
}) => {
  const [isLoading, setIsLoading] = useState(true); // Состояние для загрузки
  const { section, setSection } = useSectionStore();
  const [currentBlock, setCurrentBlock] = useState<Block | null>(null);
  const [allTopics, setAllTopics] = useState<Topic[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [totalTopics, setTotalTopics] = useState(0);
  const [page, setPage] = useState(1);
  const [isPDFGenerating, setIsPDFGenerating] = useState(false);
  const [blockNotFound, setBlockNotFound] = useState(false);
  const limit = 3; // Количество топиков на странице

  useEffect(() => {
    if (section) {
      const foundBlock = section.blocks.find(
        (block) => block.id.toString() === blockId
      );

      if (foundBlock) {
        setCurrentBlock(foundBlock);
        setAllTopics(foundBlock.topics);
        setTotalTopics(foundBlock.topics.length);
      } else {
        setBlockNotFound(true);
      }
      setIsLoading(false);
    } else {
      fetchSection(sectionName, setIsLoading, setSection);
    }
  }, [section, blockId]);

  // Отключение скроллинга при генерации PDF
  useEffect(() => {
    if (isPDFGenerating) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  }, [isPDFGenerating]);

  useEffect(() => {
    if (!isPDFGenerating) {
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      setTopics(allTopics.slice(startIndex, endIndex));
    } else {
      setTopics(allTopics);
    }
  }, [page, allTopics, isPDFGenerating]);

  const totalPages = Math.ceil(totalTopics / limit);

  const handlePageChange = (newPage: number) => setPage(newPage);

  const sortByDate = (items: Item[]) =>
    items.sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

  const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
    let binary = "";
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  };

  const loadFonts = async () => {
    const [regularFont, boldFont] = await Promise.all([
      fetch("/fonts/Roboto-Regular.ttf").then((res) => res.arrayBuffer()),
      fetch("/fonts/Roboto-Bold.ttf").then((res) => res.arrayBuffer()),
    ]);

    return {
      regular: arrayBufferToBase64(regularFont),
      bold: arrayBufferToBase64(boldFont),
    };
  };

  const generateTextPDF = async (topics: Topic[]) => {
    setIsPDFGenerating(true);
    const { regular, bold } = await loadFonts();

    const pdf = new jsPDF("p", "mm", "a4");

    pdf.addFileToVFS("Roboto-Regular.ttf", regular);
    pdf.addFileToVFS("Roboto-Bold.ttf", bold);
    pdf.addFont("Roboto-Regular.ttf", "Roboto", "normal");
    pdf.addFont("Roboto-Bold.ttf", "Roboto", "bold");
    pdf.setFont("Roboto");

    let yOffset = 20; // Начальное смещение по вертикали
    let figureCounter = 1;

    // Функция для добавления текста с выравниванием по ширине
    const addTextWithJustification = (
      text: string,
      x: number,
      y: number,
      maxWidth: number,
      font: "normal" | "bold" = "normal",
      fontSize: number = 10
    ) => {
      pdf.setFont("Roboto", font);
      pdf.setFontSize(fontSize);
      const lines = pdf.splitTextToSize(text, maxWidth);
      lines.forEach((line: string) => {
        pdf.text(line, x, y, { maxWidth, align: "justify" });
        y += 6; // Межстрочный интервал
      });
      return y;
    };

    // Функция для добавления графика в PDF
    const addChartToPDF = async (chartId: string, y: number) => {
      const chartElement = document.getElementById(chartId);
      if (chartElement) {
        await new Promise((resolve) => setTimeout(resolve, 500)); // Ожидание рендеринга графика
        const canvas = await html2canvas(chartElement);
        const imgData = canvas.toDataURL("image/png");
        const imgWidth = 160; // Ширина изображения
        const imgHeight = (canvas.height * imgWidth) / canvas.width; // Высота изображения

        // Проверка, поместится ли график на текущую страницу
        if (y + imgHeight > pdf.internal.pageSize.getHeight() - 20) {
          pdf.addPage(); // Добавляем новую страницу
          y = 20; // Сбрасываем смещение
        }

        const x = (pdf.internal.pageSize.getWidth() - imgWidth) / 2; // Центрирование графика
        pdf.addImage(imgData, "PNG", x, y, imgWidth, imgHeight);
        y += imgHeight + 5;

        // Добавление подписи к графику
        pdf.setFontSize(8);
        pdf.setFont("Roboto", "normal");
        pdf.text(`Рисунок ${figureCounter}`, x + imgWidth / 2, y, {
          align: "center",
        });
        figureCounter++;
        return y + 10;
      }
      return y;
    };

    // Отображение всех графиков перед генерацией PDF
    const allCharts = topics.flatMap((topic) => topic.charts);
    allCharts.forEach((chart) => {
      const chartElement = document.getElementById(`chart-${chart.id}`);
      if (chartElement) {
        chartElement.style.display = "block";
      }
    });

    await new Promise((resolve) => setTimeout(resolve, 1000)); // Ожидание рендеринга

    // Генерация PDF для каждого топика
    for (const [index, topic] of topics.entries()) {
      // Проверка, нужно ли добавить новую страницу перед добавлением топика
      if (yOffset > pdf.internal.pageSize.getHeight() - 20) {
        pdf.addPage();
        yOffset = 20;
      }

      yOffset = addTextWithJustification(
        topic.name || "Без названия",
        20,
        yOffset,
        180,
        "bold",
        13
      );

      const sortedItems = sortByDate([...topic.texts, ...topic.charts]);

      for (const item of sortedItems) {
        if ("content" in item) {
          yOffset = addTextWithJustification(
            item.content || "",
            20,
            yOffset,
            180
          );
        } else {
          yOffset = await addChartToPDF(`chart-${item.id}`, yOffset);
        }

        // Проверка, нужно ли добавить новую страницу после добавления элемента
        if (yOffset > pdf.internal.pageSize.getHeight() - 20) {
          pdf.addPage();
          yOffset = 20;
        }
      }

      // Добавление новой страницы после каждого топика (кроме последнего)
      if (index < topics.length - 1 && yOffset > 20) {
        pdf.addPage();
        yOffset = 20;
      }
    }

    pdf.save("topics.pdf");
    setIsPDFGenerating(false);
  };

  return (
    <Container styles="p-6 w-full h-screen relative">
      {isPDFGenerating && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg text-center">
            <div className="text-xl mb-4">
              Подготавливаем PDF к скачиванию...
            </div>
            <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12 mb-4 mx-auto"></div>
          </div>
        </div>
      )}
      <Controls />

      {isLoading ? (
        <div className="flex justify-center items-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
        </div>
      ) : blockNotFound ? (
        <div className="text-xl h-full w-full flex items-center justify-center">
          <div>Пока такого блока нет</div>
        </div>
      ) : topics.length === 0 ? (
        <div className="text-xl h-full w-full flex items-center justify-center">
          <div>В этом блоке пока нет данных</div>
        </div>
      ) : (
        <>
          <div className="flex justify-between w-full items-center">
            <TopicNavigation
              currentPage={page}
              totalPages={totalPages}
              onNavigate={handlePageChange}
            />
            <button
              onClick={() => generateTextPDF(allTopics)}
              className="mt-4 border-4 border-red-400 text-black px-4 py-2 rounded-xl flex items-center font-medium gap-2 text-lg"
            >
              <FaFileDownload size={20} />
              PDF
            </button>
          </div>
          {topics.map((topic) => (
            <div key={topic.id} className="mb-6">
              <h1 className="text-2xl font-bold mb-6">{topic.blockName}</h1>
              <h2 className="text-xl font-semibold mb-2">{topic.name}</h2>
              {sortByDate([...topic.texts, ...topic.charts]).map((item) => {
                const key =
                  "content" in item ? `text-${item.id}` : `chart-${item.id}`;
                return "content" in item ? (
                  <p key={key} className="mb-8 text-justify text-lg">
                    {item.content}
                  </p>
                ) : (
                  <div key={key} className="bg-white mb-16">
                    <ChartComponent chart={item as Chart} />
                  </div>
                );
              })}
            </div>
          ))}
          <TopicNavigation
            currentPage={page}
            totalPages={totalPages}
            onNavigate={handlePageChange}
          />
        </>
      )}
    </Container>
  );
};

export default BlockDisplay;
