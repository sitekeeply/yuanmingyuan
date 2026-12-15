// Directional diffuse light in occupied rooms. Each probe records the
// zeroth and first angular moments of light arriving through paper and
// open doors. A second gather transfers light reflected by the actual
// first surfaces. Direct sunlight and lights at night stay real-time.
#include "geometry.hpp"
constexpr int NX=84, NY=24, NZ=32, layer=NX*NY*NZ;
struct Room {float x,y,z,rise,up;};
struct Irradiance {
    float mean=0;
    V moment{0,0,0};
    Irradiance operator*(float n)const{return {mean*n,moment*n};}
    Irradiance operator+(Irradiance b)const{return {mean+b.mean,moment+b.moment};}
    void add(V d,float e){mean+=e;moment+=d*e;}
    float diffuse(V n)const{
        return max(mean*.081f,mean+2.f*dot(moment,n));
    }
};
Room r;
int total;
vector<Irradiance> first,field;
static V point(int i) {
    bool top=i>=layer;
    float x=(i%NX+.5f)/NX,z=((i/NX/NY)%NZ+.5f)/NZ;
    float y=((i/NX)%NY+.5f)/NY;
    return {(x*2-1)*r.x,top?r.rise+y*r.up:y*r.y,(z*2-1)*r.z};
}
static Irradiance lookup(V p) {
    bool top=r.rise>0 && p.y>=r.rise-.1f;
    float x=(p.x/r.x*.5f+.5f)*NX-.5f;
    float y=(top?(p.y-r.rise)/r.up:p.y/r.y)*NY-.5f;
    float z=(p.z/r.z*.5f+.5f)*NZ-.5f;
    x=clamp(x,0.f,NX-1.001f); y=clamp(y,0.f,NY-1.001f); z=clamp(z,0.f,NZ-1.001f);
    const int i=(top?layer:0)+int(x)+NX*(int(y)+NY*int(z));
    x-=int(x);y-=int(y);z-=int(z);
    auto line=[&](int a){return first[a]*(1.f-x)+first[a+1]*x;};
    auto plane=[&](int a){return line(a)*(1.f-y)+line(a+NX)*y;};
    return plane(i)*(1.f-z)+plane(i+NX*NY)*z;
}
static float sky(V p,V d) {
    if(p.y<.01f||p.y>(r.rise?r.rise+r.up:r.y)+.13f)return 0;
    // Some timber floors are steps or plinths drawn by the garden,
    // separately from the furnished building. Close their underside.
    float tx=(r.x*(d.x>0?1.f:-1.f)-p.x)/d.x;
    float tz=(r.z*(d.z>0?1.f:-1.f)-p.z)/d.z;
    float y=p.y+min(tx,tz)*d.y;
    if(y<.036f||y>(r.rise?r.rise+r.up:r.y)+.088f)return 0;
    // The portico shades an open door from the zenith and leaves a
    // broad strip of illuminated paving in the lower field of view.
    return d.y<0?.998f+(.36f*d.y):2.06f-1.47f*d.y*d.y;
}
static V sampleDirection(int i,int count){
    float y=(.527f+i)*2.f/count-1.f, rad=sqrt(1-y*y);
    float a=i*2.39996323f+.41731f;
    return {cosf(a)*rad,y,sinf(a)*rad};
}
static void gather(int count,bool bounce){
    vector<V> rays;
    for(int i=0;i<count;i++)rays.push_back(sampleDirection(i,count));
    const int jobs=min(7u,max(1u,thread::hardware_concurrency()-2));
    atomic<int> cursor{0};
    vector<thread> workers;
    for(int j=0;j<jobs;j++)workers.emplace_back([&](){
      while(true){
        int base=cursor.fetch_add(96);if(base>=total)break;
        for(int i=base;i<min(total,base+96);i++){
           const V p=point(i);
           unsigned seed=unsigned(i)*2654435769u+173;
           seed=(seed^(seed>>13))*3266489917u;
           float a=2.f*PI*(seed&65535)/65536.f;
           float ca=cosf(a),sa=sinf(a);
           Irradiance sum;
           for(V ray:rays){
              V d{ray.x*ca-ray.z*sa,ray.y,ray.x*sa+ray.z*ca};
              float limit=64.f;
              int k=trace(p,d,limit);
              if(k<0){
                 if(!bounce)sum.add(d,sky(p,d));
                 continue;
              }
              const auto& hit=hitData[k];
              const auto& mat=faces[hit.id];
              if(!bounce){
                 float energy=mat.kind;
                 if(energy>0){
                    float h=(p.y+d.y*limit);
                    if(r.rise>0 && h>=r.rise)h-=r.rise;
                    float falloff=.647f+.389f*clamp1(h/2.47f);
                    sum.add(d,energy*falloff);
                 }
              }else if(mat.kind==0){
                 V normal=unit(cross(hit.u,hit.v));
                 if(dot(d,normal)>0)normal=normal*(-1);
                 V pos=p+d*limit+normal*.138f;
                 float radiance=mat.albedo.y*lookup(pos).diffuse(normal);
                 sum.add(d,radiance*1.21f);
              }
           }
           if(bounce)field[i]=first[i]+sum*(1.f/count);
           else first[i]=sum*(1.f/count);
        }
      }
    });
    for(auto& task:workers)task.join();
}
// Reject light transfer through a cabinet by using a clipped neighbour
// kernel. Its broad component suppresses sampling noise on dim walls.
static void filter(vector<Irradiance>& grid){
    vector<Irradiance> copy(total);
    for(auto [stride,n]:{pair<int,int>{1,NX},{NX,NY},{NX*NY,NZ}}){
       for(int i=0;i<total;i++){
          auto a=grid[i];int coord=(i/stride)%n;float weight=1;
          auto take=[&](int k){
             auto b=grid[k];float f=.281f/(1+32*fabsf(grid[i].mean-b.mean));
             weight+=f;a=a+b*f;
          };
          if(coord)take(i-stride);
          if(coord<n-1)take(i+stride);
          copy[i]=a*(1/weight);
       }
       grid.swap(copy);
    }
}
int main(int argc,char** argv){
   if(argc<4)return 2;
   ifstream src(argv[1],ios::binary);
   static_assert(sizeof(Tri)==13*sizeof(float));
   src.read(reinterpret_cast<char*>(&r),sizeof(r));
   Tri v;
   while(src.read(reinterpret_cast<char*>(&v),sizeof(v)))faces.push_back(v);
   if(faces.empty())return 3;
   total=r.rise?2*layer:layer;
   first.resize(total);field.resize(total);
   prepare();
   int samples=max(16,atoi(argv[3]));
   gather(samples,false);
   filter(first);
   gather(max(32,samples/3),true);
   filter(field);
   if(samples>1500){filter(field);filter(field);}
   ofstream output(argv[2],ios::binary);
   for(int i=0;i<total;i+=layer){
      double avg=0;
      vector<byte8> data(layer*4);
      array<int,4> previous{};
      for(int k=0;k<layer;k++){
         auto& value=field[i+k];avg+=value.mean;
         auto m=value.moment*(.50f/(value.mean+.049f));
         float rep[]={sqrtf(clamp1(value.mean*.752f)),m.x+.5f,m.y+.5f,m.z+.5f};
         for(int c=0;c<4;c++){
            int q=lroundf(clamp1(rep[c])*(c?62:63));
            data[layer*c+k]=byte8(q-previous[c]);previous[c]=q;
         }
      }
      cout<<"Mean light "<<avg/layer<<endl;
      output.write(reinterpret_cast<char*>(data.data()),data.size());
   }
}
