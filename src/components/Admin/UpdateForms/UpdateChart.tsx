import React, { useState, useEffect } from "react";
import axios from "axios";
import MessageModal from "@/components/UI/MessageModal";
import { predictNextYear } from "@/utils/predictNextYear"; // Импортируем функцию
import ChartComponent from "../../Content/ChartComponent";
import { Chart } from "@/types/blockTypes";

interface ModelPrediction {
  dataset: string;
  predictedValue: number;
  bestModel: string;
  values: number[];
}
import { drawCharts } from "@/utils/drawCharts";

const UpdateChart: React.FC = () => {
  const [charts, setCharts] = useState<{ id: string; name: string }[]>([]);
  const [selectedChart, setSelectedChart] = useState<string>("");
  const [primaryMin, setPrimaryMin] = useState<null | number>(null);
  const [secondaryMin, setSecondaryMin] = useState<null | number>(null);
  const [primaryMax, setPrimaryMax] = useState<null | number>(null);
  const [secondaryMax, setSecondaryMax] = useState<null | number>(null);
  const [name, setName] = useState("");
  const [type, setType] = useState("BAR");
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
  const [predictions, setPredictions] = useState<ModelPrediction[]>([]);
  const [nextYear, setNextYear] = useState<number | null>(null);
  const [previewChart, setPreviewChart] = useState<Chart | null>(null);
  const [predictionMessage, setPredictionMessage] = useState(""); // Новое состояние для сообщения о предсказании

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
    const fetchCharts = async () => {
      try {
        const response = await axios.get("/api/charts");
        setCharts(response.data);
      } catch (error) {
        console.error("Ошибка при загрузке графиков", error);
      }
    };

    const fetchTopics = async () => {
      try {
        const response = await axios.get("/api/topics");
        setTopics(response.data);
      } catch (error) {
        console.error("Ошибка при загрузке топиков", error);
      }
    };

    fetchCharts();
    fetchTopics();
  }, []);

  const handleChartChange = async (chartId: string) => {
    setSelectedChart(chartId);
    try {
      const response = await axios.get(`/api/charts/${chartId}`);
      const chartData = response.data;

      setName(chartData.name);
      setLabels(chartData.data.labels.join(", "));
      setPrimaryDatasets(
        chartData.data.datasets
          .filter((ds: { yAxisID: string }) => ds.yAxisID === "primary")
          .map(
            (ds: {
              label: string;
              data: number[];
              type: string;
              backgroundColor: string;
            }) => ({
              label: ds.label,
              dataPoints: ds.data.join(", "),
              type: ds.type,
              backgroundColor: ds.backgroundColor,
            })
          )
      );
      setSecondaryDatasets(
        chartData.data.datasets
          .filter((ds: { yAxisID: string }) => ds.yAxisID === "secondary")
          .map(
            (ds: {
              label: string;
              data: number[];
              type: string;
              backgroundColor: string;
            }) => ({
              label: ds.label,
              dataPoints: ds.data.join(", "),
              type: ds.type,
              backgroundColor: ds.backgroundColor,
            })
          )
      );
      setUnit(chartData.options.scales.primary?.title?.text || "");
      setSecondaryUnit(chartData.options.scales.secondary?.title?.text || "");
      setResponsive(chartData.options?.responsive);
      setPrimaryMin(chartData.options.scales.primary?.min || null);
      setSecondaryMin(chartData.options.scales.secondary?.min || null);
      setLegendPosition(chartData.options?.plugins?.legend?.position);
      setXStacked(chartData.options.scales.x.stacked);
      setYStacked(chartData.options.scales.primary?.stacked || false);
      setIndexAxis(chartData.options.indexAxis === "y");
      setTopic(chartData.topicId);
    } catch (error) {
      console.error("Ошибка при загрузке данных графика", error);
    }
  };

  const handleDatasetChange = (
    index: number,
    field: string,
    value: string,
    isSecondary: boolean
  ) => {
    const setDatasets = isSecondary ? setSecondaryDatasets : setPrimaryDatasets;
    const datasets = isSecondary ? secondaryDatasets : primaryDatasets;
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
    setPredictionMessage("");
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
              },
              secondary: {
                type: "linear",
                min: secondaryMin,
                max: secondaryMax,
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
            indexAxis: indexAxis ? "y" : "x",
          };

    try {
      const response = await axios.put(`/api/charts`, {
        id: selectedChart,
        name,
        type: chartData.datasets[0].type?.toUpperCase(),
        data: chartData,
        options: type !== "doughnut" ? chartOptions : null,
        topicId: topic,
      });
      setPredictionMessage("");
      setMessage("График обновлен успешно"); // Устанавливаем сообщение об успешном обновлении
      setIsModalOpen(true); // Открываем модальное окно
    } catch (error) {
      console.error(error);
      setPredictionMessage("");
      setMessage("Ошибка при обновлении графика");
      setIsModalOpen(true);
    }
  };

  const handlePrediction = () => {
    if (primaryDatasets.length === 0 && secondaryDatasets.length === 0) {
      setPredictionMessage("Нет данных для предсказания!");
      setIsModalOpen(true);
      return;
    }

    if (type.toLowerCase() === "doughnut") {
      setPredictionMessage("Предсказание недоступно для круговых диаграмм!");
      setIsModalOpen(true);
      return;
    }

    const years = labels.split(", ").map((year) => Number(year));

    const allPredictions: ModelPrediction[] = [];

    primaryDatasets.forEach((ds) => {
      const values = ds.dataPoints.split(", ").map((value) => Number(value));
      if (values.length !== years.length) {
        setPredictionMessage("Количество годов и значений не совпадает!");
        setIsModalOpen(true);
        return;
      }

      const { predictedValue, bestModel } = predictNextYear(values, years);
      if (predictedValue !== null) {
        allPredictions.push({
          dataset: ds.label,
          predictedValue,
          bestModel,
          values,
        });
      }
    });

    secondaryDatasets.forEach((ds) => {
      const values = ds.dataPoints.split(", ").map((value) => Number(value));
      if (values.length !== years.length) {
        setPredictionMessage("Количество годов и значений не совпадает!");
        setIsModalOpen(true);
        return;
      }

      const { predictedValue, bestModel } = predictNextYear(values, years);
      if (predictedValue !== null) {
        allPredictions.push({
          dataset: ds.label,
          predictedValue,
          bestModel,
          values,
        });
      }
    });

    if (allPredictions.length > 0) {
      const nextYear = years[years.length - 1] + 1;
      setLabels(labels + ", " + nextYear);

      setPrimaryDatasets(
        primaryDatasets.map((ds) => {
          const prediction = allPredictions.find((p) => p.dataset === ds.label);
          return prediction
            ? {
                ...ds,
                dataPoints:
                  ds.dataPoints + ", " + String(prediction.predictedValue),
              }
            : ds;
        })
      );

      setSecondaryDatasets(
        secondaryDatasets.map((ds) => {
          const prediction = allPredictions.find((p) => p.dataset === ds.label);
          return prediction
            ? {
                ...ds,
                dataPoints:
                  ds.dataPoints + ", " + String(prediction.predictedValue),
              }
            : ds;
        })
      );

      setPredictions(allPredictions);
      setNextYear(nextYear);
      setPredictionMessage("Предсказание выполнено успешно!"); // Устанавливаем сообщение о предсказании
      setIsModalOpen(true); // Открываем модальное окно
    } else {
      setPredictionMessage("Не удалось сделать предсказание для данных!");
      setIsModalOpen(true);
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

  return (
    <>
      <div className="flex flex-col-reverse gap-2">
        {/* Форма обновления графика */}
        <form
          className="w-full max-w-4xl bg-white p-8 rounded-lg mx-auto space-y-6"
          onSubmit={handleSubmit}
        >
          <h2 className="text-3xl font-bold text-center mb-6">
            Обновить график
          </h2>

          {/* Выбор графика */}
          <div>
            <label htmlFor="chart" className="block text-lg mb-2">
              Выберите график:
            </label>
            <select
              id="chart"
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
              value={selectedChart}
              onChange={(e) => handleChartChange(e.target.value)}
              required
            >
              <option value="">Выберите график</option>
              {charts.map((chart) => (
                <option key={chart.id} value={chart.id}>
                  {chart.name}
                </option>
              ))}
            </select>
          </div>

          {/* Название графика */}
          <div>
            <label htmlFor="name" className="block text-lg mb-2">
              Название графика:
            </label>
            <input
              type="text"
              id="name"
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* Метки данных */}
          <div>
            <label htmlFor="labels" className="block text-lg mb-2">
              Метки данных (разделенные запятыми):
            </label>
            <input
              type="text"
              id="labels"
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
              value={labels}
              onChange={(e) => setLabels(e.target.value)}
            />
          </div>

          {/* Основные наборы данных */}
          <fieldset>
            <legend className="text-lg mb-2">Основные наборы данных:</legend>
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
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                    value={dataset.type}
                    onChange={(e) =>
                      handleDatasetChange(index, "type", e.target.value, false)
                    }
                    required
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
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                    value={dataset.label}
                    onChange={(e) =>
                      handleDatasetChange(index, "label", e.target.value, false)
                    }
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
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                    value={dataset.dataPoints}
                    onChange={(e) =>
                      handleDatasetChange(
                        index,
                        "dataPoints",
                        e.target.value,
                        false
                      )
                    }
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
              className="mt-2 w-full px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-md transition duration-300"
              onClick={() => addDataset(false)}
            >
              Добавить набор данных
            </button>
          </fieldset>

          {/* Вторичные наборы данных */}
          <fieldset>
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
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                    value={dataset.type}
                    onChange={(e) =>
                      handleDatasetChange(index, "type", e.target.value, true)
                    }
                    required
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
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                    value={dataset.label}
                    onChange={(e) =>
                      handleDatasetChange(index, "label", e.target.value, true)
                    }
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
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                    value={dataset.dataPoints}
                    onChange={(e) =>
                      handleDatasetChange(
                        index,
                        "dataPoints",
                        e.target.value,
                        true
                      )
                    }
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
              className="mt-2 w-full px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-md transition duration-300"
              onClick={() => addDataset(true)}
            >
              Добавить вторичный набор данных
            </button>
          </fieldset>

          {/* Кнопка предсказания */}
          <button
            type="button"
            className="w-full px-4 py-2 bg-gray-600 hover:bg-gray-700 text-green-300 font-bold rounded-md transition duration-300"
            onClick={handlePrediction}
          >
            Предсказать следующий год
          </button>

          {/* Дополнительные настройки */}
          <div>
            <label htmlFor="primary-min" className="block text-lg mb-2">
              Минимальное значение первичной шкалы:
            </label>
            <input
              type="number"
              id="primary-min"
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
              value={String(primaryMin)}
              onChange={(e) => setPrimaryMin(Number(e.target.value))}
            />
          </div>

          <div>
            <label htmlFor="primary-max" className="block text-lg mb-2">
              Максимальное значение первичной шкалы:
            </label>
            <input
              type="number"
              id="primary-max"
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
              value={String(primaryMax)}
              onChange={(e) => setPrimaryMax(Number(e.target.value))}
            />
          </div>

          <div>
            <label htmlFor="secondary-min" className="block text-lg mb-2">
              Минимальное значение вторичной шкалы:
            </label>
            <input
              type="number"
              id="secondary-min"
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
              value={String(secondaryMin)}
              onChange={(e) => setSecondaryMin(Number(e.target.value))}
            />
          </div>

          <div>
            <label htmlFor="secondary-max" className="block text-lg mb-2">
              Максимальное значение вторичной шкалы:
            </label>
            <input
              type="number"
              id="secondary-max"
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
              value={String(secondaryMax)}
              onChange={(e) => setSecondaryMax(Number(e.target.value))}
            />
          </div>

          <div>
            <label htmlFor="unit" className="block text-lg mb-2">
              Единица измерения для первичного набора данных:
            </label>
            <input
              type="text"
              id="unit"
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="secondaryUnit" className="block text-lg mb-2">
              Единица измерения для вторичного набора данных:
            </label>
            <input
              type="text"
              id="secondaryUnit"
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
              value={secondaryUnit}
              onChange={(e) => setSecondaryUnit(e.target.value)}
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="responsive"
              className="mr-2"
              checked={responsive}
              onChange={(e) => setResponsive(e.target.checked)}
            />
            <label htmlFor="responsive" className="block text-lg">
              Адаптивный
            </label>
          </div>

          <div>
            <label htmlFor="legendPosition" className="block text-lg mb-2">
              Позиция легенды:
            </label>
            <select
              id="legendPosition"
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
              value={legendPosition}
              onChange={(e) => setLegendPosition(e.target.value)}
            >
              <option value="top">Вверху</option>
              <option value="bottom">Внизу</option>
              <option value="left">Слева</option>
              <option value="right">Справа</option>
            </select>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="xStacked"
              className="mr-2"
              checked={xStacked}
              onChange={(e) => setXStacked(e.target.checked)}
            />
            <label htmlFor="xStacked" className="block text-lg">
              Сложение по X
            </label>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="yStacked"
              className="mr-2"
              checked={yStacked}
              onChange={(e) => setYStacked(e.target.checked)}
            />
            <label htmlFor="yStacked" className="block text-lg">
              Сложение по Y
            </label>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="indexAxis"
              className="mr-2"
              checked={indexAxis}
              onChange={(e) => setIndexAxis(e.target.checked)}
            />
            <label htmlFor="indexAxis" className="block text-lg">
              Горизонтальные столбцы
            </label>
          </div>

          <div>
            <label htmlFor="topic" className="block text-lg mb-2">
              Выберите топик:
            </label>
            <select
              id="topic"
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              required
            >
              <option value="">Выберите топик</option>
              {topics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-center">
            <button
              type="submit"
              className="max-w-[300px] bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-12 rounded-md transition duration-300"
            >
              Сохранить изменения
            </button>
          </div>
        </form>
        {/* Предварительный просмотр графика */}
        <div className="min-w-[300px] max-w-[900px] shadow-md border rounded-lg mb-6 p-6 pb-12">
          <h2 className="text-3xl font-bold text-center mb-6">
            Предварительный просмотр
          </h2>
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
      </div>
      {isModalOpen && (
        <MessageModal
          message={predictionMessage || message} // Используем predictionMessage, если оно есть, иначе message
          isOpen={isModalOpen}
          onClose={handleCloseModal}
        >
          {predictions.length > 0 && nextYear && predictionMessage && (
            <div className="mt-4">
              {drawCharts(
                predictions,
                labels.split(", ").map(Number),
                nextYear,
                type
              )}
            </div>
          )}
        </MessageModal>
      )}
    </>
  );
};

export default UpdateChart;
