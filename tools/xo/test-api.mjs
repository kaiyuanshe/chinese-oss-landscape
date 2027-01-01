import assert from 'node:assert/strict'
import ask from './netlify/functions/ask.mjs'
delete process.env.DIFY_API_KEY
delete process.env.XO_MODEL
const origin='https://example.org'
const req=(question,originValue=origin)=>new Request(origin+'/api/xo',{method:'POST',headers:{origin:originValue,'content-type':'application/json'},body:JSON.stringify({question,locale:'zh-CN'})})
assert.equal((await ask(req('TiDB'))).status,503)
process.env.DIFY_API_KEY='test'
assert.equal((await ask(req('TiDB','https://example.net'))).status,403)
assert.equal((await ask(req('a'.repeat(181)))).status,400)
globalThis.fetch=async(url,{body})=>{
 assert.equal(url,'https://api.dify.ai/v1/chat-messages')
 assert.match(JSON.parse(body).query,/ABACUS.*第一性原理/)
 return Response.json({answer:'mock'})
}
assert.equal((await (await ask(req('ABACUS 是什么'))).json()).answer,'mock')
console.log('mock API checks passed')
