export const kinds=[
 ['门头招牌',4200,1200,'3200x1200'],['文化墙',4800,2400,'2560x1440'],['宣传海报',420,594,'1440x2560'],['B5 封面',176,250,'1440x2560'],['方形画面',300,300,'2048x2048']
]
export const themes=[
 ['松烟','#123F38','#FFF4D9','#D5AF73'],['朱印','#F6F0DF','#32231F','#AE3323'],['深海','#102553','#F4F9FF','#79C7F7'],['曜石','#1B1C20','#FCF7E9','#E0A681'],['春芽','#E9EFDC','#183732','#517A3A'],['群青','#F5F6FA','#131F3C','#2559DA']
]
export const layouts=['山岚 · 左排','构成 · 分栏','月印 · 居中']
export const fonts=['黑体','宋体']
const faces=["'PingFang SC','Microsoft YaHei','Noto Sans CJK SC',sans-serif","'Songti SC','SimSun','Noto Serif CJK SC',serif"]
export const initial={kind:0,w:4200,h:1200,title:'松间茶事',sub:'一盏清茶   自在山间',tag:'SONGJIAN   /   TEA HOUSE',font:1,colors:themes[0].slice(1),layout:0,scale:100,x:0,y:0,logo:'',brief:''}
const encode=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'')
const meter=document.createElement('canvas').getContext('2d')
const lum=hex=>hex.slice(1).match(/../g).map(t=>parseInt(t,16)/255).reduce((sum,c,i)=>sum+[.2126,.7152,.0722][i]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4),0)
export function contrast(a,b){const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
export function inspect(s,art){
 const [bg,ink,accent]=s.colors,r=contrast(bg,ink),a=contrast(bg,accent)
 const issues=[]
 if(!s.title.trim())issues.push('缺少主标题，请填写店名或主题。')
 if(s.title!==initial.title&&(s.sub===initial.sub||s.tag===initial.tag))issues.push('还保留着示例副标题或品牌标注，请核对。')
 if(r<4.5)issues.push('文字与底色对比偏低，建议达到 4.5∶1。')
 if(a<1.6&&!s.logo)issues.push('图形几乎融入底色，建议拉开明度。')
 if(art.outside)issues.push('文字超出安全边距，缩小或移回画面。')
 if(art.collision)issues.push('文字进入图形区域，请调整位置。')
 if(art.weak)issues.push('标题层级偏弱，请精简文字或放大标题。')
 if(art.small)issues.push('小字过密，建议删减副标题或标注。')
 if(s.title.trim()&&[s.sub,s.tag].some(v=>v.trim()===s.title.trim()))issues.push('主标题重复出现，建议副标题补充不同信息。')
 return {issues,r,a}
}
export function improve(s){
 let [bg,ink,accent]=s.colors
 const best=contrast(bg,'#FFFFFF')>contrast(bg,'#000000')?'#FFFFFF':'#000000'
 if(contrast(bg,ink)<4.5)ink=best
 if(contrast(bg,accent)<1.6)accent=best
 return {...s,colors:[bg,ink,accent],x:0,y:0,scale:100}
}
function motif(n,col){
 if(n===0){
  const contours=Array.from({length:31},(_,i)=>{
   const y=64+i*6
   return '<path d="M0 '+(y+70)+' C55 '+(y+82)+' 75 '+(y-16+i*1.4)+' 142 '+(y+31)+' S222 '+(y+95-i*3)+' 300 '+(y+37-i*1.2)+'"/>'
  }).join('')
  return '<circle cx="184" cy="76" r="46" fill="'+col+'"/><path d="M0 76Q42 105 82 80T154 68M0 90Q42 119 82 94T144 80" stroke-width="1.2"/><g stroke-width="1.7">'+contours+'</g>'
 }
 if(n===1)return Array.from({length:13},(_,i)=>'<path stroke-width="8" d="M'+(i*18)+' 260V'+(130+64*Math.sin(i*.44))+'l65 -86V-10"/>').join('')
 return '<circle cx="150" cy="150" r="124" stroke-width="3"/><circle cx="150" cy="150" r="113" stroke-width="1.5"/>'+Array.from({length:18},(_,i)=>'<ellipse cx="150" cy="106" rx="26" ry="53" stroke-width="2.4" transform="rotate('+i*20+' 150 150)"/>').join('')
}
export function art(s,n=s.layout){
 const [bg,ink,accent]=s.colors
 const ratio=Math.max(.3,Math.min(10,s.w/s.h)),W=Math.round(1000*Math.max(1,ratio)),H=Math.round(1000*Math.max(1,1/ratio)),wide=ratio>=1.55
 const mid=n===2,geo=n===1,anchor=wide||geo?'start':'middle'
 const pad=Math.min(W*.075,210),font=faces[s.font]
 let icon=wide?Math.min(H*.78,W*.29):Math.min(W*.78,H*.445)
 if(mid)icon*=.77
 if(s.logo)icon*=.82
 let ix=wide?(geo||mid?pad:W-pad-icon):(W-icon)/2
 let iy=wide?(H-icon)/2:geo?H*.94-icon:Math.max(42,H*.268-icon*.5)
 let tx=wide?(geo||mid?ix+icon+pad:pad):geo?pad:W*.5
 let ty=wide?H*.51:geo?H*.265:H*.73
 let available=wide?W-icon-pad*3:W-pad*2
 if(mid&&wide){tx+=available/2}
 const center=(anchor==='middle'||mid)
 const size=Math.min(wide?H*.31:H*.133,available*.22)
 const gap=wide?Math.min(size*1.05,250):Math.min(size*1.08,H*.147)
 tx+=s.x*W/100;ty+=s.y*H/100
 const outcome={outside:false,collision:false,weak:false,small:false}
 function line(id,t,y,max,weight,face,spacing){
   t=t.trim()
   if(!t)return ''
   meter.font=weight+' 100px '+face
   const unit=meter.measureText(t).width/100+Array.from(t).length*spacing
   const sz=Math.min(max,available/Math.max(.1,unit))*(id==='headline'?s.scale/100:1)
   const len=unit*sz,left=tx-(center?len/2:0),top=y-sz*.58,bottom=y+sz*.58
   if(left<W*.032||left+len>W*.968||top<H*.032||bottom>H*.968)outcome.outside=true
   if(left+len>ix&&left<ix+icon&&top<iy+icon&&bottom>iy)outcome.collision=true
   if(id==='headline')outcome.weak=sz<Math.min(size*.61,130)
   else if(sz<Math.min(24,max*.65))outcome.small=true
   return '<text id="'+id+'" x="'+tx+'" y="'+(y+sz*.35)+'" xml:space="preserve" text-anchor="'+(center?'middle':'start')+'" fill="'+ink+'" font-family="'+face+'" font-weight="'+weight+'" font-size="'+sz+'" letter-spacing="'+sz*spacing+'">'+encode(t)+'</text>'
 }
 const title=line('headline',s.title,ty,size,700,font,geo?.035:.105)
 const sub=line('subtitle',s.sub,ty+gap,Math.min(size*.30,wide?76:47),500,faces[0],.16)
 const tag=line('label',s.tag,ty-gap,Math.min(size*.22,wide?51:34),600,'Arial,sans-serif',.15)
 const mark=s.logo?'<image x="'+ix+'" y="'+iy+'" width="'+icon+'" height="'+icon+'" preserveAspectRatio="xMidYMid meet" xlink:href="'+s.logo+'"/>':
 '<svg x="'+ix+'" y="'+iy+'" width="'+icon+'" height="'+icon+'" viewBox="0 0 300 300" overflow="hidden" fill="none" stroke="'+accent+'">'+motif(n,accent)+'</svg>'
 const frame=mid?'<rect x="28" y="28" width="'+(W-56)+'" height="'+(H-56)+'" stroke="'+accent+'" stroke-width="3" fill="none"/>':geo?'<path d="M'+pad+' 43H'+(W-pad)+'" stroke="'+accent+'" stroke-width="9"/>':''
 const start='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+s.w+'mm" height="'+s.h+'mm" viewBox="0 0 '+W+' '+H+'">'
 const body='<g id="paper"><rect width="'+W+'" height="'+H+'" fill="'+bg+'"/>'+frame+'</g><g id="symbol">'+mark+'</g><g id="type">'+title+sub+tag+'</g></svg>'
 const svg=start+body
 const width=Math.round(3072*W/Math.max(W,H)),height=Math.round(3072*H/Math.max(W,H))
 const screen=svg.replace(/width="[^"]+mm" height="[^"]+mm"/,'width="'+width+'" height="'+height+'"')
 return {...outcome,svg,src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(screen),width,height}
}
export function brand(s){
 const [bg,ink,accent]=s.colors
 return ['---','version: alpha','name: '+JSON.stringify(s.title),'colors:','  canvas: "'+bg+'"','  ink: "'+ink+'"','  primary: "'+accent+'"','typography:','  display:','    fontFamily: "'+fonts[s.font]+'"','    fontWeight: 700','---','','# '+s.title,'',kinds[s.kind][0]+' · '+s.w+' × '+s.h+' mm','',layouts[s.layout]+'。主标题使用'+fonts[s.font]+'，副标题用黑体。保留足够留白，避免重复标题或附加装饰。','','## 文案',s.sub,s.tag,'','## 设计说明',s.brief].join('\n')
}
export function parseBrand(text,s){
 const valid=/#[a-f0-9]{6}\b/ig
 const values=[...new Set(text.match(valid)||[])]
 if(values.length<2)throw Error('规范中至少需要两种 #RRGGBB 颜色')
 const find=names=>names.map(n=>text.match(new RegExp('^\\s*'+n+'\\s*:\\s*["\x27]?(#[a-f0-9]{6})\\b','im'))?.[1]).find(Boolean)
 const bg=find(['canvas','background','surface','base'])||values[0]
 const ink=find(['ink','foreground','text','on-surface'])||values.reduce((a,b)=>contrast(bg,a)>contrast(bg,b)?a:b)
 const accent=find(['primary','accent','brand'])||values.find(v=>v!==bg&&v!==ink)||ink
 const face=text.match(/fontFamily:\s*([^\n]+)/i)?.[1]||''
 return {...s,font:/宋体|Songti|SimSun|\bserif\b/i.test(face)&&!/sans-serif/i.test(face)?1:/黑体|sans/i.test(face)?0:s.font,colors:[bg,ink,accent]}
}
export function brief(s){
 return [kinds[s.kind][0]+'，成品尺寸 '+s.w+'×'+s.h+' mm，按原始宽高比构图。',s.brief,'只使用以下文字，保留原文与字序。',s.title&&'主标题「'+s.title+'」',s.sub&&'副标题「'+s.sub+'」',s.tag&&'标注「'+s.tag+'」','排版方向为'+layouts[s.layout]+'，标题用'+fonts[s.font]+'，底色、文字、点缀色依次为 '+s.colors.join('、')+'。',s.logo?'给原有标志留出空间，勿自行设计标志。':'','主次清晰，留足安全边距。避免模板式卡片、无关图标、紫蓝渐变及虚构信息。'].filter(Boolean).join('\n')
}
