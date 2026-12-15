#pragma once
// Triangle visibility shared by the garden and small-object light bakes.
#include <algorithm>
#include <array>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <cstdio>
#include <cstring>
#include <fstream>
#include <iostream>
#include <limits>
#include <numeric>
#include <string>
#include <thread>
#include <vector>
using namespace std;
using byte8=uint8_t;
struct V {
    float x,y,z;
    float& operator[](int n){return (&x)[n];}
    float operator[](int n)const{return (&x)[n];}
    V operator+(V v)const{return {x+v.x,y+v.y,z+v.z};}
    V operator-(V v)const{return {x-v.x,y-v.y,z-v.z};}
    V operator*(V v)const{return {x*v.x,y*v.y,z*v.z};}
    V operator*(float s)const{return {x*s,y*s,z*s};}
    void operator+=(V v){x+=v.x;y+=v.y;z+=v.z;}
    float lum()const{return .244f*x+.645f*y+.111f*z;}
};
static inline V low(V a,V b){return {min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
static inline V high(V a,V b){return {max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static inline V unit(V v){return v*(1.f/sqrtf(max(1.e-20f,dot(v,v))));}
static inline float clamp1(float v){return min(1.f,max(0.f,v));}
constexpr float PI=3.14159265358979323846f;
struct Boundary {
    V lo{1e9,1e9,1e9},hi{-1e9,-1e9,-1e9};
    V size()const{return hi-lo;}
    void contain(V p){lo=low(lo,p);hi=high(hi,p);}
    void contain(Boundary b){lo=low(lo,b.lo);hi=high(hi,b.hi);}
    float area()const{V d=size();return d.x*d.y+d.x*d.z+d.y*d.z;}
};
struct Tri {
    V a,b,c,albedo;
    float kind;
};
static vector<Tri> faces;
// The bounding hierarchy uses a binned surface-area heuristic. Near child
// first and an early exit behind the closest hit greatly reduce the cost of
// the many short rays below eaves and in narrow passages.
struct Node {
    Boundary box;
    int first=-1, count=0;
};
struct Record { Boundary bounds; V midpoint; int face; };
static vector<Node> tree;
static vector<Record> byPosition;
static int build(int node,int start,int stop){
    Boundary depth,mid;
    for(int j=start;j<stop;j++){
        const auto& v=byPosition[j];
        depth.contain(v.bounds);mid.contain(v.midpoint);
    }
    tree[node].box=depth;
    const int len=stop-start;
    auto leaf=[&](){tree[node].first=start;tree[node].count=len;return len;};
    if(len<=5)return leaf();
    float cost=(len-.8f)*depth.area();
    const int bins=12;
    int axis=-1;float split=0;
    for(int a=0;a<3;a++){
        float d=mid.size()[a];
        if(d<.011f)continue;
        Boundary bucket[bins];int n[bins]={};
        float ratio=bins/d,center=mid.lo[a];
        for(int j=start;j<stop;j++){
            const auto& v=byPosition[j];
            int k=min(bins-1,(int)((v.midpoint[a]-center)*ratio));
            n[k]++;bucket[k].contain(v.bounds);
        }
        Boundary l,r;
        float pref[bins]={};int total=0;
        for(int i=0;i<bins-1;i++){
            total+=n[i];l.contain(bucket[i]);pref[i]=total*l.area();
        }
        total=0;
        for(int i=bins-1;i>0;i--){
            total+=n[i];r.contain(bucket[i]);
            float c=pref[i-1]+total*r.area();
            if(total&&total<len&&c<cost){cost=c;axis=a;split=center+d*i/bins;}
        }
    }
    if(axis<0)return leaf();
    auto pivot=partition(byPosition.begin()+start,byPosition.begin()+stop,
           [&](const Record& v){return v.midpoint[axis]<split;});
    int k=pivot-byPosition.begin();
    if(k<=start||k>=stop)return leaf();
    int first=tree.size();
    tree[node].first=first;tree.resize(first+2);
    return max(build(first,start,k),build(first+1,k,stop));
}
struct Edge {V a,u,v; int id;};
static vector<Edge> hitData;
static void prepare(){
    byPosition.reserve(faces.size());
    for(int i=0;i<(int)faces.size();i++){
        auto& t=faces[i];
        Record r;
        r.bounds.contain(t.a);r.bounds.contain(t.b);r.bounds.contain(t.c);
        r.midpoint=(r.bounds.lo+r.bounds.hi)*.5f;r.face=i;
        byPosition.push_back(r);
    }
    tree.reserve(faces.size());
    tree.emplace_back();
    int longest=build(0,0,faces.size());
    cout<<"BVH with "<<tree.size()<<" nodes. Largest leaf "<<longest<<endl;
    hitData.reserve(byPosition.size());
    for(const auto& r:byPosition){
        const auto& t=faces[r.face];
        hitData.push_back({t.a,t.b-t.a,t.c-t.a,r.face});
    }
    vector<Record>().swap(byPosition);
}
static inline float distanceTo(const Boundary& box,V start,V inv,float limit){
    V a=(box.lo-start)*inv,b=(box.hi-start)*inv;
    V l=low(a,b),r=high(a,b);
    float entry=max(l.x,max(l.y,l.z));
    float exit=min(r.x,min(r.y,r.z));
    return entry<=exit&&exit>.028f&&entry<limit?entry:1.e9f;
}
static inline int trace(V start,V dir,float& length){
    struct Check{int node;float near;};
    Check stack[128];
    V inv={1.f/dir.x,1.f/dir.y,1.f/dir.z};
    int sp=1,hit=-1;stack[0]={0,0};
    while(sp>0){
        Check test=stack[--sp];
        if(test.near>length)continue;
        int i=test.node;
        while(!tree[i].count) {
            int j=tree[i].first;
            float a=distanceTo(tree[j].box,start,inv,length);
            float b=distanceTo(tree[j+1].box,start,inv,length);
            if(a>length&&b>length){i=-1;break;}
            if(a<b){
                if(b<length)stack[sp++]={j+1,b};
                i=j;
            }else{
                if(a<length)stack[sp++]={j,a};
                i=j+1;
            }
        }
        if(i<0)continue;
        int first=tree[i].first,last=first+tree[i].count;
        for(int k=first;k<last;k++){
            const Edge& f=hitData[k];
            V c=start-f.a,p=cross(dir,f.v);
            float det=dot(f.u,p);
            if(fabsf(det)<.0000004f)continue;
            float r=1.f/det;
            float u=dot(c,p)*r;
            if(u<0||u>1)continue;
            const V q=cross(c,f.u);
            float v=dot(dir,q)*r;
            if(v<0||u+v>1)continue;
            const float t=dot(f.v,q)*r;
            if(t<=.028f||t>=length)continue;
            hit=k;length=t;
        }
    }
    return hit;
}
