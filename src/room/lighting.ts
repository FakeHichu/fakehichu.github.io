import * as T from 'three'
import { room, anchors } from './layouts'
import { lights, type Settings } from './settings'
import { finishNames } from './finishes'

export function lighting(noise: T.Texture) {
  const color = () => ({ value: new T.Color() })
  const uniforms = {
    bulb: { value: new T.Vector3() },
    reflected: { value: new T.Vector3() },
    windowAt: { value: new T.Vector3(...anchors.pane) },
    deskInv: { value: new T.Matrix4() },
    shelfAt: { value: new T.Vector3() },
    bedAt: { value: new T.Vector3() },
    size: { value: new T.Vector3(room.width / 2, room.height, room.depth / 2) },
    noise: { value: noise },
    power: { value: 1 },
    exposure: { value: 1 },
    pulse: { value: 1 },
    ambient: color(),
    moon: color(),
    lamp: color(),
    monitor: color(),
    bedside: color(),
    ceiling: color(),
    string: color(),
    indicator: color(),
    apartments: color(),
  }
  function configure(s: Settings) {
    for (const name of Object.keys(lights) as (keyof typeof lights)[]) {
      const v = s.lights[name]
      uniforms[name].value.set(v.color).multiplyScalar(v.intensity)
    }
    uniforms.exposure.value = s.exposure
  }
  return { uniforms, configure }
}

// One material program for every opaque batch. Parameters are constant across each triangle.
export const shader = {
  vertexShader: `
 attribute vec4 tint, response;
 attribute vec3 emission, localPoint;
 varying vec3 P,N,Q,E;varying vec4 C,R;
 void main(){
 C=tint;R=response;E=emission;Q=localPoint;
 P=(modelMatrix*vec4(position,1.)).xyz;
 N=mat3(modelMatrix)*normal;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,
  fragmentShader: `
 ${finishNames.map((k, i) => 'const float ' + k.toUpperCase() + '=' + i + '.0;').join('\n')}
 varying vec3 P,N,Q,E;varying vec4 C,R;
 uniform vec3 ambient,moon,lamp,monitor,bedside,ceiling,string,indicator;
 uniform mat4 deskInv;
 uniform vec3 bulb,reflected,windowAt,bedAt,shelfAt,size;
 uniform float power,exposure,pulse;
 uniform sampler2D noise;
 float sq(vec3 x){return dot(x,x);}
 float tex(vec2 q){return texture2D(noise,q).r-.5;}
 float spec(vec3 n,vec3 h,float rough){return pow(max(dot(n,normalize(h)),0.),mix(110.,7.,rough));}
 void main(){
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
 vec3 v=normalize(cameraPosition-P);
 float k=floor(C.a+.5);
 vec2 uv=(abs(n.y)>.72?Q.xz:abs(n.z)>.64?Q.xy:Q.zy)/R.z;
 float fine=tex(uv*3.),mottle=tex(uv*.12),grain=fine;
 vec3 base=C.rgb;
 if(k==WALNUT||k==OAK){
 vec2 a=uv;
 a.y+=.007*sin(11.*a.x+14.*a.y)+.005*tex(a*.07);
 grain=tex(a*vec2(.038,.88))*.92+tex(a*vec2(.012,.29))*.68+fine*.24;
 base*=1.+.44*grain+.09*sin(a.y*248.+grain*2.);
 }else if(k==COTTON||k==FABRIC){
 grain+=.17*sin(uv.x*584.)+.14*sin(uv.y*701.);
 base*=1.+.25*grain+.09*mottle;
 }else if(k==BRUSHED){grain=tex(uv*vec2(.06,1.2));base*=1.+grain*.23;}
 else base*=1.+R.w*(fine+1.28*mottle+.75*tex(uv*.027));
 n=normalize(n+R.w*grain*vec3(.64,.31,.43));
 vec3 l=bulb-P,w=windowAt-P,m=reflected-P;
 float edge=pow(1.-clamp(dot(n,v),0.,1.),3.);
 float rough=clamp(R.x+grain*.07,.05,1.);
 float ao=(.47+.53*smoothstep(.0,.44,P.y))*(.6+.4*smoothstep(.0,.24,size.y-P.y));
 float corner=min(size.x-abs(P.x),size.z-abs(P.z));
 if(abs(n.y)>.68)ao*=.54+.46*smoothstep(0.,.26,corner);
 else if(abs(n.z)>.8)ao*=.48+.52*smoothstep(0.,.38,size.x-abs(P.x));
 else ao*=.53+.47*smoothstep(0.,.45,size.z-abs(P.z));
 float dl=max(dot(n,normalize(l)),0.);
 float drop=power*(.115+.98*smoothstep(-.17,.36,l.y))/(.052+sq(l));
 vec3 desk=(deskInv*vec4(P,1.)).xyz;
 float under=(1.-smoothstep(.70,.772,desk.y))*(1.-smoothstep(.78,.97,abs(desk.x)))*(1.-smoothstep(.36,.65,abs(desk.z)));
 drop*=1.-.96*under;
 ao*=1.-.5*under;
 float blue=1./(.64+sq(w)*.62);
 float glow=.196/(.16+sq(m));
 vec3 light=ambient*(.88+.27*n.y-.12*n.x)*ao;
 light+=moon*blue*(.15+.84*max(0.,dot(n,normalize(w))))*ao;
 light+=lamp*drop*(.14+.74*dl);
 light+=monitor*glow*(.22+.78*max(0.,dot(n,normalize(m))));
 light+=ceiling*(.33+.67*max(0.,n.y))/(.5+sq(vec3(0.,size.y-.13,0.)-P)*.43);
 light+=bedside*(.18+.37*smoothstep(.0,.35,bedAt.y-P.y))/(.062+sq(bedAt-P));
 light+=string*.081/(.18+sq((shelfAt-P)*vec3(.78,1.9,1.32)));
 vec3 rgb=base*light;
 // Low frequency bounce from warm wood and cool glass, including the desk wall.
 rgb+=lamp*drop*vec3(.032,.022,.017)*(.6+dl)+moon*blue*(.016+.036*edge);
 rgb+=vec3(.003,.004,.009)*ao;
 rgb+=moon*blue*.11*max(0.,dot(n,normalize(w)))*(.24+edge);
 float ledge=length((P-shelfAt+vec3(0.,.02,.26))*vec3(1.28,5.,5.));
 rgb*=.55+.45*smoothstep(.04,1.,ledge);
 if(k==PLASTER){
    float jamb=length(vec2(max(abs(w.x)-.78,0.),max(abs(w.y)-.805,0.)));
    rgb+=moon*.103*exp(-jamb*4.-abs(w.z)*3.);
    rgb*=.72+.28*smoothstep(0.,.48,min(size.x-abs(P.x)+abs(n.x),size.z-abs(P.z)+abs(n.z)));
 }
 
 vec3 shine=mix(vec3(.038),base,R.y)*(1.-rough*.84);
 rgb+=shine*(lamp*drop*spec(n,v+normalize(l),rough)+moon*blue*spec(n,v+normalize(w),rough));
 if(k==BRUSHED)rgb+=vec3(.44,.52,.62)*(.028+edge*.28+.75*pow(max(0.,dot(reflect(-v,n),normalize(vec3(-.26,.08,.96)))),32.));
 if(k==FABRIC||k==COTTON)rgb+=light*(edge*.094+.013);
 if(k==BRUSHED)rgb+=vec3(.22,.24,.3)*pow(abs(sin(atan(n.z,n.x)*3.0)),12.)*abs(n.x);
 if(k==WALNUT)rgb*=.78;
 if(k==ENAMEL)rgb+=lamp*power*pow(max(dot(n,normalize(vec3(-.57,.7,.54))),0.),26.)*.21;
 
 if(k==BULB||k==ENAMEL||k==SHADE)rgb+=E*lamp*power;
 if(k==STRING)rgb+=E*string;
 if(k==INDICATOR)rgb+=E*indicator*pulse;
 if(k==BEDSIDE)rgb+=E*bedside;
 if(k==CEILING)rgb+=E*ceiling;
 rgb=max(vec3(0.),rgb*exposure);
 gl_FragColor=vec4(rgb/(1.+rgb*.77),1.);
 #include <colorspace_fragment>
 }`,
}
