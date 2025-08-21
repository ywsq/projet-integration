'use client';

import React, { useEffect, useRef } from 'react';
import { Chart, ChartConfiguration, ChartData } from 'chart.js/auto';

interface AirData {
  created_at: string;
  device_id: string;
  co2: number | null;
  temperature: number | null;
  humidity: number | null;
  noise_db: number | null;
}

interface CO2ChartProps {
  data: AirData[];
  timeRange: string;
}

export default function CO2Chart({ data, timeRange }: CO2ChartProps) {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    // Détruire le graphique existant
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    // Filtrer les données valides
    const validData = data.filter(d => d.co2 !== null);
    
    if (validData.length === 0) {
      return;
    }

    // Préparer les données pour le graphique
    const chartData: ChartData<'line'> = {
      labels: validData.map(d => {
        const date = new Date(d.created_at);
        if (timeRange === '1h' || timeRange === '6h') {
          return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        } else if (timeRange === '24h') {
          return date.toLocaleTimeString('fr-FR', { hour: '2-digit' });
        } else {
          return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
        }
      }),
      datasets: [
        {
          label: 'CO2 (ppm)',
          data: validData.map(d => d.co2!),
          borderColor: 'rgb(34, 197, 94)',
          backgroundColor: 'rgba(34, 197, 94, 0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 3,
          pointHoverRadius: 6,
        }
      ]
    };

    const config: ChartConfiguration<'line'> = {
      type: 'line',
      data: chartData,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            mode: 'index',
            intersect: false,
            callbacks: {
              title: function(context) {
                const index = context[0].dataIndex;
                const date = new Date(validData[index].created_at);
                return date.toLocaleString('fr-FR');
              },
              label: function(context) {
                return `CO2: ${context.parsed.y} ppm`;
              }
            }
          }
        },
        scales: {
          x: {
            display: true,
            title: {
              display: true,
              text: 'Temps'
            },
            grid: {
              color: 'rgba(156, 163, 175, 0.2)'
            }
          },
          y: {
            display: true,
            title: {
              display: true,
              text: 'CO2 (ppm)'
            },
            grid: {
              color: 'rgba(156, 163, 175, 0.2)'
            },
            suggestedMin: Math.max(0, Math.min(...validData.map(d => d.co2!)) - 50),
            suggestedMax: Math.max(...validData.map(d => d.co2!)) + 50
          }
        },
        interaction: {
          mode: 'nearest',
          axis: 'x',
          intersect: false
        }
      }
    };

    // Créer le nouveau graphique
    chartInstance.current = new Chart(chartRef.current, config);

    // Cleanup
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [data, timeRange]);

  if (data.filter(d => d.co2 !== null).length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500 dark:text-gray-400">
        <div className="text-center">
          <div className="text-4xl mb-2">☁️</div>
          <p>Aucune donnée de CO2 disponible</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-64">
      <canvas ref={chartRef} />
    </div>
  );
}
