import {fixedTexture} from './resident.js'
import {lightingAtlas} from './lanternLight.js'
import * as T from 'three'
import { clamp, smooth, abs, cos, sin, round, max } from './math.js'

// A low-resolution secondary field approximates warm light spilling from
// windows onto nearby surfaces. It is distinct from the direct sun shadow map.
export function lightField(w,land) {
  const {data,stride:width,height}=lightingAtlas()
  // Shore distances, 2 m resolution. Four 248-row bands share the
  // unused channels at the foot of the illumination atlas.
  const water=land.image.data
  for(let j=0;j<992;j++){
    const row=((height-248+j%248)*width)*4+Math.floor(j/248)
    for(let i=0;i<1280;i++){
      const k=(j*2560+i)*8+3
      data[row+i*4]=(water[k]+water[k+4]+water[k+10240]+water[k+10244]+2)>>2
    }
  }
  for (let b of w.roofs) {
    let { x, z, w: W, d: D, a = 0, y = 1.48, lit = 0.45 } = b
    let S = sin(a),
      C = cos(a)
    let A = round((x + 80) / 2),
      B = round((z + 80) / 2)
    let X = round(0.25 * (W * abs(C) + D * abs(S)) + 6),
      Z = round(0.25 * (D * abs(C) + W * abs(S)) + 6)
    for (let j = -Z; j <= Z; j++)
      for (let i = -X; i <= X; i++) {
        let u = 2 * (A + i) + 1 - 80 - x,
          v = 2 * (B + j) + 1 - 80 - z
        let f = abs(u * C - v * S) - 0.5 * W,
          g = abs(v * C + u * S) - 0.5 * D,
          d = max(f, g)
        if (d > 10) continue
        if(i+A<0||i+A>=1280||j+B<0||j+B>=992)continue
        let k = ((j + B) * width + i + A) * 4
        const thermal = lit * (1 - smooth(-2.76, 9.24, d))
        if (data[k] < thermal * 255) {
          data[k] = round(255 * thermal)
          data[k + 1] = clamp(round(10 * y), 0, 255)
        }
        data[k + 2] = max(data[k + 2], round(255 * (1 - smooth(-1, 3.297, d))))
        data[k + 3] = max(data[k + 3], round(255 * (1 - smooth(-1.398, 6.326, abs(d + 0.703)))))
      }
  }
  const field = new T.DataTexture(data, width, height)
  field.magFilter = T.LinearFilter
  field.minFilter = T.LinearFilter
  field.generateMipmaps = false
  field.needsUpdate = true
  return fixedTexture(field)
}

export function glimmer(uniforms) {
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms,
    vertexShader: `
      attribute vec4 centre;
      uniform float night,dusk;
      varying float strength;
      varying vec2 v;
      void main(){
        vec4 p=viewMatrix*vec4(centre.xyz,1.);
        vec2 d=position.xy;v=d;
        p.xy+=d*centre.w*9.696;
        p.z+=centre.w*1.2;
        strength=(.88*night+.148*dusk)*(1.-smoothstep(171.,450.,-p.z));
        // Small recessed lights spill onto the rim, never the whole wall.
        // Their visible bloom comes from the luminous surface itself.
        strength*=smoothstep(.096,.121,centre.w);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
      varying float strength;
      varying vec2 v;
      void main(){
        float t=length(v)*2.;
        float a=(1.-smoothstep(.0,1.,t))*(.28*exp(-3.7*t)+.544*exp(-19.*t*t))*strength;
        gl_FragColor=vec4(1.,.411,.103,a);
      }`,
  })
  return (lights) => {
    const g = new T.InstancedBufferGeometry()
    g.setAttribute(
      'position',
      new T.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3),
    )
    g.setAttribute('centre', new T.InstancedBufferAttribute(new Float32Array(lights), 4))
    g.setIndex([0, 1, 2, 0, 2, 3])
    g.instanceCount = lights.length / 4
    const m = new T.Mesh(g, material)
    const centres = []
    for (let j = 0; j < lights.length; j += 4) centres.push(new T.Vector3().fromArray(lights, j))
    g.boundingSphere = new T.Sphere().setFromPoints(centres)
    g.boundingSphere.radius += 4
    m.layers.set(2)
    m.renderOrder = 24
    return m
  }
}
