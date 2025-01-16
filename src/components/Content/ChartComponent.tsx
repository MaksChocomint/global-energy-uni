import React from "react";
import {
  Chart as ChartJS,
  registerables,
  ChartTypeRegistry,
  ChartData,
  ChartOptions,
} from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";
import { Chart as ChartType } from "@/types/blockTypes";
import { Chart } from "react-chartjs-2";

// Регистрируем необходимые компоненты Chart.js
ChartJS.register(...registerables, ChartDataLabels);

interface Dataset {
  data: number[];
  type: string;
  label: string;
  yAxisID: string;
  backgroundColor: string;
}

interface Props {
  chart: ChartType;
}

// Преобразуем данные для doughnut-графика
const transformDoughnutData = (datasets: Dataset[]): ChartData<"doughnut"> => {
  const transformedData: ChartData<"doughnut"> = {
    labels: [],
    datasets: [
      {
        data: [],
        backgroundColor: [],
      },
    ],
  };

  datasets.forEach((dataset) => {
    if (dataset.data.length > 0) {
      transformedData.labels?.push(dataset.label);
      transformedData.datasets[0].data.push(dataset.data[0]);
      (transformedData.datasets[0].backgroundColor as string[]).push(
        dataset.backgroundColor
      );
    }
  });

  return transformedData;
};

const ChartComponent: React.FC<Props> = ({ chart }) => {
  let data: ChartData<keyof ChartTypeRegistry> = chart.data as ChartData<
    keyof ChartTypeRegistry
  >;
  let options: ChartOptions<keyof ChartTypeRegistry> = chart.options || {};

  // Обрабатываем кастомный тип 'area'
  let chartType: keyof ChartTypeRegistry =
    chart.type.toLowerCase() as keyof ChartTypeRegistry;
  if (chart.type.toLowerCase() === "area") {
    chartType = "line";
    data.datasets = data.datasets.map((dataset: any) => ({
      ...dataset,
      type: "line",
      fill: true, // Включаем заливку под линией
    }));
  }

  // Настраиваем borderColor для линейных графиков
  data.datasets = data.datasets.map((dataset: any) => {
    if (dataset.type === "line") {
      return { ...dataset, borderColor: dataset.backgroundColor };
    }
    return dataset;
  });

  // Настройки для doughnut-графика
  if (chart.type.toLowerCase() === "doughnut") {
    data = transformDoughnutData(data.datasets as Dataset[]);
    options = {
      plugins: {
        legend: options.plugins?.legend || {
          position: "bottom",
        },
        datalabels: {
          formatter: (value: number, context: any) => {
            if (Number(value) < 3) return null; // Не отображаем подписи для значений < 3%
            const label = context.chart.data.labels?.[context.dataIndex];
            return `${label}\n${value}%`; // Отображаем метку и процент
          },
          color: "#fff", // Цвет текста
          textAlign: "center",
          font: {
            weight: "bold",
          },
        },
      },
      responsive: true,
      maintainAspectRatio: false, // Отключаем автоматическое поддержание соотношения сторон
    };
  } else {
    // Настройки для остальных типов графиков
    options = {
      ...options,
      aspectRatio: 2, // Соотношение ширины к высоте
      responsive: true,
      maintainAspectRatio: false, // Отключаем автоматическое поддержание соотношения сторон
      plugins: {
        ...options.plugins,
        datalabels: {
          display: false, // Отключаем подписи для не-doughnut графиков
        },
      },
    };
  }

  return (
    <div className="w-full h-[70vh]" id={`chart-${chart.id}`}>
      {" "}
      {/* Добавляем уникальный ID */}
      <h3 className="text-center tracking-wider text-lg font-medium mb-2">
        {chart.name}
      </h3>
      <Chart
        className="w-full h-full p-6 rounded-xl border"
        type={chartType}
        data={data}
        options={options}
      />
    </div>
  );
};

export default ChartComponent;
