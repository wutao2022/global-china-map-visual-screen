'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

type GlobeLayers = { routes: boolean; particles: boolean; labels: boolean; autoRotate: boolean; grid: boolean; clouds: boolean; night: boolean };

const CITIES: Record<string, [number, number]> = {
  北京:[116.4074,39.9042], 上海:[121.4737,31.2304], 广州:[113.2644,23.1291], 成都:[104.0665,30.5723],
  乌鲁木齐:[87.6168,43.8256], 东京:[139.6917,35.6895], 新加坡:[103.8198,1.3521], 悉尼:[151.2093,-33.8688],
  伦敦:[-0.1276,51.5072], 纽约:[-74.006,40.7128], 迪拜:[55.2708,25.2048], 首尔:[126.978,37.5665],
  莫斯科:[37.6173,55.7558], 巴黎:[2.3522,48.8566], 洛杉矶:[-118.2437,34.0522], 温哥华:[-123.1207,49.2827],
  孟买:[72.8777,19.076], 开普敦:[18.4241,-33.9249], 圣保罗:[-46.6333,-23.5505],
};

const ROUTES: [string,string][] = [['北京','上海'],['北京','广州'],['北京','东京'],['北京','首尔'],['上海','新加坡'],['广州','悉尼'],['北京','伦敦'],['北京','莫斯科'],['上海','纽约'],['上海','洛杉矶'],['上海','温哥华'],['广州','迪拜'],['广州','孟买'],['乌鲁木齐','伦敦'],['成都','新加坡'],['成都','巴黎'],['北京','开普敦'],['广州','圣保罗']];

const CHINA_CAPITALS:{name:string;coordinate:[number,number];major?:boolean}[]=[
  {name:'北京',coordinate:[116.4074,39.9042],major:true},{name:'天津',coordinate:[117.2009,39.0842]},{name:'上海',coordinate:[121.4737,31.2304],major:true},{name:'重庆',coordinate:[106.5516,29.563],major:true},
  {name:'石家庄',coordinate:[114.5149,38.0428]},{name:'太原',coordinate:[112.5492,37.857]},{name:'呼和浩特',coordinate:[111.7492,40.8426]},{name:'沈阳',coordinate:[123.4315,41.8057]},{name:'长春',coordinate:[125.3235,43.8171]},{name:'哈尔滨',coordinate:[126.6424,45.7569],major:true},
  {name:'南京',coordinate:[118.7969,32.0603],major:true},{name:'杭州',coordinate:[120.1551,30.2741]},{name:'合肥',coordinate:[117.2272,31.8206]},{name:'福州',coordinate:[119.2965,26.0745]},{name:'南昌',coordinate:[115.8582,28.6829]},{name:'济南',coordinate:[117.1201,36.6512]},{name:'郑州',coordinate:[113.6254,34.7466]},{name:'武汉',coordinate:[114.3054,30.5931],major:true},
  {name:'长沙',coordinate:[112.9388,28.2282]},{name:'广州',coordinate:[113.2644,23.1291],major:true},{name:'南宁',coordinate:[108.3669,22.817]},{name:'海口',coordinate:[110.1983,20.044]},{name:'成都',coordinate:[104.0665,30.5723],major:true},{name:'贵阳',coordinate:[106.6302,26.647]},{name:'昆明',coordinate:[102.8329,24.8801]},{name:'拉萨',coordinate:[91.1409,29.6456],major:true},
  {name:'西安',coordinate:[108.9398,34.3416],major:true},{name:'兰州',coordinate:[103.8343,36.0611]},{name:'西宁',coordinate:[101.7782,36.6171]},{name:'银川',coordinate:[106.2309,38.4872]},{name:'乌鲁木齐',coordinate:[87.6168,43.8256],major:true},{name:'台北',coordinate:[121.5654,25.033]},{name:'香港',coordinate:[114.1694,22.3193]},{name:'澳门',coordinate:[113.5439,22.1987]},
];

function pointOnSphere([lng, lat]: [number, number], radius = 1.01) {
  const phi = (90 - lat) * Math.PI / 180;
  const theta = (lng + 180) * Math.PI / 180;
  return new THREE.Vector3(-radius * Math.sin(phi) * Math.cos(theta), radius * Math.cos(phi), radius * Math.sin(phi) * Math.sin(theta));
}

function makeCloudTexture() {
  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 512;
  const context = canvas.getContext('2d')!; const image = context.createImageData(canvas.width,canvas.height);
  for(let y=0;y<canvas.height;y++) for(let x=0;x<canvas.width;x++) {
    const p=(y*canvas.width+x)*4; const latitude=Math.abs(y/canvas.height-.5);
    const bands=Math.sin(x*.021+y*.039)+Math.sin(x*.047-y*.018)*.62+Math.cos(x*.011+y*.063)*.48+Math.sin(Math.hypot(x-560,y-175)*.045)*.34;
    const plume=Math.max(0,1-Math.hypot((x-620)/310,(y-145)/95));
    const density=Math.max(0,Math.min(1,(bands*.16+plume*.72+latitude*.22-.08)));
    image.data[p]=225; image.data[p+1]=241; image.data[p+2]=255; image.data[p+3]=density>0.32?Math.round((density-.25)*150):0;
  }
  context.putImageData(image,0,0); const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}

function makeCityLabel(name:string,highlight=false){
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=88;const context=canvas.getContext('2d')!;
  context.fillStyle=highlight?'rgba(174,62,42,.88)':'rgba(7,47,85,.86)';context.strokeStyle=highlight?'#ff936f':'#4fcfff';context.lineWidth=2;context.fillRect(30,13,196,62);context.strokeRect(30,13,196,62);
  context.font='600 30px "Microsoft YaHei",sans-serif';context.textAlign='center';context.textBaseline='middle';context.fillStyle=highlight?'#ffe4d6':'#c6f4ff';context.shadowColor=highlight?'#ff6f47':'#38cfff';context.shadowBlur=9;context.fillText(name,128,45);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false,depthTest:true}));sprite.renderOrder=20;return sprite;
}

export function GlobeScene({ layers }: { layers: GlobeLayers }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef(layers);
  useEffect(()=>{layerRef.current=layers;},[layers]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    // Match the reference wallboard framing: the globe sits lower and leaves
    // enough negative space for the header and the two tool rails.
    camera.position.set(0.12, 0.58, 3.55);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0x7bbdff, 1.15));
    const key = new THREE.DirectionalLight(0xd8f2ff, 3.2); key.position.set(3, 2, 4); scene.add(key);
    const rim = new THREE.PointLight(0x168aff, 4.2, 10); rim.position.set(-3, 0, -1); scene.add(rim);

    const textureLoader = new THREE.TextureLoader();
    const earthMap = textureLoader.load('/textures/earth.jpg'); earthMap.colorSpace = THREE.SRGBColorSpace;
    const normalMap = textureLoader.load('/textures/earth-normal.jpg');
    const specularMap = textureLoader.load('/textures/earth-specular.jpg');
    const globe = new THREE.Group();
    globe.rotation.y = Math.PI;
    globe.rotation.x = .46;
    scene.add(globe);
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 128), new THREE.MeshPhongMaterial({ map: earthMap, normalMap, specularMap, color:0xb7ccee,emissive:0x06132c,emissiveIntensity:.22,normalScale:new THREE.Vector2(.82,.82),shininess:16,specular:0x345a86 }));
    globe.add(earth);
    const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(1.055, 72, 72), new THREE.MeshBasicMaterial({ color:0x45bfff, transparent:true, opacity:.12, side:THREE.BackSide, blending:THREE.AdditiveBlending }));
    globe.add(atmosphere);
    const outerGlow = new THREE.Mesh(new THREE.SphereGeometry(1.095,72,72),new THREE.MeshBasicMaterial({color:0x246eff,transparent:true,opacity:.075,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false}));
    globe.add(outerGlow);
    const cloudLayer = new THREE.Mesh(new THREE.SphereGeometry(1.008,128,128),new THREE.MeshPhongMaterial({map:makeCloudTexture(),transparent:true,opacity:.68,depthWrite:false,blending:THREE.AdditiveBlending,color:0xe7f3ff,shininess:2}));
    globe.add(cloudLayer);

    const chinaGroup = new THREE.Group(); globe.add(chinaGroup);
    fetch('/maps/100000.json').then((r) => r.json()).then((geo) => {
      const canvas = document.createElement('canvas'); canvas.width = 2048; canvas.height = 1024;
      const context = canvas.getContext('2d')!;
      context.strokeStyle = 'rgba(117, 238, 255, .93)'; context.lineWidth = 1.75;
      for (const feature of geo.features ?? []) {
        const polygons = feature.geometry.type === 'MultiPolygon' ? feature.geometry.coordinates : [feature.geometry.coordinates];
        for (const polygon of polygons) {
          const ring = polygon[0] as [number,number][];
          context.beginPath();
          ring.forEach(([lng,lat],index) => { const x=(lng+180)/360*canvas.width; const y=(90-lat)/180*canvas.height; if(index===0) context.moveTo(x,y); else context.lineTo(x,y); });
          context.closePath(); context.save(); context.clip();
          const gradient=context.createLinearGradient(1380,470,1800,210);gradient.addColorStop(0,'rgba(26,132,166,.68)');gradient.addColorStop(.45,'rgba(77,207,226,.72)');gradient.addColorStop(1,'rgba(32,123,190,.58)');context.fillStyle=gradient;context.fillRect(0,0,canvas.width,canvas.height);
          context.globalAlpha=.28;context.fillStyle='#b7fbff';for(let dot=0;dot<520;dot++){const x=(dot*97)%430+1370;const y=(dot*53)%245+220;context.beginPath();context.arc(x,y,dot%7===0?2.1:1.05,0,Math.PI*2);context.fill();}
          context.globalAlpha=.18;context.strokeStyle='#d2ffff';context.lineWidth=.7;for(let diagonal=-420;diagonal<1500;diagonal+=18){context.beginPath();context.moveTo(diagonal,650);context.lineTo(diagonal+620,20);context.stroke();}
          context.restore();context.strokeStyle='rgba(117,238,255,.93)';context.lineWidth=1.75;context.stroke();
          const points = ring.map((coordinate) => pointOnSphere(coordinate, 1.015));
          const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({ color:0x73eaff, transparent:true, opacity:.78, blending:THREE.AdditiveBlending }));
          chinaGroup.add(line);
        }
      }
      const chinaTexture = new THREE.CanvasTexture(canvas); chinaTexture.colorSpace = THREE.SRGBColorSpace;
      const chinaSurface = new THREE.Mesh(new THREE.SphereGeometry(1.019,128,128),new THREE.MeshBasicMaterial({map:chinaTexture,transparent:true,opacity:.96,depthWrite:false}));
      chinaGroup.add(chinaSurface);
    }).catch(() => undefined);

    const routeGroup = new THREE.Group(); globe.add(routeGroup);
    const movers: { mesh: THREE.Mesh; curve: THREE.QuadraticBezierCurve3; offset: number }[] = [];
    for (const [from, to] of ROUTES) {
      const start = pointOnSphere(CITIES[from], 1.018); const end = pointOnSphere(CITIES[to], 1.018);
      const mid = start.clone().add(end).multiplyScalar(.5).normalize().multiplyScalar(1.35 + start.distanceTo(end) * .16);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(72)), new THREE.LineBasicMaterial({ color: from === '北京' ? 0xaeefff : 0x6aff9d, transparent:true, opacity:.72, blending:THREE.AdditiveBlending }));
      routeGroup.add(line);
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(.018, 10, 10), new THREE.MeshBasicMaterial({ color:0xffffff }));
      routeGroup.add(mesh); movers.push({ mesh, curve, offset:Math.random() });
    }

    const orbitGroup = new THREE.Group(); globe.add(orbitGroup);
    const orbitSpecs:[number,number,number,number,number,boolean][]=[
      [1.28,.55,.08,.1,0xffffff,false],[1.34,.62,.72,-.5,0xbfeaff,false],[1.42,.48,1.25,.22,0xf3fbff,true],
      [1.22,.72,1.8,.75,0x7fcaff,false],[1.38,.35,2.24,-.42,0xe6f7ff,true],[1.18,.82,2.7,.18,0x77b8ff,false],
      [1.31,.44,.42,1.18,0x9ee7ff,true],[1.46,.58,1.08,.96,0xffffff,false],[1.25,.68,2.02,1.35,0x6ca7ff,true],
      [1.16,.28,.95,-1.05,0xc8ff48,false],[1.21,.32,1.38,-.86,0xf0ff53,false],[1.36,.5,2.62,-1.16,0xeaf6ff,true],
      [1.48,.4,.22,-.72,0x9ed6ff,false],[1.29,.76,1.56,-1.36,0xffffff,true],
    ];
    orbitSpecs.forEach(([radius,flatten,tiltX,tiltZ,color,dashed],index)=>{
      const points:THREE.Vector3[]=[];for(let step=0;step<=180;step++){const angle=step/180*Math.PI*2;const point=new THREE.Vector3(Math.cos(angle)*radius,Math.sin(angle)*radius*flatten,0);point.applyEuler(new THREE.Euler(tiltX,index%3*.18,tiltZ));points.push(point);}
      const material=dashed?new THREE.LineDashedMaterial({color,transparent:true,opacity:index>8?.68:.42,dashSize:.045,gapSize:.035,blending:THREE.AdditiveBlending,depthWrite:false}):new THREE.LineBasicMaterial({color,transparent:true,opacity:index>8?.62:.38,blending:THREE.AdditiveBlending,depthWrite:false});
      const orbit=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),material);if(dashed)orbit.computeLineDistances();orbitGroup.add(orbit);
    });

    const cityGroup = new THREE.Group(); globe.add(cityGroup);
    const halos:THREE.Mesh[]=[];
    for (const [name, coordinate] of Object.entries(CITIES)) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(name === '北京' ? .032 : .018, 12, 12), new THREE.MeshBasicMaterial({ color:name === '北京' ? 0xff6a4d : 0x9af6ff }));
      dot.position.copy(pointOnSphere(coordinate, 1.035)); dot.userData.name = name; cityGroup.add(dot);
      const halo = new THREE.Mesh(new THREE.RingGeometry(.025,.043,24), new THREE.MeshBasicMaterial({ color:0x56e8ff,transparent:true,opacity:.6,side:THREE.DoubleSide,blending:THREE.AdditiveBlending }));
      halo.position.copy(dot.position); halo.lookAt(0,0,0); cityGroup.add(halo);halos.push(halo);
    }
    const cityLabels:{sprite:THREE.Sprite;major:boolean;width:number;height:number}[]=[];
    CHINA_CAPITALS.forEach(({name,coordinate,major=false})=>{
      if(!CITIES[name]){const dot=new THREE.Mesh(new THREE.SphereGeometry(.009,8,8),new THREE.MeshBasicMaterial({color:0x8aefff,transparent:true,opacity:.8}));dot.position.copy(pointOnSphere(coordinate,1.037));cityGroup.add(dot);}
      const sprite=makeCityLabel(name,name==='北京');sprite.position.copy(pointOnSphere(coordinate,1.06));const width=major ? .28 : .21,height=major ? .096 : .072;sprite.scale.set(width,height,1);cityGroup.add(sprite);cityLabels.push({sprite,major,width,height});
    });

    const grid = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(1.012, 24, 16)), new THREE.LineBasicMaterial({ color:0x62d8ff,transparent:true,opacity:.08 }));
    globe.add(grid);
    const particleCount = 900;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i=0;i<particleCount;i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(1.15 + Math.random() * .9); particlePositions.set([v.x,v.y,v.z],i*3); }
    const particles = new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(particlePositions,3)),new THREE.PointsMaterial({color:0x88dfff,size:.012,transparent:true,opacity:.58,blending:THREE.AdditiveBlending,depthWrite:false}));
    scene.add(particles);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, .23, 0);
    controls.enableDamping = false; controls.enablePan = false; controls.rotateSpeed=.34;controls.zoomSpeed=.68;controls.zoomToCursor=true;controls.minDistance = 1.28; controls.maxDistance = 5.3; controls.autoRotate = false; controls.autoRotateSpeed = .12;
    renderer.domElement.style.cursor='grab';let interacting=false;const startInteraction=()=>{interacting=true;renderer.domElement.style.cursor='grabbing';};const endInteraction=()=>{interacting=false;renderer.domElement.style.cursor='grab';};controls.addEventListener('start',startInteraction);controls.addEventListener('end',endInteraction);
    const resize = () => { const { clientWidth:w, clientHeight:h } = host; renderer.setSize(w,h,false); camera.aspect = w / Math.max(1,h); camera.updateProjectionMatrix(); };
    const observer = new ResizeObserver(resize); observer.observe(host); resize();
    const startedAt = performance.now(); let animationId = 0;
    const animate = () => {
      animationId = requestAnimationFrame(animate); const elapsed = (performance.now() - startedAt) / 1000;
      controls.autoRotate = layerRef.current.autoRotate&&!interacting; controls.update();
      routeGroup.visible = layerRef.current.routes; particles.visible = layerRef.current.particles; cityGroup.visible = layerRef.current.labels; grid.visible = layerRef.current.grid;
      cloudLayer.visible=layerRef.current.clouds;cloudLayer.rotation.y=elapsed*.004;orbitGroup.visible=layerRef.current.routes;orbitGroup.rotation.y=Math.sin(elapsed*.045)*.025;
      globe.rotation.y = Math.PI + (layerRef.current.autoRotate?Math.sin(elapsed * .065) * .055:0); particles.rotation.y -= .00012;
      movers.forEach(({mesh,curve,offset},index) => {mesh.position.copy(curve.getPoint((elapsed * .105 + offset) % 1));const pulse=.8+Math.sin(elapsed*4+index)*.35;mesh.scale.setScalar(pulse);});
      halos.forEach((halo,index)=>{const pulse=1+Math.sin(elapsed*2.4+index*.7)*.25;halo.scale.setScalar(pulse);(halo.material as THREE.MeshBasicMaterial).opacity=.42+Math.sin(elapsed*2.4+index*.7)*.2;});
      const cameraDistance=camera.position.distanceTo(controls.target);const showAllCities=cameraDistance<2.72;const labelScale=Math.max(.36,Math.min(1,cameraDistance/3.55));cityLabels.forEach((label)=>{label.sprite.visible=layerRef.current.labels&&(label.major||showAllCities);label.sprite.scale.set(label.width*labelScale,label.height*labelScale,1);});
      atmosphere.material.opacity = layerRef.current.night ? .18 : .1;
      renderer.render(scene,camera);
    };
    animate();
    return () => { cancelAnimationFrame(animationId); observer.disconnect();controls.removeEventListener('start',startInteraction);controls.removeEventListener('end',endInteraction); controls.dispose(); renderer.dispose(); renderer.domElement.remove(); scene.traverse((object) => { const candidate = object as THREE.Mesh; candidate.geometry?.dispose?.(); if (Array.isArray(candidate.material)) candidate.material.forEach((m) => m.dispose()); else candidate.material?.dispose?.(); }); };
  }, []);
  return <div ref={hostRef} className="three-host globe-host" aria-label="可交互三维地球" />;
}
