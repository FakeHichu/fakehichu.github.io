import * as T from 'three'

/** Cartoon fur: a few clean steps of light, warm from above and cool from the windows, with a crisp rim so a black cat
    reads at night. */
export const fur = (
  base: string,
  extra: { vertex?: string; uniforms?: Record<string, T.IUniform> } = {},
) =>
  new T.ShaderMaterial({
    uniforms: {
      base: { value: new T.Color().setStyle(base, T.LinearSRGBColorSpace) },
      ...extra.uniforms,
    },
    vertexShader:
      extra.vertex ??
      `varying vec3 W,N;void main(){vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;N=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform vec3 base;varying vec3 W,N;void main(){
 vec3 n=normalize(N),v=normalize(cameraPosition-W);
 float top=dot(n,normalize(vec3(.3,1.,.5))),cool=dot(n,normalize(vec3(-.35,.35,-1.))),edge=1.-max(0.,dot(n,v));
 vec3 c=base*(.62+.5*smoothstep(-.45,.15,top)+.55*smoothstep(.35,.9,top));
 c+=vec3(.042,.03,.018)*smoothstep(.35,.9,top);
 c+=vec3(.035,.055,.11)*smoothstep(.1,.7,cool);
 c+=vec3(.1,.115,.19)*smoothstep(.62,.8,edge)*(.35+.65*smoothstep(-.5,.4,n.y));
 gl_FragColor=vec4(c,1.);}`,
  })

/** One skin over many bones. Every bone is a rounded stick from `a` to `b`. The graphics card lays a sleeve over each
    and pulls them all onto one blended surface, so joints melt together in every pose instead of showing seams. */
export function skin(count: number, base: string, blend: number) {
  const a = Array.from({ length: count }, () => new T.Vector4()),
    b = Array.from({ length: count }, () => new T.Vector4())
  const sleeve = new T.CapsuleGeometry(1, 1, 7, 22, 8)
  const geometry = new T.InstancedBufferGeometry()
  geometry.index = sleeve.index
  geometry.setAttribute('position', sleeve.getAttribute('position'))
  geometry.instanceCount = count
  const material = fur(base, {
    uniforms: { A: { value: a }, B: { value: b } },
    vertex: `uniform vec4 A[${count}],B[${count}];varying vec3 W,N;
// Distance to the blended surface, and the way out of it.
vec4 field(vec3 p){float sum=0.;vec3 g=vec3(0.);float near=1e3;
 for(int i=0;i<${count};i++){vec3 k=B[i].xyz-A[i].xyz,q=p-A[i].xyz;float h=clamp(dot(q,k)/max(dot(k,k),1e-7),0.,1.);
  near=min(near,length(q-k*h)-mix(A[i].w,B[i].w,h));}
 for(int i=0;i<${count};i++){vec3 k=B[i].xyz-A[i].xyz,q=p-A[i].xyz;float h=clamp(dot(q,k)/max(dot(k,k),1e-7),0.,1.);
  vec3 r=q-k*h;float l=max(length(r),1e-5),w=exp(-(l-mix(A[i].w,B[i].w,h)-near)/${blend.toFixed(4)});sum+=w;g+=w*r/l;}
 return vec4(g/max(length(g),1e-5),near-${blend.toFixed(4)}*log(sum));}
void main(){vec4 s=A[gl_InstanceID],e=B[gl_InstanceID];
 vec3 y=e.xyz-s.xyz;y=length(y)<1e-5?vec3(0.,1.,0.):normalize(y);
 vec3 x=normalize(cross(y,abs(y.x)<.9?vec3(1.,0.,0.):vec3(0.,0.,1.))),z=cross(x,y);
 float t=clamp(position.y+.5,0.,1.),c=position.y-clamp(position.y,-.5,.5);
 vec3 p=mix(s.xyz,e.xyz,t)+(x*position.x+y*c+z*position.z)*mix(s.w,e.w,t);
 vec4 f=field(p);for(int i=0;i<4;i++){p-=f.xyz*clamp(f.w,-.03,.03);f=field(p);}
 p.y=max(p.y,.002);
 vec4 w=modelMatrix*vec4(p,1.);W=w.xyz;N=mat3(modelMatrix)*f.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  })
  const mesh = new T.Mesh(geometry, material)
  mesh.frustumCulled = false
  return {
    mesh,
    bone(i: number, from: T.Vector3, to: T.Vector3, thick: number, thin = thick) {
      a[i].set(from.x, from.y, from.z, thick)
      b[i].set(to.x, to.y, to.z, thin)
    },
  }
}

type Lump = { at: [number, number, number]; size: [number, number, number] }
/** A solid shape from overlapping lumps, melted together once. `on` finds its surface in front of a point. */
export function melt(lumps: Lump[], blend: number) {
  const far = (x: number, y: number, z: number) => {
    let sum = 0
    for (const { at, size } of lumps) {
      const p = [x - at[0], y - at[1], z - at[2]]
      const k0 = Math.hypot(p[0] / size[0], p[1] / size[1], p[2] / size[2]),
        k1 = Math.hypot(p[0] / size[0] ** 2, p[1] / size[1] ** 2, p[2] / size[2] ** 2)
      sum += Math.exp(-(k1 ? (k0 * (k0 - 1)) / k1 : -Math.min(...size)) / blend)
    }
    return -blend * Math.log(sum)
  }
  const out = (p: T.Vector3) => {
    const e = 0.0006
    return new T.Vector3(
      far(p.x + e, p.y, p.z) - far(p.x - e, p.y, p.z),
      far(p.x, p.y + e, p.z) - far(p.x, p.y - e, p.z),
      far(p.x, p.y, p.z + e) - far(p.x, p.y, p.z - e),
    ).normalize()
  }
  const cast = (from: T.Vector3, way: T.Vector3) => {
    let low = 0,
      high = 0.25
    for (let i = 0; i < 26; i++) {
      const mid = (low + high) / 2
      if (far(from.x + way.x * mid, from.y + way.y * mid, from.z + way.z * mid) < 0) low = mid
      else high = mid
    }
    return way.clone().multiplyScalar(low).add(from)
  }
  const geometry = new T.SphereGeometry(1, 56, 40),
    at = geometry.getAttribute('position'),
    normal = geometry.getAttribute('normal')
  const origin = new T.Vector3()
  for (let i = 0; i < at.count; i++) {
    const p = cast(origin, new T.Vector3().fromBufferAttribute(at, i).normalize()),
      n = out(p)
    at.setXYZ(i, p.x, p.y, p.z)
    normal.setXYZ(i, n.x, n.y, n.z)
  }
  return {
    geometry,
    on(x: number, y: number) {
      const at = cast(new T.Vector3(x, y, 0), new T.Vector3(0, 0, 1))
      return { at, out: out(at) }
    },
  }
}
