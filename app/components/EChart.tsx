'use client';

import * as echarts from 'echarts';
import { useEffect, useRef } from 'react';

export function EChart({ option, className = '' }: { option: echarts.EChartsCoreOption; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let chart: echarts.ECharts | undefined;
    const frame = requestAnimationFrame(() => {
      if (!ref.current || ref.current.clientWidth === 0 || ref.current.clientHeight === 0) return;
      chart = echarts.init(ref.current, undefined, { renderer: 'canvas' });
      chart.setOption(option);
    });
    const resize = () => chart?.resize();
    window.addEventListener('resize', resize);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize); chart?.dispose(); };
  }, [option]);
  return <div ref={ref} className={className} />;
}
