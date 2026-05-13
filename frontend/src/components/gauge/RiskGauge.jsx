import React, { useEffect, useState } from 'react';

export const RiskGauge = ({ value = 0, threshold = 21.3 }) => {
  const [animatedValue, setAnimatedValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 1200;
    const startTime = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      const ease = 1 - Math.pow(1 - progress, 4);
      setAnimatedValue(start + (value - start) * ease);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }, [value]); // value dependency means it runs when value changes

  const radius = 140;
  const cx = 160;
  const cy = 160;
  const strokeWidth = 24;
  
  const createArc = (startAngle, endAngle, r) => {
    const start = polarToCartesian(cx, cy, r, endAngle);
    const end = polarToCartesian(cx, cy, r, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
  };

  const polarToCartesian = (centerX, centerY, radius, angleInDegrees) => {
    const angleInRadians = (angleInDegrees - 180) * Math.PI / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  };

  const clampedValue = Math.min(Math.max(animatedValue, 0), 100);
  const valueDegrees = (clampedValue / 100) * 180;
  
  const getColor = (v) => {
    if (v < 38) return "var(--risk-low)";
    if (v < 65) return "var(--risk-moderate)";
    return "var(--risk-high)";
  };
  
  const currentColor = getColor(clampedValue);

  return (
    <div className="flex flex-col items-center w-full max-w-[320px] mx-auto">
      <div className="relative w-full aspect-[16/9] overflow-hidden">
        <svg viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          {/* Background Arc */}
          <path 
            d={createArc(0, 180, radius)} 
            fill="none" 
            stroke="var(--bg-subtle)" 
            strokeWidth={strokeWidth} 
            strokeLinecap="round"
          />
          {/* Colored Value Arc */}
          <path 
            d={createArc(0, Math.max(0.1, valueDegrees), radius)} 
            fill="none" 
            stroke={currentColor} 
            strokeWidth={strokeWidth} 
            strokeLinecap="round"
            className="transition-colors duration-200"
          />
          
          {/* Needle */}
          <g transform={`rotate(${valueDegrees}, ${cx}, ${cy})`} className="transition-transform duration-75">
            <line x1={cx - 100} y1={cy} x2={cx - 10} y2={cy} stroke={currentColor} strokeWidth="4" strokeLinecap="round" />
            <circle cx={cx} cy={cy} r="12" fill={currentColor} />
            <circle cx={cx} cy={cy} r="4" fill="white" />
          </g>
        </svg>
      </div>

      {/* Text Display Below Meter */}
      <div className="flex flex-col items-center text-center -mt-4 mb-2">
        <span className="text-5xl font-extrabold text-[var(--text-primary)]" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {Math.round(clampedValue)}%
        </span>
        <span className="text-sm font-medium text-[var(--text-muted)] mt-1 tracking-wide uppercase">
          CKD Probability
        </span>
      </div>
      
      <div className="flex flex-col items-center mt-4 w-full px-2">
        <div className="flex justify-between w-full text-xs font-semibold text-[var(--text-secondary)] mb-2">
          <span>Low Risk</span>
          <span>Moderate</span>
          <span>High Risk</span>
        </div>
        <div className="w-full h-1.5 rounded-full flex overflow-hidden opacity-30">
          <div className="h-full bg-[var(--risk-low)]" style={{ width: '38%' }}></div>
          <div className="h-full bg-[var(--risk-moderate)]" style={{ width: '27%' }}></div>
          <div className="h-full bg-[var(--risk-high)]" style={{ width: '35%' }}></div>
        </div>
        <div className="text-xs text-[var(--text-muted)] mt-4">
          Threshold: {threshold}% for clinical sensitivity
        </div>
      </div>
    </div>
  );
};
