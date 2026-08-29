'use client';

import * as echarts from 'echarts';
import { useEffect, useRef } from 'react';

export function WorldMiniMap() {
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(!ref.current)return;let chart:echarts.ECharts|undefined;let dead=false;
    fetch('/maps/world.json').then((response)=>response.json()).then((geo)=>{
      if(dead||!ref.current||ref.current.clientWidth===0||ref.current.clientHeight===0)return;echarts.registerMap('mock-world',geo);chart=echarts.init(ref.current,undefined,{renderer:'canvas'});
      chart.setOption({animation:false,backgroundColor:'transparent',geo:{map:'mock-world',roam:false,left:0,right:0,top:0,bottom:0,itemStyle:{areaColor:'#10294a',borderColor:'#376c9c',borderWidth:.6},emphasis:{disabled:true}},series:[{type:'effectScatter',coordinateSystem:'geo',data:[[116.4,39.9,100],[121.47,31.23,68],[113.26,23.12,58],[139.69,35.68,38]],symbolSize:(value:number[])=>Math.max(4,value[2]/10),rippleEffect:{scale:3,brushType:'stroke'},itemStyle:{color:'#ff4e3b',shadowBlur:12,shadowColor:'#ff4e3b'},label:{show:true,formatter:(params:{dataIndex:number})=>params.dataIndex===0?'北京':'',position:'top',color:'#fff',fontSize:9}}]});
      requestAnimationFrame(()=>chart?.resize());
    });
    const resize=()=>chart?.resize();window.addEventListener('resize',resize);
    return()=>{dead=true;window.removeEventListener('resize',resize);chart?.dispose();};
  },[]);
  return <div ref={ref} className="world-mini-chart" />;
}
