// Small offline diffuse lighting bake, zero external dependencies.
// Screened daylight arriving through the three principal apertures of the
// hall. We keep the contributions separate so time of day can alter them.
#include <algorithm>
#include <cmath>
#include <array>
#include <vector>
#include <atomic>
#include <thread>
#include <cstdint>
#include <cstdio>
#include <iostream>
using namespace std;
struct V {
 float x,y,z;
 V operator+(V b) const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b) const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(float b) const{return {x*b,y*b,z*b};}
 float l2() const{return x*x+y*y+z*z;}
 float extent() const{return max({abs(x),abs(y),abs(z)});}
};
constexpr int NX=256,NY=48,F=3;
constexpr int X=NX*F,Y=NY*F;
int NZ=96,Z=NZ*F;
float dx=32.6f/NX,dy=6.1f/NY,dz=12.12f/NZ;
float windowExtent=16.15f,width=2.37f,wall=6.048f,head=5.44f,sill=1.063f;
float windowHeight=4.18f;
vector<unsigned char> vox(X*Y*Z);
using Sample=array<float,4>;
vector<Sample> field(NX*NY*NZ);
V voxel(V a){return {X*.5f+a.x*F/dx,a.y*F/dy,Z*.5f+a.z*F/dz};}
int at(V v){return int(v.x)+X*(int(v.y)+Y*int(v.z));}
void put(V a){
 if(a.x>=0&&a.x<X&&a.z>=0&&a.z<Z&&a.y>=0&&a.y<Y)vox[at(a)]=1;
}
void raster(V a,V b,V c){
  int steps=int(1.91f*max((b-a).extent(),(c-a).extent())+1);
  int n=int((b-c).extent()*2.23f+1);
  for(int i=0;i<=steps;i++){
    float f=float(i)/steps;
    V p=a*(1-f)+b*f,q=(c-b)*f;
    int m=int(n*f)+1;
    for(int j=0;j<=m;j++)put(p+q*(float(j)/m));
  }
}
float transmission(V a,V b){
  V delta=b-a;
  int n=int(delta.extent()*1.064f)+1;
  V dir=delta*(1.f/n);
  for(int i=1;i<n;i++){
    a=a+dir;
    if(vox[at(a)])return 0;
  }
  return 1;
}
// Cosine-weighted solid angle divided by a reference irradiance.
// Sample the band around the receiving point more densely on grazing paths.
float seen(V p, V a, V size, int grid, float normalise){
 V at=voxel(p);
 double sum=0,area=0;
 float gap=abs(p.z-a.z);
 float cone=max(gap,.3f);
 float lo=max(p.x-2.65f*cone,a.x),hi=min(p.x+2.65f*cone,a.x+size.x);
 if(hi<=lo){lo=a.x;hi=a.x+size.x;}
 for(int i=0;i<grid;i++){
   for(int j=0;j<grid;j++){
    float u=(i+.139f+.722f*fmodf(j*.618034f,1))/grid;
    float v=(j+.139f+.722f*fmodf(i*.754877f,1))/grid;
    V b{lo+u*(hi-lo),a.y+v*size.y,a.z};
    V r=b-p;
    float d2=r.l2()+.067f;
    float weight=gap/(d2*sqrt(d2));
    area+=weight;
    if(size.x>20&&b.z>0&&abs(b.x)<width+.044f)continue;
    sum+=weight*transmission(at,voxel(b));
   }
 }
 // Visibility at a door multiplied by the angular area subtended by it.
 return float(sum*((hi-lo)*size.y/(grid*grid)))/normalise;
}
void probe(int k){
 int x=k%NX,y=k/NX%NY,z=k/(NX*NY);
 V p{dx*(x+.5f-NX*.5f),dy*(y+.5f),dz*(z+.5f-NZ*.5f)};
 if(vox[at(voxel(p))])return;
 float front=seen(p,{-width,.2f,wall},{2*width,head-.2f,0},7,.531f);
 float side=seen(p,{-windowExtent,sill,wall},{2*windowExtent,windowHeight,0},8,1.7f);
 float back=seen(p,{-windowExtent,sill,-wall},{2*windowExtent,windowHeight,0},8,1.7f);
 field[k]={front,side,back,1};
}
void blur(int ax){
 vector<Sample> t(field.size());
 int n=1,lim=NX;
 if(ax==1){n=NX;lim=NY;}
 if(ax==2){n=NX*NY;lim=NZ;}
 for(int i=0;i<(int)field.size();i++){
  int x=i/n%lim;
  auto a=field[x?i-n:i],b=field[i],c=field[x+1<lim?i+n:i];
  for(int j=0;j<4;j++)t[i][j]=.24f*(a[j]+c[j])+.52f*b[j];
 }
 swap(field,t);
}
int main(int argc,char** argv){
 if(argc>3){
    bool upper=atoi(argv[3])==2;
    NZ=64; Z=NZ*F;
    dx=(upper?23.648f:25.698f)/NX;
    dy=(upper?6.33f:5.499f)/NY;
    dz=(upper?7.866f:9.098f)/NZ;
    wall=dz*NZ*.5f-.012f; windowExtent=dx*NX*.5f-.15f;
    width=upper?2.341f:2.546f; head=upper?5.86f:3.35f;
    sill=.968f; windowHeight=head-sill-.096f;
    field.resize(NX*NY*NZ);
 }
 FILE* f=fopen(argv[1],"rb");
 if(!f)return 2;
 V t[3];
 while(fread(t,sizeof(V),3,f)==3)raster(voxel(t[0]),voxel(t[1]),voxel(t[2]));
 fclose(f);
 cerr<<count(vox.begin(),vox.end(),1)<<" occupied voxels"<<endl;
 atomic<int> next(0);
 vector<thread> workers;
 for(int j=0;j<min(7u,max(1u,thread::hardware_concurrency()));j++)workers.emplace_back([&](){
   for(;;){
     int i=next.fetch_add(64);
     if(i>=(int)field.size())return;
     for(int l=i;l<i+64;l++)probe(l);
   }
 });
 for(auto& w:workers)w.join();
 for(int j=0;j<2;j++)for(int a=0;a<3;a++)blur(a);
 vector<uint8_t> out(field.size()*4);
 for(size_t i=0;i<field.size();i++){
   Sample a=field[i];
   for(int j=0;j<3;j++){
     float v=a[j]/max(.13f,a[3]);
     out[4*i+j]=round(clamp(sqrt(v/(v+1)),0.f,1.f)*255);
   }
   out[4*i+3]=round(a[3]*255);
 }
 f=fopen(argv[2],"wb");
 uint32_t info[]={0,NX,NY,uint32_t(NZ)};
 fwrite(info,sizeof(info),1,f);
 fwrite(out.data(),1,out.size(),f);
 fclose(f);
}
