# 🎨 БЫСТРЫЙ СТАРТ: ВИЗУАЛИЗАЦИЯ ГРАФИКОВ

## 30 СЕКУНД ДО ПЕРВОГО ГРАФИКА

### Установка зависимостей

```bash
npm install chart.js react-chartjs-2
```

### Импорт функций

```typescript
import {
  predictNextValueWithChart,
  buildComprehensiveDashboard,
} from "@/core/patentable-core-algorithm";
```

### Создание компонента

```typescript
import React from "react";
import { Line, Bar } from "react-chartjs-2";
import { ChartConfiguration } from "@/core/patentable-core-algorithm";

interface ChartProps {
  data: ChartConfiguration;
}

export const Chart: React.FC<ChartProps> = ({ data }) => {
  if (data.type === "line") {
    return <Line data={{
      labels: data.labels,
      datasets: data.datasets,
    }} />;
  }

  if (data.type === "bar") {
    return <Bar data={{
      labels: data.labels,
      datasets: data.datasets,
    }} />;
  }

  return <div>Неподдерживаемый тип графика</div>;
};
```

### Использование в React

```typescript
export const PredictionPage = () => {
  const values = [1250, 1380, 1520, 1690, 1870, 2050];

  const result = predictNextValueWithChart(
    values,
    undefined,
    "Добыча железной руды (тыс.т.)"
  );

  return (
    <div>
      <h2>{result.trendDescription}</h2>
      <p>Прогноз: {result.predictedValue} тыс.т.</p>
      <p>Доверие: {(result.confidence * 100).toFixed(2)}%</p>

      <Chart data={result.chartData} />
    </div>
  );
};
```

---

## 🎯 ТОП 5 ФУНКЦИЙ

### 1. Простой прогноз с графиком

```typescript
const result = predictNextValueWithChart([1, 2, 3, 4, 5]);
// {
//   predictedValue: 6,
//   chartData: {...},
//   trendDescription: "→ Линейный тренд",
//   statisticalSummary: {...}
// }
```

### 2. Полный дашборд

```typescript
const dashboard = buildComprehensiveDashboard([1, 2, 3, 4, 5]);
// dashboard.predictions        ← основной результат
// dashboard.comparisonChart   ← сравнение моделей
// dashboard.statisticalSummary ← статистика
```

### 3. Линейный график с прогнозом

```typescript
const config = buildLineChartConfig(
  ["2020", "2021", "2022"],
  [100, 150, 200],
  250,
  "Linear",
);
```

### 4. Столбчатая диаграмма

```typescript
const config = buildBarChartConfig(
  ["Q1", "Q2", "Q3", "Q4"],
  [1000, 1200, 1100, 1300],
);
```

### 5. Сравнение моделей

```typescript
const models = getRankedModels([1, 2, 3, 4, 5]);
const config = buildModelComparisonChartConfig(models);
```

---

## 📱 ПРИМЕРЫ ДЛЯ РАЗНЫХ ФРЕЙМВОРКОВ

### React + Chart.js

```typescript
import { Line } from "react-chartjs-2";
import { predictNextValueWithChart } from "@/core/patentable-core-algorithm";

function App() {
  const result = predictNextValueWithChart([1250, 1380, 1520, 1690]);

  return (
    <Line
      data={{
        labels: result.chartData.labels,
        datasets: result.chartData.datasets,
      }}
      options={result.chartData.options}
    />
  );
}
```

### Vue 3 + Chart.js

```vue
<template>
  <div>
    <h2>{{ prediction.trendDescription }}</h2>
    <canvas ref="chartRef"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { Chart, registerables } from "chart.js";
import { predictNextValueWithChart } from "@/core/patentable-core-algorithm";

Chart.register(...registerables);

const chartRef = ref(null);
const values = [1250, 1380, 1520, 1690, 1870, 2050];
const prediction = predictNextValueWithChart(values);

onMounted(() => {
  new Chart(chartRef.value, {
    type: prediction.chartData.type,
    data: {
      labels: prediction.chartData.labels,
      datasets: prediction.chartData.datasets,
    },
    options: prediction.chartData.options,
  });
});
</script>
```

### Svelte + Chart.js

```svelte
<script>
  import { Line } from "svelte-chartjs";
  import { predictNextValueWithChart } from "@/core/patentable-core-algorithm";

  const values = [1250, 1380, 1520, 1690, 1870, 2050];
  const result = predictNextValueWithChart(values);
</script>

<div>
  <h2>{result.trendDescription}</h2>
  <Line
    data={{
      labels: result.chartData.labels,
      datasets: result.chartData.datasets,
    }}
  />
</div>
```

---

## 🔧 ТИПИЧНЫЕ ЗАДАЧИ

### Задача 1: Отобразить прогноз с доверием

```typescript
const result = predictNextValueWithChart(values);
console.log(
  `${result.predictedValue} (доверие: ${(result.confidence * 100).toFixed(2)}%)`,
);
console.log(result.chartData); // Готов к отрисовке
```

### Задача 2: Показать лучшую и худшую модели

```typescript
const ranked = getRankedModels(values);
console.log(
  `Лучшая: ${ranked[0].type} (R² = ${(ranked[0].rsquared * 100).toFixed(2)}%)`,
);
console.log(`Худшая: ${ranked[ranked.length - 1].type}`);
```

### Задача 3: Создать дашборд со статистикой

```typescript
const dashboard = buildComprehensiveDashboard(values);

const { mean, stdDev, min, max } = dashboard.statisticalSummary;
console.log(`Среднее: ${mean}, Макс: ${max}, Мин: ${min}`);

// Отрисовать оба графика
renderChart(dashboard.predictions.chartData); // Прогноз
renderChart(dashboard.comparisonChart); // Модели
```

### Задача 4: Анализ корреляции

```typescript
const config = buildScatterChartConfig(
  investmentValues,
  productivityValues,
  "Инвестиции",
  "Производительность",
);
// config готов к отрисовке
```

### Задача 5: Сравнить несколько датасетов

```typescript
const datasets = [
  [1250, 1380, 1520, 1690, 1870, 2050],
  [145, 152, 158, 165, 172, 180],
  [320, 340, 355, 365, 370, 368],
];

const results = datasets.map((d) => predictNextValueWithChart(d));
results.forEach((r) => {
  console.log(`${r.trendDescription} → Прогноз: ${r.predictedValue}`);
});
```

---

## 🎨 КАСТОМИЗАЦИЯ ЦВЕТОВ

### Изменить цвета

```typescript
const config = buildLineChartConfig(
  ["2020", "2021", "2022"],
  [100, 150, 200],
  250,
  "Linear",
);

// Изменить цвет первого датасета
config.datasets[0].borderColor = "#FF6B6B"; // Красный
config.datasets[0].backgroundColor = "rgba(255, 107, 107, 0.1)";

// Изменить цвет второго датасета
config.datasets[1].borderColor = "#4ECDC4"; // Бирюзовый
```

### Добавить дополнительные опции

```typescript
config.options = {
  responsive: true,
  plugins: {
    title: {
      display: true,
      text: "Мой кастомный заголовок",
      font: { size: 16 },
    },
    legend: {
      display: true,
      position: "bottom",
    },
  },
};
```

---

## 📊 ТИПЫ ГРАФИКОВ И ИХ НАЗНАЧЕНИЕ

| График      | Когда использовать             | Функция                     |
| ----------- | ------------------------------ | --------------------------- |
| **Line**    | Тренд, прогноз, временные ряды | `buildLineChartConfig()`    |
| **Bar**     | Сравнение значений, рейтинги   | `buildBarChartConfig()`     |
| **Area**    | Объемы, накопительные значения | `buildAreaChartConfig()`    |
| **Scatter** | Корреляция, зависимость        | `buildScatterChartConfig()` |
| **Combo**   | Несколько типов сразу          | Кастомизация                |

---

## 🚀 ОПТИМИЗАЦИЯ ПРОИЗВОДИТЕЛЬНОСТИ

### Для больших объемов данных

```typescript
// ❌ Неправильно: обновляет весь граф
const newResult = predictNextValueWithChart(hugeDataset);

// ✅ Правильно: обновляет только нужные части
const config = buildLineChartConfig(
  labels.slice(-50), // Только последние 50
  values.slice(-50),
  prediction,
  model,
);
```

### Мемоизация результатов

```typescript
import { useMemo } from "react";

function Component({ values }) {
  const result = useMemo(
    () => predictNextValueWithChart(values),
    [values]
  );

  return <Chart data={result.chartData} />;
}
```

---

## 🐛 ТИПИЧНЫЕ ОШИБКИ

### Ошибка 1: Забыли зарегистрировать компоненты Chart.js

```typescript
// ❌ Неправильно
import { Line } from "react-chartjs-2";

// ✅ Правильно
import { Chart as ChartJS, LineElement, ... } from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(LineElement, ...);
```

### Ошибка 2: Неправильная структура данных

```typescript
// ❌ Неправильно
<Line data={result} />  // result - это PredictionResultWithChart

// ✅ Правильно
<Line data={{
  labels: result.chartData.labels,
  datasets: result.chartData.datasets
}} />
```

### Ошибка 3: Null значения не обработаны

```typescript
// ❌ Может вызвать ошибку если значение null
const data = [1, 2, null, 4];

// ✅ Правильно обработано в buildLineChartConfig
const config = buildLineChartConfig(labels, values, null, model);
```

---

## 💡 СОВЕТЫ И ТРЮКИ

### Совет 1: Быстрое сравнение моделей

```typescript
const result = predictNextValueWithChart(values);
result.allModels
  .sort((a, b) => b.rsquared - a.rsquared)
  .slice(0, 3)
  .forEach((m) => console.log(`${m.type}: ${(m.rsquared * 100).toFixed(2)}%`));
```

### Совет 2: Автоматический выбор типа графика

```typescript
const trendType = detectTrendType(values);
const chartType = trendType.includes("exponential") ? "line" : "bar";
```

### Совет 3: Кэширование конфигураций

```typescript
const chartCache = new Map();

function getOrBuildChart(key, values) {
  if (!chartCache.has(key)) {
    chartCache.set(key, predictNextValueWithChart(values));
  }
  return chartCache.get(key);
}
```

---

