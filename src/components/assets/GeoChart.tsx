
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

      const isDarkMode = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      
      const options = {
        colorAxis: {colors: ['#7EB9F5', '#2962FF']},
        backgroundColor: isDarkMode ? '#1f2937' : '#f7f7f7',
        datalessRegionColor: isDarkMode ? '#374151' : '#f0f0f0',
        defaultColor: isDarkMode ? '#4b5563' : '#f5f5f5',
        tooltip: { 
          isHtml: true,
          textStyle: {
            fontSize: 14,
            bold: true,
            color: isDarkMode ? '#000' : '#111' // Always black text for better contrast
          },
          showColorCode: true
        },
        legend: { textStyle: { color: isDarkMode ? '#fff' : '#333' } }
      };

      const chart = new window.google.visualization.GeoChart(chartRef.current);
      
      // Add custom tooltip styling with improved mobile support
      const cssStyles = `
        .google-visualization-tooltip {
          background-color: ${isDarkMode ? '#374151' : '#fff'} !important;
          color: #000 !important; /* Always black text for contrast */
          border: 1px solid ${isDarkMode ? '#4b5563' : '#ddd'} !important;
          border-radius: 8px !important;
          padding: 6px 10px !important;
          font-size: 12px !important;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06) !important;
          z-index: 1000 !important;
          max-width: 200px !important;
          white-space: normal !important;
        }
        
        @media (max-width: 640px) {
          .google-visualization-tooltip {
            font-size: 11px !important;
            padding: 4px 8px !important;
            max-width: 160px !important;
          }
        }
      `;
      
      // Inject CSS for custom tooltip styling
      if (!document.getElementById('geochart-tooltip-styles')) {
        const styleElement = document.createElement('style');
        styleElement.id = 'geochart-tooltip-styles';
        styleElement.innerHTML = cssStyles;
        document.head.appendChild(styleElement);
      }
      
      chart.draw(data, options);
      
      // Add event listener for theme changes
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        drawChart();
      });
    }

    // Cleanup function
    return () => {
      window.matchMedia('(prefers-color-scheme: dark)').removeEventListener('change', () => {});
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
