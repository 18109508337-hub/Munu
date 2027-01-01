import {build} from 'esbuild'
import fs from 'node:fs'
const outdir='../studio'
const ref='4c1952cc331503abf366deb89df63eaca81f74d3'
const hasFiles=['jsx','css'].every(ext=>fs.existsSync('src/TiltedCard.'+ext))
if(!hasFiles){
 const res=await fetch('https://raw.githubusercontent.com/DavidHDev/react-bits/'+ref+'/public/r/TiltedCard-JS-CSS.json')
 if(!res.ok)throw Error('Could not load React Bits at '+ref)
 const item=await res.json()
 for(const f of item.files)if(/^TiltedCard\.(jsx|css)$/.test(f.path))fs.writeFileSync('src/'+f.path,f.content)
}
const out=await build({entryPoints:['src/workbench.jsx'],bundle:true,splitting:true,format:'esm',jsx:'automatic',target:'es2020',outdir,metafile:true,minify:true,legalComments:'eof',define:{'process.env.NODE_ENV':'"production"'}})
const deps=[...new Set(Object.keys(out.metafile.inputs).filter(p=>p.startsWith('node_modules/')).map(p=>p.split('/').slice(0,p.startsWith('node_modules/@')?3:2).join('/')))]
const licenses=['React-Bits','VoltAgent','Fiber','UI-UX'].map(pkg=>pkg+'\n'+fs.readFileSync('src/'+pkg+'-LICENSE.txt','utf8'))
for(const dir of deps){
 const pkg=JSON.parse(fs.readFileSync(dir+'/package.json'))
 const file=fs.readdirSync(dir).find(f=>/^licen[sc]e(\.txt|\.md)?$/i.test(f))
 console.log(pkg.name,pkg.version,pkg.license,file||'NO FILE')
 if(file)licenses.push(pkg.name+' '+pkg.version+'\n'+fs.readFileSync(dir+'/'+file,'utf8'))
}
fs.writeFileSync(outdir+'/NOTICE.txt',licenses.join('\n\n----------------\n\n'))

