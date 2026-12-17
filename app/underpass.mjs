// Denver December 2026 SAP pp. 106–107, looking west. Illustrative only.
// Retain the August IMP p.22 horizontal section and mobility.mjs rail span.
// The raised profile, planting pockets, seats and light fixtures are design
// examples. Neither grades nor drainage connections are documented here.
import {xy,scale} from './plan.mjs'
import {railX,railZ} from './mobility.mjs'
import {mesh} from './streetlife.mjs'

const ft=.3048, inner=16*ft, outer=22*ft, bed=26.25*ft
const paving=.051, concrete=[.815,.791,.73], metal=[.165,.197,.202]
const green=[.22,.54,.405], white=[.96,.94,.84], light=[1,.91,.71]
const [cx,cy]=xy([railX(23),23])
const east=u=>cx+(u-railX(23))*scale

// The underlying green and white lanes continue through every break.
// Match their surface and paint exactly at the ends of the shallow ramps.
function track({quad,tri},s,start,end){
  const edge=(u,d,z)=>[east(u),cy+s*d,z]
  const rows=[[start,.06],[start+6,.184],[end-6,.184],[end,.06]]
  for(let i=1;i<rows.length;i++){
    const [a,h]=rows[i-1],[b,k]=rows[i]
    const band=(l,r,lift,col)=>{
      if(s<0)[l,r]=[r,l]
      quad(edge(a,l,h+lift),edge(b,l,k+lift),edge(b,r,k+lift),edge(a,r,h+lift),col)
    }
    band(inner,outer,0,green)
    for(const d of [inner,outer]){
      band(d-.055,d+.055,.004,white)
      const lip=d+(d===inner?-.055:.055)
      const p=edge(a,lip,.064),q=edge(b,lip,.064)
      const r=edge(b,lip,k+.004),t=edge(a,lip,h+.004)
      const face=(x,y,z)=>s*(d===inner?1:-1)>0?tri(x,y,z,concrete):tri(z,y,x,concrete)
      if(k>.06)face(p,q,r)
      if(h>.06)face(p,r,t)
    }
  }
}

// Q2 (p.72), Q4 (p.78). A low rim with inlet gaps and a recessed soil
// surface in the 8.5 ft landscape strip. Keep the full 8 ft sidewalk clear.
function garden({block},place,x,s,i){
  const y=cy+s*bed
  block(x,y,paving,5.1,2,.037,[.315,.252,.18])
  for(const end of [-1,1]){
    block(x+end*2.61,y,paving,.12,2.24,.154,concrete)
    block(x+end*1.48,y-s*1.06,paving,2.14,.12,.154,concrete)
  }
  block(x,y+s*1.06,paving,5.1,.12,.154,concrete)
  block(x,y-s*1.06,paving,.82,.12,.041,metal)
  for(let j=-3;j<=3;j++)block(x+j*.11,y-s*1.06,.092,.036,.12,.02,concrete)
  place('tree'+i%3,x,y,1+(i%3)*.025,i*2.41,.088)
  for(const offset of [-1.55,0,1.55])
    place('verge',x+offset,y,.78,offset<0?-Math.PI/2:Math.PI/2,.062)
}

// Q5 p.81. Slatted seats facing out toward the pedestrian walk.
function seat({block},x,s){
  const y=cy+s*8.36, timber=[.685,.401,.212]
  for(const dx of [-.63,.63]){
    block(x+dx,y,paving,.091,.43,.405,metal)
    block(x+dx,y-s*.235,.436,.091,.055,.439,metal)
  }
  for(let i=-2;i<=2;i++)block(x,y+s*i*.098,.456,1.84,.083,.05,timber)
  for(let i=0;i<3;i++)block(x,y-s*.186,.579+i*.103,1.84,.047,.086,timber)
}

function lamp({rod},x,s){
  const y=cy+s*7.37
  const part=(a,b,r,t,color=metal,mat=0)=>rod([x,y,a],[x,y,b],r,color,10,mat,true,t)
  part(paving,.42,.128,.091)
  part(.42,3.84,.073,.049)
  part(3.84,3.95,.082,.182)
  part(3.95,4.25,.155,.225,light,3)
  part(4.25,4.34,.317,.083)
}

// Braided light tubes below the girders, clear of mobility's wall lights.
// Only the warm strand uses the renderer's single emissive material.
function canopy({join,rod}){
  const soffit=railZ(23)-.89
  for(const dx of [-4.79,0,4.79]){
    for(let j=-2;j<=2;j++){
      const y=cy+5.4*j
      rod([cx+dx,y,soffit],[cx+dx,y,soffit-.105],.031,metal)
      rod([cx+dx-.27,y,soffit-.105],[cx+dx+.27,y,soffit-.105],.034,metal)
    }
    for(const [i,color] of [light,[.14,.695,.725],[.865,.474,.219]].entries()){
      let prev
      for(let k=0;k<=96;k++){
        const t=k/96,phase=2*Math.PI*(4*t+i/3)
        const x=cx+dx+.2*Math.cos(phase),y=cy+21.6*(t-.5)
        const z=soffit-.332+.132*Math.sin(phase)
        // At each hanger the two coloured strands share a vertical.
        if(k%24===0&&i!==1)rod([x,y,soffit-.105],[x,y,z],.016,metal,5)
        const ring=Array.from({length:6},(_,j)=>{
          const a=j*Math.PI/3
          return [x+.047*Math.cos(a),y,z-.047*Math.sin(a)]
        })
        if(prev)join(prev,ring,color,i===0?3:0)
        prev=ring
      }
    }
  }
}

export function underpass({strip,place,batches}){
  const g=mesh()
  for(const s of [-1,1]){
    // Keep transitions away from Parkway and Osage. Leave the former
    // Pecos approach and Mile High Line mouth open west of RTD.
    for(const [a,b] of [[540,563],[595,721]]){
      track(g,s,a,b)
      strip([[a,23],[b,23]],8*ft,[.815,.795,.747],.054,5,s*34.5*ft)
    }
    // 12–13 plan units (27–29.5 ft) on center where unobstructed.
    for(const [i,u] of [546,558,601,632,645,658,671,684,697,710].entries())
      garden(g,place,east(u),s,i+(s>0?1:0))
    for(const u of [552,605.8,626,651.5,677.5,703.5])lamp(g,east(u),s)
    for(const u of [552,690.5])seat(g,east(u),s)
  }
  canopy(g)
  batches.push({vertices:g.finish()})
}
