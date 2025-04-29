import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { useAssetStore } from "@/store/assetStore";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";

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

  // No data available
  if (topPlatforms.length === 0) {
    return (
      <Card className="h-full">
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
      height: 320,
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
        width: 8,
        height: 8,
        radius: 4,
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
            height: 280,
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
            height: 260,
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
        filter: {
          type: "darken",
          value: 0.2, // Less darkening on hover
        },
      },
      active: {
        filter: {
          type: "darken",
          value: 0.2,
        },
      },
    },
  };

  return (
    <Card className="h-full">
      <CardHeader className="flex items-center mb-2 pb-2">
        <CardTitle>Top Pirated Platforms</CardTitle>
      </CardHeader>
      <CardContent className="flex justify-center items-center">
        <div className="w-full max-w-md mx-auto">
          <ReactApexChart
            options={chartOptions}
            series={series}
            type="donut"
            height={320}
          />
        </div>
      </CardContent>
      <style jsx global>{`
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
      `}</style>
    </Card>
  );
};

export default TopPiratedPlatformsDonutChart;