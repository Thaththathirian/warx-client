import React, { useEffect, useRef, useState } from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Globe } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useResizeObserver } from "@/hooks/useResizeObserver";

// Declare google charts as a global variable
declare global {
  interface Window {
    google: any;
  }
}

interface DetectionActivityGoogleChartProps {
  timeframe: "daily" | "weekly" | "monthly";
  setTimeframe: (timeframe: "daily" | "weekly" | "monthly") => void;
  detectionData: Array<{
    name: string;
    detected: number;
    enforced: number;
    removed: number;
  }>;
  colors: {
    detected: string;
    enforced: string;
    removed: string;
  };
}

const DetectionActivityGoogleChart = ({
  timeframe,
  setTimeframe,
  detectionData,
  colors,
}: DetectionActivityGoogleChartProps) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const [containerRef, dimensions] = useResizeObserver();
  const [chartInstance, setChartInstance] = useState<any>(null);
  const [isGoogleLoaded, setIsGoogleLoaded] = useState(false);

  // Load Google Charts
  useEffect(() => {
    // Check if Google Charts is already loaded
    if (window.google && window.google.charts) {
      window.google.charts.load('current', { 'packages': ['corechart'] });
      window.google.charts.setOnLoadCallback(() => setIsGoogleLoaded(true));
    } else {
      // Load Google Charts script
      const script = document.createElement('script');
      script.src = 'https://www.gstatic.com/charts/loader.js';
      script.async = true;
      script.onload = () => {
        window.google.charts.load('current', { 'packages': ['corechart'] });
        window.google.charts.setOnLoadCallback(() => setIsGoogleLoaded(true));
      };
      document.head.appendChild(script);
      
      return () => {
        document.head.removeChild(script);
      };
    }
  }, []);

  // Draw chart when data changes or when Google Charts is loaded
  useEffect(() => {
    if (!isGoogleLoaded || !chartRef.current || !detectionData.length) return;

    // Prepare data for Google Charts
    const dataTable = new window.google.visualization.DataTable();
    dataTable.addColumn('string', 'Period');
    dataTable.addColumn('number', 'Detected');
    dataTable.addColumn('number', 'Enforced');

    // Add rows from detection data
    const rows = detectionData.map(item => [
      item.name,
      item.detected || 0,
      item.enforced || 0
    ]);
    dataTable.addRows(rows);

    // Calculate appropriate chart height based on container width
    const chartHeight = dimensions?.width 
      ? dimensions.width < 480 ? 220 : 250
      : 250;

    // Calculate the maximum value for better y-axis scaling
    const maxValue = detectionData.reduce((max, item) => 
      Math.max(max, item.detected || 0, item.enforced || 0), 0);
      
    // Calculate appropriate tick interval
    const calculateNiceTickInterval = (maxValue: number) => {
      // Get magnitude (10, 100, 1000, etc.)
      const magnitude = Math.pow(10, Math.floor(Math.log10(maxValue)));
      
      // Determine nice-looking interval based on magnitude
      if (maxValue / magnitude < 1.5) return magnitude;
      if (maxValue / magnitude < 3) return 2 * magnitude;
      if (maxValue / magnitude < 7) return 5 * magnitude;
      return 10 * magnitude;
    };
    
    const tickInterval = calculateNiceTickInterval(maxValue);
    const vAxisMaxValue = Math.ceil(maxValue / tickInterval) * tickInterval;
    
    // Configure chart options
    const options = {
      title: '',
      height: chartHeight,
      chartArea: { 
        width: '85%', 
        height: '70%',
        top: 20,
        left: dimensions?.width && dimensions.width < 480 ? 40 : 50
      },
      legend: { 
        position: 'top',
        alignment: 'center',
        textStyle: { fontSize: 12 }
      },
      colors: [colors.detected, colors.enforced],
      hAxis: {
        title: '',
        textStyle: {
          fontSize: dimensions?.width && dimensions.width < 480 ? 9 : 11
        },
        slantedText: true,
        slantedTextAngle: dimensions?.width && dimensions.width < 480 ? 45 : 30
      },
      vAxis: {
        title: '',
        viewWindow: { min: 0, max: vAxisMaxValue },
        gridlines: { count: dimensions?.width && dimensions.width < 480 ? 4 : 5 },
        textStyle: {
          fontSize: dimensions?.width && dimensions.width < 480 ? 9 : 10
        }
      },
      // Enable curved lines (spline)
      curveType: 'function',
      areaOpacity: 0.1,
      lineWidth: 2,
      pointSize: dimensions?.width && dimensions.width < 480 ? 3 : 4,
      animation: {
        startup: true,
        duration: 500,
        easing: 'out'
      },
      tooltip: { isHtml: true },
      focusTarget: 'category',
    };

    // Create and draw the chart
    const chart = new window.google.visualization.AreaChart(chartRef.current);
    chart.draw(dataTable, options);
    setChartInstance(chart);

    // Handle window resize
    const handleResize = () => {
      if (chart && chartRef.current) {
        chart.draw(dataTable, options);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [detectionData, isGoogleLoaded, dimensions, colors]);

  return (
    <Card className="w-full" ref={containerRef}>
      <CardHeader className="pb-0">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between w-full">
          <div className="flex items-center">
            <Globe className="mr-2 h-5 w-5" />
            <CardTitle>Detection Activity</CardTitle>
          </div>
          <ToggleGroup
            type="single"
            defaultValue={timeframe}
            value={timeframe}
            onValueChange={(value) => value && setTimeframe(value as any)}
          >
            <ToggleGroupItem value="daily" size="sm">
              Daily
            </ToggleGroupItem>
            <ToggleGroupItem value="weekly" size="sm">
              Weekly
            </ToggleGroupItem>
            <ToggleGroupItem value="monthly" size="sm">
              Monthly
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </CardHeader>
      
      <CardContent className="pt-4">
        {/* Google Chart Container */}
        {detectionData.length > 0 ? (
          <div ref={chartRef} style={{ width: '100%', height: '250px' }} />
        ) : (
          <div className="flex items-center justify-center h-[250px] w-full bg-gray-50 dark:bg-gray-800 rounded-lg">
            <p className="text-muted-foreground">No detection data available</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DetectionActivityGoogleChart;