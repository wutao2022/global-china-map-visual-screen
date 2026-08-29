'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { dataSource } from '../data/api';
import type { RegionDescriptor, RegionMetric } from '../data/types';

type LayerKey = 'routes' | 'particles' | 'paths' | 'billboards' | 'risk' | 'warning' | 'heat' | 'world' | 'annotations';
type LayerState = Record<LayerKey, boolean>;

const ROOT: RegionDescriptor = { adcode:100000, name:'中国', english:'China', level:'country' };
const CHILDREN: Record<string, RegionDescriptor> = {
  河南省:{adcode:410000,name:'河南省',english:'Henan PROVINCE',level:'province'},
  洛阳市:{adcode:410300,name:'洛阳市',english:'Luoyang',level:'city'},
  商丘市:{adcode:411400,name:'商丘市',english:'Shangqiu',level:'city'},
  洛宁县:{adcode:410328,name:'洛宁县',english:'LuoNingXian',level:'district'},
  宜阳县:{adcode:410327,name:'宜阳县',english:'YiYangXian',level:'district'},
  夏邑县:{adcode:411426,name:'夏邑县',english:'XiaYiXian',level:'district'},
};

const LAYER_BUTTONS: [LayerKey,string][] = [
  ['routes','飞线'],['particles','粒子特效'],['paths','路径动画'],['billboards','广告牌'],['risk','风险图层'],['warning','警告'],['heat','热力图'],['world','世界地图'],['annotations','注记/点位'],
];

const DEFAULT_LAYERS: LayerState = { routes:true, particles:true, paths:true, billboards:true, risk:false, warning:true, heat:false, world:false, annotations:true };

type CoordinateNode = number | CoordinateNode[];
type GeoFeature = { type:string; properties:Record<string,unknown>; geometry:{type:string;coordinates:CoordinateNode} };
type GeoCollection = { type:string; features:GeoFeature[] };

function polygonSets(feature: GeoFeature): number[][][][] {
  const coordinates=feature.geometry.coordinates as number[][][][];
  return feature.geometry.type === 'MultiPolygon' ? coordinates : [coordinates as unknown as number[][][]];
}

function allCoordinates(feature: GeoFeature): [number,number][] {
  const output: [number,number][] = [];
  const visit = (node:CoordinateNode) => {
    if (Array.isArray(node) && node.length >= 2 && typeof node[0] === 'number') output.push([node[0],node[1]]);
    else if (Array.isArray(node)) node.forEach(visit);
  };
  visit(feature.geometry.coordinates); return output;
}

function simplifyRing(ring:number[][], limit=190) {
  if (ring.length <= limit) return ring;
  const step = Math.ceil(ring.length / limit);
  const sampled = ring.filter((_,index) => index % step === 0);
  sampled.push(ring[ring.length - 1]); return sampled;
}

function textSprite(text:string, color='#dffaff', scale=1) {
  const canvas = document.createElement('canvas'); canvas.width=420; canvas.height=110;
  const context = canvas.getContext('2d')!; context.clearRect(0,0,420,110);
  context.font='700 34px Microsoft YaHei, sans-serif'; context.textAlign='center'; context.textBaseline='middle';
  context.shadowColor='#18bfff'; context.shadowBlur=14; context.fillStyle='rgba(3,16,36,.74)'; context.fillRect(88,22,244,66);
  context.strokeStyle='rgba(70,210,255,.65)'; context.strokeRect(88,22,244,66); context.fillStyle=color; context.fillText(text,210,56);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace=THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false})); sprite.scale.set(2.2*scale,.58*scale,1); return sprite;
}

function radialTexture() {
  const canvas=document.createElement('canvas'); canvas.width=256;canvas.height=256; const context=canvas.getContext('2d')!;
  const gradient=context.createRadialGradient(128,128,0,128,128,128); gradient.addColorStop(0,'rgba(255,44,23,.95)');gradient.addColorStop(.25,'rgba(255,105,20,.75)');gradient.addColorStop(.52,'rgba(255,230,47,.48)');gradient.addColorStop(.72,'rgba(39,255,147,.22)');gradient.addColorStop(1,'rgba(0,0,0,0)');context.fillStyle=gradient;context.fillRect(0,0,256,256);
  return new THREE.CanvasTexture(canvas);
}

function terrainTexture() {
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;const context=canvas.getContext('2d')!;
  const image=context.createImageData(512,512);for(let y=0;y<512;y++){for(let x=0;x<512;x++){const index=(y*512+x)*4;const ridge=Math.sin(x*.031)+Math.cos(y*.026)+Math.sin((x+y)*.014)+Math.cos(Math.hypot(x-260,y-220)*.035);const grain=Math.sin(x*.19+y*.11)*.32;const value=Math.max(0,Math.min(1,.48+(ridge+grain)*.085));image.data[index]=18+value*34;image.data[index+1]=49+value*65;image.data[index+2]=63+value*72;image.data[index+3]=255;}}context.putImageData(image,0,0);
  context.globalAlpha=.2;context.strokeStyle='#a7e6dd';context.lineWidth=1;for(let i=0;i<38;i++){context.beginPath();context.moveTo(-20,Math.random()*512);for(let x=0;x<560;x+=24)context.lineTo(x,256+Math.sin(x*.018+i)*95+Math.sin(x*.055+i*2)*25);context.stroke();}
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(.35,.35);return texture;
}

export function MapExplorer({ onGlobal }: { onGlobal: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [stack,setStack] = useState<RegionDescriptor[]>([ROOT]);
  const [layers,setLayers] = useState<LayerState>(DEFAULT_LAYERS);
  const [loading,setLoading] = useState(true);
  const [hovered,setHovered] = useState('');
  const region = stack[stack.length - 1];
  const breadcrumb = useMemo(() => stack.map((item) => item.name),[stack]);

  useEffect(() => {
    const host=hostRef.current; if(!host) return;
    let disposed=false; let animationId=0; let removeEvents=()=>{};
    setLoading(true);
    const scene=new THREE.Scene(); scene.fog=new THREE.FogExp2(0x020a1d,layers.world?.018:.032);
    const camera=new THREE.PerspectiveCamera(layers.world?35:31,1,.1,200); camera.position.set(0,layers.world?22:13,layers.world?28:16); camera.lookAt(0,0,0);
    const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'}); renderer.setPixelRatio(Math.min(devicePixelRatio,1.55));renderer.setClearColor(0x030c23,0);renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
    scene.add(new THREE.AmbientLight(0x63a9ff,1.9)); const key=new THREE.DirectionalLight(0xcff7ff,3.4);key.position.set(-6,12,8);scene.add(key);const glow=new THREE.PointLight(0x167aff,12,35);glow.position.set(6,7,-4);scene.add(glow);
    const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.06;controls.minDistance=8;controls.maxDistance=55;controls.maxPolarAngle=Math.PI*.47;controls.minPolarAngle=Math.PI*.16;controls.target.set(0,0,0);
    const rootGroup=new THREE.Group(); rootGroup.rotation.x=-.03;rootGroup.scale.setScalar(.02);scene.add(rootGroup);
    const clickable:THREE.Mesh[]=[]; const moving:{mesh:THREE.Mesh;curve:THREE.QuadraticBezierCurve3;offset:number}[]=[];

    const build=async()=>{
      const [geoRaw,metrics] = await Promise.all([dataSource.getRegionGeoJson(region.adcode),dataSource.getRegionMetrics(region.adcode)]);
      if(disposed)return; const geo=geoRaw as GeoCollection;
      const coordinates=geo.features.flatMap(allCoordinates); const lngs=coordinates.map(p=>p[0]);const lats=coordinates.map(p=>p[1]);
      const minLng=Math.min(...lngs),maxLng=Math.max(...lngs),minLat=Math.min(...lats),maxLat=Math.max(...lats);const centerLng=(minLng+maxLng)/2,centerLat=(minLat+maxLat)/2;
      const xFactor=Math.cos(centerLat*Math.PI/180);const spanX=(maxLng-minLng)*xFactor;const spanY=maxLat-minLat;const scale=11/Math.max(spanX,spanY);
      const project=([lng,lat]:[number,number]):[number,number]=>[(lng-centerLng)*xFactor*scale,(lat-centerLat)*scale];
      const palette=[0xd6f5f2,0xc3e8e7,0xd7eef0,0xb9e0df,0xccecea];
      const terrain=terrainTexture();
      geo.features.forEach((feature,featureIndex)=>{
        const name=String(feature.properties.name??'');
        polygonSets(feature).forEach((polygon)=>{
          const ring=simplifyRing(polygon[0]);if(ring.length<4)return;const shape=new THREE.Shape();
          ring.forEach((coordinate,index)=>{const [x,y]=project(coordinate as [number,number]);if(index===0)shape.moveTo(x,y);else shape.lineTo(x,y);});
          const geometry=new THREE.ExtrudeGeometry(shape,{depth:.68,bevelEnabled:false,curveSegments:1});geometry.rotateX(-Math.PI/2);
          const top=new THREE.MeshStandardMaterial({map:terrain,color:palette[featureIndex%palette.length],roughness:.9,metalness:.03,emissive:0x071722,emissiveIntensity:.24});
          const side=new THREE.MeshStandardMaterial({color:0x064c86,roughness:.5,metalness:.2,transparent:true,opacity:.93,emissive:0x05254b,emissiveIntensity:.65});
          const mesh=new THREE.Mesh(geometry,[top,side]);mesh.userData={name,child:CHILDREN[name]};rootGroup.add(mesh);clickable.push(mesh);
          const points=ring.map((coordinate)=>{const [x,y]=project(coordinate as [number,number]);return new THREE.Vector3(x,.72,-y)});
          const border=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0x7cecff,transparent:true,opacity:.72,blending:THREE.AdditiveBlending}));rootGroup.add(border);
          const under=border.clone();under.position.y=-.12;(under.material as THREE.LineBasicMaterial)=new THREE.LineBasicMaterial({color:0x1b70ff,transparent:true,opacity:.24});rootGroup.add(under);
        });
        if(layers.annotations && feature.properties.centroid){const [x,y]=project(feature.properties.centroid as [number,number]);const label=textSprite(name,'#d8f7ff',.62);label.position.set(x,.96,-y);rootGroup.add(label);}
      });
      const maxMetric=Math.max(1,...metrics.map((item)=>item.value));
      metrics.forEach((metric,index)=>{
        const [x,y]=project(metric.coordinate);const height=.42+(metric.value/maxMetric)*1.72;
        const column=new THREE.Mesh(new THREE.CylinderGeometry(.038,.07,height,12),new THREE.MeshBasicMaterial({color:0xffc337,transparent:true,opacity:.78,blending:THREE.AdditiveBlending}));column.position.set(x,.74+height/2,-y);rootGroup.add(column);
        const ring=new THREE.Mesh(new THREE.RingGeometry(.12,.17,28),new THREE.MeshBasicMaterial({color:0xffc33d,transparent:true,opacity:.66,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.77,-y);rootGroup.add(ring);
        if(layers.billboards){const label=textSprite(`${metric.name}  ${metric.value}人`,'#aef5ff',.56);label.position.set(x,.9+height,-y);rootGroup.add(label);}
        if(layers.warning && index<2){const warning=new THREE.Mesh(new THREE.SphereGeometry(.11,18,18),new THREE.MeshBasicMaterial({color:index===0?0xff453a:0xffcb3a,transparent:true,opacity:.9}));warning.position.set(x,.92,-y);rootGroup.add(warning);}
      });
      if(layers.heat){const heatMap=radialTexture();const heatPoints=metrics.length?metrics.slice(0,7):[{coordinate:[centerLng,centerLat]} as RegionMetric];heatPoints.forEach((metric,index)=>{const [x,y]=project(metric.coordinate);const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:heatMap,transparent:true,opacity:index===0?1:.62,depthWrite:false,blending:THREE.AdditiveBlending}));sprite.position.set(x,.82,-y);sprite.scale.set(index===0?3.8:2.2,index===0?3.8:2.2,1);rootGroup.add(sprite);});}
      if(layers.routes && metrics.length>2){const origin=metrics[0];for(const metric of metrics.slice(1,Math.min(9,metrics.length))){const [x1,y1]=project(origin.coordinate),[x2,y2]=project(metric.coordinate);const a=new THREE.Vector3(x1,.9,-y1),b=new THREE.Vector3(x2,.9,-y2);const mid=a.clone().add(b).multiplyScalar(.5);mid.y+=1.1+a.distanceTo(b)*.16;const curve=new THREE.QuadraticBezierCurve3(a,mid,b);const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(42)),new THREE.LineBasicMaterial({color:0x63e6ff,transparent:true,opacity:.58,blending:THREE.AdditiveBlending}));rootGroup.add(line);if(layers.paths){const mover=new THREE.Mesh(new THREE.SphereGeometry(.08,10,10),new THREE.MeshBasicMaterial({color:0xffffff}));rootGroup.add(mover);moving.push({mesh:mover,curve,offset:Math.random()});}}}
      if(layers.particles){const positions=new Float32Array(520*3);for(let i=0;i<520;i++){positions[i*3]=(Math.random()-.5)*12;positions[i*3+1]=.8+Math.random()*3.4;positions[i*3+2]=(Math.random()-.5)*8;}const points=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(positions,3)),new THREE.PointsMaterial({color:0x54dfff,size:.035,transparent:true,opacity:.58,depthWrite:false,blending:THREE.AdditiveBlending}));rootGroup.add(points);}
      if(layers.world){const response=await fetch('/maps/world.json');const world=await response.json() as GeoCollection;if(disposed)return;world.features.forEach((feature)=>polygonSets(feature).forEach((polygon)=>{const ring=simplifyRing(polygon[0],100);const points=ring.map((coordinate)=>{const [x,y]=project(coordinate as [number,number]);return new THREE.Vector3(x,-.2,-y)});const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0x347fb2,transparent:true,opacity:.4}));rootGroup.add(line);}));}
      setLoading(false);
      const raycaster=new THREE.Raycaster();const pointer=new THREE.Vector2();let active:THREE.Mesh|null=null;
      const point=(event:PointerEvent)=>{const rect=renderer.domElement.getBoundingClientRect();pointer.x=((event.clientX-rect.left)/rect.width)*2-1;pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);return raycaster.intersectObjects(clickable,false)[0];};
      const move=(event:PointerEvent)=>{const hit=point(event);if(active&&active!==hit?.object){const material=(active.material as THREE.Material[])[0] as THREE.MeshStandardMaterial;material.emissive.setHex(0x061d31);active=null;}if(hit){active=hit.object as THREE.Mesh;const material=(active.material as THREE.Material[])[0] as THREE.MeshStandardMaterial;material.emissive.setHex(0x178bc0);setHovered(String(active.userData.name));renderer.domElement.style.cursor=active.userData.child?'pointer':'grab';}else{setHovered('');renderer.domElement.style.cursor='grab';}};
      const click=(event:PointerEvent)=>{const hit=point(event);const child=hit?.object.userData.child as RegionDescriptor|undefined;if(child&&!stack.some((item)=>item.adcode===child.adcode))setStack((current)=>[...current,child]);};
      renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerdown',click);removeEvents=()=>{renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerdown',click);};
    };
    build().catch(()=>setLoading(false));
    const resize=()=>{const w=host.clientWidth,h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};const observer=new ResizeObserver(resize);observer.observe(host);resize();
    const startedAt=performance.now();const animate=()=>{animationId=requestAnimationFrame(animate);const elapsed=(performance.now()-startedAt)/1000;rootGroup.scale.lerp(new THREE.Vector3(1,1,1),.07);rootGroup.rotation.y=Math.sin(elapsed*.22)*.035;moving.forEach(({mesh,curve,offset})=>mesh.position.copy(curve.getPoint((elapsed*.16+offset)%1)));controls.update();renderer.render(scene,camera);};animate();
    return()=>{disposed=true;cancelAnimationFrame(animationId);removeEvents();observer.disconnect();controls.dispose();renderer.dispose();renderer.domElement.remove();scene.traverse((object)=>{const mesh=object as THREE.Mesh;mesh.geometry?.dispose?.();if(Array.isArray(mesh.material))mesh.material.forEach((material)=>material.dispose());else mesh.material?.dispose?.();});};
  },[region.adcode,layers,stack]);

  const toggle=(key:LayerKey)=>setLayers((current)=>({...current,[key]:!current[key]}));
  const back=()=>setStack((current)=>current.length>1?current.slice(0,-1):current);
  return <section className="map-explorer">
    <div ref={hostRef} className="three-host map-host" />
    <nav className="map-breadcrumb" aria-label="地图层级">{breadcrumb.map((name,index)=><button key={`${name}-${index}`} onClick={()=>setStack((current)=>current.slice(0,index+1))}>{name}</button>)}</nav>
    <div className="map-actions"><button className="restore-button" onClick={back} disabled={stack.length===1}>还原</button><button onClick={onGlobal}>全球</button></div>
    <div className="map-legend"><span>高</span><i /><span>低</span></div>
    <div className="region-caption"><strong>{region.adcode===100000?'中华人民共和国':region.name}</strong><span>{region.english}</span></div>
    {hovered&&<div className="hover-region">点击进入：{hovered}</div>}
    {loading&&<div className="scene-loading"><i />LOADING...</div>}
    <div className="layer-toolbar">{LAYER_BUTTONS.map(([key,label])=><button key={key} className={layers[key]?'active':''} onClick={()=>toggle(key)}>{label}</button>)}</div>
    {stack.length>1&&<button className="back-level" onClick={back}>返回上一级</button>}
  </section>;
}
