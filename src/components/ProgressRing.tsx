import React from 'react';
import { useTheme } from '../context/ThemeContext';

interface ProgressRingProps {
  value: number;
  max: number;
  label: string;
  unit: string;
  color?: string;
  size?: number;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  value,
  max,
  label,
  unit,
  color = '#A3E635',
  size = 112,
}) => {
  const { theme } = useTheme();
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const dashOffset = circumference * (1 - pct);
  const trackColor = theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.1)';
  const activeColor = theme === 'light' && color === '#A3E635' ? '#65A30D' : color;

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={activeColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-300"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-base font-semibold text-slate-900 dark:text-white tabular-nums">
            {Math.round(value)}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            / {Math.round(max)} {unit}
          </span>
        </div>
      </div>
      <span className="mt-2 text-xs font-medium text-slate-700 dark:text-slate-300">{label}</span>
    </div>
  );
};
