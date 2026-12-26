export type Limits={maxkb:number;minwidth:number;minheight:number}
export type Photo={blob:Blob; width:number;height:number}
export type Row={file:File;before?:Photo;after?:Photo;name?:string;problem?:'format'|'animation'|'decode'|'size'|'width'|'height'|'both'|'encoder'|'cancelled'}
const header=async(b:Blob,n:number,len:number)=>new Uint8Array(await b.slice(n,n+len).arrayBuffer())
const text=(a:Uint8Array)=>String.fromCharCode(...a)
async function identify(b:Blob){
 const h=await header(b,0,12)
 if(h[0]===255&&h[1]===216&&h[2]===255){const tail=await header(b,b.size-2,2);return tail[0]===255&&tail[1]===217?'image/jpeg':''}
 const png=text(h.slice(0,8))==='\x89PNG\r\n\x1a\n'
 if(!png&&(text(h.slice(0,4))!=='RIFF'||text(h.slice(8))!=='WEBP'))return ''
 let n=png?8:12
 while(n+8<=b.size){const chunk=await header(b,n,9),len=new DataView(chunk.buffer).getUint32(png?0:4,!png),id=text(chunk.slice(png?4:0,png?8:4));
 if(id==='acTL'||id==='ANIM'||id==='ANMF'||(id==='VP8X'&&(chunk[8]&2)))return 'animated'
 n+=len+(png?12:8+len%2);if(n>b.size)return ''
 if(png&&id==='IEND')return 'image/png'
 }
 return png||n!==b.size?'':'image/webp'
}
export function archiveName(file:File,names:Set<string>){
 const safe=file.name.split(/[\\/]/).pop()!.normalize('NFC').replace(/[\x00-\x1f<>:"|?*\u202a-\u202e]/g,'_').replace(/^\.+/,'').replace(/[. ]+$/,'').replace(/^(con|prn|aux|nul|com\d|lpt\d)\./i,'_$&')||'image';const dot=safe.lastIndexOf('.'),ext=dot<0?'':safe.slice(dot),stem=dot<0?safe:safe.slice(0,dot);let name=safe,i=1;while(names.has(name.toLowerCase()))name=`${stem} (${++i})${ext}`;names.add(name.toLowerCase());return name
}
export async function compress(file:File,{maxkb,minwidth,minheight}:Limits,signal:AbortSignal,progress:(attempt:number,total:number)=>void):Promise<Row>{
 let bitmap:ImageBitmap|undefined,before:Photo|undefined,canvas:HTMLCanvasElement|undefined
 try{
 const type=await identify(file);if(type==='animated')return {file,problem:'animation'}
 const expected=/\.jpe?g$/i.test(file.name)?'image/jpeg':/\.png$/i.test(file.name)?'image/png':/\.webp$/i.test(file.name)?'image/webp':''
 if(!type||type!==expected||(file.type&&file.type!==type))return {file,problem:'format'}
 bitmap=await createImageBitmap(file,{imageOrientation:'from-image'});const {width,height}=bitmap;before={blob:file,width,height}
 if(width<minwidth||height<minheight)return {file,before,problem:width<minwidth?height<minheight?'both':'width':'height'}
 const cap=maxkb*1000;if(file.size<=cap)return {file,before,after:before}
 const ratio=Math.max(minwidth/width,minheight/height),seen=new Set<string>(),jobs:number[][]=[]
 for(let i=0;i<=3;i++){
 const scale=i===3?ratio:1-(1-ratio)*i/3,w=Math.ceil(width*scale),h=Math.ceil(height*scale),key=`${w}/${h}`
 if(seen.has(key))continue;seen.add(key)
 for(const q of type==='image/png'?[1]:[.9,.75,.6])jobs.push([w,h,q])
 }
 canvas=document.createElement('canvas');let failed=false
 for(const [i,[w,h,q]] of jobs.entries()){
 signal.throwIfAborted();progress(i,jobs.length)
 if(!i||canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d')!;ctx.imageSmoothingQuality='high';ctx.drawImage(bitmap,0,0,w,h)}
 const blob=await new Promise<Blob|null>(resolve=>canvas!.toBlob(resolve,type,q))
 if(!blob||blob.type!==type||await identify(blob)!==type){failed=true;continue}
 if(blob.size>cap)continue
 const check=await createImageBitmap(blob);const after={blob,width:check.width,height:check.height};check.close()
 if(after.width>=minwidth&&after.height>=minheight)return {file,before,after}
 }
 return {file,before,problem:failed?'encoder':'size'}
 }catch{return {file,before,problem:signal.aborted?'cancelled':before?'encoder':'decode'}}finally{bitmap?.close();if(canvas)canvas.width=canvas.height=0}
}
export function split(rows:Row[]){const packs:Row[][]=[];let size=0;for(const row of rows){if(!row.after)continue;if(!packs.length||size+row.after.blob.size>64000000){packs.push([]);size=0}packs[packs.length-1].push(row);size+=row.after.blob.size}return packs}

export async function processBatch(files: File[], limits: Limits, signal: AbortSignal, report: (rows: Row[], fraction: number, seconds?: number)=>void){
 const rows:Row[]=[], names=new Set<string>(), start=performance.now()
 function tick(part=0){
  const done=rows.length
  report([...rows],(done+part)/files.length,done?Math.ceil((performance.now()-start)/done*(files.length-done-part)/1000):undefined)
 }
 for(const file of files){
  signal.throwIfAborted()
  const row=await compress(file,limits,signal,(i,n)=>tick(i/n))
  signal.throwIfAborted()
  if(row.after)row.name=archiveName(file,names)
  rows.push(row);tick()
  await new Promise(resolve=>setTimeout(resolve,0))
 }
 signal.throwIfAborted()
 return rows
}
export async function pack(rows:Row[],signal:AbortSignal,progress:(percent:number)=>void){
 const {default:Zip}=await import('jszip').catch(()=>{throw new Error('zip-load')})
 const zip=new Zip()
 for(const {after,name} of rows){
  signal.throwIfAborted()
  if(after&&name)zip.file(name,await after.blob.arrayBuffer(),{createFolders:false})
 }
 const blob=await zip.generateAsync({type:'blob',compression:'STORE'},({percent})=>{if(!signal.aborted)progress(percent)})
 signal.throwIfAborted()
 return blob
}
