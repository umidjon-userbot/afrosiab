import {useEffect,useRef,useState} from 'react'
import * as T from 'three'

// Normalised photo coordinates. Depth encodes visible folds only, in arbitrary units.
// Each vertex stays on its original camera ray, including the staircase and jambs.
function surface(view:number, aspect:number){
  const mesh=new T.PlaneGeometry(2*aspect,2,360,220)
  const {position,uv}=mesh.attributes
  for(let i=0;i<position.count;i++){
    const u=uv.getX(i), v=1-uv.getY(i)
    let depth=0
    if(view===0){
      const x=u*720,y=v*406
      depth=(y-240)*.001
      if(y>=168&&y<238) depth+=.055
      if(y>206&&y<238&&x>296&&x<426) depth+=.19
      if(y>245&&y<308&&x>254&&x<468) depth-=.105
      if(y>=308){
        depth=.068+(y-308)*.006
        for(const [a,b] of [[308,310],[314,316],[319,321],[326,337],[351,364],[378,388]]){
          depth+=.085*Math.min(1,Math.max(0,(y-a)/(b-a)))
        }
      }
    } else {
      // Reproject the two adjoining mural planes, never extrapolate past the frame.
      const [corner,slope,left,right,top,ls,rs]=[
        [130,11,.59,.86,73,.14,.43],[282,-7,.84,.62,24,.61,.14],
        [400,3,.55,1.38,91,.34,.19],[65,-6,1.35,.51,46,.29,.32]
      ][view-1]
      const dx=u*480-corner-v*slope
      const wall=Math.abs(dx)*(dx<0?left:right)/160
      const ceiling=Math.max(0,top-v*320-Math.abs(dx)*(dx<0?ls:rs))/110
      depth=3-3/(1+(wall+ceiling)/3)
    }
    const scale=1-depth/3
    position.setXYZ(i,position.getX(i)*scale,position.getY(i)*scale,depth)
  }
  return mesh
}

export default function Relief({src,view,hint}:{src:string,view:number,hint:string}){
  const host=useRef<HTMLDivElement>(null)
  const move=useRef<(x:number,y:number,z:number)=>void>(()=>{})
  const [flat,setFlat]=useState(false)
  useEffect(()=>{
    const box=host.current!
    let renderer:T.WebGLRenderer
    try { renderer=new T.WebGLRenderer({antialias:true,alpha:false}) } catch {setFlat(true);return}
    const gl=renderer, aspect=view?1.5:720/406
    const camera=new T.PerspectiveCamera(2*Math.atan(1/3)*180/Math.PI,aspect,.1,12)
    const scene=new T.Scene(), geo=surface(view,aspect)
    let active=true,zoom=1, yaw=0,panX=0,panY=0
    function draw(){
      if(!active)return
      const angle=yaw*(view ? .21 : .26)
      camera.position.set(Math.sin(angle)*3,0,3*Math.cos(angle))
      camera.lookAt(0,0,0)
      camera.zoom=zoom*(1+1.1*Math.abs(angle))
      camera.setViewOffset(2,2,panX,panY,2,2)
      camera.aspect=aspect
      camera.updateProjectionMatrix()
      gl.render(scene,camera)
    }
    const tex=new T.TextureLoader().load(src,draw,undefined,()=>active&&setFlat(true))
    tex.colorSpace=T.SRGBColorSpace
    const mat=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide})
    scene.add(new T.Mesh(geo,mat))
    box.appendChild(gl.domElement)
    const observer=new ResizeObserver(()=>{
      gl.setPixelRatio(Math.min(devicePixelRatio,2))
      gl.setSize(box.clientWidth,box.clientHeight)
      draw()
    })
    observer.observe(box)
    const clamp=(n:number,m:number)=>Math.max(-m,Math.min(m,n))
    move.current=(x,y,z)=>{
      if(z===0){yaw=panX=panY=0;zoom=1}
      zoom=Math.max(1,Math.min(4,zoom*(z||1)))
      if(zoom===1)yaw=clamp(yaw+x,1)
      panX=clamp(panX-x,zoom-1)
      panY=clamp(panY-y,zoom-1)
      draw()
    }
    return ()=>{active=false; observer.disconnect();geo.dispose();tex.dispose();mat.dispose();gl.dispose();gl.domElement.remove()}
  },[src,view])
  const last=useRef([0,0])
  return <div className="relief" style={{aspectRatio:view?'3/2':'720/406',backgroundImage:'url('+src+')'}}>
    <div ref={host} hidden={flat} aria-label={hint} tabIndex={0}
      onKeyDown={e=>{if(e.key.startsWith('Arrow')){e.preventDefault();move.current(e.key==='ArrowLeft'?-.3:e.key==="ArrowRight" ? .3:0,e.key==="ArrowUp" ? .3:e.key==='ArrowDown'?-.3:0,1)}}}
      onPointerDown={e=>{last.current=[e.clientX,e.clientY];e.currentTarget.setPointerCapture(e.pointerId)}}
      onPointerMove={e=>{if(!e.currentTarget.hasPointerCapture(e.pointerId))return
        move.current(3*(e.clientX-last.current[0])/e.currentTarget.clientWidth,3*(e.clientY-last.current[1])/e.currentTarget.clientHeight,1)
        last.current=[e.clientX,e.clientY]}}/>
    {!flat&&<div className="tools">{['‹','−','↺','+','›'].map((b,i)=><button key={b} onClick={()=>move.current([-.35,0,0,0,.35][i],0,[1,.75,0,1.3334,1][i])}>{b}</button>)}</div>}
    {flat&&<span>2D</span>}
  </div>
}
