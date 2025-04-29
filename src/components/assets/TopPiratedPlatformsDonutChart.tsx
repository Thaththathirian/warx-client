
import React, { useRef } from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import { useResizeObserver } from "@/hooks/useResizeObserver";
import { useAssetStore } from "./development/mockAssetStore"; // for development
// import { useAssetStore } from "@/store/assetStore"; // for [production]

const COLORS = [
  "#8b5cf6", "#0ea5e9", "#f43f5e", "#f97316", "#10b981", "#eab308"
];

const PLATFORM_COLORS: Record<string, string> = {
  youtube: "#FF0000",
  twitter: "#1DA1F2",
  facebook: "#1877F2",
  instagram: "#E4405F",
  tiktok: "#010101",
  telegram: "#26A5E4",
  threads: "#000000",
  reddit: "#FF4500",
  pinterest: "#E60023",
  linkedin: "#0A66C2",
  whatsapp: "#25D366",
  discord: "#5865F2",
  twitch: "#9146FF",
  spotify: "#1DB954",
  vimeo: "#1AB7EA",
  dailymotion: "#0066DC",
  soundcloud: "#FF3300",
  tumblr: "#36465D",
};

const getPlatformColor = (platformName: string, index: number): string => {
  const lowerName = platformName.toLowerCase();

  // Check exact matches first
  if (PLATFORM_COLORS[lowerName]) {
    if (index > 0) {
      return generateShade(PLATFORM_COLORS[lowerName], index);
    }
    return PLATFORM_COLORS[lowerName];
  }

  // Check partial matches (e.g. "youtube" in "youtube videos")
  for (const [key, color] of Object.entries(PLATFORM_COLORS)) {
    if (lowerName.includes(key)) {
      if (index > 0) {
        return generateShade(color, index);
      }
      return color;
    }
  }

  // Fallback to predefined colors
  return COLORS[Math.floor(Math.random() * COLORS.length)];
};

const generateShade = (hexColor: string, shadeLevel: number): string => {
  // Convert hex to RGB
  let r = parseInt(hexColor.substring(1, 3), 16);
  let g = parseInt(hexColor.substring(3, 5), 16);
  let b = parseInt(hexColor.substring(5, 7), 16);

  // Calculate shade (darker for higher index)
  const factor = 1 - shadeLevel * 0.15;
  r = Math.round(r * factor);
  g = Math.round(g * factor);
  b = Math.round(b * factor);

  // Ensure values stay within bounds
  r = Math.max(0, Math.min(255, r));
  g = Math.max(0, Math.min(255, g));
  b = Math.max(0, Math.min(255, b));

  // Convert back to hex
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
};

const TopPiratedPlatformsDonutChart = () => {
  const { assetDetail } = useAssetStore();
  const [containerRef, dimensions] = useResizeObserver();

  if (!assetDetail) return null;

  const topPlatforms = assetDetail.count.detected
    .filter(({ link_count }) => link_count > 0)
    .sort((a, b) => b.link_count - a.link_count)
    .slice(0, 5);

  const platformOccurrences: Record<string, number> = {};
  const platformColors = topPlatforms.map((platform) => {
    const baseName = platform.name.toLowerCase();
    platformOccurrences[baseName] = (platformOccurrences[baseName] || 0) + 1;
    return getPlatformColor(platform.name, platformOccurrences[baseName] - 1);
  });

  // Calculate chart height based on container width - similar to DetectionActivityGoogleChart
  const chartHeight = dimensions?.width 
    ? dimensions.width < 480 ? 260 : dimensions.width < 768 ? 280 : 320
    : 320; // Default height

  // No data available
  if (topPlatforms.length === 0) {
    return (
      <Card className="h-full" ref={containerRef}>
        <CardHeader className="flex items-center mb-2 pb-2">
          <CardTitle>Top Pirated Platforms</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-[260px]">
            <p className="text-muted-foreground">
              No pirated platform data available
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Calculate series and labels for ApexCharts
  const series = topPlatforms.map((platform) => platform.link_count);
  const labels = topPlatforms.map((platform) => platform.name);

  // Define the chart options with correct TypeScript types
  const chartOptions: ApexOptions = {
    chart: {
      type: "donut",
      background: "transparent",
      fontFamily: "inherit",
      height: chartHeight,
      redrawOnWindowResize: true,
      redrawOnParentResize: true,
      events: {
        dataPointMouseEnter: function (event, chartContext, { dataPointIndex }) {
          const legends = document.querySelectorAll(".apexcharts-legend-series");
          if (legends[dataPointIndex]) {
            legends[dataPointIndex].classList.add("highlight");
          }
        },
        dataPointMouseLeave: function (event, chartContext, { dataPointIndex }) {
          const legends = document.querySelectorAll(".apexcharts-legend-series");
          if (legends[dataPointIndex]) {
            legends[dataPointIndex].classList.remove("highlight");
          }
        },
      },
    },
    plotOptions: {
      pie: {
        startAngle: -90,
        endAngle: 270,
        donut: {
          size: "60%",
          background: "transparent",
        },
        customScale: 1,
        expandOnClick: false, // Remove outer layer on hover
      },
    },
    dataLabels: {
      enabled: false,
    },
    fill: {
      type: "solid",
    },
    legend: {
      position: "bottom",
      formatter: function (val, opts) {
        return `${val} - ${opts.w.globals.series[opts.seriesIndex]}`;
      },
      horizontalAlign: "center",
      offsetY: 0,
      markers: {
        // Fix: Remove 'width' property and use 'size' instead
        size: 8,
        height: 8,
        offsetX: -4,
        offsetY: 0,
      },
      itemMargin: {
        horizontal: 10,
        vertical: 5,
      },
      onItemHover: {
        highlightDataSeries: true,
      },
    },
    responsive: [
      {
        breakpoint: 768,
        options: {
          chart: {
            height: chartHeight, // Use the dynamic height instead of fixed value
          },
          legend: {
            position: "bottom",
            offsetY: 0,
            fontSize: "11px",
            itemMargin: {
              horizontal: 5,
              vertical: 0,
            },
          },
        },
      },
      {
        breakpoint: 480,
        options: {
          chart: {
            height: chartHeight, // Use the dynamic height instead of fixed value
          },
          legend: {
            position: "bottom",
            fontSize: "10px",
            itemMargin: {
              horizontal: 4,
              vertical: 0,
            },
          },
        },
      },
    ],
    tooltip: {
      enabled: true,
      y: {
        formatter: (value) => value.toString(),
      },
      style: {
        fontSize: "12px",
        fontFamily: "inherit",
      },
    },
    labels,
    colors: platformColors,
    states: {
      hover: {
        // Fix: Remove 'value' property from filter type
        filter: {
          type: "darken",
        },
      },
      active: {
        // Fix: Remove 'value' property from filter type
        filter: {
          type: "darken",
        },
      },
    },
  };

  return (
    <Card className="h-full" ref={containerRef}>
      <CardHeader className="flex items-center mb-2 pb-2">
        <CardTitle>Top Pirated Platforms</CardTitle>
      </CardHeader>
      <CardContent className="flex justify-center items-center">
        <div className="w-full max-w-md mx-auto">
          <ReactApexChart
            options={chartOptions}
            series={series}
            type="donut"
            height={chartHeight}
          />
        </div>
      </CardContent>
      {/* Fix: Remove jsx and global properties from style tag */}
      <style>
        {`
        .apexcharts-legend-series {
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
        }
        .apexcharts-legend-series.highlight {
          opacity: 1;
          font-weight: 700; /* Thicker font on hover */
        }
        .apexcharts-legend-series:not(.highlight) {
          opacity: 0.7;
        }
        .apexcharts-tooltip {
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
            0 2px 4px -1px rgba(0, 0, 0, 0.06);
          border-radius: 0.375rem;
        }
        `}
      </style>
    </Card>
  );
};

export default TopPiratedPlatformsDonutChart;
