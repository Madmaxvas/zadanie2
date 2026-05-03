import React, { useState, useEffect } from 'react';
import { Theme, presetGpnDefault } from '@consta/uikit/Theme';
import { ChoiceGroup } from '@consta/uikit/ChoiceGroup';
import { Text } from '@consta/uikit/Text';
import { Card } from '@consta/uikit/Card';

import { ReactECharts } from './echarts/ReactECharts';

// Структура данных API
interface CurrencyData {
  id?: string;
  date: string;
  month: string;
  indicator: string;
  value: number;
}

// Словарь для маппинга символов на названия и идентификаторы из API
const currencyMap: Record<string, { name: string; symbol: string; id: string }> = {
  '$': { name: 'Доллара', symbol: '$', id: 'Курс доллара' },
  '€': { name: 'Евро', symbol: '€', id: 'Курс евро' },
  '¥': { name: 'Юаня', symbol: '¥', id: 'Курс юаня' },
};

const currencySymbols = Object.keys(currencyMap);

function App() {
  const [data, setData] = useState<CurrencyData[]>([]);
  // По умолчанию выбран доллар ($)
  const [activeSymbol, setActiveSymbol] = useState<string>(currencySymbols[0]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Получение данных API
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('https://69f72dffdd0c226688ed8248.mockapi.io/exchange-rates');
        if (!response.ok) throw new Error('Ошибка при загрузке');
        const result = await response.json();
        // Установка новых данных вызывает немедленный ререндер
        setData(result);
      } catch (error) {
        console.error('Ошибка:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []); // Пустой массив зависимостей: запрос только при монтировании

  // Информация о текущей выбранной валюте
  const activeCurrencyInfo = currencyMap[activeSymbol];

  // Фильтрация данных для графика
  const filteredData = data.filter((item) => item.indicator === activeCurrencyInfo.id);

  // Расчет среднего значения
  const averageValue = filteredData.length > 0
    ? (filteredData.reduce((acc, curr) => acc + curr.value, 0) / filteredData.length).toFixed(1)
    : '0.0';

  // Конфигурация графика (Оранжевая цветовая схема)
  const chartOption = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      formatter: (params: any) => {
        const p = params[0];
        return `<div style="font-family: sans-serif;">
                  <b style="color: #666">${p.name}</b><br/>
                  <span style="color: #F38B00">●</span> ${p.seriesName}: <b>${p.value} ₽</b>
                </div>`;
      }
    },
    grid: { left: '2%', right: '2%', bottom: '0%', top: '10%', containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: filteredData.map((item) => item.month),
      axisLine: { lineStyle: { color: '#BDC3C7' } },
    },
    yAxis: {
      type: 'value',
      axisLabel: { formatter: '{value} ₽' },
      splitLine: { lineStyle: { type: 'dashed', color: '#ECF0F1' } },
      min: 'dataMin', // Динамический масштаб оси Y для лучшей наглядности
    },
    series: [
      {
        name: activeCurrencyInfo.name,
        type: 'line',
        data: filteredData.map((item) => item.value),
        symbol: 'circle',
        symbolSize: 8,
        itemStyle: { color: '#F38B00' }, // Оранжевый цвет точек
        lineStyle: { width: 3, color: '#F38B00' }, // Оранжевый цвет линии
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(243, 139, 0, 0.3)' }, // Оранжевый градиент
              { offset: 1, color: 'rgba(243, 139, 0, 0)' }
            ]
          }
        },
      },
    ],
  };

  return (
    <Theme preset={presetGpnDefault}>
      <div style={{ padding: '40px', minHeight: '100vh', backgroundColor: '#F5F7F8' }}>
        
        {/* Шапка: Заголовок по центру, переключатель справа */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '32px', position: 'relative' }}>
          <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
            <Text size="2xl" weight="bold" transform="uppercase">
              Курс {activeCurrencyInfo.name}, {activeCurrencyInfo.symbol}/₽
            </Text>
          </div>
          <div style={{ position: 'absolute', right: 0 }}>
            <ChoiceGroup
              value={activeSymbol}
              onChange={({ value }) => setActiveSymbol(value)}
              items={currencySymbols}
              getItemLabel={(item) => item}
              multiple={false}
              name="CurrencyChoice"
              size="s"
            />
          </div>
        </div>

        {/* Основной контент: График (слева) и Среднее значение (справа) */}
        <Card shadow={false} style={{ display: 'flex', flexDirection: 'row', borderRadius: '8px', padding: '24px', gap: '32px' }}>
          
          {/* Контейнер графика */}
          <div style={{ flex: 1, height: '400px' }}>
            <ReactECharts 
              option={chartOption} 
              loading={isLoading}
              style={{ height: '100%' }}
            />
          </div>

          {/* Блок среднего значения */}
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'flex-start', 
            justifyContent: 'center',
            minWidth: '200px',
            borderLeft: '1px solid #E5E9EB', // Разделительная линия
            paddingLeft: '32px'
          }}>
            <Text size="s" view="secondary" style={{ marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Среднее значение
            </Text>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
              <span style={{ fontSize: '56px', fontWeight: 'bold', color: '#F38B00', lineHeight: '1' }}>
                {averageValue}
              </span>
              <Text size="s" view="secondary">₽</Text>
            </div>
          </div>

        </Card>

      </div>
    </Theme>
  );
}

export default App;