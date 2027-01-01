import {industries,references,recommend,addPackage} from './presets'
import React,{useState,useEffect,useRef,useMemo,lazy,Suspense} from 'react'
import {createRoot} from 'react-dom/client'
import {animate} from 'motion/mini'
import TiltedCard from './TiltedCard'
import {art,brand,brief,parseBrand,initial,inspect,improve,themes,kinds,fonts,layouts} from './art'
import './studio.css'
const Scene=lazy(()=>import('./scene'))
const draftKey='qm-studio-3-current',bookKey='qm-studio-3-book'
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
const fit=(v,l,h)=>Math.max(l,Math.min(h,v))
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const fileName=t=>(t||'千幕').replace(/[\\/:*?"<>|]/g,'_').slice(0,40)
const blob=(s,type='text/plain')=>new Blob([s],{type:type+';charset=utf-8'})
async function raster(src,width,height){
 const image=new Image();image.src=src;await image.decode()
 const c=document.createElement('canvas');c.width=width;c.height=height;c.getContext('2d').drawImage(image,0,0,width,height)
 return c
}
const toPng=c=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('无法生成图片，请检查浏览器内存')),'image/png'))
function Size({v,label,change}){
 const [value,set]=useState(v)
 useEffect(()=>set(v),[v])
 return <label>{label}<input aria-label={label} type="number" inputMode="numeric" min={1} max={99999} value={value} onChange={e=>set(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')e.target.blur()}} onBlur={()=>{const n=fit(Math.round(+value)||v,1,99999);set(n);change(n)}}/></label>
}
function Range({name,v,min,max,change}){return <label className="qs-range"><span>{name}</span><input type="range" min={min} max={max} value={v} onChange={e=>change(+e.target.value)}/><output>{v}%</output></label>}
class Boundary extends React.Component{
 state={error:false}
 static getDerivedStateFromError(){return {error:true}}
 render(){return this.state.error?<p className="qs-fail">3D 模块未加载或设备不支持 WebGL 2，请切回平面或刷新后重试。</p>:this.props.children}
}
function App({api,active}){
 const [s,set]=useState(()=>({...initial,...read(draftKey,{})}))
 const [pin,pinSet]=useState(false)
 const [book,setBook]=useState(()=>read(bookKey,[]))
 const [view,mode]=useState(0),[tab,panel]=useState(0),[saved,status]=useState(''),[busy,wait]=useState(false)
 const stage=useRef(),drag=useRef(),file=useRef(),md=useRef()
 const edit=patch=>set(p=>({...p,...patch}))
 const result=useMemo(()=>art(s),[s])
 const {issues,r,a}=inspect(s,result)
 const {reason,...suggestion}=recommend(s)
 const valid=s.w/s.h>=.3&&s.w/s.h<=10
 const name=fileName(s.title)+'-'+['A','B','C'][s.layout]
 const alert=api.toast
 const begin=async action=>{if(busy)return;wait(true);try{await action()}catch(e){alert(e.message||'操作失败，请重试')}finally{wait(false)}}
 const loadLogo=async file=>{
  if(!file)return
  if(!/^image\/(png|jpeg|webp|avif|gif)$/i.test(file.type)||file.size>20*1024*1024)throw Error('请选择 20 MB 内的 PNG、JPG 或 WebP 图片')
  const url=URL.createObjectURL(file)
  try{
   const image=new Image();image.src=url;await image.decode()
   const factor=Math.min(1,800/Math.max(image.width,image.height))
   const canvas=await raster(url,Math.max(1,Math.round(image.width*factor)),Math.max(1,Math.round(image.height*factor)))
   edit({logo:canvas.toDataURL('image/png')})
  }finally{URL.revokeObjectURL(url)}
 }
 useEffect(()=>{window.studioLogo=f=>begin(()=>loadLogo(f));return ()=>{delete window.studioLogo}})
 useEffect(()=>{const save=()=>status(write(draftKey,s)?'草稿已存本机':'存储空间不足，请先导出')
  const t=setTimeout(save,280);window.addEventListener('pagehide',save);return ()=>{clearTimeout(t);window.removeEventListener('pagehide',save)}},[s])
 useEffect(()=>{if(active&&stage.current&&!reduced()){
   const ctl=animate(stage.current,{opacity:[.55,1],transform:['translateY(5px)','translateY(0)']},{duration:.22,ease:'easeOut'})
   return ()=>ctl.cancel()
 }},[view,s.layout,active])
 useEffect(()=>{
  if(!active)return
  const io=new IntersectionObserver(([e])=>pinSet(e.boundingClientRect.bottom<0),{threshold:0})
  io.observe(stage.current);return ()=>io.disconnect()
 },[active])
 const storeBook=next=>{if(write(bookKey,next)){setBook(next);return true}alert('本机空间不足，请先导出并清理旧版');return false}
 const save=()=>{if(book.length>=12)return alert('已存满 12 版，请先删除不用的版本')
  if(storeBook([{id:Date.now(),data:s},...book]))alert('已存入「版本」')
 }
 const changeMode=n=>{mode(n);drag.current=null}
 const choose=n=>{if(n!==s.layout)edit({layout:n,x:0,y:0});changeMode(0)}
 function updateSize(key,val){
  let w=key==='w'?val:s.w,h=key==='h'?val:s.h
  if(w/h<.3||w/h>10){if(key==='w')h=fit(Math.round(w/(s.w/s.h)),Math.ceil(w/10),Math.floor(w/.3));else w=fit(Math.round(h*s.w/s.h),Math.ceil(h*.3),h*10)
   alert('已按原比例调整另一边，可继续修改')}
  edit({w:Math.min(99999,w),h:Math.min(99999,h)})
 }
 const updateTheme=(i,color)=>edit({colors:s.colors.map((c,j)=>i===j?color:c)})
 const download=(data,suffix,type)=>api.saveExport(blob(data,type),name+suffix)
 async function output(which){
  if(!valid)throw Error('请调整画布比例')
  if(which==='svg')return download(result.svg,'.svg','image/svg+xml')
  if(which==='kit'){
   const zip=new api.zip()
   addPackage(zip,s,brand(s));zip.file('DESIGN.md',brand(s));zip.file('brief.txt',brief(s))
   const pages=layouts.map((l,i)=>{
    const svg=art(i===s.layout?s:{...s,x:0,y:0},i).svg;zip.file('ABC'[i]+'.svg',svg)
    return '<figure><img src="'+('ABC'[i])+'.svg" alt="'+l+'"><figcaption>'+l+'</figcaption></figure>'
   })
   zip.file('index.html','<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>千幕 · 方案对比</title><style>body{margin:5vw auto;background:#191a1e;color:white;max-width:1080px;font:16px sans-serif}img{display:block;max-width:100%;max-height:70vh;margin:auto}figure{margin:16px 0 52px;text-align:center}figcaption{padding:16px}</style>'+pages.join('')+'</html>')
   api.saveExport(await zip.generateAsync({type:'blob'}),name+'-三案.zip');return
  }
  const c=await raster(result.src,result.width,result.height),png=await toPng(c)
  if(which==='next')api.sendFile(png,name+'.png');else api.saveExport(png,name+'.png')
 }
 const image=(st=s)=>{const im=st===s?result:art(st);return <img className="qs-art" draggable="false" src={im.src} alt={layouts[st.layout]+' · '+st.title}/>}
 const label=(key,t,limit=48)=><label>{t}<input type="text" maxLength={limit} value={s[key]} onChange={e=>edit({[key]:e.target.value})}/></label>
 const readBrand=async e=>{const f=e.target.files[0];e.target.value='';if(f)await begin(async()=>{if(f.size>512000)throw Error('请选择 500 KB 内的规范文件');set(parseBrand(await f.text(),s));alert('配色已应用，可在品牌页调整')})}
 const recent=active&&api.recent()
 return <div className="qs">
  {pin&&view===0&&<button className="qs-pin" onClick={()=>stage.current.scrollIntoView({block:'center'})} aria-label="回到画布">{image()}</button>}
  <div className="qs-main">
   <div className="qs-top"><div className="qs-switch">{['平面','三案对比','3D 打样'].map((v,i)=><button key={i} aria-pressed={view===i} onClick={()=>changeMode(i)}>{v}</button>)}</div><button className="qs-save" onClick={save}>＋ 存一版</button></div>
   <div ref={stage} className={'qs-stage qs-mode'+view}>
    {view===0&&<div className="qs-paper" onPointerDown={e=>{
      if(e.button!==0)return
      const {width,height}=e.currentTarget.getBoundingClientRect();e.currentTarget.setPointerCapture(e.pointerId)
      drag.current={x:e.clientX,y:e.clientY,dx:s.x,dy:s.y,width,height,pid:e.pointerId}
     }} onPointerMove={e=>{const d=drag.current;if(d&&e.pointerId===d.pid)edit({x:fit(Math.round(d.dx+(e.clientX-d.x)*100/d.width),-40,40),y:fit(Math.round(d.dy+(e.clientY-d.y)*100/d.height),-40,40)})}}
     onLostPointerCapture={()=>drag.current=null}>{image()}</div>}
    {view===1&&layouts.map((l,i)=>{
      const src=art(i===s.layout?s:{...s,x:0,y:0},i).src
      return <button className="qs-compare" key={i} onClick={()=>choose(i)}>
      <span style={{aspectRatio:s.w/s.h,width:"min(61%, "+(20*s.w/s.h)+"vh)"}}>{reduced()?<img src={src} alt={l}/>:<TiltedCard imageSrc={src} altText={l} imageWidth="100%" imageHeight="100%" containerHeight="100%" radius={1} parallax={0} scaleOnHover={1.015} rotateAmplitude={5} gyroscope={false} intro={false} showTooltip={false} glare={.16}/>}</span><b>{'ABC'[i]}　{l} ↗</b></button>
    })}
    {view===2&&active&&<Boundary><Suspense fallback={<p>正在加载立体样板…</p>}><Scene src={result.src} ratio={s.w/s.h} save={async c=>begin(async()=>api.saveExport(await toPng(c),name+'-3D.png'))}/></Suspense></Boundary>}
   </div>
   <div className="qs-meta"><span>{s.w} × {s.h} mm</span><span>{['拖动画面移动文字','选择方案继续编辑','拖动旋转 · 板材示意'][view]}</span></div>
   {view===0&&<div className="qs-options">{layouts.map((n,i)=><button key={i} aria-pressed={s.layout===i} onClick={()=>choose(i)}><b>{'ABC'[i]}</b>{n}</button>)}</div>}
   <div className="qs-check"><div><strong>版面检查</strong><span className={issues.length?'warn':''}>{issues.length?issues.length+' 项建议':'基础检查通过'}</span><small>文字对比度 {r.toFixed(1)}∶1</small></div>
    {issues.length>0&&<><ul>{issues.map(t=><li key={t}>{t}</li>)}</ul><button onClick={()=>set(improve(s))}>调整对比度并还原位置、字号</button></>}
   </div>
   <div className="qs-out"><button disabled={busy} className="qs-primary" onClick={()=>begin(()=>output('svg'))}>导出 SVG</button><button disabled={busy} onClick={()=>begin(()=>output('png'))}>高清 PNG</button><button disabled={busy} onClick={()=>begin(()=>output('kit'))}>三案打包</button><button disabled={busy} onClick={()=>begin(()=>output('next'))}>继续处理 ↗</button></div>
   <p className="qs-note">SVG 按毫米标注，文字可编辑，外部图片保留位图。PNG 为 {result.width} × {result.height} px。印前请核对字体、出血与色彩。</p>
  </div>
  <div className="qs-panel">
   <div className="qs-switch">{['内容','品牌','排版','版本'].map((name,i)=><button key={i} aria-pressed={i===tab} onClick={()=>panel(i)}>{name}</button>)}</div>
   {tab===0&&<>
    <label>项目类型<select value={s.kind} onChange={e=>{const kind=+e.target.value;const [,w,h]=kinds[kind];edit({kind,w,h,x:0,y:0})}}>{kinds.map(([t],i)=><option key={t} value={i}>{t}</option>)}</select></label>
    <div className="qs-inline"><Size v={s.w} label="宽度 mm" change={v=>updateSize('w',v)}/><Size v={s.h} label="高度 mm" change={v=>updateSize('h',v)}/></div>
    {s.title===initial.title&&s.tag===initial.tag&&<button className="qs-clear" onClick={()=>edit({title:'',sub:'',tag:'',brief:''})}>清空示例文案</button>}
    {label('title','主标题',32)}{label('sub','副标题',54)}{label('tag','品牌标注',58)}
    <label>补充需求 · 用于 AI 说明<textarea rows="2" maxLength={600} placeholder="如深色拉丝不锈钢，暖白背发光" value={s.brief} onChange={e=>edit({brief:e.target.value})}/></label>
    <div className="qs-advice"><strong>根据文案推荐</strong><p>{reason}</p><button onClick={()=>{edit({...suggestion,x:0,y:0,scale:100});changeMode(0);alert('已应用推荐配色和排版')}}>应用推荐</button></div>
    <div className="qs-inline"><button onClick={()=>api.copyText(brief(s))}>复制说明</button><button className="qs-primary" onClick={()=>api.toAI(brief(s),kinds[s.kind][3])}>AI 快设计 ↗</button></div>
    <p className="qs-note">只带入文字说明和相近画幅，点击生成才会联网。Logo 不发送。</p>
   </>}
   {tab===1&&<>
    <h3>品牌标志</h3>
    <input type="file" hidden ref={file} accept="image/png,image/jpeg,image/webp" onChange={e=>{const f=e.target.files[0];e.target.value='';begin(()=>loadLogo(f))}}/>
    <div className="qs-inline"><button onClick={()=>file.current.click()}>{s.logo?'更换标志':'导入 Logo'}</button>{s.logo&&<button onClick={()=>edit({logo:''})}>恢复图形</button>}{recent&&<button onClick={()=>begin(()=>loadLogo(recent))}>用最近图片</button>}</div>
    <p className="qs-note">支持透明 PNG，长边最多保留 800 px。也可直接拖入或粘贴。</p>
    <label>行业与品牌参考色<select value="" onChange={e=>{const [a,b]=e.target.value.split('-');if(b)edit({colors:[industries,references][a][b].slice(1,4)})}}><option value="">选择参考色 · 24 行业 / 6 品牌</option>{[industries,references].map((group,k)=><optgroup key={k} label={k?'品牌研究配色':'行业配色'}>{group.map(([name],i)=><option key={i} value={k+'-'+i}>{name}</option>)}</optgroup>)}</select></label>
    <h3>色彩方案</h3><div className="qs-swatches">{themes.map(([t,...colors])=><button aria-pressed={s.colors.join()===colors.join()} key={t} onClick={()=>edit({colors})}><span>{colors.map(c=><i key={c} style={{background:c}}/>)}</span>{t}</button>)}</div>
    {['底色','文字','点缀'].map((v,i)=><label key={v} className="qs-color">{v}<input type="color" value={s.colors[i]} onChange={e=>updateTheme(i,e.target.value)}/><input aria-label={v+'色值'} key={s.colors[i]} defaultValue={s.colors[i]} maxLength={7} onKeyDown={e=>{if(e.key==='Enter')e.target.blur()}} onBlur={e=>{const v=e.target.value.replace(/^#/,'');if(/^[a-f0-9]{6}$/i.test(v))updateTheme(i,'#'+v);else e.target.value=s.colors[i]}}/></label>)}
    <h3>品牌规范</h3><input type="file" ref={md} hidden accept=".md,.txt" onChange={readBrand}/>
    <div className="qs-inline"><button onClick={()=>md.current.click()}>导入 DESIGN.md</button><button onClick={()=>api.saveExport(blob(brand(s),'text/markdown'),'DESIGN.md')}>导出规范</button></div>
    <p className="qs-note">读取十六进制配色及可识别的黑体、宋体。导入后请核对颜色对应关系。</p>
   </>}
   {tab===2&&<>
    <h3>标题字体</h3><div className="qs-inline">{fonts.map((v,i)=><button key={v} aria-pressed={s.font===i} onClick={()=>edit({font:i})}>{v}</button>)}</div>
    <Range name="标题大小" v={s.scale} min={55} max={130} change={scale=>edit({scale})}/>
    <Range name="水平位置" v={s.x} min={-40} max={40} change={x=>edit({x})}/>
    <Range name="垂直位置" v={s.y} min={-40} max={40} change={y=>edit({y})}/>
    <button onClick={()=>edit({x:0,y:0,scale:100})}>恢复默认排版</button>
    <h3>审稿依据</h3><p className="qs-note">根据文字与底色对比度、字号层次、标题重复、约 3% 安全边距及图文区域冲突检查当前排版。点缀色对比度 {a.toFixed(1)}∶1。检查为估算，未覆盖 Logo 内部或错别字。</p>
   </>}
   {tab===3&&<>
    <h3>本机版本 · {book.length} / 12</h3><p className="qs-note">草稿会自动更新。点击「存一版」保留当前状态，清理浏览器数据会删除本机记录。</p>
    {book.map(({data,id})=><div key={id} className="qs-item"><button onClick={()=>{set(data);changeMode(0);alert('已恢复版本')}}>{image(data)}<span>{data.title||'未命名'}<small>{new Date(id).toLocaleString('zh-CN')}</small></span></button><button onClick={()=>confirm('删除这个本机版本？')&&storeBook(book.filter(b=>b.id!==id))}>删除</button></div>)}
    <button onClick={()=>{if(confirm('用示例替换当前草稿？已存版本会保留。')){set(initial);changeMode(0)}}}>恢复示例</button>
   </>}
   <div className="qs-status">{saved}</div>
  </div>
 </div>
}
export function mount(el,api){
 const root=createRoot(el)
 return {show:active=>root.render(<App api={api} active={active}/>)}
}
