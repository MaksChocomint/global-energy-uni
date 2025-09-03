import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
} from "chart.js";
import { ChartData, ChartOptions } from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement
);

interface ModelPrediction {
  dataset: string;
  predictedValue: number;
  bestModel: string;
  values: number[];
}

export const drawCharts = (
  allPredictions: ModelPrediction[],
  years: number[],
  nextYear: number,
  type: string
): JSX.Element => {
  const chartElements = allPredictions.map((model, index) => {
    const areValuesIdentical = model.values.every(
      (val) => val === model.values[0]
    );

    if (areValuesIdentical) {
      model.bestModel = "Constant";
      model.predictedValue = model.values[0];
    }

    const chartData: ChartData<"line"> = {
      labels: [...years, nextYear],
      datasets: [
        {
          label: `Фактические данные для "${model.dataset}"`,
          data: [...model.values, null],
          borderColor: "rgba(75,192,192,1)",
          backgroundColor: "rgba(75,192,192,0.4)",
          fill: false,
          borderWidth: 2,
          pointRadius: 4,
        },
        {
          label: `Предсказание модели: ${model.bestModel} для "${model.dataset}"`,
          data: [...model.values, model.predictedValue],
          borderColor: "rgba(255,99,132,1)",
          backgroundColor: "rgba(255,99,132,0.4)",
          fill: false,
          borderWidth: 2,
          pointRadius: 4,
        },
      ],
    };

    const options: ChartOptions<"line"> = {
      responsive: true,
      plugins: {
        legend: {
          display: true,
          position: "top",
        },
        tooltip: {
          callbacks: {
            label: (tooltipItem) => `Значение: ${tooltipItem.raw}`,
          },
        },
      },
      scales: {
        x: {
          title: {
            display: true,
            text: "Год",
          },
        },
        y: {
          title: {
            display: true,
            text: "Значение",
          },
          beginAtZero: true,
        },
      },
    };

    return (
      <div key={model.dataset + index} style={{ marginBottom: "20px" }}>
        <p className="text-lg font-semibold mb-4">
          Предсказаны данные для {model.dataset} на {nextYear}:{" "}
          {model.predictedValue} ({model.bestModel})
        </p>
        <Line data={chartData} options={options} />
      </div>
    );
  });

  return <div>{chartElements}</div>;
};
