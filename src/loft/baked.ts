import * as T from 'three'

// Blender has already worked out the light. Each group carries one finished picture and, where needed, a second one
// holding only what a switchable light adds, so turning it on or off costs nothing. `gain` brightens or dims a whole piece.
const shader = {
  vertexShader: `varying vec2 U;void main(){U=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform sampler2D base,lamp;uniform float power,gain;varying vec2 U;
 void main(){gl_FragColor=vec4((texture2D(base,U).rgb+power*texture2D(lamp,U).rgb)*gain,1.);}`,
}
export function baked(
  base: T.Texture,
  lamp: T.Texture | undefined,
  power: { value: number },
  gain = { value: 1 },
) {
  for (const t of [base, lamp]) {
    if (!t) continue
    t.colorSpace = T.NoColorSpace
    t.flipY = false
    t.needsUpdate = true
  }
  return new T.ShaderMaterial({
    ...shader,
    uniforms: {
      base: { value: base },
      lamp: { value: lamp ?? null },
      power: lamp ? power : { value: 0 },
      gain,
    },
  })
}
