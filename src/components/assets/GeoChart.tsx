
import React, { useEffect, useRef } from 'react';

// Define the props for the GeoChart component
interface GeoChartProps {
  countryData: Array<{
    country: string;
    country_code: string;
    total: number;
  }>;
  width?: string;
  height?: string;
}

declare global {
  interface Window {
    google: any;
    drawGeoChart: (elementId: string, data: any) => void;
  }
}

const GeoChart: React.FC<GeoChartProps> = ({ countryData, width = '100%', height = '400px' }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartId = `geo-chart-${Math.random().toString(36).substring(2, 11)}`;

  useEffect(() => {
    // Load Google Charts
    if (!window.google) {
      const script = document.createElement('script');
      script.src = 'https://www.gstatic.com/charts/loader.js';
      script.async = true;
      script.onload = () => initializeChart();
      document.body.appendChild(script);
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
      if (!chartRef.current || !window.google) return;

      const data = new window.google.visualization.DataTable();
      data.addColumn('string', 'Country');
      data.addColumn('number', 'Total');
      
      // Add tooltip column with customized role
      data.addColumn({role: 'tooltip', type: 'string'});

      // Format data for Google Charts with tooltips
      const rows = countryData.map(item => [
        item.country_code,
        item.total,
        `${item.country}: ${item.total} peers` // This is the tooltip string
      ]);
      
      data.addRows(rows);

      const options = {
        colorAxis: {colors: ['#7EB9F5', '#2962FF']},
        backgroundColor: '#f7f7f7',
        datalessRegionColor: '#f0f0f0',
        defaultColor: '#f5f5f5',
        tooltip: { isHtml: true }
      };

      const chart = new window.google.visualization.GeoChart(chartRef.current);
      chart.draw(data, options);
    }

    // Cleanup function
    return () => {
      // If necessary, perform any cleanup here
    };
  }, [countryData]);

  return (
    <div 
      id={chartId}
      ref={chartRef} 
      style={{ width, height }}
      className="geochart-container"
    />
  );
};

export default GeoChart;
