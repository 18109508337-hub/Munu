import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
const target=process.argv[2]||'http://127.0.0.1:8732/qianmu/'
const args=['--headless','--isolated','--no-usage-statistics','--chromeArg=--enable-unsafe-swiftshader']
if(process.env.CHROME) args.push('--executablePath='+process.env.CHROME)
const transport=new StdioClientTransport({command:process.execPath,args:[resolve(import.meta.dirname,'node_modules/chrome-devtools-mcp/out/Default/gen/src/bin/chrome-devtools-mcp.js'),...args],env:{...process.env,CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECK:'1'}})
const client=new Client({name:'qianmu-check',version:'3.0.0'})
let pageId;const call=async(name,args)=>{const result=await client.callTool({name,arguments:pageId?{...args,pageId}:args});const text=result.content.map(t=>t.text).join('');if(result.isError)throw Error(text);return text}
try{
 await client.connect(transport)
 const opened=await call('new_page',{url:target.split('#')[0]+'#studio'})
 console.log(opened);pageId=Number(opened.match(/(\d+): [^\n]*\[selected\]/)?.[1]);assert.ok(pageId)
 await call('wait_for',{text:['三案对比'],timeout:15000})
 for(const [width,height] of [[390,844],[1440,960]]){
  await call('resize_page',{width,height})
  const report=await call('evaluate_script',{function:`async ()=>{const image=document.querySelector('.qs-paper img');await image.decode();return {width:innerWidth,pass:document.documentElement.scrollWidth<=innerWidth && image.naturalWidth>0 && document.querySelectorAll('.tool-view').length===18,checks:document.querySelector('.qs-check').textContent}}`})
  console.log(report);assert.match(report,/"pass":\s*true/)
  if(process.env.QA_DIR)await call('take_screenshot',{filePath:resolve(process.env.QA_DIR,'qm-'+width+'.png'),fullPage:true})
 }
 const messages=await call('list_console_messages',{types:['error'],pageSize:10});console.log(messages);assert.match(messages,/no console messages/i)
}finally{await client.close()}
