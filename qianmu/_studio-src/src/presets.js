// UI UX Pro Max colors.csv. Indexes correspond to upstream "No".
export const industries=[["教育校园","#EEF2FF","#1E1B4B","#4F46E5",9],
["公共服务","#F8FAFC","#020617","#0F172A",13],
["摄影工作室","#000000","#FAFAFA","#18181B",53],
["餐饮","#FEF2F2","#450A0A","#DC2626",34],
["烘焙咖啡","#FEF3C7","#78350F","#92400E",63],
["美业","#FDF2F8","#831843","#EC4899",32],
["建筑","#F8FAFC","#334155","#64748B",51],
["地产","#F0FDFA","#134E4A","#0F766E",36],
["花艺","#F0FDF4","#14532D","#15803D",62],
["母婴","#FDF2F8","#9D174D","#F472B6",56],
["运动","#1F2937","#F8FAFC","#F97316",35],
["零售","#ECFDF5","#064E3B","#059669",3],
["珠宝","#FAFAF9","#0C0A09","#1C1917",33],
["医疗","#F0FDFA","#134E4A","#0891B2",58],
["宠物","#FFF7ED","#9A3412","#F97316",23],
["科技","#F8FAFC","#1E293B","#2563EB",1],
["音乐","#0F0F23","#F8FAFC","#1E1B4B",45],
["文旅","#F0F9FF","#0C4A6E","#0EA5E9",37],
["家居","#FFFFFF","#171717","#171717",84],
["汽车","#F8FAFC","#0F172A","#1E293B",52],
["会展","#FAF5FF","#4C1D95","#7C3AED",70],
["能源","#ECFDF5","#064E3B","#059669",90],
["生鲜农业","#F0FDF4","#14532D","#15803D",50],
["艺术展馆","#FAFAFA","#09090B","#18181B",76]]
// VoltAgent DESIGN.md analyses. canvas, ink, primary
export const references=[["Apple","#ffffff","#1d1d1f","#0066cc"],
["Vercel","#ffffff","#171717","#171717"],
["Supabase","#ffffff","#171717","#3ecf8e"],
["Stripe","#ffffff","#0d253d","#533afd"],
["Linear","#010102","#f7f8f8","#5e6ad2"],
["Notion","#ffffff","#1a1a1a","#5645d4"]]
const keywords=['学校|校园|教育|家长|班级|幼儿园','政务|党建|社区|公益','摄影|影像','餐|饭|烧烤|火锅|美食|小吃|面馆','蛋糕|咖啡|面包|烘焙','美容|美发|美甲|养生','建筑|工程|建设','地产|置业','花艺|花店|鲜花','母婴|托育','健身|运动|体育','商店|商城|超市|便利','珠宝|黄金|饰品','医院|医疗|诊所|健康','宠物','科技|数码|智能|软件','音乐|琴行','旅游|文旅|旅行|民宿','家居|室内|装饰|家具','汽车|汽修','展会|会展|大会','能源|光伏','农业|生鲜|果蔬','艺术|画廊|展馆']
export function recommend(s){
 const text=s.title+' '+s.brief
 const i=keywords.findIndex(k=>new RegExp(k).test(text))
 if(i<0&&/茶|中式|山水/.test(text))return {font:1,layout:0,colors:['#123F38','#FFF4D9','#D5AF73'],reason:'茶饮与中式风格 · 松烟配宋体，保留山水留白'}
 const row=industries[i<0?[3,0,20,0,11][s.kind]:i]
 const classic=[4,5,8,12,17,23].includes(i)
 const layout=classic?0:s.kind===3||s.kind===4?2:1
 return {font:+classic,layout,colors:row.slice(1,4),reason:row[0]+'配色 · '+(classic?'宋体与曲线突出人文感':layout===2?'轴线对称，聚焦标题':'黑体分栏，突出主体信息')}
}
export function addPackage(zip,s,md){
 const dir=zip.folder('design-systems/qianmu-brand')
 dir.file('DESIGN.md',md)
 dir.file('tokens.css',':root {\n  --color-canvas: '+s.colors[0]+';\n  --color-ink: '+s.colors[1]+';\n  --color-primary: '+s.colors[2]+';\n}\n')
 dir.file('manifest.json',JSON.stringify({schemaVersion:'od-design-system-project/v1',id:'qianmu-brand',name:s.title.trim()||'Qianmu',category:'Brand',description:'Custom signage and print palette created in Qianmu Studio.',source:{type:'local',origin:'Qianmu Studio'},files:{design:'DESIGN.md',tokens:'tokens.css'}},null,2))
}
