import React, { useState, useEffect, useRef } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import Container from "../Container";
import ChartComponent from "./ChartComponent";
import { Topic, Chart, Text } from "@/types/blockTypes";
import Controls from "../UI/Controls";
import TopicNavigation from "./TopicNavigation";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

interface BlockDisplayProps {
  initialPage: number;
  blockId: string;
}

type Item = Chart | Text;

const BlockDisplay: React.FC<BlockDisplayProps> = ({
  initialPage,
  blockId,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const newPathnameRef = useRef<string>(""); // Используем useRef для сохранения значения

  useEffect(() => {
    // Разбиваем путь на массив сегментов
    let newPathnameSegments: string[] = pathname.split("/");

    // Удаляем последний элемент массива
    newPathnameSegments.pop();

    // Объединяем сегменты обратно в строку
    newPathnameRef.current = newPathnameSegments.join("/") + "/";
  }, [pathname]);

  const [topics, setTopics] = useState<Topic[]>([]);
  const [totalTopics, setTotalTopics] = useState(0);
  const [page, setPage] = useState(initialPage);
  const [isLoading, setIsLoading] = useState(true); // Состояние загрузки
  const [blockNotFound, setBlockNotFound] = useState(false); // Состояние "блок не найден"
  const limit = 3;

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const res = await fetch(
          `/api/blocks/${blockId}?page=${page}&limit=${limit}`,
          {
            method: "GET",
          }
        );

        if (!res.ok) {
          // Если блок не найден (например, статус 404)
          setBlockNotFound(true);
          setIsLoading(false);
          return;
        }

        const data = await res.json();
        setTopics(data.topics);
        setTotalTopics(data.totalTopics);
        setIsLoading(false);
      } catch (error) {
        console.error("Ошибка при загрузке данных:", error);
        setBlockNotFound(true);
        setIsLoading(false);
      }
    };

    fetchTopics();
  }, [page, blockId]);

  const totalPages = Math.ceil(totalTopics / limit);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    router.push(`${newPathnameRef.current + newPage}`); // Используем newPathnameRef.current
  };

  const sortByDate = (items: Item[]): Item[] => {
    return items.sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  };

  // Функция для преобразования ArrayBuffer в Base64
  const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
    let binary = "";
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  };

  // Загрузите шрифты (обычный и жирный)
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
    const { regular, bold } = await loadFonts(); // Загружаем шрифты

    const pdf = new jsPDF("p", "mm", "a4");

    // Добавляем шрифты в PDF
    pdf.addFileToVFS("Roboto-Regular.ttf", regular);
    pdf.addFileToVFS("Roboto-Bold.ttf", bold);
    pdf.addFont("Roboto-Regular.ttf", "Roboto", "normal");
    pdf.addFont("Roboto-Bold.ttf", "Roboto", "bold");
    pdf.setFont("Roboto"); // Устанавливаем обычный шрифт по умолчанию

    // Переменная для отслеживания текущей позиции по оси Y
    let yOffset = 20; // Начальное смещение по оси Y

    // Счетчик для подписей "Рисунок N"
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
      pdf.setFont("Roboto", font); // Устанавливаем шрифт (обычный или жирный)
      pdf.setFontSize(fontSize); // Устанавливаем размер шрифта
      const lines = pdf.splitTextToSize(text, maxWidth); // Разбиваем текст на строки
      lines.forEach((line: string) => {
        pdf.text(line, x, y);
        y += 6; // Увеличиваем смещение по оси Y для следующей строки
      });
      return y; // Возвращаем новое значение yOffset
    };

    // Функция для добавления графика в PDF
    const addChartToPDF = async (chartId: string, y: number) => {
      const chartElement = document.getElementById(chartId);
      if (chartElement) {
        // Добавляем небольшую задержку для рендеринга графика
        await new Promise((resolve) => setTimeout(resolve, 500));

        const canvas = await html2canvas(chartElement);
        const imgData = canvas.toDataURL("image/png");
        const imgWidth = 150; // Ширина изображения (максимальная ширина для A4)
        const imgHeight = (canvas.height * imgWidth) / canvas.width; // Сохраняем пропорции

        // Центрируем изображение
        const x = (pdf.internal.pageSize.getWidth() - imgWidth) / 2;

        // Добавляем изображение в PDF
        pdf.addImage(imgData, "PNG", x, y, imgWidth, imgHeight);

        // Добавляем подпись под изображением
        y += imgHeight + 5; // Отступ после изображения
        pdf.setFontSize(8);
        pdf.setFont("Roboto", "normal"); // Устанавливаем обычный шрифт
        pdf.text(`Рисунок ${figureCounter}`, x + imgWidth / 2, y, {
          align: "center",
        });
        figureCounter++; // Увеличиваем счетчик

        return y + 10; // Возвращаем новое значение yOffset
      }
      return y; // Если график не найден, возвращаем текущее значение yOffset
    };

    // Перебираем топики
    for (const [index, topic] of topics.entries()) {
      // Добавляем название топика (жирным шрифтом)
      yOffset = addTextWithJustification(
        topic.name || "Без названия",
        20,
        yOffset,
        180,
        "bold",
        13
      );

      // Сортируем элементы (тексты и графики) по дате создания
      const sortedItems = sortByDate([...topic.texts, ...topic.charts]);

      // Перебираем элементы
      for (const item of sortedItems) {
        if ("content" in item) {
          // Если это текст, добавляем его
          yOffset = addTextWithJustification(
            item.content || "",
            20,
            yOffset,
            180
          );
        } else {
          // Если это график, добавляем его
          yOffset = await addChartToPDF(`chart-${item.id}`, yOffset);
        }

        // Если контент выходит за пределы страницы, добавляем новую страницу
        if (yOffset > 280) {
          pdf.addPage();
          yOffset = 20; // Сбрасываем смещение для новой страницы
        }
      }

      // Добавляем разделитель между топиками (новая страница для следующего топика)
      if (index < topics.length - 1) {
        pdf.addPage();
        yOffset = 20; // Сбрасываем смещение для новой страницы
      }
    }

    // Сохраняем PDF
    pdf.save("topics.pdf");
  };

  return (
    <Container styles="p-6">
      {/* Controls всегда отображается */}
      <Controls />

      {/* Кнопка для скачивания PDF */}

      {/* Условный рендеринг для остального контента */}
      {isLoading ? (
        <div className="text-xl">Загрузка...</div>
      ) : blockNotFound ? (
        <div className="text-xl">Пока такого блока нет</div>
      ) : topics.length === 0 ? (
        <div className="text-xl">В этом блоке пока нет данных</div>
      ) : (
        <>
          {!isLoading && !blockNotFound && topics.length > 0 && (
            <button
              onClick={() => generateTextPDF(topics)}
              className="mb-4 bg-red-500 text-white px-4 py-2 rounded"
            >
              PDF
            </button>
          )}
          <TopicNavigation
            topics={topics}
            currentPage={page}
            totalPages={totalPages}
            onNavigate={handlePageChange}
          />
          {topics.map((topic: Topic) => (
            <div key={topic.id} className="mb-6">
              <h1 className="text-2xl font-bold mb-6">{topic.blockName}</h1>
              <h2 className="text-xl font-semibold mb-2">{topic.name}</h2>
              {sortByDate([...topic.texts, ...topic.charts]).map(
                (item, index) => {
                  const key =
                    "content" in item ? `text-${item.id}` : `chart-${item.id}`;
                  if ("content" in item) {
                    return (
                      <div key={key} className="mb-8">
                        <p className="mb-8 text-justify text-lg">
                          {item.content}
                        </p>
                      </div>
                    );
                  }
                  return (
                    <div key={key} className="bg-white mb-16">
                      <ChartComponent chart={item as Chart} />
                    </div>
                  );
                }
              )}
            </div>
          ))}
          <div className="flex items-center justify-center mt-10 w-full">
            <TopicNavigation
              topics={topics}
              currentPage={page}
              totalPages={totalPages}
              onNavigate={handlePageChange}
            />
          </div>
        </>
      )}
    </Container>
  );
};

export default BlockDisplay;
