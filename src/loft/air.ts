import * as T from 'three'

/** Things nobody asked to move: dust in the lamplight, stars that twinkle, and now and then a falling one. */
export function air(room: T.Object3D) {
  const scatter = (n: number, place: () => number[]) => {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: n }, place).flat(), 3))
    g.setAttribute('seed', new T.Float32BufferAttribute(Array.from({ length: n }, Math.random), 1))
    return g
  }
  const r = (a: number, b: number) => a + Math.random() * (b - a)
  const time = { value: 0 },
    scale = { value: 1 }
  const points = (g: T.BufferGeometry, vertexShader: string, color: string) => {
    const o = new T.Points(
      g,
      new T.ShaderMaterial({
        uniforms: { time, scale, c: { value: new T.Color().setStyle(color, T.LinearSRGBColorSpace) } },
        vertexShader: 'attribute float seed;uniform float time,scale;varying float a;' + vertexShader,
        fragmentShader: `uniform vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c,a*smoothstep(1.,.1,d));}`,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    o.frustumCulled = false
    room.add(o)
    return o
  }
  const dust = points(
    scatter(170, () => [r(-5.5, 5.5), r(0.3, 3.6), r(-3.8, 3.4)]),
    `void main(){float t=time*(.16+.2*seed),q=seed*43.;
 vec3 p=position+vec3(sin(t+q)*.32,sin(t*.7+q*2.)*.22,cos(t*.8+q)*.3);
 vec4 v=viewMatrix*modelMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
 // Seen best beside the lamps, and never as a speck in the eye.
 float lit=exp(-.9*distance(p,vec3(0.,1.1,-1.5)))+exp(-.8*distance(p,vec3(1.9,1.8,3.)))+exp(-.9*distance(p,vec3(-3.4,1.6,2.6)));
 a=(.06+.75*min(1.,lit))*(.55+.45*sin(time*.9+q))*smoothstep(.35,.9,-v.z);
 gl_PointSize=clamp(scale*(.006+.007*seed)/-v.z,1.,9.);}`,
    '#ffdca8',
  )
  const stars = points(
    scatter(70, () => [r(-24, 24), r(7.5, 16), -21.8]),
    `void main(){vec4 v=viewMatrix*modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;
 float w=.5+.5*sin(time*(.8+2.4*seed)+seed*90.);a=.15+.75*w*w;
 gl_PointSize=clamp(scale*(.05+.05*seed)/-v.z,1.,5.);}`,
    '#dfe8ff',
  )
  const streak = new T.Mesh(
    new T.PlaneGeometry(2.6, 0.035),
    new T.ShaderMaterial({
      uniforms: { k: { value: 0 } },
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float k;varying vec2 v;void main(){gl_FragColor=vec4(.9,.95,1.,k*v.x*v.x*(1.-abs(v.y*2.-1.)));}`,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  streak.visible = false
  room.add(streak)
  let fall = 9,
    wait = 14
  return {
    update(dt: number, still: boolean, height: number, fov: number) {
      if (!still) time.value += dt
      scale.value = height / (2 * Math.tan(T.MathUtils.degToRad(fov / 2)))
      dust.visible = !still
      stars.visible = true
      wait -= dt
      fall += dt
      if (wait < 0 && !still) {
        wait = r(18, 40)
        fall = 0
        streak.position.set(r(-8, 6), r(8, 12), -21.5)
        streak.rotation.z = -r(0.25, 0.6)
      }
      const k = fall / 0.8
      streak.visible = k < 1 && !still
      if (!streak.visible) return
      streak.translateX(dt * 9)
      streak.material.uniforms.k.value = Math.sin(Math.PI * k)
    },
  }
}
