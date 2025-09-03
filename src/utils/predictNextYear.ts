export const predictNextYear = (
  values: number[],
  xValues?: number[]
): { predictedValue: number | null; bestModel: string; allModels: any[] } => {
  if (values.length < 2) {
    console.warn("Недостаточно данных для предсказания.");
    return { predictedValue: null, bestModel: "", allModels: [] };
  }

  // Подготовка данных
  const x = xValues || values.map((_, index) => index + 1); // Индексы, если xValues не указаны
  const data: [number, number][] = x.map((xVal, index) => [xVal, values[index]]);

  // Функция расчета R²
  const calculateRSquared = (actual: number[], predicted: number[]): number => {
    const mean = actual.reduce((sum, val) => sum + val, 0) / actual.length;
    const ssTotal = actual.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0);
    const ssRes = actual.reduce(
      (sum, val, index) => sum + Math.pow(val - predicted[index], 2),
      0
    );
    return 1 - ssRes / ssTotal;
  };

  // Функция для создания матрицы плана
  const createDesignMatrix = (x: number[], degree: number): number[][] => {
    return x.map((xVal) => {
      return Array.from({ length: degree + 1 }, (_, i) => Math.pow(xVal, i));
    });
  };

  // Функция для решения системы линейных уравнений (МНК)
  const solveLinearSystem = (A: number[][], b: number[]): number[] => {
    const n = A.length;
    for (let i = 0; i < n; i++) {
      // Поиск максимального элемента в столбце
      let maxRow = i;
      for (let j = i + 1; j < n; j++) {
        if (Math.abs(A[j][i]) > Math.abs(A[maxRow][i])) {
          maxRow = j;
        }
      }

      // Перестановка строк
      [A[i], A[maxRow]] = [A[maxRow], A[i]];
      [b[i], b[maxRow]] = [b[maxRow], b[i]];

      // Приведение к верхнетреугольному виду
      for (let j = i + 1; j < n; j++) {
        const factor = A[j][i] / A[i][i];
        for (let k = i; k < n; k++) {
          A[j][k] -= factor * A[i][k];
        }
        b[j] -= factor * b[i];
      }
    }

    // Обратный ход
    const coefficients = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
      coefficients[i] = b[i] / A[i][i];
      for (let j = i - 1; j >= 0; j--) {
        b[j] -= A[j][i] * coefficients[i];
      }
    }

    return coefficients;
  };

  // Линейная регрессия
  const linearRegression = (x: number[], y: number[]) => {
    const X = createDesignMatrix(x, 1); // Матрица плана для линейной регрессии
    const XT = X[0].map((_, colIndex) => X.map((row) => row[colIndex])); // Транспонирование
    const XTX = XT.map((row) =>
      X[0].map((_, colIndex) =>
        row.reduce((sum, val, rowIndex) => sum + val * X[rowIndex][colIndex], 0)
      )
    ); // X^T * X
    const XTy = XT.map((row) =>
      row.reduce((sum, val, index) => sum + val * y[index], 0)
    ); // X^T * y

    const coefficients = solveLinearSystem(XTX, XTy);
    return {
      predict: (xVal: number) =>
        coefficients[0] + coefficients[1] * xVal, // y = a + b*x
    };
  };

  // Полиномиальная регрессия
  const polynomialRegression = (x: number[], y: number[], degree: number) => {
    const X = createDesignMatrix(x, degree);
    const XT = X[0].map((_, colIndex) => X.map((row) => row[colIndex])); // Транспонирование
    const XTX = XT.map((row) =>
      X[0].map((_, colIndex) =>
        row.reduce((sum, val, rowIndex) => sum + val * X[rowIndex][colIndex], 0)
      )
    ); // X^T * X
    const XTy = XT.map((row) =>
      row.reduce((sum, val, index) => sum + val * y[index], 0)
    ); // X^T * y

    const coefficients = solveLinearSystem(XTX, XTy);
    return {
      predict: (xVal: number) =>
        coefficients.reduce((sum, coeff, i) => sum + coeff * Math.pow(xVal, i), 0),
    };
  };

  // Экспоненциальная регрессия
  const exponentialRegression = (x: number[], y: number[]) => {
    const logY = y.map((val) => Math.log(val)); // Логарифмируем y
    const linearModel = linearRegression(x, logY);
    return {
      predict: (xVal: number) =>
        Math.exp(linearModel.predict(xVal)), // y = exp(a + b*x)
    };
  };

  // Логарифмическая регрессия
  const logarithmicRegression = (x: number[], y: number[]) => {
    const logX = x.map((val) => Math.log(val)); // Логарифмируем x
    const linearModel = linearRegression(logX, y);
    return {
      predict: (xVal: number) =>
        linearModel.predict(Math.log(xVal)), // y = a + b*ln(x)
    };
  };

  // Степенная регрессия
  const powerRegression = (x: number[], y: number[]) => {
    const logX = x.map((val) => Math.log(val)); // Логарифмируем x
    const logY = y.map((val) => Math.log(val)); // Логарифмируем y
    const linearModel = linearRegression(logX, logY);
    return {
      predict: (xVal: number) =>
        Math.exp(linearModel.predict(Math.log(xVal))), // y = a * x^b
    };
  };

  // Доступные модели
  const models = [
    { type: "Linear", createModel: () => linearRegression(x, values) },
    {
      type: "Polynomial (degree 2)",
      createModel: () => polynomialRegression(x, values, 2),
    },
    {
      type: "Polynomial (degree 3)",
      createModel: () => polynomialRegression(x, values, 3),
    },
    { type: "Exponential", createModel: () => exponentialRegression(x, values) },
    { type: "Logarithmic", createModel: () => logarithmicRegression(x, values) },
    { type: "Power", createModel: () => powerRegression(x, values) },
  ];

  let bestModel: any = null;
  let bestRSquared = -Infinity;
  const allModels: any[] = [];

  // Проверка на однообразные данные
  const areValuesIdentical = values.every((val) => val === values[0]);
  if (areValuesIdentical) {
    // Если все данные одинаковые, автоматически выбираем модель "Constant"
    bestModel = { type: "Constant", predict: () => values[0] };
    return {
      predictedValue: values[0],
      bestModel: "Constant",
      allModels: [{ type: "Constant", model: bestModel, rsquared: 1 }],
    };
  }

  // Тестирование всех моделей
  models.forEach((modelInfo) => {
    try {
      const model = modelInfo.createModel();
      const predicted = data.map(([xVal]) => model.predict(xVal));
      const rsquared = calculateRSquared(values, predicted);

      // Логирование для анализа
      console.log(`${modelInfo.type}: R² = ${rsquared.toFixed(2)}`);

      // Сохраняем модель для графиков
      allModels.push({
        type: modelInfo.type,
        model,
        rsquared,
      });

      // Выбор лучшей модели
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
    return { predictedValue: null, bestModel: "", allModels: [] };
  }

  const nextX = x[x.length - 1] + 1;
  const predictedValue = Math.max(0, Math.round(bestModel.predict(nextX)));

  console.log(`Выбранная модель: ${bestModel.type}`);
  console.log(`Коэффициент детерминации (R²): ${bestRSquared.toFixed(2)}`);
  console.log(`Предсказанное значение: ${predictedValue}`);

  return {
    predictedValue,
    bestModel: bestModel.type,
    allModels,
  };
};