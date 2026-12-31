import {readFileSync,writeFileSync,mkdirSync,readdirSync,existsSync,renameSync} from 'node:fs'
import {createCipheriv,createDecipheriv,pbkdf2Sync,randomBytes} from 'node:crypto'
import {createInterface} from 'node:readline/promises'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
const root=fileURLToPath(new URL('.',import.meta.url))
const target=join(root,'public','scrapbook.bin')
const src=join(root,'private-source')
const assets=join(src,'assets')
const mode=process.argv[2]
const files={html:'index.html',js:'app.js',css:'style.css'}
const rl=createInterface({input:process.stdin,output:process.stdout})
function key(code,salt){return pbkdf2Sync(code,salt,230000,32,'sha256')}
function validName(n){if(!/^[a-z0-9_-]+\.(webp|mp3)$/i.test(n))throw Error('Unexpected asset name. Keep the original filenames.')}
async function run(){
 if(!['pack','unpack'].includes(mode))throw Error('Choose unpack or pack.')
 if(mode==='unpack'&&existsSync(src))throw Error('private-source already exists. Back it up and move it before unpacking again.')
 if(mode==='pack'&&!existsSync(src))throw Error('Run unpack before editing.')
 const code=await rl.question('Enter the four-digit code (visible locally): ')
 if(!/^\d{4}$/.test(code))throw Error('Expected four digits.')
 if(mode==='unpack'){
  const data=readFileSync(target)
  const dec=createDecipheriv('aes-256-gcm',key(code,data.subarray(0,16)),data.subarray(16,28))
  dec.setAuthTag(data.subarray(-16))
  let content
  try {content=JSON.parse(Buffer.concat([dec.update(data.subarray(28,-16)),dec.final()]).toString())}
  catch {throw Error('Check the code and the original scrapbook.bin file.')}
  Object.keys(content.assets).forEach(validName)
  mkdirSync(assets,{recursive:true})
  for(const [field,name] of Object.entries(files))writeFileSync(join(src,name),content[field])
  for(const [name,file] of Object.entries(content.assets))writeFileSync(join(assets,name),Buffer.from(file.bytes,'base64'))
  console.log('Editable pages and media saved to private-source/. Keep this folder private.')
 } else {
  if(await rl.question('Confirm the code for the new bundle: ')!==code)throw Error('Codes did not match.')
  const bundle={assets:{}}
  for(const [field,name] of Object.entries(files))bundle[field]=readFileSync(join(src,name),'utf8')
  for(const name of readdirSync(assets).filter(n=>!n.startsWith('.'))){
   validName(name)
   bundle.assets[name]={mime:name.endsWith('.mp3')?'audio/mpeg':'image/webp',bytes:readFileSync(join(assets,name)).toString('base64')}
  }
  if(Object.keys(bundle.assets).length!==20)throw Error('Expected the 19 photos and one song. Check the assets folder.')
  const salt=randomBytes(16),nonce=randomBytes(12)
  const enc=createCipheriv('aes-256-gcm',key(code,salt),nonce)
  const result=Buffer.concat([salt,nonce,enc.update(JSON.stringify(bundle),'utf8'),enc.final(),enc.getAuthTag()])
  writeFileSync(target+'.tmp',result)
  renameSync(target+'.tmp',target)
  console.log('Updated public/scrapbook.bin. Preview it before deploying.')
 }
}
try{await run()}catch(e){console.error(e.message);process.exitCode=1}finally{rl.close()}
