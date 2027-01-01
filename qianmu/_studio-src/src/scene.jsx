import React,{useEffect,useRef,useState} from 'react'
import {Canvas, useThree} from '@react-three/fiber'
import {CanvasTexture,SRGBColorSpace} from 'three'

function Board({map,ratio,angles,material,depth}){
 const {viewport}=useThree()
 const width=Math.min(viewport.width*.84,viewport.height*.78*ratio)
 const height=width/ratio
 const d=Math.min(width,height)*depth/100
 const steel=material===1, light=material===2
 return <group rotation={angles}>
  <mesh><boxGeometry args={[width,height,d]}/>
   <meshStandardMaterial color={steel?'#c0c5cc':light?'#f5ebda':'#4c4039'} metalness={steel?.65:.1} roughness={steel?.32:.82}/>
  </mesh>
  <mesh position={[0,0,d/2+.002]}>
   <planeGeometry args={[width*.986,height*.986]}/>
   <meshStandardMaterial map={map} roughness={steel?.32:.85} metalness={steel?.33:0} emissive={light?'#fff0da':'#000000'} emissiveMap={map} emissiveIntensity={light?.83:0} toneMapped={false}/>
  </mesh>
 </group>
}
export default function Scene({src,ratio,save}){
 const [map,texture]=useState(null),[angles,rotate]=useState([-.15,-.41,0]),[material,pick]=useState(1),[depth,adjust]=useState(11)
 const [failure,fail]=useState(false),ref=useRef(),start=useRef()
 useEffect(()=>{
  let disposed=false,tex
  const image=new Image()
  image.onload=()=>{
   if(disposed)return
   const canvas=document.createElement('canvas')
   canvas.width=image.width;canvas.height=image.height
   canvas.getContext('2d').drawImage(image,0,0)
   tex=new CanvasTexture(canvas);tex.colorSpace=SRGBColorSpace;tex.anisotropy=4;texture(tex)
  }
  image.onerror=()=>{if(!disposed)fail(true)}
  image.src=src
  return ()=>{disposed=true;tex?.dispose()}
 },[src])
 if(failure)return <p>预览不可用，请切回平面模式。</p>
 return <div className="qs-scene">
  <div className="qs-gl" ref={ref} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);start.current=[e.clientX,e.clientY,angles]}}
    onPointerMove={e=>{if(!start.current)return;const [x,y,[a,b]]=start.current;rotate([Math.min(.96,Math.max(-.96,a+(e.clientY-y)/180)),Math.min(1.46,Math.max(-1.46,b+(e.clientX-x)/165)),0])}}
    onLostPointerCapture={()=>start.current=null}>
   {map?<Canvas frameloop="demand" camera={{position:[0,0,6],fov:35}} dpr={[1,2]} gl={{antialias:true,preserveDrawingBuffer:true}} fallback={<p>设备不支持 WebGL 2，请切回平面模式。</p>}>
    <color attach="background" args={[material===2?'#13171e':'#383d44']}/>
    <hemisphereLight intensity={material===2?.55:1.6} color="#ffffff" groundColor="#c4cfdf"/>
    <directionalLight position={[-4,5,6]} intensity={material===2?.65:2.5}/>
    <directionalLight position={[4,2,-1]} intensity={2}/>
    <Board {...{map,ratio,angles,material,depth}}/>
   </Canvas>:<span>渲染中…</span>}
  </div>
  <div className="qs-tools">
   <select aria-label="板材" value={material} onChange={e=>pick(+e.target.value)}><option value="0">哑光板</option><option value="1">金属板</option><option value="2">发光灯箱</option></select>
   <label>厚度<input type="range" min="2" max="24" value={depth} onChange={e=>adjust(+e.target.value)}/></label>
   <button onClick={()=>rotate([0,0,0])}>正视</button>
   <button disabled={!map} onClick={()=>{const c=ref.current.querySelector('canvas');if(c)save(c);else fail(true)}}>保存效果</button>
  </div>
 </div>
}
