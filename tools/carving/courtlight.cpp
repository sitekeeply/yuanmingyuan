// First-order irradiance for the walkable buildings. Coordinates are in
// metres, Y is vertical. Supports an exact (triangle) visibility query over
// the same mid-distance geometry used in the tour, plus earth and canopies.
#include "geometry.hpp"
struct Sample {
    V direction,light,sky;
};
static Sample sun[3];
static vector<int16_t> ground(2560*1984);
static vector<byte8> path(2560*1984);
static inline int lookup(int x,int z){return x+80+(z+80)*2560;}
static inline float height(int x,int z){return max(0.f,.01f*ground[lookup(x,z)]);}

// Quantities represent fractions of diffuse incident power. Lacquer,
// glazed tiles and window glass have different absorptivity than stone.
static V albedo(V gamma,int layer) {
    V c=gamma*gamma;
    switch(layer){
      case 8:case 9:case 51:case 52:case 55:return c*.54f;
      case 3:case 24:return c*.68f;
      case 10:case 56:case 57:case 58:case 59:return {.119f,.141f,.11f};
      case 11:case 12:case 15:return {.292f,.178f,.112f};
      case 17:case 76:return c*.23f;
      case 78:case 19:return {.048f,.066f,.066f};
      case 7:case 13:return c*.473f;
      case 4:case 5:return c*.38f;
      default:return c*.708f;
    }
}
static const int W=1536,D=1176,H=24;
static const float scale=1.6f,sY=1.24f;
// Probes lie on a fixed world lattice; record only sites near surfaces.
struct Samples {
    int first=H,last=-1;
    void add(int a,int b){first=min(first,a);last=max(last,b);}
};
static vector<Samples> sites(W*D);
static V probe(int x,int y,int z){return {(x+.5f)*scale,y*sY+.62f,(z+.5f)*scale};}
static void mark(const Tri&t){
    V a=low(t.a,low(t.b,t.c)),b=high(t.a,high(t.b,t.c));
    int l=max(0,(int)floorf(a.x/scale-1.562f)),r=min(W-1,(int)ceilf(b.x/scale+.562f));
    int z0=max(0,(int)floorf(a.z/scale-1.562f)),z1=min(D-1,(int)ceilf(b.z/scale+.562f));
    int y0=max(0,(int)floorf(a.y/sY-1.561f)),y1=min(H-1,(int)ceilf(b.y/sY+.561f));
    if(y0>y1)return;
    for(int z=z0;z<=z1;z++)for(int x=l;x<=r;x++)
        sites[z*W+x].add(y0,y1);
}
static int directions=232;
static bool region(int x,int z){
    if(!getenv("TEST_AREA"))return true;
    const auto p=probe(x,0,z);
    return (abs(p.x-1972)<31&&abs(p.z-217)<42)
       || (abs(p.x-600)<33&&abs(p.z-1106)<38)
       || (abs(p.x-1470)<49&&abs(p.z-173)<48)
       || (abs(p.x-1871)<21&&abs(p.z-188)<21);
}
#include "lamps.hpp"
struct Crown{V center;float radius,h;};
static void surroundings(ifstream& land){
    // Match the diagonal and size of the terrain cells. Omit remote
    // earth outside any potentially visible light sample.
    vector<int> active((W+1)*(D+1));
    for(int x=0;x<W;x++)for(int z=0;z<D;z++){
        const int i=(z+1)*(W+1)+x+1;
        active[i]=active[i-1]+active[i-W-1]-active[i-W-2]+
          int(sites[z*W+x].last>=0&&region(x,z));
    }
    auto needed=[&](float x,float z){
        const int h=32;
        int a=clamp(int(x/scale)-h,0,W),b=clamp(int(x/scale)+h,0,W);
        int c=clamp(int(z/scale)-h,0,D)*(W+1),d=clamp(int(z/scale)+h,0,D)*(W+1);
        return active[b+d]+active[a+c]>active[a+d]+active[b+c];
    };
    if(getenv("TEST_AREA")){
        faces.erase(remove_if(faces.begin(),faces.end(),[&](const Tri& t){
             return !needed(t.a.x,t.a.z)&&!needed(t.b.x,t.b.z)&&!needed(t.c.x,t.c.z);
        }),faces.end());
    }
    for(int x=-40;x<2448;x+=2)for(int z=-40;z<1872;z+=2){
        if(!needed(x,z))continue;
        const auto point=[&](int a,int b){return V{(float)a,height(a,b),(float)b};};
        V a=point(x,z),b=point(x,z+2),c=point(x+2,z+2),d=point(x+2,z);
        const float pavement=path[lookup(x+1,z+1)]/255.f;
        const V base=V{.092,.149,.057}*(1-pavement)+V{.401,.361,.311}*pavement;
        const V col=a.y<.136f?V{.039,.096,.081}:base;
        faces.push_back({a,b,c,col,-1});faces.push_back({c,d,a,col,-1});
    }
    // Foliage is a diffuse occluder with a partially transmissive crown.
    Crown t;
    while(land.read((char*)&t,sizeof(t))){
        if(!needed(t.center.x,t.center.z))continue;
        const V color={.066,.123,.039};
        for(int j=0;j<7;j++){
            auto at=[&](int k,float h,float r){
                const float a=2.f*PI*(k+.117f)/7;
                return t.center+V{r*t.radius*cosf(a),h*t.h,r*t.radius*sinf(a)};
            };
            V a=at(j,-.38,.727),b=at(j+1,-.38,.727);
            V c=at(j,.32,.831),d=at(j+1,.32,.831);
            faces.push_back({a,b,c,color,-2});faces.push_back({c,b,d,color,-2});
            faces.push_back({a,b,at(0,-.899,0),color,-2});
            faces.push_back({c,d,at(0,.994,0),color,-2});
        }
    }
    cout<<faces.size()<<" surfaces including terrain and trees"<<endl;
}

// Irradiance coefficients. The linear term is the incoming energy weighted
// by the direction it arrived from. Sunlight is traced from a secondary
// surface, never added to the direct sun in the visibility field.
struct Radiance {
    float sky=0;
    V open{},indirect[3]{},where{};
    float total=0;
    // Project the apparent solid angle of lit windows onto a directional
    // basis. Rays stopped by a post or wall never gather the window.
    float paper=0;
    V toWindow{};
    int count=0;
};
struct Ray {
    V v;
};
static vector<Ray> rays;
static void makeRays(){
    for(int i=0;i<directions;i++){
        const float h=1-2*(i+.5f)/directions;
        const float r=sqrtf(max(0.f,1-h*h));
        float a=i*2.39996322973f+.13847f;
        rays.push_back({{sinf(a)*r,h,cosf(a)*r}});
    }
}
static Radiance integrate(V center){
    Radiance f{};
    for(const auto& ray:rays){
        const V v=ray.v;
        float length=39.f;
        const int i=trace(center,v,length);
        float sky=0;
        if(i<0){
            if(v.y>-.035f)sky=1.f;
            else{
                for(int j=0;j<3;j++)f.indirect[j]+=sun[j].sky*V{.181f,.214f,.126f};
            }
        }else{
            const auto& edge=hitData[i];
            const auto& t=faces[edge.id];
            V p=center+v*length;
            V n=unit(cross(edge.u,edge.v));
            if(dot(v,n)>0)n=n*(-1.f);
            // A two-sided canopy scatters some sky through its leaf gaps.
            const bool leaf=t.kind==-2;
            float power=0;
            switch((int)t.kind){
              case 11:power=.672f;break;
              case 12:power=.437f;break;
              case 19:power=.252f;break;
              case 78:power=.744f;break;
              default:break;
            }
            if(power>0){
                float w=power*(1.f-clamp1(.043f*(length-5.f)));
                f.paper+=w;
                f.toWindow+=v*w;
            }
            if(leaf&&v.y>.001f)sky=.352f;
            const float u=clamp1(.491f+.489f*n.y);
            const float up=.248f+.725f*u;
            const float attenuation=leaf?.767f:1.f;
            for(int j=0;j<3;j++){
                auto& s=sun[j];
                float noL=max(0.f,dot(s.direction,n));
                float transmission=0;
                if(noL>.006f){
                    const V start=p+n*.037f;
                    float reach=54.f;
                    const int occluder=trace(start,s.direction,reach);
                    if(occluder<0)transmission=1;
                    else if(faces[hitData[occluder].id].kind==-2)transmission=.317f;
                }
                // Scale the low-frequency term separately. Walls get less
                // diffuse zenith light, and indirectly lit interiors receive
                // a faint secondary bounce even without direct sunlight.
                V irradiance=s.sky*(up*(.56f+.371f*transmission))+
                         s.light*(noL*transmission)+V{.051f,.038f,.029f};
                V reflected=irradiance*t.albedo*attenuation;
                f.indirect[j]+=reflected;
                if(j==1){
                    float q=reflected.lum();
                    f.where+=v*q;
                    f.total+=q;
                }
            }
        }
        f.sky+=sky;f.open+=v*sky;
    }
    f.sky*=2.f/directions;
    f.open=f.open*(2.f/directions);
    f.where=f.where*(1.f/max(.018f,f.total));
    f.toWindow=f.toWindow*(1.f/max(.021f,f.paper));
    f.paper*=2.f/directions;
    for(auto& c:f.indirect)c=c*(2.f/directions);
    return f;
}
// Store headings as signed centred components. The root encoding retains
// small changes in dark rooms without a float texture in the browser.
constexpr int channels=20;
using Packed=array<uint8_t,channels>;
static Packed pack(const Radiance& f){
    Packed p{};int n=0;
    auto put=[&](float v,int steps){
        p[n++]=(uint8_t)roundf(clamp1(v)*steps);
    };
    put(f.sky,31);
    for(int i=0;i<3;i++)put(.5f+.922f*f.open[i],32);
    for(auto& color:f.indirect){
        for(int i=0;i<3;i++)put(sqrtf(color[i]),31);
    }
    for(int i=0;i<3;i++)put(.5f+.58f*f.where[i],16);
    put(sqrtf(f.paper*.78125f),31);
    for(int i=0;i<3;i++)put(.5f+.5f*f.toWindow[i],28);
    return p;
}
struct Task {
    uint32_t x,z,from,to,index;
};
static vector<Task> tasks;
static vector<Packed> values;
static atomic<int> beginTask(0);
static void worker(){
    while(true){
        size_t i=beginTask.fetch_add(1);
        if(i>=tasks.size())return;
        const auto& work=tasks[i];
        const int x=work.x,z=work.z;
        int a=work.index;
        float floor=height(roundf((x+.5f)*scale),roundf((z+.5f)*scale));
        for(int y=work.from;y<=int(work.to);y++,a++){
            V p=probe(x,y,z);
            if(p.y<floor+.043f&&y<int(work.to))continue;
            p.y=max(floor+.097f,p.y);
            values[a]=pack(integrate(p));
        }
        for(int j=work.index;j<a-1;j++){
            if(probe(x,j-work.index+work.from,z).y>=floor+.043f)break;
            values[j]=values[min(a-1,(int)work.index+(int)ceilf((floor+.043f-.62f)/sY)-int(work.from))];
        }
        if(i&&i%10000==0)cout<<i<<" of "<<tasks.size()<<" columns"<<endl;
    }
}
static void calculate(const string& dest){
    makeRays();
    uint32_t count=0;
    for(int z=0;z<D;z++)for(int x=0;x<W;x++){
        auto s=sites[z*W+x];
        if(s.last<0||!region(x,z))continue;
        tasks.push_back({(uint32_t)x,(uint32_t)z,(uint32_t)s.first,(uint32_t)s.last,count});
        count+=s.last+1-s.first;
    }
    values.resize(count);
    int threads=clamp((int)thread::hardware_concurrency()-3,2,9);
    if(getenv("THREADS"))threads=max(1,atoi(getenv("THREADS")));
    cout<<count<<" cells, "<<directions<<" rays each, "<<threads<<" threads"<<endl;
    vector<thread> pool;
    for(int i=0;i<threads;i++)pool.emplace_back(worker);
    for(auto& t:pool)t.join();
    ofstream saved(dest,ios::binary);
    const uint32_t head[]={0,channels,W,D,H,(uint32_t)tasks.size(),count,0};
    const float metrics[]={scale,sY,.62f,0};
    saved.write((char*)head,sizeof(head));
    saved.write((char*)metrics,sizeof(metrics));
    // Run lengths along X and occupied vertical spans.
    uint32_t prev=0;
    for(const auto& t:tasks){
        const uint32_t i=t.z*W+t.x;
        uint32_t span=(i-prev)+(t.from<<21)+((t.to-t.from)<<26);
        saved.write((char*)&span,4);
        prev=i;
    }
    vector<uint8_t> line(count);
    for(int i=0;i<channels;i++){
        for(const auto& t:tasks){
            int last=0;
            for(uint32_t j=t.index;j<=t.index+t.to-t.from;j++){
                int c=values[j][i];
                line[j]=(uint8_t)(c-last);
                last=c;
            }
        }
        saved.write((char*)line.data(),line.size());
    }
    cout<<"Wrote "<<saved.tellp()<<" bytes"<<endl;
}

int main(int argc,char** argv){
    if(argc<3)return 2;
    const string root=argv[1];
    ifstream input(root+"/triangles.dat",ios::binary);
    ifstream land(root+"/land.dat",ios::binary);
    if(!input||!land)return 3;
    land.read((char*)ground.data(),ground.size()*2);
    land.read((char*)path.data(),path.size());
    input.read((char*)sun,sizeof(sun));
    for(auto& t:sun)t.direction=unit(t.direction);
    Tri t;
    faces.reserve(5000000);
    while(input.read((char*)&t,sizeof(t))){
        if(!isfinite(t.a.x+t.b.x+t.c.x))return 4;
        mark(t);
        t.albedo=albedo(t.albedo,(int)t.kind);
        faces.push_back(t);
    }
    size_t n=0,touched=0;
    for(auto s:sites)if(s.last>=0){n+=s.last-s.first+1;touched++;}
    cout<<"Occupied columns "<<touched<<", probes "<<n<<", from "<<faces.size()<<" triangles"<<endl;
    surroundings(land);prepare();
    const char* lampFile=getenv("LAMP_FIELD");
    if(!getenv("TEST_AREA"))saveLanterns(root,lampFile?lampFile: "assets/lanterns.rel");
    if(getenv("LAMPS_ONLY"))return 0;
    if(getenv("RAYS"))directions=max(8,atoi(getenv("RAYS")));
    calculate(argv[2]);
}
