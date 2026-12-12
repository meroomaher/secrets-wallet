const test=require('node:test'),assert=require('node:assert/strict'),v=require('../crypto'),fs=require('fs')
const password='fictional testing only'
test('authenticated encrypted snapshots, independent nonces and password replacement',async()=>{
const s=await v.create({name:'canary-private'},password),b=v.encode(s)
assert(!b.includes('canary-private'));assert(!b.equals(v.encode(s)))
assert.deepEqual((await v.decode(b,password)).data,s.data)
await assert.rejects(v.decode(b,password+'x'))
for(const i of [0,10,40,80,100,b.length-1]){const t=Buffer.from(b);t[i]^=1;await assert.rejects(v.decode(t,password))}
const changed=Buffer.concat([await v.wrap(s.key,password+'2'),b.subarray(80)])
await assert.rejects(v.decode(changed,password))
await v.verify(await v.decode(changed,password+'2'),password+'2')
})
test('atomic replacement and bounded reads',()=>{
const dir=fs.mkdtempSync(require('path').join(require('os').tmpdir(),'av-')),p=dir+'/test'
try{v.atomic(p,'before');assert.throws(()=>v.atomic(p,{}));assert.equal(v.read(p).toString(),'before');v.atomic(p,'after');assert.throws(()=>v.read(p,2));assert.deepEqual(fs.readdirSync(dir),['test'])}finally{fs.rmSync(dir,{recursive:true})}
})
