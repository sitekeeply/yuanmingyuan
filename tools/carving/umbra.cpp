// Local, diffuse visibility on floors, aprons and thresholds. For every
// direction, orthographically project the occluders to a level surface,
// then integrate only the nearest hit. This inverts the ray/triangle loop
// and keeps the depth queries coherent on a 5 metre patch of paving.
#include "geometry.hpp"
#include <cmath>
#include <chrono>

struct Face{V p[3];};
struct Tile{
 int x,z,slot,tier;
 float y;
 vector<int> near;
 vector<byte8> map;
};
static vector<Face> models;
static vector<Tile> tiles;
constexpr float width=5.f,reach=2.641f;
constexpr int grid=512;
static int gridRows[grid*grid][3];
struct Cut {
 V p[8];
 int n=0;
};
static inline void clip(Cut& poly, float y, bool lower) {
 Cut q;
 V a=poly.p[poly.n-1];
 bool m=lower?a.y>=y:a.y<=y;
 for(int i=0;i<poly.n;++i){
   V b=poly.p[i];bool inside=lower?b.y>=y:b.y<=y;
   if(m!=inside)q.p[q.n++]=a+(b-a)*((y-a.y)/(b.y-a.y));
   if(inside)q.p[q.n++]=b;
   a=b;m=inside;
 }
 poly=q;
}
static inline void draw(float *buffer,int N,V a,V b,V c) {
 // Coordinates in pixel centres, y = distance to first occluder.
 if(a.z>b.z)swap(a,b);
 if(b.z>c.z)swap(b,c);
 if(a.z>b.z)swap(a,b);
 if(c.z<0||a.z>N-1||c.z-a.z<1.e-5f)return;
 if((a.x<0&&b.x<0&&c.x<0)||(a.x>N-1&&b.x>N-1&&c.x>N-1))return;
 V longEdge=(c-a)*(1.f/(c.z-a.z));
 const int start=max(0,(int)ceilf(a.z)),middle=(int)ceilf(b.z),end=min(N,(int)ceilf(c.z));
 for(int term=0;term<2;++term){
    V p=term?b:a,q=term?c:b;
    int i=term?max(start,middle):start,k=term?end:min(end,middle);
    if(i>=k)continue;
    V slope=(q-p)*(1.f/(q.z-p.z));
    for(;i<k;i++){
      V u=a+longEdge*(i-a.z),v=p+slope*(i-p.z);
      if(u.x>v.x)swap(u,v);
      int l=max(0,(int)ceilf(u.x)),r=min(N,(int)ceilf(v.x));
      if(r<=l)continue;
      float dy=(v.y-u.y)/(v.x-u.x),y=u.y+(l-u.x)*dy;
      float* row=buffer+N*i;
      for(int j=l;j<r;++j){
        row[j]=min(row[j],y);
        y+=dy;
      }
    }
 }
}
static void cast(Tile& tile,int budget){
 const int N=32<<tile.tier;
 const float scale=(N-4)/width;
 // Work in metres relative to the floor. Remove horizontal floor finishes
 // from the visibility test, but retain the legs of the furniture.
 vector<Face> shapes;
 const V offset={tile.x*width,tile.y+.057f,tile.z*width};
 const float apron=.42f+reach;
 for(auto idx:tile.near){
   Cut q;
   q.n=3;
   for(int v=0;v<3;v++)q.p[v]=models[idx].p[v]-offset;
   V lo=low(q.p[0],low(q.p[1],q.p[2])),hi=high(q.p[0],high(q.p[1],q.p[2]));
   if(hi.y<=.003f||lo.y>reach||hi.x<-apron||hi.z<-apron||lo.x>width+apron||lo.z>width+apron)continue;
   if(hi.y<.074f&&hi.y-lo.y<.006f)continue;
   if(lo.y<.003f)clip(q,.003f,true);
   if(q.n>2&&hi.y>reach)clip(q,reach,false);
   for(int i=2;i<q.n;i++)shapes.push_back({{q.p[0],q.p[i-1],q.p[i]}});
 }
 if(shapes.empty())return;
 const int count=max(12,budget*(tile.tier>1?2:1));
 const int size=N*N;
 vector<float> samples(size,0),z(size);
 for(int j=0;j<count;++j){
    fill(z.begin(),z.end(),reach);
    // Fibonacci sequence, cosine-weighted emitter. Scramble the subpixel
    // phase independently to preserve thin chair legs and open balusters.
    const float u=(j+.5f)/count,y=sqrtf(1.f-u),a=j*2.39996323f;
    const float dx=cosf(a)*sqrtf(u)/y,dz=sinf(a)*sqrtf(u)/y;
    float tx=1.5f+((j*0x3bfefa37u)*(1.f/4294967296.f)-.5f)*.962f;
    float tz=1.5f+((j*0xb7d36039u)*(1.f/4294967296.f)-.5f)*.962f;
    const float inv=1.f/y;
    for(const Face& shape:shapes){
      V m[3];
      for(int k=0;k<3;k++){
        const V v=shape.p[k];
        m[k]={(v.x-v.y*dx)*scale+tx,v.y*inv,(v.z-v.y*dz)*scale+tz};
      }
      if(m[0].y<reach||m[1].y<reach||m[2].y<reach)
        draw(z.data(),N,m[0],m[1],m[2]);
    }
    for(int k=0;k<size;k++){
      float a=clamp1(z[k]/reach);
      float b=1-a;
      samples[k]+=b*b/(1+.427f*a);
    }
 }
 tile.map.resize(size);
 int lit=0;
 // A small bilateral tent retains abrupt changes either side of a sill.
 for(int i=0;i<N;++i)for(int k=0;k<N;k++){
    int j=i*N+k;
    float sum=samples[j]*2.65f,w=2.65f;
    for(int r=max(0,i-1);r<=min(N-1,i+1);++r)
    for(int c=max(0,k-1);c<=min(N-1,k+1);++c){
       if(r==i&&c==k)continue;
       float v=samples[r*N+c];
       float d=(v-samples[j])*(11.f/count);
       float a=(r==i||c==k?.863f:.484f)/(1.f+d*d);
       sum+=v*a;w+=a;
    }
    float value=clamp1(sum/(count*w));
    int color=roundf(61.f*value);
    if(color>1)lit++;
    tile.map[j]=(byte8)min(255,4*color);
 }
 if(lit<3)tile.map.clear();
}

int main(int argc,char** argv){
 if(argc<4)return 2;
 ifstream in(argv[1],ios::binary);
 int count;
 in.read((char*)&count,4);
 tiles.resize(count);
 for(int i=0;i<count;++i){
    auto& t=tiles[i];
    in.read((char*)&t.x,20);
    if(t.x<0||t.z<0||t.x>=grid||t.z>=grid||t.slot>=3||t.tier>3)return 1;
    gridRows[t.x+grid*t.z][t.slot]=i+1;
 }
 Face f;
 while(in.read((char*)&f,sizeof(f))){
   V lo=low(f.p[0],low(f.p[1],f.p[2])),hi=high(f.p[0],high(f.p[1],f.p[2]));
   if(hi.y<.486f||lo.y>34.f)continue;
   bool used=false;
   constexpr float b=reach+.422f;
   for(int z=max(0,(int)floorf((lo.z-b)/width));z<=min(grid-1,(int)floorf((hi.z+b)/width));++z)
   for(int x=max(0,(int)floorf((lo.x-b)/width));x<=min(grid-1,(int)floorf((hi.x+b)/width));++x)
   for(auto k:gridRows[x+z*grid]){
      if(k==0)break;
      auto& t=tiles[k-1];
      if(lo.y>t.y+reach+.07f||hi.y<t.y+.058f)continue;
      if(hi.y-t.y<.131f&&hi.y-lo.y<.006f)continue;
      t.near.push_back((int)models.size());used=true;
   }
   if(used)models.push_back(f);
 }
 cout<<tiles.size()<<" projection patches, "<<models.size()<<" triangles"<<endl;
 vector<int> order(count);iota(order.begin(),order.end(),0);
 sort(order.begin(),order.end(),[](int a,int b){return tiles[a].near.size()>tiles[b].near.size();});
 atomic<int> next(0);
 auto start=chrono::steady_clock::now();
 vector<thread> pool;
 int rays=atoi(argv[3]);
 for(int j=0;j<min(9,max(2,(int)thread::hardware_concurrency()-1));j++)
 pool.emplace_back([&]{
   while(true){
     int i=next.fetch_add(1);
     if(i>=count)break;
     if((i%5000==0&&i>0)||i==100)cout<<i<<" of "<<count<<", "<<chrono::duration<double>(chrono::steady_clock::now()-start).count()<<" s"<<endl;
     cast(tiles[order[i]],rays);
   }
 });
 for(auto& t:pool)t.join();
 ofstream out(argv[2],ios::binary);
 int saved=0;
 for(auto& t:tiles){
    int size=t.map.size();
    out.write((char*)&size,4);
    if(size){out.write((char*)t.map.data(),size);saved++;}
 }
 cout<<"Saved "<<saved<<" in "<<chrono::duration<double>(chrono::steady_clock::now()-start).count()<<" s"<<endl;
}
