import React, { useState, useEffect } from 'react';

interface BarChartProps {
  data: number[];
  height?: number;
  className?: string;
  color?: string;
  maxValue?: number;
}

export function SimpleBarChart({ 
  data, 
  height = 102, 
  className = "",
  color = "#6AD7D6",
  maxValue
}: BarChartProps) {
  const [animationProgress, setAnimationProgress] = useState(0);
  const max = maxValue || Math.max(...data);
  
  useEffect(() => {
    const startTime = Date.now();
    const duration = 3000; // 3 seconds
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function for smoother animation
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      
      setAnimationProgress(easedProgress);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    // Small delay to trigger animation after render
    const timeout = setTimeout(() => {
      animate();
    }, 100);
    
    return () => clearTimeout(timeout);
  }, []);
  
  return (
    <div className={`flex items-end gap-1 ${className}`} style={{ height }}>
      {data.map((value, index) => {
        const targetHeight = (value / max) * height;
        const animatedHeight = targetHeight * animationProgress;
        return (
          <div
            key={index}
            className="w-2 rounded-sm transition-all duration-300 ease-out"
            style={{
              height: animatedHeight,
              backgroundColor: color,
              minHeight: value > 0 && animationProgress > 0 ? Math.max(4 * animationProgress, 1) : 0
            }}
          />
        );
      })}
    </div>
  );
}

interface StackedBarData {
  warning?: number;
  error?: number;
  fatal?: number;
}

interface StackedBarChartProps {
  data: StackedBarData[];
  height?: number;
  className?: string;
}

export function StackedBarChart({ 
  data, 
  height = 50, 
  className = ""
}: StackedBarChartProps) {
  const [animationProgress, setAnimationProgress] = useState(0);
  const maxTotal = Math.max(...data.map(d => (d.warning || 0) + (d.error || 0) + (d.fatal || 0)));
  
  useEffect(() => {
    const startTime = Date.now();
    const duration = 3000; // 3 seconds
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function for smoother animation
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      
      setAnimationProgress(easedProgress);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    // Small delay to trigger animation after render
    const timeout = setTimeout(() => {
      animate();
    }, 200);
    
    return () => clearTimeout(timeout);
  }, []);
  
  return (
    <div className={`flex items-end gap-1 ${className}`} style={{ height }}>
      {data.map((item, index) => {
        const total = (item.warning || 0) + (item.error || 0) + (item.fatal || 0);
        const targetHeight = total > 0 ? (total / maxTotal) * height : 0;
        const animatedHeight = targetHeight * animationProgress;
        
        if (targetHeight === 0) {
          return (
            <div key={index} className="w-2 h-12 bg-white/[0.06] rounded-sm" />
          );
        }
        
        const warningHeight = item.warning ? (item.warning / total) * animatedHeight : 0;
        const errorHeight = item.error ? (item.error / total) * animatedHeight : 0;
        const fatalHeight = item.fatal ? (item.fatal / total) * animatedHeight : 0;
        
        return (
          <div key={index} className="w-2 flex flex-col justify-end transition-all duration-300 ease-out" style={{ height: animatedHeight }}>
            {warningHeight > 0 && (
              <div 
                className="w-full bg-canary-300 rounded-t-sm transition-all duration-300 ease-out"
                style={{ height: warningHeight }}
              />
            )}
            {errorHeight > 0 && (
              <div 
                className="w-full bg-ruby-400 transition-all duration-300 ease-out"
                style={{ height: errorHeight }}
              />
            )}
            {fatalHeight > 0 && (
              <div 
                className="w-full bg-ruby-600 rounded-b-sm transition-all duration-300 ease-out"
                style={{ height: fatalHeight }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// Line chart for engineering diagrams
interface LineChartProps {
  data: { parsed: number[]; unparsed: number[] };
  height?: number;
  width?: number;
  className?: string;
}

export function LineChart({ 
  data, 
  height = 122, 
  width = 621,
  className = ""
}: LineChartProps) {
  const [animationProgress, setAnimationProgress] = useState(0);
  const maxValue = Math.max(...data.parsed, ...data.unparsed);
  const points = data.parsed.length;
  const stepX = width / (points - 1);
  
  useEffect(() => {
    const startTime = Date.now();
    const duration = 3000; // 3 seconds
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function for smoother animation
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      
      setAnimationProgress(easedProgress);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    // Small delay to trigger animation after render
    const timeout = setTimeout(() => {
      animate();
    }, 300);
    
    return () => clearTimeout(timeout);
  }, []);
  
  const createPath = (values: number[], isAnimated: boolean = true) => {
    return values.map((value, index) => {
      const x = index * stepX;
      const animatedValue = isAnimated ? value * animationProgress : value;
      const y = height - (animatedValue / maxValue) * height;
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  };
  
  const createAnimatedAreaPath = (values: number[]) => {
    const linePath = createPath(values, true);
    return `${linePath} L ${width} ${height} L 0 ${height} Z`;
  };
  
  return (
    <div className={className}>
      <svg width={width} height={height} className="overflow-visible">
        {/* Grid lines */}
        <line 
          x1="0" 
          y1={height * 0.5} 
          x2={width * animationProgress} 
          y2={height * 0.5} 
          stroke="rgba(83, 88, 127, 0.16)" 
          strokeDasharray="1 4" 
          style={{
            transition: 'x2 3s ease-out'
          }}
        />
        <line 
          x1="0" 
          y1={height} 
          x2={width * animationProgress} 
          y2={height} 
          stroke="rgba(83, 88, 127, 0.16)" 
          style={{
            transition: 'x2 3s ease-out'
          }}
        />
        
        {/* Unparsed area */}
        <path
          d={createAnimatedAreaPath(data.unparsed)}
          fill="url(#unparsedGradient)"
          opacity="0.4"
          style={{
            transition: 'all 0.1s ease-out'
          }}
        />
        
        {/* Parsed line */}
        <path
          d={createPath(data.parsed, true)}
          fill="none"
          stroke="#6AD7D6"
          strokeWidth="3"
          style={{
            strokeDasharray: animationProgress < 1 ? `${width * animationProgress} ${width}` : 'none',
            transition: 'stroke-dasharray 0.1s ease-out'
          }}
        />
        
        {/* Unparsed line */}
        <path
          d={createPath(data.unparsed, true)}
          fill="none"
          stroke="#FFC933"
          strokeWidth="3"
          style={{
            strokeDasharray: animationProgress < 1 ? `${width * animationProgress} ${width}` : 'none',
            transition: 'stroke-dasharray 0.1s ease-out'
          }}
        />
        
        <defs>
          <linearGradient id="unparsedGradient" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#FFC933" stopOpacity="0" />
            <stop offset="100%" stopColor="#FFC933" stopOpacity="1" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
