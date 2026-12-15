import * as T from 'three'
import { palette } from './light.js'
import { surfaceData } from './carving.js'

// Distant terrain only. The gardens retain their individually graded
// banks. See tools/carving/western_hills.py for the SRTM extraction.
export function horizon({scene,uniforms}) {
  const material=new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,
    vertexShader:`
    varying vec3 P,N;
    void main() {
      P=position;
      N=normal;
      gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
    }`,
    fragmentShader:palette+`
    varying vec3 P,N;
    void main(){
      vec3 rel=P-cameraPosition;
      float range=length(rel);
      vec3 view=rel/range;
      vec3 n=normalize(N);
      float light=clamp(dot(sunDir,n),0.,1.);
      vec2 q=P.xz+P.yy*vec2(.17,.075);
      float t=texture(noiseMap,q*.0000187).g;
      float twig=texture(noiseMap,q*.00017).b;
      vec3 woods=mix(vec3(.137,.226,.25),vec3(.269,.329,.338),t*.65+twig*.245);
      vec3 land=woods*sqrt(.927*ambientRGB+(.138+.686*light)*sunRGB);
      float focus=pow(max(0.,dot(view,sunDir)),6.);
      float height=max(0.,P.y);
      float foot=1.-smoothstep(20.,386.,height);
      float hazeLayer=exp(-height*.00323);
      vec3 base=mix(haze*vec3(.969,.994,1.016),haze,.71*dusk);
      base+=sunRGB*focus*.076;
      float airMass=fogDensity*(range*(.000074+.000012*focus)+.203+.31*hazeLayer);
      float visible=exp(-airMass)*(1.-.896*foot)*(1.-.86*aerial);
      vec3 c=mix(base,land,visible);
      c=mix(haze,c,smoothstep(.9,45.,P.y));
      gl_FragColor=vec4(grade(c),1.);
    }`,
  })
  const data=surfaceData('hills')
  const terrain=new T.BufferGeometry()
  terrain.setAttribute('position',new T.BufferAttribute(data.p,3))
  terrain.setAttribute('normal',new T.BufferAttribute(data.normals,3))
  terrain.setIndex(new T.BufferAttribute(data.idx,1))
  const mountains=new T.Mesh(terrain,material)
  mountains.frustumCulled=false
  mountains.layers.set(2)
  mountains.renderOrder=15
  scene.add(mountains)
  const beyond = new T.Mesh(
    new T.PlaneGeometry(110000, 110000),
    new T.ShaderMaterial({
      uniforms,
      side: T.FrontSide,
      vertexShader: `varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:
        palette +
        `
      varying vec3 p;
      void main() {
        vec2 uv=p.xz;
        float glade=texture(noiseMap,uv*.000046).r;
        float grass=texture(noiseMap,uv*.000138).g;
        float grove=texture(noiseMap,uv*.000314).g;
        vec3 wood=mix(vec3(.154,.266,.182),vec3(.388,.469,.259),glade*.636+.353*grass);
        wood+=.073*grove+.073*texture(noiseMap,uv*.0019).r;
        float dist=distance(p,cameraPosition);
        wood*=sqrt(ambientRGB+sunRGB*.57);
        vec3 ray=(p-cameraPosition)/max(.01,dist);
        vec3 col=air(wood,ray,dist);
        vec2 border=max(abs(uv-vec2(1200.,917.))-vec2(1245.,961.),0.);
        col=mix(col,haze,.69*smoothstep(0.,1590.,length(border))*aerial);
        gl_FragColor=vec4(grade(col),1.);
      }`,
    }),
  )
  beyond.rotation.x = -Math.PI / 2
  beyond.position.y = -2.6
  beyond.renderOrder = 19
  scene.add(beyond)
}
