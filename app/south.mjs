import {xy} from './plan.mjs'
// The axonometric shows light horizontal floor bands. Recesses, bay spacing,
// surfaces and the height of each course are examples, not elevations.
export function southBuilding({site,cap,quad,place}){
  const [name,floors,,outline,{pad,base,hole,core}]=site
  const roof=4.7+(floors-1)*3.62
  const ash=[.79,.773,.73],rim=[.9,.87,.805],trim=[.34,.332,.318],glass=[.392,.472,.502],membrane=[.555,.551,.533]
  function shell(loop,z0,z1,inner=false){
    const ring=loop.map(xy)
    const sign=(inner?-1:1)*Math.sign(ring.reduce((sum,[x,y],i)=>{
      const [a,b]=ring[(i+1)%ring.length]
      return sum+x*b-y*a
    },0))
    for(let i=0;i<ring.length;i++){
      const [x,y]=ring[i],[a,b]=ring[(i+1)%ring.length]
      const len=Math.hypot(a-x,b-y),dx=(a-x)/len,dy=(b-y)/len
      const n=[sign*dy,-sign*dx,0]
      const p=(d,h,r=0)=>[x+d*dx+r*n[0],y+d*dy+r*n[1],h]
      const face=(l,r,h,k,c,d=0,m=0)=>quad(p(l,h,d),p(r,h,d),p(r,k,d),p(l,k,d),c,m,n,r-l,k-h)
      const count=Math.max(1,Math.round(len/3.1))
      for(let h=z0;h<z1-.01;){
        const top=Math.min(z1,h+(h===0?4.7:3.62))
        const low=h+(h===0?.25:.74),high=top-.46
        face(0,len,h,low,ash)
        face(0,len,low,high,glass)
        face(0,len,high,top,rim,.08)
        face(0,len,high-.14,high,trim,.065)
        quad(p(0,top),p(len,top),p(len,top,.08),p(0,top,.08),rim)
        for(let j=0;j<count;j++){
          const u=j*len/count,r=(j+1)*len/count
          face(u,Math.min(u+.31,r),low,high,ash,.047)
          face((u+r)/2-.043,(u+r)/2+.043,low,high,trim,.03)
          if(h===0)face(u,r,3.31,3.44,trim,.033)
        }
        h=top
      }
      face(0,len,z1,z1+.29,ash)
      quad(p(0,z1+.29),p(len,z1+.29),p(len,z1+.29,-.2),p(0,z1+.29,-.2),rim)
      face(0,len,z1,z1+.29,trim,-.2)
    }
  }
  if(pad){
    cap(pad.map(xy),4.7,membrane,14,true).name=name
    shell(pad,0,4.7)
  }
  const lower=pad||base?4.7:0
  cap(outline.map(xy),roof,[.639,.628,.612],14,true,hole?[hole.map(xy)]:[]).name=name
  shell(outline,lower,roof)
  if(hole){
    shell(hole,lower,roof,true)
    for(const [i,[u,v]] of hole.entries())if(i%2===0){
      const cx=hole.reduce((s,p)=>s+p[0],0)/hole.length,cy=hole.reduce((s,p)=>s+p[1],0)/hole.length
      place('tree'+i%3,...xy([.65*u+.35*cx,.65*v+.35*cy]),.69,i,lower)
    }
  }
  if(core){
    const [u,v,w,h,theta]=core
    const box=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>xy([u+(a*w*Math.cos(theta)+b*h*Math.sin(theta))/2,v+(b*h*Math.cos(theta)-a*w*Math.sin(theta))/2]))
    cap(box,roof+1.68,rim)
    for(const [i,p] of box.entries()){
      const q=box[(i+1)%4],d=Math.hypot(q[0]-p[0],q[1]-p[1])
      quad([...p,roof],[...q,roof],[...q,roof+1.68],[...p,roof+1.68],ash,0,[(p[1]-q[1])/d,(q[0]-p[0])/d,0])
    }
  }
}

export function southStreets({strip,place,cap,phase=()=>{}}){
  const lawn=[.5,.61,.312],road=[.36,.38,.39],walk=[.77,.747,.702]
  function street(line){
    strip(line,14.6,walk,.029)
    strip(line,7.4,road,.035)
  }
  // August IMP p. 65 horizontal phasing, slides 9–10. Split on straight
  // tangents so the two strip widths meet when the later roads appear.
  const west=[88,1450]
  const middle=[230+(1506-1462)/(1746-1462),1506]
  const east=[369-(1506-1478)/(1725-1478),1506]
  cap([[51,1259],[138,1264],[233,1430],[371,1430],[411,1359],[454,1418],[454,1730],[356,1750],[110,1750],[85,1728],[84,1558],[52,1430]].map(xy),.018,lawn,8)
  street([[52,1244],[56,1350],[65,1429],[82,1444],west])
  street([[153,1251],[162,1279],[212,1395],[224,1438],[230,1462],middle])
  street([east,[369,1478],[380,1427],[415,1354]])

  phase(6)
  street([west,[94,1456],[103,1469],[108,1487],[109,1506],[106,1526],
    [91,1556],[91,1705],[96,1725],[108,1740],[128,1746],[346,1746],
    [360,1741],[368,1725],east])
  street([middle,[231,1746]])
  // Station forecourt at the curved frontage street.
  cap([[51,1463],[74,1468],[93,1484],[99,1504],[95,1528],[78,1553],[52,1555]].map(xy),.034,[.819,.755,.641],5)
  phase(7)

  for(const u of [78,99,220,241,360,379])for(let v=1279;v<1730;v+=16){
    if((u<=99&&v<1575)||(u>=220&&v<1460)||Math.abs(v-1506)<23)continue
    place('tree'+v%3,...xy([u,v]),.79,u+v,.035,0,v>1506?6:7)
  }
  for(const u of [68,200,265,330])for(let i=0;i<4;i++){
    const v=u===68?1342+i*19:1506+(i%2?1:-1)*13
    place('ped'+i,...xy([u+i*2,v]),1,i,.04)
  }
  strip([[109,1506],[464,1506]],77*.3048,walk,.037)
  strip([[109,1506],[464,1506]],36*.3048,road,.039)
  for(const s of [-1,1])for(const [a,b] of [[123,214],[250,349],[388,456]]){
    strip([[a,1506],[b,1506]],2.44,lawn,.04,8,s*7.4)
    for(let u=a+5;u<b;u+=13)place('tree'+u%3,...xy([u,1506+s*10.7]),.84,u,.044)
  }
}
