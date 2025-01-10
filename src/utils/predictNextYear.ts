import regression from "regression";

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

  // Доступные модели
  const models = [
    { type: "Linear", createModel: () => regression.linear(data) },
    { type: "Polynomial (degree 2)", createModel: () => regression.polynomial(data, { order: 2 }) },
    { type: "Polynomial (degree 3)", createModel: () => regression.polynomial(data, { order: 3 }) },
    { type: "Exponential", createModel: () => regression.exponential(data) },
    { type: "Logarithmic", createModel: () => regression.logarithmic(data) },
    { type: "Power", createModel: () => regression.power(data) },
  ];

  let bestModel: any = null;
  let bestRSquared = -Infinity;
  const allModels: any[] = [];

  // Проверка на однообразные данные
  const areValuesIdentical = values.every(val => val === values[0]);
  if (areValuesIdentical) {
    // Если все данные одинаковые, автоматически выбираем модель "Constant"
    bestModel = { type: "Constant", predict: () => [values[0]] };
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
      const predicted = data.map(([x]) => model.predict(x)[1]);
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
  const predictedValue = Math.max(0, Math.round(bestModel.predict(nextX)[1]));

  console.log(`Выбранная модель: ${bestModel.type}`);
  console.log(`Коэффициент детерминации (R²): ${bestRSquared.toFixed(2)}`);
  console.log(`Предсказанное значение: ${predictedValue}`);

  return {
    predictedValue,
    bestModel: bestModel.type,
    allModels,
  };
};
