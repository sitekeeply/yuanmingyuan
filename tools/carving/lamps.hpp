// Sphere-light occlusion for the hanging lanterns. All lamps are captured
// in the same coordinate system as their host building. A square is mapped
// to the unit sphere by an octahedral fold, including the lower hemisphere.
struct Lamp {
    V center;
    float radius;
};
static void saveLanterns(const string& root,const string& dest){
    ifstream lampFile(root+"/lamps.dat",ios::binary);
    if(!lampFile)throw runtime_error("Missing lamps.dat");
    vector<Lamp> lamps;
    Lamp a;
    while(lampFile.read((char*)&a,sizeof(a)))lamps.push_back(a);
    const int size=72;
    vector<byte8> samples(size*size*lamps.size());
    atomic<uint32_t> idx{0};
    auto writeLamp=[&](){
        while(true){
            const size_t id=idx.fetch_add(1);
            if(id>=lamps.size())return;
            const Lamp lamp=lamps[id];
            const float shell=lamp.radius*1.147f;
            const V eye=lamp.center;
            for(int z=0;z<size;z++){
                int prev=0;
                for(int x=0;x<size;x++){
                    const float u=2.f*((x+.5f)/size)-1;
                    const float v=2.f*((z+.5f)/size)-1;
                    V dir={u,1.f-abs(u)-abs(v),v};
                    if(dir.y<0){
                        dir.x=copysignf(1.f-abs(v),u);
                        dir.z=copysignf(1.f-abs(u),v);
                    }
                    dir=unit(dir);
                    float d=10.2f-shell;
                    trace(eye+dir*shell,dir,d);
                    int encoded=int(roundf(25.f*(d+shell)));
                    samples[id*size*size+z*size+x]=byte8(encoded-prev);
                    prev=encoded;
                }
            }
        }
    };
    vector<thread> pool;
    for(int i=0;i<6;i++)pool.emplace_back(writeLamp);
    for(auto& t:pool)t.join();
    ofstream out(dest,ios::binary);
    const uint32_t head[]={0,(uint32_t)lamps.size(),size,0};
    out.write((char*)head,sizeof(head));
    out.write((char*)lamps.data(),lamps.size()*sizeof(Lamp));
    out.write((char*)samples.data(),samples.size());
    cout<<"Wrote "<<lamps.size()<<" spherical light views to "<<dest<<endl;
}
