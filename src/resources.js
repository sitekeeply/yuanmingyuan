// Keep the self-contained assets out of the executable script. The browser
// can discard each base64 text node as soon as we have its decoded bytes.
export function resources(){
  const files={},reliefs={}
  for (const node of document.querySelectorAll('script[data-asset]')) {
    const {asset,kind}=node.dataset
    const group=kind==='webp'?files:reliefs
    group[asset]=node
  }
  return {files,reliefs}
}
export function take(group,key) {
  const node=group[key]
  const src=node.textContent
  node.remove()
  delete group[key]
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(src)
  const raw=atob(src)
  const bytes=new Uint8Array(raw.length)
  for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i)
  return bytes
}
export async function picture(group,key) {
  const file=new Blob([take(group,key)],{type:'image/webp'})
  if(typeof createImageBitmap==='function'){
    try{return await createImageBitmap(file,{premultiplyAlpha:'none'})}catch{/* Older WebKit decoders */}
  }
  const url=URL.createObjectURL(file)
  try{
    const image=new Image()
    image.src=url
    await image.decode()
    return image
  } finally {
    URL.revokeObjectURL(url)
  }
}
