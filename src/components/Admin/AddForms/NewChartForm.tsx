import React, { useState, useEffect } from "react";
import axios from "axios";
import MessageModal from "@/components/UI/MessageModal";
import ChartComponent from "../../Content/ChartComponent";
import { Chart } from "@/types/blockTypes";

const NewChartForm: React.FC = () => {
  const [name, setName] = useState("");
  const [primaryMin, setPrimaryMin] = useState<null | number>(null);
  const [secondaryMin, setSecondaryMin] = useState<null | number>(null);
  const [primaryMax, setPrimaryMax] = useState<null | number>(null);
  const [secondaryMax, setSecondaryMax] = useState<null | number>(null);
  const [labels, setLabels] = useState("");
  const [primaryDatasets, setPrimaryDatasets] = useState([
    { label: "", dataPoints: "", backgroundColor: "", type: "bar" },
  ]);
  const [secondaryDatasets, setSecondaryDatasets] = useState([
    { label: "", dataPoints: "", backgroundColor: "", type: "bar" },
  ]);

  const [unit, setUnit] = useState("");
  const [secondaryUnit, setSecondaryUnit] = useState("");
  const [responsive, setResponsive] = useState(true);
  const [legendPosition, setLegendPosition] = useState("bottom");
  const [xStacked, setXStacked] = useState(false);
  const [yStacked, setYStacked] = useState(false);
  const [indexAxis, setIndexAxis] = useState(false);
  const [topic, setTopic] = useState("");
  const [topics, setTopics] = useState<{ id: string; name: string }[]>([]);
  const [message, setMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewChart, setPreviewChart] = useState<Chart | null>(null);

  const hexToRgb = (hex: string): string => {
    // Убираем символ #, если он есть
    hex = hex.replace(/^#/, "");

    // Преобразуем HEX в RGB
    const bigint = parseInt(hex, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;

    return `rgb(${r}, ${g}, ${b})`;
  };

  const rgbToHex = (rgb: string): string => {
    // Извлекаем значения r, g, b из строки rgb(r, g, b)
    const [r, g, b] = rgb
      .replace("rgb(", "")
      .replace(")", "")
      .split(",")
      .map((num) => parseInt(num.trim(), 10));

    // Преобразуем в HEX
    return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
  };

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const response = await axios.get("/api/getTopics");
        setTopics(response.data);
      } catch (error) {
        console.error("Ошибка при загрузке топиков", error);
      }
    };

    fetchTopics();
  }, []);

  const generateChartData = () => {
    const parsedPrimaryDatasets = primaryDatasets.map((dataset) => ({
      label: dataset.label,
      data:
        dataset.type === "bubble" || dataset.type === "scatter"
          ? dataset.dataPoints.split(";").map((point) => {
              const [x, y, r] = point
                .split(",")
                .map((num) => parseFloat(num.trim()));
              return { x, y, r };
            })
          : dataset.dataPoints
              .split(",")
              .map((point) => parseFloat(point.trim())),
      backgroundColor: dataset.backgroundColor,
      type: dataset.type,
      yAxisID: "primary",
    }));

    const parsedSecondaryDatasets = secondaryDatasets
      .filter((dataset) => dataset.label && dataset.dataPoints)
      .map((dataset) => ({
        label: dataset.label,
        data:
          dataset.type === "bubble" || dataset.type === "scatter"
            ? dataset.dataPoints.split(";").map((point) => {
                const [x, y, r] = point
                  .split(",")
                  .map((num) => parseFloat(num.trim()));
                return { x, y, r };
              })
            : dataset.dataPoints
                .split(",")
                .map((point) => parseFloat(point.trim())),
        backgroundColor: dataset.backgroundColor,
        type: dataset.type,
        yAxisID: "secondary",
      }));

    const chartData = {
      labels: labels.split(",").map((label) => label.trim()),
      datasets: [
        ...parsedPrimaryDatasets,
        ...(parsedSecondaryDatasets.length > 0 ? parsedSecondaryDatasets : []),
      ].filter(
        (dataset) => dataset.label && dataset.data && dataset.data.length > 0
      ),
    };

    const chartOptions =
      secondaryUnit && parsedSecondaryDatasets.length > 0
        ? {
            responsive,
            plugins: {
              legend: {
                position: legendPosition,
              },
            },
            layout: {
              padding: {
                left: 0,
              },
            },
            scales: {
              x: {
                stacked: xStacked,
              },
              primary: {
                min: primaryMin,
                max: primaryMax,
                type: "linear",
                position: "left",
                stacked: yStacked,
                title: {
                  display: true,
                  text: unit,
                  align: "center",
                  padding: { top: 0, bottom: 0 },
                  font: { size: 14 },
                  color: "#000",
                  rotation: -90,
                },
              },
              secondary: {
                min: secondaryMin,
                max: secondaryMax,
                type: "linear",
                position: "right",
                stacked: yStacked,
                title: {
                  display: true,
                  text: secondaryUnit,
                  align: "center",
                  padding: { top: 0, bottom: 0 },
                  font: { size: 14 },
                  color: "#000",
                  rotation: -90,
                },
              },
            },
            indexAxis: indexAxis ? "y" : "x",
          }
        : {
            responsive,
            plugins: {
              legend: {
                position: legendPosition,
              },
            },
            layout: {
              padding: {
                left: 0,
              },
            },
            scales: {
              x: {
                stacked: xStacked,
              },
              primary: !indexAxis
                ? {
                    type: "linear",
                    min: primaryMin,
                    max: primaryMax,
                    position: "left",
                    stacked: yStacked,
                    title: {
                      display: true,
                      text: unit,
                      align: "center",
                      padding: { top: 0, bottom: 0 },
                      font: { size: 14 },
                      color: "#000",
                      rotation: -90,
                    },
                  }
                : {
                    stacked: yStacked,
                  },
            },
            indexAxis: indexAxis ? "y" : "x",
          };

    return {
      id: Math.random(), // Временный ID для предварительного просмотра
      name: name || "Предварительный просмотр",
      type: chartData.datasets[0]?.type.toUpperCase() || "BAR",
      data: chartData,
      options: chartData.datasets[0]?.type !== "doughnut" ? chartOptions : null,
      topicId: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  };

  const handleDatasetChange = (
    index: number,
    field: string,
    value: string,
    isSecondary: boolean
  ) => {
    const setDatasets = isSecondary ? setSecondaryDatasets : setPrimaryDatasets;
    const datasets = isSecondary ? secondaryDatasets : primaryDatasets;

    // Если это поле цвета, преобразуем HEX в RGB
    if (field === "backgroundColor" && value.startsWith("#")) {
      value = hexToRgb(value);
    }

    const newDatasets = datasets.map((dataset, i) =>
      i === index ? { ...dataset, [field]: value } : dataset
    );
    setDatasets(newDatasets);
  };

  const addDataset = (isSecondary = false) => {
    const setDatasets = isSecondary ? setSecondaryDatasets : setPrimaryDatasets;
    const datasets = isSecondary ? secondaryDatasets : primaryDatasets;
    setDatasets([
      ...datasets,
      { label: "", dataPoints: "", backgroundColor: "", type: "bar" },
    ]);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsedPrimaryDatasets = primaryDatasets.map((dataset) => ({
      label: dataset.label,
      data:
        dataset.type === "bubble" || dataset.type === "scatter"
          ? dataset.dataPoints.split(";").map((point) => {
              const [x, y, r] = point
                .split(",")
                .map((num) => parseFloat(num.trim()));
              return { x, y, r };
            })
          : dataset.dataPoints
              .split(",")
              .map((point) => parseFloat(point.trim())),
      backgroundColor: dataset.backgroundColor,
      type: dataset.type,
      yAxisID: "primary",
    }));

    const parsedSecondaryDatasets = secondaryDatasets
      .filter((dataset) => dataset.label && dataset.dataPoints)
      .map((dataset) => ({
        label: dataset.label,
        data:
          dataset.type === "bubble" || dataset.type === "scatter"
            ? dataset.dataPoints.split(";").map((point) => {
                const [x, y, r] = point
                  .split(",")
                  .map((num) => parseFloat(num.trim()));
                return { x, y, r };
              })
            : dataset.dataPoints
                .split(",")
                .map((point) => parseFloat(point.trim())),
        backgroundColor: dataset.backgroundColor,
        type: dataset.type,
        yAxisID: "secondary",
      }));

    const chartData = {
      labels: labels.split(",").map((label) => label.trim()),
      datasets: [
        ...parsedPrimaryDatasets,
        ...(parsedSecondaryDatasets.length > 0 ? parsedSecondaryDatasets : []),
      ].filter(
        (dataset) => dataset.label && dataset.data && dataset.data.length > 0
      ),
    };

    const chartOptions =
      secondaryUnit && parsedSecondaryDatasets.length > 0
        ? {
            responsive,
            plugins: {
              legend: {
                position: legendPosition,
              },
            },
            layout: {
              padding: {
                left: 50,
              },
            },
            scales: {
              x: {
                stacked: xStacked,
              },
              primary: {
                min: primaryMin,
                max: primaryMax,
                type: "linear",
                position: "left",
                stacked: yStacked,
                title: {
                  display: true,
                  text: unit,
                  align: "center",
                  padding: { top: 0, bottom: 0 },
                  font: { size: 14 },
                  color: "#000",
                  rotation: -90,
                },
              },
              secondary: {
                min: secondaryMin,
                max: secondaryMax,
                type: "linear",
                position: "right",
                stacked: yStacked,
                title: {
                  display: true,
                  text: secondaryUnit,
                  align: "center",
                  padding: { top: 0, bottom: 0 },
                  font: { size: 14 },
                  color: "#000",
                  rotation: -90,
                },
              },
            },
            indexAxis: indexAxis ? "y" : "x", // Add indexAxis based on state
          }
        : {
            responsive,
            plugins: {
              legend: {
                position: legendPosition,
              },
            },
            layout: {
              padding: {
                left: 50,
              },
            },
            scales: {
              x: {
                stacked: xStacked,
              },
              primary: !indexAxis
                ? {
                    type: "linear",
                    min: primaryMin,
                    max: primaryMax,
                    position: "left",
                    stacked: yStacked,
                    title: {
                      display: true,
                      text: unit,
                      align: "center",
                      padding: { top: 0, bottom: 0 },
                      font: { size: 14 },
                      color: "#000",
                      rotation: -90,
                    },
                  }
                : {
                    stacked: yStacked,
                  },
            },
            indexAxis: indexAxis ? "y" : "x", // Add indexAxis based on state
          };

    try {
      const response = await axios.post("/api/createChart", {
        name,
        type: chartData.datasets[0].type.toUpperCase(),
        data: chartData,
        options:
          chartData.datasets[0].type !== "doughnut" ? chartOptions : null,
        topicId: topic,
      });

      setMessage("График создан успешно");
    } catch (error) {
      console.error(error);
      setMessage("Ошибка при создании графика");
    } finally {
      setIsModalOpen(true);
      setName("");
      setLabels("");
      setPrimaryDatasets([
        { label: "", dataPoints: "", backgroundColor: "", type: "bar" },
      ]);
      setSecondaryDatasets([
        { label: "", dataPoints: "", backgroundColor: "", type: "bar" },
      ]);
      setResponsive(true);
      setLegendPosition("bottom");
      setXStacked(false);
      setYStacked(false);
      setIndexAxis(false); // Reset indexAxis
      setPrimaryMax(null);
      setPrimaryMin(null);
      setSecondaryMax(null);
      setSecondaryMin(null);
      setTopic("");
      setUnit("");
      setSecondaryUnit("");
    }
  };

  useEffect(() => {
    // Обновляем предварительный просмотр при изменении данных
    const chart = generateChartData();
    setPreviewChart(chart);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    name,
    labels,
    primaryDatasets,
    secondaryDatasets,
    primaryMin,
    primaryMax,
    secondaryMin,
    secondaryMax,
    unit,
    secondaryUnit,
    responsive,
    legendPosition,
    xStacked,
    yStacked,
    indexAxis,
    topic,
  ]);

  return (
    <div className="w-full max-w-4xl bg-white p-8 rounded-lg mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        <h2 className="text-3xl font-bold text-center mb-6">Новый график</h2>
        {/* Предварительный просмотр графика */}
        <div className="min-w-[300px] max-w-[900px] shadow-md border rounded-lg mt-6 p-6 pb-12">
          {previewChart ? (
            <div className="bg-white rounded-lg">
              <ChartComponent chart={previewChart} />
            </div>
          ) : (
            <p className="text-center text-gray-500">
              Введите данные, чтобы увидеть предварительный просмотр графика.
            </p>
          )}
        </div>
        <div className="w-full">
          <label htmlFor="name" className="block text-lg mb-2">
            Название графика:
          </label>
          <input
            type="text"
            id="name"
            value={name}
            autoComplete="off"
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          />
        </div>
        <div className="w-full">
          <label htmlFor="labels" className="block text-lg mb-2">
            Метки данных (разделенные запятыми):
          </label>
          <input
            type="text"
            id="labels"
            value={labels}
            onChange={(e) => setLabels(e.target.value)}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          />
        </div>
        <fieldset className="w-full">
          <legend className="text-lg mb-2">Наборы данных:</legend>
          {primaryDatasets.map((dataset, index) => (
            <div key={index} className="mt-4 p-4 border rounded-lg">
              <div>
                <label
                  htmlFor={`primary-dataset-type-${index}`}
                  className="block text-lg mb-2"
                >
                  Тип набора данных:
                </label>
                <select
                  id={`primary-dataset-type-${index}`}
                  value={dataset.type}
                  onChange={(e) =>
                    handleDatasetChange(index, "type", e.target.value, false)
                  }
                  required
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                >
                  <option value="line">Линейный</option>
                  <option value="bar">Столбчатый</option>
                  <option value="area">Площадной</option>
                  <option value="pie">Круговой</option>
                  <option value="doughnut">Кольцевой</option>
                  <option value="polararea">Полярная область</option>
                  <option value="radar">Радар</option>
                  <option value="bubble">Пузырьковый</option>
                  <option value="scatter">Точечный</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor={`primary-dataset-label-${index}`}
                  className="block text-lg mb-2"
                >
                  Метка набора данных:
                </label>
                <input
                  type="text"
                  id={`primary-dataset-label-${index}`}
                  value={dataset.label}
                  onChange={(e) =>
                    handleDatasetChange(index, "label", e.target.value, false)
                  }
                  required
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                />
              </div>
              <div>
                <label
                  htmlFor={`primary-dataset-points-${index}`}
                  className="block text-lg mb-2"
                >
                  Точки данных (разделенные запятыми):
                </label>
                <input
                  type="text"
                  id={`primary-dataset-points-${index}`}
                  value={dataset.dataPoints}
                  onChange={(e) =>
                    handleDatasetChange(
                      index,
                      "dataPoints",
                      e.target.value,
                      false
                    )
                  }
                  required
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                />
              </div>
              <div>
                <label
                  htmlFor={`primary-dataset-color-${index}`}
                  className="block text-lg mb-2"
                >
                  Цвет фона:
                </label>
                <input
                  type="color"
                  id={`primary-dataset-color-${index}`}
                  value={
                    dataset.backgroundColor.startsWith("rgb")
                      ? rgbToHex(dataset.backgroundColor) // Преобразуем RGB в HEX для color picker
                      : dataset.backgroundColor
                  }
                  onChange={(e) =>
                    handleDatasetChange(
                      index,
                      "backgroundColor",
                      e.target.value, // Возвращает HEX (#xxxxxx)
                      false
                    )
                  }
                  className="w-full h-10 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => addDataset(false)}
            className="mt-2 w-full px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-md transition duration-300"
          >
            Добавить набор данных
          </button>
        </fieldset>
        <fieldset className="w-full">
          <legend className="text-lg mb-2">Вторичные наборы данных:</legend>
          {secondaryDatasets.map((dataset, index) => (
            <div key={index} className="mt-4 p-4 border rounded-lg">
              <div>
                <label
                  htmlFor={`secondary-dataset-type-${index}`}
                  className="block text-lg mb-2"
                >
                  Тип набора данных:
                </label>
                <select
                  id={`secondary-dataset-type-${index}`}
                  value={dataset.type}
                  onChange={(e) =>
                    handleDatasetChange(index, "type", e.target.value, true)
                  }
                  required
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                >
                  <option value="line">Линейный</option>
                  <option value="bar">Столбчатый</option>
                  <option value="area">Площадной</option>
                  <option value="pie">Круговой</option>
                  <option value="doughnut">Кольцевой</option>
                  <option value="polararea">Полярная область</option>
                  <option value="radar">Радар</option>
                  <option value="bubble">Пузырьковый</option>
                  <option value="scatter">Точечный</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor={`secondary-dataset-label-${index}`}
                  className="block text-lg mb-2"
                >
                  Метка набора данных:
                </label>
                <input
                  type="text"
                  id={`secondary-dataset-label-${index}`}
                  value={dataset.label}
                  onChange={(e) =>
                    handleDatasetChange(index, "label", e.target.value, true)
                  }
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                />
              </div>
              <div>
                <label
                  htmlFor={`secondary-dataset-points-${index}`}
                  className="block text-lg mb-2"
                >
                  Точки данных (разделенные запятыми):
                </label>
                <input
                  type="text"
                  id={`secondary-dataset-points-${index}`}
                  value={dataset.dataPoints}
                  onChange={(e) =>
                    handleDatasetChange(
                      index,
                      "dataPoints",
                      e.target.value,
                      true
                    )
                  }
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                />
              </div>
              <div>
                <label
                  htmlFor={`secondary-dataset-color-${index}`}
                  className="block text-lg mb-2"
                >
                  Цвет фона:
                </label>
                <input
                  type="color"
                  id={`secondary-dataset-color-${index}`}
                  value={
                    dataset.backgroundColor.startsWith("rgb")
                      ? rgbToHex(dataset.backgroundColor) // Преобразуем RGB в HEX для color picker
                      : dataset.backgroundColor
                  }
                  onChange={(e) =>
                    handleDatasetChange(
                      index,
                      "backgroundColor",
                      e.target.value, // Возвращает HEX (#xxxxxx)
                      true
                    )
                  }
                  className="w-full h-10 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => addDataset(true)}
            className="mt-2 w-full px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-md transition duration-300"
          >
            Добавить вторичный набор данных
          </button>
        </fieldset>
        <div className="w-full">
          <label htmlFor="primary-min" className="block text-lg mb-2">
            Минимальное значение первичной шкалы:
          </label>
          <input
            type="number"
            id="primary-min"
            value={String(primaryMin)}
            onChange={(e) => setPrimaryMin(Number(e.target.value))}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          />
        </div>
        <div className="w-full">
          <label htmlFor="primary-max" className="block text-lg mb-2">
            Максимальное значение первичной шкалы:
          </label>
          <input
            type="number"
            id="primary-max"
            value={String(primaryMax)}
            onChange={(e) => setPrimaryMax(Number(e.target.value))}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          />
        </div>
        <div className="w-full">
          <label htmlFor="secondary-min" className="block text-lg mb-2">
            Минимальное значение вторичной шкалы:
          </label>
          <input
            type="number"
            id="secondary-min"
            value={String(secondaryMin)}
            onChange={(e) => setSecondaryMin(Number(e.target.value))}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          />
        </div>
        <div className="w-full">
          <label htmlFor="secondary-max" className="block text-lg mb-2">
            Максимальное значение вторичной шкалы:
          </label>
          <input
            type="number"
            id="secondary-max"
            value={String(secondaryMax)}
            onChange={(e) => setSecondaryMax(Number(e.target.value))}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          />
        </div>
        <div className="w-full">
          <label htmlFor="unit" className="block text-lg mb-2">
            Единица измерения для первичного набора данных:
          </label>
          <input
            type="text"
            id="unit"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          />
        </div>
        <div className="w-full">
          <label htmlFor="secondaryUnit" className="block text-lg mb-2">
            Единица измерения для вторичного набора данных:
          </label>
          <input
            type="text"
            id="secondaryUnit"
            value={secondaryUnit}
            onChange={(e) => setSecondaryUnit(e.target.value)}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          />
        </div>
        <div className="w-full flex items-center">
          <input
            type="checkbox"
            id="responsive"
            checked={responsive}
            onChange={(e) => setResponsive(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor="responsive" className="block text-lg">
            Адаптивный
          </label>
        </div>
        <div className="w-full">
          <label htmlFor="legendPosition" className="block text-lg mb-2">
            Позиция легенды:
          </label>
          <select
            id="legendPosition"
            value={legendPosition}
            onChange={(e) => setLegendPosition(e.target.value)}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          >
            <option value="top">Вверху</option>
            <option value="bottom">Внизу</option>
            <option value="left">Слева</option>
            <option value="right">Справа</option>
          </select>
        </div>
        <div className="w-full flex items-center">
          <input
            type="checkbox"
            id="xStacked"
            checked={xStacked}
            onChange={(e) => setXStacked(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor="xStacked" className="block text-lg">
            Сложение по X
          </label>
        </div>
        <div className="w-full flex items-center">
          <input
            type="checkbox"
            id="yStacked"
            checked={yStacked}
            onChange={(e) => setYStacked(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor="yStacked" className="block text-lg">
            Сложение по Y
          </label>
        </div>
        <div className="w-full flex items-center">
          <input
            type="checkbox"
            id="indexAxis"
            checked={indexAxis}
            onChange={(e) => setIndexAxis(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor="indexAxis" className="block text-lg">
            Горизонтальные столбцы
          </label>
        </div>
        <div className="w-full">
          <label htmlFor="topic" className="block text-lg mb-2">
            Выберите топик:
          </label>
          <select
            id="topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            required
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          >
            <option value="">Выберите топик</option>
            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.name}
              </option>
            ))}
          </select>
        </div>
        <div className="w-full flex justify-center">
          <button
            type="submit"
            className="max-w-[300px] bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-12 rounded-md transition duration-300"
          >
            Создать график
          </button>
        </div>
      </form>

      {isModalOpen && (
        <MessageModal
          message={message}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default NewChartForm;
