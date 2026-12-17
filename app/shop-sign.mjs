// North elevation, Broncos SAP meeting 3, slide 25. Hand-drawn strokes
// in cap-height units, read from the plaza looking south. The right side
// of the text is west, so reading order runs toward decreasing local x.
const text='LOCOMOTIVE SHOP'
const widths={L:.49,O:.63,C:.6,M:.75,T:.57,I:.15,V:.64,E:.5,S:.56,H:.61,P:.56,' ':.48}
const height=.77,stroke=.15,wall=-.02,front=wall-.05
const glow=[1,.88,.53],metal=[.61,.43,.225]
const advance=(9.7-height*[...text].reduce((sum,c)=>sum+widths[c],0))/(text.length-1)

export function shopSign({quad}){
  let x=13.05+9.7/2
  const point=([u,v],y)=>[x-height*u,y,14.48+height*(v-.5)]
  // Metal returns connect the illuminated face back to the brick.
  function edge(a,b){
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)
    quad(point(a,front),point(a,wall),point(b,wall),point(b,front),
      metal,0,[-dz/length,0,-dx/length])
  }
  // Each pair spans a stroke from right to left along its direction.
  function ribbon(pairs,closed=false){
    if(closed)pairs.push(pairs[0])
    for(let j=1;j<pairs.length;j++){
      const [a,d]=pairs[j-1],[b,c]=pairs[j]
      quad(point(a,front),point(b,front),point(c,front),point(d,front),glow,3,[0,1,0])
      edge(a,b)
      edge(c,d)
    }
    if(!closed){
      edge(pairs[0][1],pairs[0][0])
      edge(...pairs.at(-1))
    }
  }
  const bar=(l,b,r,t)=>ribbon([[[l,b],[l,t]],[[r,b],[r,t]]])
  // Clockwise half-ellipse, with a smaller arc for the counter.
  function arc(u,v,rx,ry,start){
    return Array.from({length:13},(_,i)=>{
      const a=start-i*Math.PI/12
      const at=d=>[u+(rx-d)*Math.cos(a),v+(ry-d)*Math.sin(a)]
      return [at(stroke),at(0)]
    })
  }
  function ess(){
    // Two rounded bowls joined on a slanted spine.
    const pairs=[]
    for(const [a,b,c,d] of [
      [[.48,.756],[.47,.986],[.073,.972],[.085,.74]],
      [[.085,.74],[.097,.481],[.485,.57],[.485,.277]],
      [[.485,.277],[.485,.012],[.083,.022],[.075,.248]]
    ]){
      for(let i=pairs.length?1:0;i<=10;i++){
        const t=i/10,s=1-t
        const [u,v]=a.map((p,j)=>s**3*p+3*s*s*t*b[j]+3*s*t*t*c[j]+t**3*d[j])
        const [dx,dz]=a.map((p,j)=>s*s*(b[j]-p)+2*s*t*(c[j]-b[j])+t*t*(d[j]-c[j]))
        const k=stroke/2/Math.hypot(dx,dz)
        pairs.push([[u+dz*k,v-dx*k],[u-dz*k,v+dx*k]])
      }
    }
    ribbon(pairs)
  }

  for(const letter of text){
    const w=widths[letter],s=stroke
    switch(letter){
      case 'L':
        bar(0,0,s,1)
        bar(s,0,w,s)
        break
      case 'O':
      case 'C': {
        const r=letter==='O' ? .415 : .36
        ribbon([...arc(w/2,r,w/2,r,0),...arc(w/2,1-r,w/2,r,-Math.PI)],letter==='O')
        break
      }
      case 'M':
        bar(0,0,s,1)
        bar(w-s,0,w,1)
        ribbon([[[s,.59],[s,1]],[[w/2,.17],[w/2,.56]],[[w-s,.59],[w-s,1]]])
        break
      case 'T':
        bar(0,1-s,w,1)
        bar((w-s)/2,0,(w+s)/2,1-s)
        break
      case 'I':
        bar(0,0,w,1)
        break
      case 'V':
        ribbon([[[0,1],[.16,1]],[[.225,0],[w/2-.009,.31]],[[w-.225,0],[w/2+.009,.31]],[[w,1],[w-.16,1]]])
        break
      case 'E':
        bar(0,0,s,1)
        bar(s,0,w,s)
        bar(s,.43,w-.05,.43+s)
        bar(s,1-s,w,1)
        break
      case 'S':
        ess()
        break
      case 'H':
        bar(0,0,s,1)
        bar(w-s,0,w,1)
        bar(s,.43,w-s,.43+s)
        break
      case 'P':
        bar(0,0,s,1)
        ribbon([[[s,1-s],[s,1]],...arc(.28,.7,.28,.3,Math.PI/2),[[s,.4+s],[s,.4]]])
        break
    }
    x-=w*height+advance
  }
}
