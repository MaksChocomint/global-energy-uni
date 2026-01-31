export interface RegressionModel {
  predict: (x: number) => number;
  type?: string;
}

export interface ModelResult {
  type: string;
  model: RegressionModel;
  rsquared: number;
}

export interface PredictionResult {
  predictedValue: number | null;
  bestModel: string;
  allModels: ModelResult[];
  confidence: number;
}

export const calculateRSquared = (
  actual: number[],
  predicted: number[],
): number => {
  const mean = actual.reduce((sum, val) => sum + val, 0) / actual.length;
  const ssTotal = actual.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0);
  const ssRes = actual.reduce(
    (sum, val, index) => sum + Math.pow(val - predicted[index], 2),
    0,
  );
  return 1 - ssRes / ssTotal;
};

export const createDesignMatrix = (x: number[], degree: number): number[][] => {
  return x.map((xVal) => {
    return Array.from({ length: degree + 1 }, (_, i) => Math.pow(xVal, i));
  });
};

export const solveLinearSystem = (A: number[][], b: number[]): number[] => {
  const n = A.length;

  for (let i = 0; i < n; i++) {
    let maxRow = i;
    for (let j = i + 1; j < n; j++) {
      if (Math.abs(A[j][i]) > Math.abs(A[maxRow][i])) {
        maxRow = j;
      }
    }

    [A[i], A[maxRow]] = [A[maxRow], A[i]];
    [b[i], b[maxRow]] = [b[maxRow], b[i]];

    for (let j = i + 1; j < n; j++) {
      if (Math.abs(A[i][i]) < 1e-10) {
        console.error("Матрица вырождена или близка к вырождению");
        return new Array(n).fill(0);
      }

      const factor = A[j][i] / A[i][i];
      for (let k = i; k < n; k++) {
        A[j][k] -= factor * A[i][k];
      }
      b[j] -= factor * b[i];
    }
  }

  const coefficients = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    if (Math.abs(A[i][i]) < 1e-10) {
      console.error("Матрица вырождена");
      return coefficients;
    }

    coefficients[i] = b[i] / A[i][i];
    for (let j = i - 1; j >= 0; j--) {
      b[j] -= A[j][i] * coefficients[i];
    }
  }

  return coefficients;
};

export const linearRegression = (x: number[], y: number[]): RegressionModel => {
  const X = createDesignMatrix(x, 1);
  const XT = X[0].map((_, colIndex) => X.map((row) => row[colIndex]));
  const XTX = XT.map((row) =>
    X[0].map((_, colIndex) =>
      row.reduce((sum, val, rowIndex) => sum + val * X[rowIndex][colIndex], 0),
    ),
  );
  const XTy = XT.map((row) =>
    row.reduce((sum, val, index) => sum + val * y[index], 0),
  );

  const coefficients = solveLinearSystem(XTX, XTy);
  return {
    predict: (xVal: number) => coefficients[0] + coefficients[1] * xVal,
  };
};

export const polynomialRegression = (
  x: number[],
  y: number[],
  degree: number,
): RegressionModel => {
  const X = createDesignMatrix(x, degree);
  const XT = X[0].map((_, colIndex) => X.map((row) => row[colIndex]));
  const XTX = XT.map((row) =>
    X[0].map((_, colIndex) =>
      row.reduce((sum, val, rowIndex) => sum + val * X[rowIndex][colIndex], 0),
    ),
  );
  const XTy = XT.map((row) =>
    row.reduce((sum, val, index) => sum + val * y[index], 0),
  );

  const coefficients = solveLinearSystem(XTX, XTy);
  return {
    predict: (xVal: number) =>
      coefficients.reduce(
        (sum, coeff, i) => sum + coeff * Math.pow(xVal, i),
        0,
      ),
  };
};

export const exponentialRegression = (
  x: number[],
  y: number[],
): RegressionModel => {
  if (y.some((val) => val <= 0)) {
    console.warn("Экспоненциальная регрессия требует положительных значений");
    return linearRegression(x, y);
  }

  const logY = y.map((val) => Math.log(val));
  const linearModel = linearRegression(x, logY);
  return {
    predict: (xVal: number) => Math.exp(linearModel.predict(xVal)),
  };
};

export const logarithmicRegression = (
  x: number[],
  y: number[],
): RegressionModel => {
  if (x.some((val) => val <= 0)) {
    console.warn("Логарифмическая регрессия требует положительных значений x");
    return linearRegression(x, y);
  }

  const logX = x.map((val) => Math.log(val));
  const linearModel = linearRegression(logX, y);
  return {
    predict: (xVal: number) => linearModel.predict(Math.log(xVal)),
  };
};

export const powerRegression = (x: number[], y: number[]): RegressionModel => {
  if (x.some((val) => val <= 0) || y.some((val) => val <= 0)) {
    console.warn("Степенная регрессия требует положительных значений x и y");
    return linearRegression(x, y);
  }

  const logX = x.map((val) => Math.log(val));
  const logY = y.map((val) => Math.log(val));
  const linearModel = linearRegression(logX, logY);
  return {
    predict: (xVal: number) => Math.exp(linearModel.predict(Math.log(xVal))),
  };
};

export const predictNextValue = (
  values: number[],
  xValues?: number[],
): PredictionResult => {
  if (values.length < 2) {
    console.warn(
      "Недостаточно данных для построения модели (нужно минимум 2 точки)",
    );
    return {
      predictedValue: null,
      bestModel: "",
      allModels: [],
      confidence: 0,
    };
  }

  const x = xValues || values.map((_, index) => index + 1);
  const data: [number, number][] = x.map((xVal, index) => [
    xVal,
    values[index],
  ]);

  const areValuesIdentical = values.every((val) => val === values[0]);
  if (areValuesIdentical) {
    console.log("Обнаружены константные данные - применена модель 'Constant'");
    return {
      predictedValue: values[0],
      bestModel: "Constant",
      allModels: [
        {
          type: "Constant",
          model: { predict: () => values[0] },
          rsquared: 1,
        },
      ],
      confidence: 1,
    };
  }

  const models = [
    {
      type: "Linear (y = a + bx)",
      createModel: () => linearRegression(x, values),
    },
    {
      type: "Polynomial-2 (y = a + bx + cx²)",
      createModel: () => polynomialRegression(x, values, 2),
    },
    {
      type: "Polynomial-3 (y = a + bx + cx² + dx³)",
      createModel: () => polynomialRegression(x, values, 3),
    },
    {
      type: "Exponential (y = a·e^(bx))",
      createModel: () => exponentialRegression(x, values),
    },
    {
      type: "Logarithmic (y = a + b·ln(x))",
      createModel: () => logarithmicRegression(x, values),
    },
    {
      type: "Power Law (y = a·x^b)",
      createModel: () => powerRegression(x, values),
    },
  ];

  let bestModel: any = null;
  let bestRSquared = -Infinity;
  const allModels: ModelResult[] = [];

  models.forEach((modelInfo) => {
    try {
      const model = modelInfo.createModel();
      const predicted = data.map(([xVal]) => model.predict(xVal));
      const rsquared = calculateRSquared(values, predicted);

      console.log(`${modelInfo.type}: R² = ${rsquared.toFixed(4)}`);

      allModels.push({
        type: modelInfo.type,
        model,
        rsquared,
      });

      if (rsquared > bestRSquared) {
        bestModel = { ...model, type: modelInfo.type };
        bestRSquared = rsquared;
      }
    } catch (error) {
      console.error(`Ошибка при обработке модели ${modelInfo.type}:`, error);
    }
  });

  if (!bestModel) {
    console.error("Не удалось подобрать подходящую модель.");
    return {
      predictedValue: null,
      bestModel: "",
      allModels,
      confidence: 0,
    };
  }

  const nextX = x[x.length - 1] + 1;
  const predictedValue = Math.max(0, Math.round(bestModel.predict(nextX)));

  console.log(`✓ Выбранная модель: ${bestModel.type}`);
  console.log(`✓ Коэффициент детерминации R²: ${bestRSquared.toFixed(4)}`);
  console.log(`✓ Предсказанное значение: ${predictedValue}`);

  return {
    predictedValue,
    bestModel: bestModel.type,
    allModels,
    confidence: bestRSquared,
  };
};

export const predictMultipleDatasets = (
  datasets: Array<{ name: string; values: number[] }>,
): Array<PredictionResult & { dataset: string }> => {
  return datasets.map((dataset) => ({
    dataset: dataset.name,
    ...predictNextValue(dataset.values),
  }));
};

export const getRankedModels = (
  values: number[],
  xValues?: number[],
): ModelResult[] => {
  const result = predictNextValue(values, xValues);
  return result.allModels.sort((a, b) => b.rsquared - a.rsquared);
};

export const detectTrendType = (
  values: number[],
  xValues?: number[],
): string => {
  const result = predictNextValue(values, xValues);
  const trend = result.bestModel.toLowerCase();

  if (trend.includes("exponential")) return "exponential_growth";
  if (trend.includes("power")) return "power_law";
  if (trend.includes("logarithmic")) return "logarithmic_slowdown";
  if (trend.includes("polynomial-3")) return "cubic_complex";
  if (trend.includes("polynomial-2")) return "quadratic";
  if (trend.includes("linear")) return "linear_trend";
  if (trend.includes("constant")) return "constant";

  return "unknown";
};

export enum ChartType {
  LINE = "line",
  BAR = "bar",
  AREA = "area",
  SCATTER = "scatter",
  COMBINATION = "combination",
  COLUMN = "column",
  BUBBLE = "bubble",
  RADAR = "radar",
}

export interface ChartDataset {
  label: string;
  data: (number | null)[];
  borderColor?: string;
  backgroundColor?: string;
  fill?: boolean;
  borderWidth?: number;
  pointRadius?: number;
  pointBackgroundColor?: string;
  tension?: number;
  yAxisID?: string;
  type?: string;
  borderDash?: number[];
}

export interface ChartConfiguration {
  type: ChartType;
  labels: (string | number)[];
  datasets: ChartDataset[];
  options?: {
    responsive?: boolean;
    maintainAspectRatio?: boolean;
    plugins?: {
      legend?: { display?: boolean; position?: string };
      tooltip?: { enabled?: boolean };
      title?: { display?: boolean; text?: string };
    };
    scales?: {
      x?: { title?: { display?: boolean; text?: string } };
      y?: {
        title?: { display?: boolean; text?: string };
        beginAtZero?: boolean;
      };
    };
  };
}

export interface PredictionResultWithChart extends PredictionResult {
  chartData: ChartConfiguration;
  trendDescription: string;
  statisticalSummary: {
    mean: number;
    stdDev: number;
    min: number;
    max: number;
    trend: string;
  };
}

export const calculateStatistics = (values: number[]) => {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance =
    values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) /
    values.length;
  const stdDev = Math.sqrt(variance);

  return {
    mean: Math.round(mean * 100) / 100,
    stdDev: Math.round(stdDev * 100) / 100,
    min: Math.min(...values),
    max: Math.max(...values),
  };
};

export const generateChartColors = (count: number = 1) => {
  const colors = [
    { border: "rgba(75,192,192,1)", background: "rgba(75,192,192,0.2)" },
    { border: "rgba(255,99,132,1)", background: "rgba(255,99,132,0.2)" },
    { border: "rgba(54,162,235,1)", background: "rgba(54,162,235,0.2)" },
    { border: "rgba(255,206,86,1)", background: "rgba(255,206,86,0.2)" },
    { border: "rgba(153,102,255,1)", background: "rgba(153,102,255,0.2)" },
    { border: "rgba(255,159,64,1)", background: "rgba(255,159,64,0.2)" },
  ];

  return Array.from({ length: count }, (_, i) => colors[i % colors.length]);
};

export const buildLineChartConfig = (
  labels: (string | number)[],
  actualValues: number[],
  predictedValue: number | null,
  bestModel: string,
  datasetLabel: string = "Показатель",
): ChartConfiguration => {
  const colors = generateChartColors(2);

  const datasets: ChartDataset[] = [
    {
      label: `${datasetLabel} (фактические)`,
      data: actualValues,
      borderColor: colors[0].border,
      backgroundColor: colors[0].background,
      fill: false,
      borderWidth: 2,
      pointRadius: 5,
      tension: 0.1,
    },
  ];

  if (predictedValue !== null) {
    const predictedData = [...actualValues, null];
    predictedData[actualValues.length] = predictedValue;

    datasets.push({
      label: `${datasetLabel} (прогноз: ${bestModel})`,
      data: predictedData,
      borderColor: colors[1].border,
      backgroundColor: colors[1].background,
      fill: false,
      borderWidth: 2,
      pointRadius: 5,
      borderDash: [5, 5],
      tension: 0.1,
    });
  }

  return {
    type: ChartType.LINE,
    labels,
    datasets,
    options: {
      responsive: true,
      plugins: {
        legend: { display: true, position: "top" },
        title: {
          display: true,
          text: `Анализ тренда: ${bestModel}`,
        },
      },
      scales: {
        x: { title: { display: true, text: "Период" } },
        y: {
          title: { display: true, text: "Значение" },
          beginAtZero: true,
        },
      },
    },
  };
};

export const buildBarChartConfig = (
  labels: (string | number)[],
  values: number[],
  datasetLabel: string = "Объем",
): ChartConfiguration => {
  const colors = generateChartColors(1);

  return {
    type: ChartType.BAR,
    labels,
    datasets: [
      {
        label: datasetLabel,
        data: values,
        backgroundColor: colors[0].background,
        borderColor: colors[0].border,
        borderWidth: 2,
      },
    ],
    options: {
      responsive: true,
      plugins: {
        legend: { display: true },
        title: { display: true, text: `${datasetLabel} по периодам` },
      },
      scales: {
        y: {
          title: { display: true, text: datasetLabel },
          beginAtZero: true,
        },
      },
    },
  };
};

export const buildModelComparisonChartConfig = (
  models: ModelResult[],
): ChartConfiguration => {
  const colors = generateChartColors(1);
  const labels = models.map((m) => m.type);
  const rSquaredValues = models.map(
    (m) => Math.round(m.rsquared * 10000) / 100,
  );

  return {
    type: ChartType.BAR,
    labels,
    datasets: [
      {
        label: "Коэффициент R² (%)",
        data: rSquaredValues,
        backgroundColor: colors[0].background,
        borderColor: colors[0].border,
        borderWidth: 2,
      },
    ],
    options: {
      responsive: true,
      plugins: {
        legend: { display: true },
        title: { display: true, text: "Сравнение качества моделей (R²)" },
      },
      scales: {
        y: {
          title: { display: true, text: "R² (%)" },
          beginAtZero: true,
        },
      },
    },
  };
};

export const buildAreaChartConfig = (
  labels: (string | number)[],
  values: number[],
  datasetLabel: string = "Объем",
): ChartConfiguration => {
  const colors = generateChartColors(1);

  return {
    type: ChartType.AREA,
    labels,
    datasets: [
      {
        label: datasetLabel,
        data: values,
        borderColor: colors[0].border,
        backgroundColor: colors[0].background,
        fill: true,
        borderWidth: 2,
        tension: 0.4,
      },
    ],
    options: {
      responsive: true,
      plugins: {
        legend: { display: true },
        title: { display: true, text: `Динамика ${datasetLabel}` },
      },
      scales: {
        y: {
          title: { display: true, text: datasetLabel },
          beginAtZero: true,
        },
      },
    },
  };
};

export const buildScatterChartConfig = (
  xValues: number[],
  yValues: number[],
  xLabel: string = "X",
  yLabel: string = "Y",
): ChartConfiguration => {
  const colors = generateChartColors(1);
  const data = xValues.map((x, i) => ({ x, y: yValues[i] }));

  return {
    type: ChartType.SCATTER,
    labels: [],
    datasets: [
      {
        label: `Зависимость ${yLabel} от ${xLabel}`,
        data: data as any,
        backgroundColor: colors[0].background,
        borderColor: colors[0].border,
        borderWidth: 2,
        pointRadius: 5,
      },
    ],
    options: {
      responsive: true,
      plugins: {
        legend: { display: true },
        title: { display: true, text: `Диаграмма рассеяния` },
      },
      scales: {
        x: { title: { display: true, text: xLabel } },
        y: { title: { display: true, text: yLabel } },
      },
    },
  };
};

export const predictNextValueWithChart = (
  values: number[],
  xValues?: number[],
  datasetLabel: string = "Показатель",
): PredictionResultWithChart => {
  const x = xValues || values.map((_, index) => index + 1);
  const prediction = predictNextValue(values, xValues);
  const stats = calculateStatistics(values);

  const allX = [...x, x[x.length - 1] + 1];
  const labels = allX.map((val, idx) => {
    if (idx < x.length) return `Период ${idx + 1}`;
    return `Прогноз`;
  });

  const chartData = buildLineChartConfig(
    labels,
    values,
    prediction.predictedValue,
    prediction.bestModel,
    datasetLabel,
  );

  const trendType = detectTrendType(values, xValues);
  const trendDescriptions: Record<string, string> = {
    exponential_growth: "📈 Экспоненциальный рост - быстрое увеличение",
    power_law: "📊 Степенной закон - масштабная инвариантность",
    logarithmic_slowdown:
      "📉 Логарифмическое замедление - асимптотический рост",
    cubic_complex: "🔄 Сложный кубический тренд - нелинейное поведение",
    quadratic: "⌢ Квадратичный тренд - парабола",
    linear_trend: "→ Линейный тренд - стабильный рост/спад",
    constant: "━ Константа - стабильные значения",
    unknown: "❓ Неизвестный тренд",
  };

  return {
    ...prediction,
    chartData,
    trendDescription: trendDescriptions[trendType] || trendDescriptions.unknown,
    statisticalSummary: {
      ...stats,
      trend: trendType,
    },
  };
};

export const buildComprehensiveDashboard = (
  values: number[],
  xValues?: number[],
  datasetLabel: string = "Показатель",
): {
  predictions: PredictionResultWithChart;
  comparisonChart: ChartConfiguration;
  statisticalSummary: any;
} => {
  const predictions = predictNextValueWithChart(values, xValues, datasetLabel);

  const comparisonChart = buildModelComparisonChartConfig(
    predictions.allModels,
  );

  return {
    predictions,
    comparisonChart,
    statisticalSummary: predictions.statisticalSummary,
  };
};
