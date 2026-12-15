// Lossless transform before gzip. The sculptor delivers integer positions,
// two independent shading bytes, and oriented triangle triples. Group like
// bytes, then reference edges already present in the last 28 triangles.
// Both the original vertex order and the starting corner of every triangle
// survive the round trip. The browser never needs a second mesh library.
const catalog = n=>n<65536 ? Uint16Array : Uint32Array
const zig = d=>(d<<1)^(d>>31)
const unzig = v=>(v>>>1)^-(v&1)

export function foldRelief(source) {
 const [n,count]=new Uint32Array(source.buffer,source.byteOffset,2)
 if(!n)return source
 const Index=catalog(n),offset=32+8*n
 const point=new Uint16Array(source.buffer,source.byteOffset+32,n*4)
 const tri=new Index(source.buffer,source.byteOffset+offset,count*3)
 const head=new Uint8Array(offset+count)
 head.set(source.subarray(0,32))
 for(let c=0;c<4;c++){
   let previous=0
   for(let i=0;i<n;i++){
     const v=point[4*i+c]
     const d=c===3?v:zig(((v-previous)<<16)>>16)
     head[32+2*n*c+i]=d
     head[32+2*n*c+i+n]=d>>>8
     previous=v
   }
 }
 const seen=new Uint8Array(n)
 const refs=new Uint8Array(tri.length),big=new Uint8Array(tri.length*5)
 let next=0,last=0,latest=0,p=0,q=0
 for(let i=0;i<tri.length;i+=3){
    let corner=-1
    search:for(let j=i-3;j>=0&&j>=i-84;j-=3){
       for(let k=0;k<3;k++){
          const a=tri[j+k],b=tri[j+(k+2)%3]
          for(let u=0;u<3;u++)if(a===tri[i+u]&&b===tri[i+(u+1)%3]){
             head[offset+i/3]=1+(i-j-3)*3+u*3+k
             corner=(u+2)%3
             break search
          }
       }
    }
    for(let c=0;c<3;c++){
       if(corner!==-1&&c!==corner)continue
       const val=tri[i+c]
       let code=val===next?1:0
       if(!code)for(let j=i-1;j>=0&&j>=i-42;j--)if(tri[j]===val){code=1+i-j;break}
       if(!code){
          let mode=0,diff=zig(val-next)
          for(let k=1;k<=3;k++){
             const at=k===1?last:k===2?latest:i>=3?tri[i+c-3]:0
             const d=zig(val-at)
             if(d<diff){diff=d;mode=k}
          }
          if(diff<49)code=44+4*diff+mode
          else{
            code=240+mode
            while(diff>=128){big[q++]=128+(diff&127);diff>>>=7}
            big[q++]=diff
          }
       }
       refs[p++]=code
       last=val
       if(!seen[val]){
          seen[val]=1
          latest=val+1
          while(seen[next])next++
       }
    }
 }
 const data=new Uint8Array(head.length+p+q)
 data.set(head)
 data.set(refs.subarray(0,p),head.length)
 data.set(big.subarray(0,q),head.length+p)
 return data
}

export function unfoldRelief(buffer) {
 const [n,count]=new Uint32Array(buffer,0,2)
 if(!n)return buffer
 const src=new Uint8Array(buffer),offset=32+8*n
 const Index=catalog(n)
 const result=new ArrayBuffer(offset+count*3*Index.BYTES_PER_ELEMENT)
 new Uint8Array(result,0,32).set(src.subarray(0,32))
 const tri=new Index(result,offset),point=new Uint16Array(result,32,4*n)
 for(let c=0;c<4;c++){
   let v=0
   for(let i=0;i<n;i++){
     const at=32+c*2*n+i
     const d=src[at]|src[at+n]<<8
     v=c===3?d:v+unzig(d)
     point[4*i+c]=v
   }
 }
 let p=offset+count,q=p
 for(let i=offset;i<p;i++)q+=src[i]?1:3
 let next=0,last=0,latest=0
 const seen=new Uint8Array(n)
 for(let i=0;i<tri.length;i+=3){
    let corner=-1
    const edge=src[offset+i/3]-1
    if(edge>=0){
       const j=i-3*(1+Math.floor(edge/9)),u=Math.floor(edge/3)%3,k=edge%3
       tri[i+u]=tri[j+k]
       tri[i+(u+1)%3]=tri[j+(k+2)%3]
       corner=(u+2)%3
    }
    for(let c=0;c<3;c++){
       if(corner!==-1&&corner!==c)continue
       let code=src[p++],v
       if(code===1)v=next
       else if(code<44)v=tri[i+1-code]
       else{
          const m=code&3
          let diff=(code-44)>>2
          if(code>=240){
             let shift=0,b
             diff=0
             do{b=src[q++];diff|=(b&127)<<shift;shift+=7}while(b>=128)
          }
          const base=m===0?next:m===1?last:m===2?latest:i>=3?tri[i+c-3]:0
          v=base+unzig(diff)
       }
       tri[i+c]=last=v
       if(!seen[v]){
          seen[v]=1
          latest=v+1
          while(seen[next])next++
       }
    }
 }
 if(q!==src.length)throw Error('Bad relief payload')
 return result
}
