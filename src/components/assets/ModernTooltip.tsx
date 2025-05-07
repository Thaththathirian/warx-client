
import React from "react";

// Modern Tooltip component for chart tooltips
const ModernTooltip = ({
  active, 
  payload, 
  label, 
  dataKey, 
  multi = false, 
  formatLabel = null 
}: { 
  active?: boolean; 
  payload?: any[]; 
  label?: string; 
  dataKey?: string; 
  multi?: boolean; 
  formatLabel?: ((value: any) => string) | null;
}) => {
  if (!active || !payload || !payload.length) return null;

  if (multi) {
    // Multi-series tooltip style
    return (
      <div className="bg-white rounded-lg border shadow-lg px-3 py-2 min-w-[100px] max-w-[200px] text-xs text-gray-900 dark:bg-gray-800 dark:text-white dark:border-gray-700 z-50">
        <div className="font-medium mb-0.5">{label}</div>
        {payload.map((entry, i) => (
          <div key={i} className="flex items-center gap-1 mb-0.5">
            <span
              className="inline-block rounded-full w-2 h-2 mr-1"
              style={{ background: entry.color || "#bbb" }}
            />
            <span className="font-semibold">{entry.name}: </span>
            <span className="ml-1">{entry.value}</span>
          </div>
        ))}
      </div>
    );
  }

  // Single value (geo/country/peer) tooltip
  const mainLabelValue = payload[0];
  return (
    <div className="bg-white rounded-lg border shadow-lg px-3 py-2 min-w-[80px] max-w-[180px] text-xs text-gray-900 dark:bg-gray-800 dark:text-black dark:border-gray-700 z-50">
      <div className="font-medium mb-0.5 dark:text-white">{mainLabelValue?.payload?.name || label}</div>
      <span className="font-semibold dark:text-white">
        {formatLabel
          ? formatLabel(mainLabelValue.value)
          : `${(dataKey && mainLabelValue[dataKey]) || mainLabelValue.value}`}
      </span>
    </div>
  );
};

export default ModernTooltip;
