'use client';

import { useEffect, useMemo, useState } from 'react';
import { dataSource } from './data/api';
import { MOCK_DASHBOARD } from './data/mock';
import type { DashboardSnapshot } from './data/types';
import { EChart } from './components/EChart';
import { GlobeScene } from './components/GlobeScene';
import { MapExplorer } from './components/MapExplorer';
import { WorldMiniMap } from './components/WorldMiniMap';
import type { EChartsCoreOption } from 'echarts';

type GlobeLayers={routes:boolean;particles:boolean;labels:boolean;autoRotate:boolean;grid:boolean;clouds:boolean;night:boolean};

function Panel({title,children,className=''}:{title:string;children:React.ReactNode;className?:string}){return <section className={`hud-panel ${className}`}><header className="panel-title"><i/>{title}</header><div className="panel-body">{children}</div></section>}

const iconSet=['♟','✈','◉','▤'];

function BottomVisual({index}:{index:number}){
  if(index===0)return <div className="bottom-visual punctual"><svg viewBox="0 0 100 100" aria-hidden="true"><circle className="track" cx="50" cy="50" r="39"/><circle className="progress" cx="50" cy="50" r="39"/></svg><b>87.6%</b><small>准点率</small></div>;
  if(index===1)return <div className="bottom-visual airport"><svg viewBox="0 0 100 100" aria-hidden="true"><defs><filter id="airportGlow"><feGaussianBlur stdDeviation="2.6" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#airportGlow)"><path d="M22 70c0-19 12-37 28-37s28 18 28 37"/><path d="M31 68c2-13 9-23 19-23s17 10 19 23"/><circle cx="50" cy="65" r="8"/><path d="M16 78c9-6 18-7 27-4M84 78c-9-6-18-7-27-4"/></g></svg></div>;
  if(index===2)return <div className="bottom-visual weather"><svg viewBox="0 0 100 100" aria-hidden="true"><defs><filter id="weatherGlow"><feGaussianBlur stdDeviation="2.4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#weatherGlow)"><path className="sun" d="M49 18v-9M30 25l-7-7M68 25l7-7M22 43h-9M76 43h10"/><path d="M24 60c-7-1-11-7-10-14 1-8 7-13 15-13 4-11 13-17 23-15 11 2 18 10 18 21 8 1 14 7 14 15 0 9-7 15-16 15H24z"/><path className="rain" d="M32 74l-4 10M49 74l-4 10"/><path className="bolt" d="M65 71l-9 12h7l-5 11 15-16h-8z"/></g></svg></div>;
  if(index===3)return <div className="bottom-visual fuel"><svg viewBox="0 0 100 100" aria-hidden="true"><defs><filter id="fuelGlow"><feGaussianBlur stdDeviation="2.4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#fuelGlow)"><path d="M29 27h40l4 11v44H25V38z"/><path d="M34 18h30v10H34zM25 43h48"/><path className="drop" d="M50 51c8 11 11 15 11 21a11 11 0 01-22 0c0-6 3-10 11-21z"/></g></svg></div>;
  return <div className="bottom-visual alarm"><svg viewBox="0 0 100 100" aria-hidden="true"><circle className="track" cx="50" cy="50" r="38"/><circle className="progress" cx="50" cy="50" r="38"/></svg><b>23</b><small>未处理告警</small></div>;
}

function Overview({data,onMap}:{data:DashboardSnapshot;onMap:()=>void}){
  const [layers,setLayers]=useState<GlobeLayers>({routes:true,particles:true,labels:true,autoRotate:false,grid:true,clouds:true,night:true});
  const toggle=(key:keyof GlobeLayers)=>setLayers((current)=>({...current,[key]:!current[key]}));
  const trendOption=useMemo<EChartsCoreOption>(()=>({animationDuration:800,grid:{left:30,right:9,top:22,bottom:18},xAxis:{type:'category',boundaryGap:false,data:['00:00','02:00','04:00','06:00','08:00','10:00','12:00','14:00','16:00','18:00','20:00','22:00'],axisLine:{lineStyle:{color:'#315774'}},axisTick:{show:false},axisLabel:{color:'#7896ad',fontSize:8,interval:2}},yAxis:{type:'value',min:0,max:1800,interval:300,splitLine:{lineStyle:{color:'#1a365044'}},axisLabel:{color:'#7896ad',fontSize:8},axisLine:{show:false}},series:[{type:'line',smooth:true,showSymbol:false,data:data.trafficTrend.slice(0,12),lineStyle:{color:'#68d8ff',width:2},areaStyle:{color:{type:'linear',x:0,y:0,x2:0,y2:1,colorStops:[{offset:0,color:'#48bfff88'},{offset:1,color:'#09214400'}]}}}]}),[data.trafficTrend]);
  return <div className="overview-screen">
    <div className="overview-layout">
      <aside className="left-column">
        <Panel title="实时航运动态" className="live-panel"><div className="live-layout"><div className="live-list">{data.liveRows.map((row,index)=><div className="live-row" key={row.name}><i style={{background:['#2d8cff','#44db84','#ffc638','#965dff'][index]}}/><span>{row.name} <b>{[865,285,68,45][index]}</b> 架次</span><small>{row.share}%</small><em className={row.trend<0?'down':''}>{row.trend>0?'▲':'▼'}{Math.abs(row.trend)}%</em></div>)}<div className="live-total"><span>运行中</span><b>1,087</b> 架次<strong>正常</strong></div></div><div className="flight-gauge"><div className="gauge-sectors"/><div className="gauge-plane">✦</div><span>今日航班 <b>1,263</b> 架次</span></div></div></Panel>
        <Panel title="航线流量趋势" className="trend-panel"><div className="trend-tabs"><b>今日</b><span>近7日</span><span>近30日</span></div><EChart option={trendOption} className="trend-chart"/></Panel>
        <Panel title="热门航线 TOP 5" className="rank-panel"><div className="route-head"><span>排名</span><span>航线</span><span>起降架次</span><span>平均上座率</span><span>同比</span></div><div className="route-table">{data.routeRanks.map((row,index)=><div className="route-row" key={row.route}><b>{index+1}</b><span>{row.route}</span><strong>{row.departures}</strong><span>{row.loadFactor}%</span><em>↑ {row.growth}%</em></div>)}</div></Panel>
      </aside>
      <section className="center-stage">
        <GlobeScene layers={layers}/>
        <div className="scene-vignette"/>
        <div className="scene-tools tools-left">{([['routes','✈ 飞线'],['labels','◆ 航企'],['particles','● 扫描'],['autoRotate','↻ 自转'],['grid','▦ 网格'],['night','◐ 昼夜']] as [keyof GlobeLayers,string][]).map(([key,label])=><button key={key} className={layers[key]?'active':''} onClick={()=>toggle(key)}>{label}</button>)}</div>
        <div className="scene-tools tools-right">{([['grid','◉ 时区'],['clouds','☁ 云层'],['labels','Aa 注记'],['night','ϟ 光亮'],['particles','☆ 光环'],['routes','✦ 极标']] as [keyof GlobeLayers,string][]).map(([key,label])=><button key={`${key}-${label}`} className={layers[key]?'active':''} onClick={()=>toggle(key)}>{label}</button>)}</div>
        <div className="city-tag tag-nw">乌鲁木齐</div><div className="city-tag tag-ne">哈尔滨</div><div className="city-tag tag-center">北京</div><div className="city-tag tag-east">东京</div><div className="city-tag tag-south">悉尼</div>
      </section>
      <aside className="right-column">
        <div className="kpi-strip">{data.kpis.map((item,index)=><div className="kpi-card" key={item.label}><i>{iconSet[index]}</i><span>{item.label}<b>{item.value}<small>{item.unit}</small></b></span></div>)}</div>
        <Panel title="航线覆盖分布" className="world-panel"><WorldMiniMap/></Panel>
        <Panel title="运行态势分析" className="status-panel"><div className="status-rings">{data.status.map((item)=><div className="status-ring" style={{'--ring-color':item.color,'--ring-value':`${item.value*3.6}deg`} as React.CSSProperties} key={item.label}><div><b>{item.value}%</b><span>{item.label}</span></div></div>)}</div><div className="alerts">{data.alerts.map((alert)=><div className={alert.level} key={alert.message}><span>△</span><p>{alert.message}</p><time>{alert.time}</time></div>)}</div></Panel>
      </aside>
    </div>
    <footer className="bottom-strip">{data.bottomCards.map((card,index)=><article className={`bottom-card card-${index}`} key={card.title}><div className="visual-cell"><BottomVisual index={index}/></div><div className="card-copy"><h3>{card.title}</h3>{index===0?<><p><span>准点航班</span><i className="cyan"/><b>1,107 架次</b></p><p><span>延误航班</span><i className="red"/><b>143 架次</b></p><p><span>取消航班</span><i className="amber"/><b>13 架次</b></p></>:index===1?<><p><span>起降航次</span><b>3,265 架次</b></p><p><span>平均延误时长</span><b>18 分钟</b></p><p><span>放行正常率</span><b>92.4%</b></p></>:index===2?<><p><span>影响航班</span><b>287 架次</b></p><p><span>影响航线</span><b>65 条</b></p><p><span>影响程度</span><b>中等</b></p></>:index===3?<><p><span>今日用油量</span><b>12,856 吨</b></p><p><span>环比增长</span><b>3.8% ▲</b></p><p><span>节油率</span><b>5.2%</b></p></>:<><p><span className="key-dot danger"/>紧急告警<b>5 条</b></p><p><span className="key-dot warning"/>重要告警<b>12 条</b></p><p><span className="key-dot normal"/>一般告警<b>6 条</b></p></>}</div></article>)}</footer>
    <button className="enter-map" onClick={onMap} aria-label="进入中国地图">中国</button>
  </div>;
}

export default function Home(){
  const [data,setData]=useState<DashboardSnapshot>(MOCK_DASHBOARD);const [view,setView]=useState<'overview'|'map'>('overview');const [loaded,setLoaded]=useState(false);
  useEffect(()=>{let alive=true;dataSource.getDashboard().then((snapshot)=>{if(alive){setData(snapshot);setLoaded(true)}});const unsubscribe=dataSource.subscribeDashboard((snapshot)=>alive&&setData(snapshot));return()=>{alive=false;unsubscribe()};},[]);
  return <main className="app-shell"><div className="screen-canvas"><div className="stars"/><header className="topbar"><div className="header-lines left"/><div className="title-block"><h1>全球轮渡航运保障系统</h1><p>Global Ferry Shipping Assurance System</p></div><div className="header-lines right"/><div className="top-meta"><button onClick={()=>setView(view==='overview'?'map':'overview')}>● 中国</button><time>{data.generatedAt}</time><span>星期六</span><span className="weather-dot">●</span><span>晴&nbsp; 30°C</span></div></header>{view==='overview'?<Overview data={data} onMap={()=>setView('map')}/>:<MapExplorer onGlobal={()=>setView('overview')}/>}<div className={`boot-mask ${loaded?'loaded':''}`}><i/><span>LOADING...</span></div></div></main>;
}
