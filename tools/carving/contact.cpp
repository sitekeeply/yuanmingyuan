// Work in millimetres. The same ray/triangle tolerances then cover
// the last strands of a brush and the several-metre base of a cabinet.
#include "geometry.hpp"
static vector<V> p,n;
static float reach;
static bool onSurface;
static int rays;
static vector<V> normals;
static float integrate(V origin,V normal,int key){
    const auto N=unit(normal);
    const auto Y=abs(N.x)>.9f?V{0,0,1}:V{1,0,0};
    const auto X=unit(cross(N,Y)),Z=cross(X,N);
    float angle=(key*0x9e3779b9u)*(6.28318531f/4294967296.f);
    float C=cosf(angle),S=sinf(angle);
    const auto U=X*C+Z*S,W=X*S-Z*C;
    V source=origin+N*.144f;
    float dark=0,weight=0;
    for(const auto& d:normals){
        const V r=U*d.x+W*d.z+N*d.y;
        float l=reach;
        int hit=trace(source,r,l);
        if(onSurface&&r.y<0&&source.y>=-.05f){
          float t=-source.y/r.y;
          if(t<l){l=max(.11f,t);hit=0;}
        }
        // A broad source overhead and a little to the front illuminates
        // the work surface, with softer illumination from the other sides.
        float directional=max(.0f,.74f*r.y+.613f*r.z-.173f*r.x);
        float w=.421f+directional*directional;
        if(hit>=0){
          float fade=1.f-l/reach;
          dark+=w*fade*fade/(1.f+1.08f*l/reach);
        }
        weight+=w;
    }
    float open=clamp1(1.f-dark/weight);
    return .215f+.785f*powf(open,1.34f);
}
int main(int argc,char** argv){
 if(argc!=4)return 1;
 ifstream in(argv[1],ios::binary);ofstream out(argv[2],ios::binary);
 int nv,nt,f,maps;
 auto get=[&](auto& val){in.read((char*)&val,sizeof(val));};
 get(nv);get(nt);get(f);get(reach);get(maps);
 onSurface=f;
 p.resize(nv);n.resize(nv);
 for(auto& v:p){get(v);v=v*1000.f;}
 for(auto& v:n)get(v);
 for(int i=0;i<nt;i++){
   int a,b,c;get(a);get(b);get(c);
   faces.push_back({p[a],p[b],p[c],{},0});
 }
 prepare();
 const int size=512;
 for(int j=0;j<maps;j++){
   float w,d,y,x,z,a;
   get(w);get(d);get(y);get(x);get(z);get(a);
   for(int r=0;r<size;r++)for(int col=0;col<size;col++){
     float u=((col+.5f)/size-.5f)*w,v=((r+.5f)/size-.5f)*d;
     p.push_back(V{x+u*cosf(a)+v*sinf(a),y,z+v*cosf(a)-u*sinf(a)}*1000.f);
     n.push_back({0,1,0});
   }
 }
 if(!in)return 1;
 rays=atoi(argv[3]);
 for(int i=0;i<rays;i++){
   float q=(i+.5f)/rays,a=i*2.3999632f;
   normals.push_back({sqrtf(q)*cosf(a),sqrtf(1.f-q),sqrtf(q)*sinf(a)});
 }
 vector<byte8> energy(p.size());
 atomic<int> next(0);
 vector<thread> pool;
 int threads=max(2,min(10,(int)thread::hardware_concurrency()));
 for(int w=0;w<threads;w++)pool.emplace_back([&]{
    while(true){
       int i=next.fetch_add(64);
       if(i>=p.size())break;
       for(int j=i;j<min(i+64,(int)p.size());j++)
          energy[j]=round(255*integrate(p[j],n[j],j));
    }
 });
 for(auto& t:pool)t.join();
 out.write((char*)energy.data(),energy.size());
 return !out;
}
