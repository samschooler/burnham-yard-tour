// Right handed local frame in metres. X east, Y north, Z up.
export const radians = Math.PI / 180
export const feet = 0.3048

export function localFrame([lon, lat]) {
  // Linearization of WGS84 about the subset midpoint. For this small site only.
  const e2 = 0.0066943799901413165
  const d = 1 - e2 * Math.sin(lat * radians) ** 2
  const xScale = radians * 6378137 * Math.cos(lat * radians) / Math.sqrt(d)
  const yScale = radians * 6378137 * (1 - e2) / d ** 1.5
  return {
    project: ([x, y]) => [(x - lon) * xScale, (y - lat) * yScale],
    unproject: ([x, y]) => [x / xScale + lon, y / yScale + lat],
  }
}

export function bounds(points) {
  let left = Infinity, bottom = Infinity, right = -Infinity, top = -Infinity
  for (const [x,y] of points) {
    left = Math.min(left,x)
    right = Math.max(right,x)
    bottom = Math.min(bottom,y)
    top = Math.max(top,y)
  }
  return {left, bottom, right, top, center: [(left+right)/2, (bottom+top)/2],
    radius: Math.hypot(right-left,top-bottom)/2}
}

function polygons(geometry) {
  if (geometry?.type === 'Polygon') return [geometry.coordinates]
  if (geometry?.type === 'MultiPolygon') return geometry.coordinates
  throw Error('Expected polygonal roofprints')
}

function ringArea(ring) {
  let area = 0
  for (let i=1; i<ring.length; i++) {
    const [x,y] = ring[i-1], [u,v] = ring[i]
    area += x*v - y*u
  }
  return Math.abs(area/2)
}

export function prepare(collection) {
  if (collection.type !== 'FeatureCollection' || !collection.features?.length)
    throw Error('No roofprint features')
  const crs = collection.crs?.properties?.name
  if (collection.crs && !/(4326|CRS84)$/i.test(crs)) throw Error('Expected WGS84')
  const raw = collection.features.map(f => polygons(f.geometry))
  const points = raw.flat(3)
  if (!points.length || points.some(([x,y]) => !Number.isFinite(x) || !Number.isFinite(y)
      || Math.abs(x)>180 || Math.abs(y)>90)) throw Error('Invalid longitude or latitude')
  const frame = localFrame(bounds(points).center)
  const extent = bounds(points.map(frame.project))
  if (!extent.radius || extent.radius>5000) throw Error('Expected a site-scale subset')
  const ids = new Set()
  const records = collection.features.map(({properties:p}, index) => {
    const id = p.OBJECTID
    if (!Number.isSafeInteger(id) || ids.has(id)) throw Error('Invalid or duplicate OBJECTID')
    ids.add(id)
    const parts = raw[index].map(part => {
      if (!part.length) throw Error('Empty polygon')
      return part.map(ring => {
        const end = ring.at(-1)
        if (ring.length<4 || end[0]!==ring[0][0] || end[1]!==ring[0][1])
          throw Error('Unclosed ring')
        return ring.map(frame.project)
      })
    })
    const area = parts.reduce((sum, [shell, ...holes]) =>
      sum + ringArea(shell) - holes.reduce((a,h)=>a+ringArea(h),0), 0)
    if (!(area>0)) throw Error('Empty roofprint')
    const height = Number.isFinite(p.BLDG_HEIGH) && p.BLDG_HEIGH>0 ? p.BLDG_HEIGH * feet : 0
    return {id, parts, area, height, properties:p, box:bounds(parts.flat(2))}
  }).sort((a,b)=> b.area-a.area || a.id-b.id)
  return {records, frame, extent}
}

// Even-odd fill of simple polygons with interior rings. Split at every vertex
// northing so boundary segments cannot change order within an open strip.
export function buildMesh(records) {
  const faces = [], outlines = []
  records.forEach(({parts, height:h}, index) => {
    const add = (a,b,c,shade) => {
      // Strip tips can coincide, including after conversion to the GL buffer.
      const [x,y,z]=a.map(Math.fround)
      const ux=Math.fround(b[0])-x, uy=Math.fround(b[1])-y, uz=Math.fround(b[2])-z
      const vx=Math.fround(c[0])-x, vy=Math.fround(c[1])-y, vz=Math.fround(c[2])-z
      if (uy*vz===uz*vy && uz*vx===ux*vz && ux*vy===uy*vx) return
      for (const p of [a,b,c]) faces.push(...p,shade,index+1)
    }
    for (const rings of parts) {
      const edges = []
      for (const ring of rings) {
        for (let i=1; i<ring.length; i++) {
          const [x,y] = ring[i-1], [u,v] = ring[i]
          const length = Math.hypot(u-x,v-y)
          if (!length) continue
          const a=[x,y,h], b=[u,v,h]
          outlines.push(...a,0,index+1,...b,0,index+1)
          if (h) {
            // Abstract directional contrast, independent of winding.
            const shade = .18 + .35 * Math.abs((u-x)*.85 + (v-y)*.52)/length
            add([x,y,0],[u,v,0],b,shade)
            add(b,a,[x,y,0],shade)
          }
          if (v!==y) edges.push({min:Math.min(v,y),max:Math.max(v,y),
            at:t=>x+(t-y)*(u-x)/(v-y)})
        }
      }
      const levels = [...new Set(rings.flat().map(p=>p[1]))].sort((a,b)=>a-b)
      for (let i=1; i<levels.length; i++) {
        const lo=levels[i-1], hi=levels[i], mid=(lo+hi)/2
        const active = edges.filter(e=>e.min<=lo && e.max>=hi)
          .sort((a,b)=>a.at(mid)-b.at(mid))
        if (active.length%2) throw Error('Unpaired ring edges')
        for (let j=0; j<active.length; j+=2) {
          const l=active[j], r=active[j+1]
          const a=[l.at(lo),lo,h], b=[r.at(lo),lo,h], c=[r.at(hi),hi,h], d=[l.at(hi),hi,h]
          add(a,b,c,1)
          add(a,c,d,1)
        }
      }
    }
  })
  return {faces:new Float32Array(faces), outlines:new Float32Array(outlines)}
}

export function occupied(records,x,y,radius=0) {
  return records.some(({box,parts,height}) => height && x>=box.left-radius && x<=box.right+radius &&
    y>=box.bottom-radius && y<=box.top+radius && parts.some(rings=>{
      let inside=false
      for (const ring of rings) {
        for (let i=1; i<ring.length; i++) {
          const [a,b]=ring[i-1], [u,v]=ring[i]
          if (radius>0) {
            const dx=u-a, dy=v-b, len2=dx*dx+dy*dy
            const t=len2 ? Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/len2)) : 0
            if ((x-a-t*dx)**2+(y-b-t*dy)**2<=radius*radius) return true
          }
          if ((b>y)!==(v>y) && x<a+(u-a)*(y-b)/(v-b)) inside=!inside
        }
      }
      return inside
    }))
}
