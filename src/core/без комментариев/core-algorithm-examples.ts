import {
  predictNextValue,
  predictMultipleDatasets,
  getRankedModels,
  detectTrendType,
  predictNextValueWithChart,
  buildLineChartConfig,
  buildBarChartConfig,
  buildModelComparisonChartConfig,
  buildAreaChartConfig,
  buildScatterChartConfig,
  buildComprehensiveDashboard,
} from "./core-algorithm";

export const example1_ironOreProduction = () => {
  const ironOreProduction = [1250, 1380, 1520, 1690, 1870, 2050];

  const result = predictNextValue(ironOreProduction);

  console.log("=== ПРОГНОЗ ДОБЫЧИ ЖЕЛЕЗНОЙ РУДЫ ===");
  console.log(`Историческая добыча: ${ironOreProduction.join(" -> ")} тыс.т.`);
  console.log(
    `\nПредсказание на следующий период: ${result.predictedValue} тыс.т.`,
  );
  console.log(`Лучшая модель: ${result.bestModel}`);
  console.log(`Уровень доверия: ${(result.confidence * 100).toFixed(2)}%`);

  const trendType = detectTrendType(ironOreProduction);
  console.log(`Тип развития: ${trendType}`);

  const ranked = getRankedModels(ironOreProduction);
  console.log("\nВсе модели (отсортировано по качеству):");
  ranked.forEach((model: any, idx: any) => {
    console.log(
      `  ${idx + 1}. ${model.type}: R² = ${(model.rsquared * 100).toFixed(2)}%`,
    );
  });

  return result;
};

export const example2_multipleResources = () => {
  const datasets = [
    {
      name: "Золото (граммы × 1000)",
      values: [145, 152, 158, 165, 172, 180],
    },
    {
      name: "Медь (тонны × 100)",
      values: [320, 340, 355, 365, 370, 368],
    },
    {
      name: "Уголь (тонны × 1000)",
      values: [2100, 2280, 2510, 2780, 3050, 3340],
    },
  ];

  console.log("\n=== ПРОГНОЗ ДЛЯ МНОЖЕСТВА РЕСУРСОВ ===\n");

  const predictions = predictMultipleDatasets(datasets);

  predictions.forEach((pred: any) => {
    console.log(`📊 ${pred.dataset}`);
    console.log(`   Предсказание: ${pred.predictedValue}`);
    console.log(`   Модель: ${pred.bestModel}`);
    console.log(`   Доверие: ${(pred.confidence * 100).toFixed(2)}%\n`);
  });

  return predictions;
};

export const example3_wellDepletion = () => {
  const barrelPerDay = [5000, 4200, 3650, 3200, 2850, 2600];

  console.log("\n=== АНАЛИЗ ИСТОЩЕНИЯ СКВАЖИНЫ ===");
  console.log("Историческая производительность (баррели/день):");
  console.log(barrelPerDay.join(" -> "));

  const result = predictNextValue(barrelPerDay);

  console.log(
    `\nПредсказание на следующий период: ${result.predictedValue} баррелей/день`,
  );
  console.log(`Выбранная модель: ${result.bestModel}`);

  if (result.bestModel.includes("Exponential")) {
    console.log(
      "⚠️  ВНИМАНИЕ: Обнаружен экспоненциальный спад! Скважина истощается.",
    );
  } else if (result.bestModel.includes("Logarithmic")) {
    console.log("ℹ️  Замедленный спад с асимптотическим поведением.");
  }

  return result;
};

export const example4_powerLawAnalysis = () => {
  const miningFieldSizes = [100, 45, 28, 18, 12, 8];

  console.log("\n=== АНАЛИЗ РАСПРЕДЕЛЕНИЯ МЕСТОРОЖДЕНИЙ (Закон Ципфа) ===");
  console.log("Размеры месторождений по рангам (млн тонн):");
  miningFieldSizes.forEach((size, idx) => {
    console.log(`  Ранг ${idx + 1}: ${size} млн.т.`);
  });

  const result = predictNextValue(miningFieldSizes);

  console.log(`\nПредсказание для ранга 7: ${result.predictedValue} млн.т.`);
  console.log(`Выбранная модель: ${result.bestModel}`);
  console.log(`Доверие: ${(result.confidence * 100).toFixed(2)}%`);

  if (result.bestModel.includes("Power Law")) {
    console.log(
      "\n✓ Подтверждено: распределение месторождений следует степенному закону!",
    );
    console.log(
      "  Это соответствует теории масштабной инвариантности в природных системах.",
    );
  }

  return result;
};

export const example5_multiPeriodForecast = () => {
  let production = [1000, 1100, 1220, 1350, 1480];
  const periods = [];

  console.log("\n=== ПРОГНОЗ НА НЕСКОЛЬКО ПЕРИОДОВ ===");
  console.log("Начальные данные: " + production.join(" -> "));

  for (let i = 0; i < 3; i++) {
    const result = predictNextValue(production);
    periods.push({
      period: production.length + 1,
      prediction: result.predictedValue,
      model: result.bestModel,
      confidence: result.confidence,
    });

    if (result.predictedValue !== null) {
      production = [...production, result.predictedValue];
    }
  }

  console.log("\nПрогноз:");
  periods.forEach((p) => {
    console.log(`  Период ${p.period}: ${p.prediction} (модель: ${p.model})`);
  });

  return periods;
};

export const example6_modelComparison = () => {
  const ambiguousData = [100, 110, 105, 120, 115, 130];

  console.log("\n=== СРАВНЕНИЕ МОДЕЛЕЙ ДЛЯ НЕЯВНОГО ТРЕНДА ===");
  console.log("Данные: " + ambiguousData.join(" -> "));

  const result = predictNextValue(ambiguousData);
  const rankedModels = getRankedModels(ambiguousData);

  console.log("\nПо интенсивности согласия:");
  rankedModels.slice(0, 3).forEach((model: any, idx: any) => {
    const diff = ((model.rsquared - rankedModels[1].rsquared) * 100).toFixed(2);
    console.log(`  ${idx + 1}. ${model.type}`);
    console.log(
      `     R² = ${(model.rsquared * 100).toFixed(2)}% (diff: ${diff}%)`,
    );
  });

  console.log(`\nВыбранная стратегия: ${result.bestModel}`);
  console.log(`Предсказание: ${result.predictedValue}`);

  const gap = rankedModels[0].rsquared - rankedModels[1].rsquared;
  if (gap < 0.05) {
    console.log("\n⚠️  РЕКОМЕНДАЦИЯ: Разница между моделями <5%.");
    console.log("    Рассмотрите усреднение предсказаний нескольких моделей.");
  }

  return result;
};

export const example7_chartVisualization = () => {
  const ironOreProduction = [1250, 1380, 1520, 1690, 1870, 2050];
  const years = [2018, 2019, 2020, 2021, 2022, 2023];

  console.log("\n=== ВИЗУАЛИЗАЦИЯ ДАННЫХ ===");
  console.log("Создание конфигураций графиков для отрисовки...\n");

  const lineChartConfig = buildLineChartConfig(
    years,
    ironOreProduction,
    2240,
    "Polynomial-2",
    "Добыча железной руды (тыс.т.)",
  );

  console.log("✓ Линейный график (Line Chart):");
  console.log(`  Тип: ${lineChartConfig.type}`);
  console.log(`  Датасетов: ${lineChartConfig.datasets.length}`);
  console.log(`  Точек: ${lineChartConfig.labels.length}`);

  const barChartConfig = buildBarChartConfig(
    years,
    ironOreProduction,
    "Объем добычи",
  );

  console.log("\n✓ Столбчатый график (Bar Chart):");
  console.log(`  Тип: ${barChartConfig.type}`);
  console.log(`  Столбцов: ${barChartConfig.labels.length}`);

  const modelsData = getRankedModels(ironOreProduction);
  const comparisonChart = buildModelComparisonChartConfig(modelsData);

  console.log("\n✓ Граф сравнения моделей (Comparison Chart):");
  console.log(`  Модели: ${modelsData.length}`);
  modelsData.forEach((model: any) => {
    console.log(
      `    - ${model.type.substring(0, 30)}: R² = ${(model.rsquared * 100).toFixed(2)}%`,
    );
  });

  const areaChartConfig = buildAreaChartConfig(
    years,
    ironOreProduction,
    "Добыча",
  );

  console.log("\n✓ График площадей (Area Chart):");
  console.log(`  Тип: ${areaChartConfig.type}`);
  console.log(`  Заполнение: Да`);

  return {
    lineChart: lineChartConfig,
    barChart: barChartConfig,
    comparisonChart,
    areaChart: areaChartConfig,
  };
};

export const example8_completePredictionWithChart = () => {
  const goldProduction = [145, 152, 158, 165, 172, 180];

  console.log("\n=== ПОЛНЫЙ АНАЛИЗ С ГРАФИКОМ И СТАТИСТИКОЙ ===");

  const result = predictNextValueWithChart(
    goldProduction,
    undefined,
    "Добыча золота (1000 г)",
  );

  console.log(`\nПредсказание: ${result.predictedValue} (1000 г)`);
  console.log(`Выбранная модель: ${result.bestModel}`);
  console.log(`Доверие: ${(result.confidence * 100).toFixed(2)}%`);

  console.log("\n📊 СТАТИСТИЧЕСКИЕ ПОКАЗАТЕЛИ:");
  console.log(`  Среднее значение: ${result.statisticalSummary.mean}`);
  console.log(`  Стандартное отклонение: ${result.statisticalSummary.stdDev}`);
  console.log(`  Минимум: ${result.statisticalSummary.min}`);
  console.log(`  Максимум: ${result.statisticalSummary.max}`);
  console.log(`  Тренд: ${result.statisticalSummary.trend}`);

  console.log(`\n${result.trendDescription}`);

  console.log(`\n📈 КОНФИГУРАЦИЯ ГРАФИКА:`);
  console.log(`  Тип графика: ${result.chartData.type}`);
  console.log(`  Количество датасетов: ${result.chartData.datasets.length}`);
  console.log(`  Датасеты:`);
  result.chartData.datasets.forEach((dataset: any) => {
    console.log(`    - ${dataset.label}`);
  });

  return result;
};

export const example9_comprehensiveDashboard = () => {
  const copperProduction = [320, 340, 355, 365, 370, 368];

  console.log("\n=== КОМПЛЕКСНЫЙ ДАШБОРД ===");
  console.log("Анализ производства меди с несколькими графиками\n");

  const dashboard = buildComprehensiveDashboard(
    copperProduction,
    undefined,
    "Добыча меди (100 т)",
  );

  console.log(`✓ Прогноз: ${dashboard.predictions.predictedValue} (100 т)`);
  console.log(`✓ Модель: ${dashboard.predictions.bestModel}`);
  console.log(
    `✓ Доверие: ${(dashboard.predictions.confidence * 100).toFixed(2)}%`,
  );

  console.log("\n📊 Статистика:");
  console.log(`  Среднее: ${dashboard.statisticalSummary.mean}`);
  console.log(`  Макс: ${dashboard.statisticalSummary.max}`);
  console.log(`  Мин: ${dashboard.statisticalSummary.min}`);

  console.log("\n📈 Подготовленные графики:");
  console.log(`  1. Линейный график с прогнозом (Line Chart)`);
  console.log(`  2. Сравнение моделей по R² (Bar Chart)`);
  console.log(
    `  Всего датасетов: ${dashboard.predictions.chartData.datasets.length}`,
  );

  return dashboard;
};

export const example10_correlationAnalysis = () => {
  console.log("\n=== АНАЛИЗ КОРРЕЛЯЦИИ (SCATTER PLOT) ===\n");

  const investments = [100, 150, 200, 250, 300, 350];
  const productivity = [80, 115, 165, 210, 280, 340];

  const scatterChart = buildScatterChartConfig(
    investments,
    productivity,
    "Инвестиции (млн руб)",
    "Производительность (т/млн руб)",
  );

  console.log("Диаграмма рассеяния (Scatter Plot):");
  console.log(`  Точек на графике: ${investments.length}`);
  console.log(`  X (Инвестиции): ${investments.join(" -> ")}`);
  console.log(`  Y (Производительность): ${productivity.join(" -> ")}`);

  const xMean = investments.reduce((a, b) => a + b, 0) / investments.length;
  const yMean = productivity.reduce((a, b) => a + b, 0) / productivity.length;

  let covariance = 0;
  let xVariance = 0;
  let yVariance = 0;

  for (let i = 0; i < investments.length; i++) {
    covariance += (investments[i] - xMean) * (productivity[i] - yMean);
    xVariance += Math.pow(investments[i] - xMean, 2);
    yVariance += Math.pow(productivity[i] - yMean, 2);
  }

  const correlation = covariance / Math.sqrt(xVariance * yVariance);

  console.log(`\n📊 Коэффициент корреляции: ${correlation.toFixed(4)}`);
  if (correlation > 0.8) {
    console.log("  → Сильная положительная корреляция!");
  } else if (correlation > 0.5) {
    console.log("  → Умеренная положительная корреляция");
  }

  return scatterChart;
};

export const runAllExamples = () => {
  console.log("╔════════════════════════════════════════════════════════════╗");
  console.log("  ПРИМЕРЫ ПРИМЕНЕНИЯ ТЕХНОЛОГИИ                             ");
  console.log("║  Для горнодобывающей и энергетической промышленности       ║");
  console.log(
    "╚════════════════════════════════════════════════════════════╝\n",
  );

  example1_ironOreProduction();
  example2_multipleResources();
  example3_wellDepletion();
  example4_powerLawAnalysis();
  example5_multiPeriodForecast();
  example6_modelComparison();
  example7_chartVisualization();
  example8_completePredictionWithChart();
  example9_comprehensiveDashboard();
  example10_correlationAnalysis();

  console.log("\n" + "=".repeat(60));
  console.log("✓ Все примеры выполнены успешно!");
  console.log("=".repeat(60));
};
