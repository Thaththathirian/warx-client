
import React, { useEffect, useRef } from 'react';

interface CountryData {
  country: string;
  country_code: string;
  total: number;
}

interface GeoChartProps {
  countryData: CountryData[];
  height?: string;
  width?: string;
}

declare global {
  interface Window {
    google: any;
    drawGeoChart: (elementId: string, data: any[]) => void;
  }
}

const GeoChart: React.FC<GeoChartProps> = ({ 
  countryData, 
  height = '100%', 
  width = '100%' 
}) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartId = `geo-chart-${Math.random().toString(36).substr(2, 9)}`;

  useEffect(() => {
    // Load Google Charts
    if (!window.google) {
      const script = document.createElement('script');
      script.src = 'https://www.gstatic.com/charts/loader.js';
      script.async = true;
      script.defer = true;
      script.onload = () => initializeChart();
      document.head.appendChild(script);
    } else {
      initializeChart();
    }

    function initializeChart() {
      window.google.charts.load('current', {
        'packages': ['geochart'],
      });

      window.google.charts.setOnLoadCallback(() => {
        drawChart();
      });
    }

    function drawChart() {
      if (!window.google || !countryData.length) return;

      const dataArray = [['Country', 'Peers', { role: 'tooltip' }]];
      
      countryData.forEach(item => {
        dataArray.push([
          item.country_code, 
          item.total,
          `${item.country}: ${item.total} peers`
        ]);
      });

      const data = window.google.visualization.arrayToDataTable(dataArray);

      const options = {
        colorAxis: {colors: ['#8b5cf6', '#7e69ab', '#ea384c']},
        backgroundColor: 'transparent',
        datalessRegionColor: '#f5f5f5',
        defaultColor: '#f5f5f5',
        tooltip: { isHtml: true },
      };

      const chart = new window.google.visualization.GeoChart(document.getElementById(chartId));
      chart.draw(data, options);
    }

    return () => {
      // Cleanup if needed
    };
  }, [countryData]);

  if (!countryData || countryData.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">No location data available</p>
      </div>
    );
  }

  return (
    <div
      id={chartId}
      ref={chartRef}
      style={{ width, height }}
      className="rounded-md overflow-hidden"
    />
  );
};

export default GeoChart;
