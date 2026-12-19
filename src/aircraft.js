/*! Three.js v174 · MIT · see assets/three-LICENSE.txt */
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export function mount(view) {
 const canvas=view.querySelector('canvas')
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!gl)return
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 const world=new T.Scene(), camera=new T.PerspectiveCamera(27,1,.1,70)
 const studio=new RoomEnvironment(), pmrem=new T.PMREMGenerator(renderer)
 world.environment=pmrem.fromScene(studio,.03).texture
 studio.dispose();pmrem.dispose()
 world.environmentIntensity=.83
 const key=new T.DirectionalLight(0xfff4e3,2.35),rim=new T.DirectionalLight(0xb8deff,2.4)
 key.position.set(-5,7,4); rim.position.set(4,3,-4)
 world.add(key,rim,new T.HemisphereLight(0xf1f7ff,0x7e6457,.65))
 const metal=(color,metalness=.55,roughness=.38)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const orange=metal(0xff5005,.28,.27),silver=metal(0xbcc4c7,.83,.28),light=metal(0xecece6,.33,.3),graphite=metal(0x262931,.53,.43), black=metal(0x101217,.3,.53),rubber=metal(0x08090c,.07,.68),copper=metal(0xd56820,.88,.25),glass=metal(0x092650,.69,.08),led=new T.MeshBasicMaterial({color:0x70fbd3})
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
 }
 const hull=group(world),core=group(hull),lid=group(hull),base=group(hull),optics=group(hull),board=group(hull),spinners=[],pods=[]
 function part(parent,geo,mat,x,y,z){
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m
 }
 function box(g,m,x,y,z,w,h,d,r=0){
  return part(g,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
 }
 function cyl(g,m,x,y,z,r,h,top=r,n=32){return part(g,new T.CylinderGeometry(top,r,h,n),m,x,y,z)}
 function lens(g,m,x,y,z,r,h){const a=cyl(g,m,x,y,z,r,h);a.rotation.x=Math.PI/2;return a}
 function rod(g,m,p,q,r,r2=r){
  const a=new T.Vector3(...p),b=new T.Vector3(...q),c=a.clone().lerp(b,.5)
  const obj=cyl(g,m,...c.toArray(),r,a.distanceTo(b),r2,16)
  obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());return obj
 }
 function decal(g,txt,x,y,z,w,h,top=false){
  const plate=document.createElement('canvas');plate.width=640;plate.height=128
  const ctx=plate.getContext('2d');ctx.fillStyle='#141516';ctx.textAlign='center';ctx.font='900 94px Arial';ctx.fillText(txt,320,98,632)
  const tex=new T.CanvasTexture(plate);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const label=part(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),x,y,z)
  if(top)label.rotation.x=-Math.PI/2;else label.rotation.y=Math.PI/2
 }
 // Two-piece fairing, thermal vents and removable flight controller
 box(core,black,0,0,0,1.55,.4,2.58,.18)
 box(core,graphite,0,.16,0,1.67,.19,2.47,.09)
 box(lid,orange,0,.38,-.02,1.64,.4,2.46,.18)
 box(lid,orange,0,.52,-.16,1.33,.23,1.83,.11)
 box(lid,black,0,.639,-.36,.86,.035,.95,.015)
 for(let i=0;i<8;i++)box(lid,graphite,0,.66,-.74+.104*i,.78,.025,.04,.01)
 decal(lid,'L O   /   0 1',0,.641,.405,.88,.195,true)
 decal(lid,'ORRANTE',.823,.38,.22,.91,.18)
 box(base,light,0,-.24,-.03,1.5,.32,2.22,.14)
 box(base,graphite,0,-.42,-.24,1.22,.13,1.63,.06)
 box(base,black,0,-.51,-.32,1.06,.125,1.08,.06)
 box(board,metal(0x235445),0,.2,0,1.3,.07,1.97,.032)
 box(board,rubber,0,.25,0,.56,.07,.6,.02)
 for(let i=0;i<14;i++){
  for(let k of [-1,1])box(board,silver,k*.46,.25,.77-i*.116,.18,.045,.045)
 }
 box(core,black,0,.04,1.27,1.24,.32,.18,.08)
 for(let s of [-1,1]){
  lens(core,graphite,s*.41,.05,1.38,.136,.09)
  lens(core,glass,s*.41,.05,1.427,.098,.015)
  lens(core,rubber,s*.41,.05,1.44,.058,.012)
  for(let j=0;j<7;j++)box(core,rubber,s*.836,.136,-.98+.095*j,.024,.127,.058,.009)
  for(let k of [-1,1]){
   cyl(lid,black,s*.624,.584,k*.9,.047,.014,.047,6)
   cyl(lid,silver,s*.624,.593,k*.9,.022,.011,.022,6)
   cyl(board,copper,s*.56,.262,k*.875,.045,.14)
  }
  box(base,black,s*.753,-.236,0,.028,.06,1.2,.014)
  box(core,led,s*.16,.07,1.366,.17,.035,.011)
 }
 // Gimbal and coated zoom lens
 cyl(optics,graphite,0,-.385,.86,.326,.24)
 box(optics,black,0,-.665,.99,.89,.58,.65,.118)
 box(optics,graphite,0,-.658,1.22,.78,.59,.32,.093)
 for(let s of [-1,1]){
  rod(optics,silver,[s*.427,-.62,.95],[s*.527,-.62,.95],.205)
  box(optics,graphite,s*.53,-.47,.88,.082,.54,.33,.041)
 }
 ;[[black,1.4,.298,.18],[silver,1.49,.28,.047],[black,1.56,.274,.125],[orange,1.63,.264,.025],[rubber,1.658,.256,.056],[graphite,1.69,.221,.02],[glass,1.71,.18,.035],[black,1.73,.127,.009],[glass,1.739,.088,.01],[rubber,1.746,.051,.01]].forEach(a=>lens(optics,a[0],0,-.65,...a.slice(1)))
 lens(optics,light,-.07,-.593,1.75,.024,.009)
 // Four separately articulated motor assemblies with counter-rotating blades
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const x=sx*2.16,z=sz*1.57, pod=group(hull,x,0,z);pods.push(pod)
  const shoulder=[sx*.65,.014,sz*.74],end=[x,.13,z]
  rod(core,graphite,shoulder,end,.234,.163)
  rod(core,black,[sx*.94,.054,sz*.91],[sx*1.09,.065,sz*.99],.232,.225)
  rod(core,silver,[sx*1.1,.065,sz*.99],[sx*1.15,.066,sz*1.015],.216,.211)
  rod(core,orange,[sx*1.81,.107,sz*1.38],[sx*2.06,.125,sz*1.52],.189,.19)
  rod(core,black,[sx*.7,-.21,sz*.65],[x,.08,z],.068)
  cyl(pod,black,0,.05,0,.222,.336,.312)
  cyl(pod,orange,0,.167,0,.321,.15,.304)
  cyl(pod,graphite,0,.286,0,.32,.12)
  cyl(pod,copper,0,.362,0,.279,.134)
  for(let i=0;i<14;i++){
   const a=i*Math.PI/7
   box(pod,black,.288*Math.sin(a),.384,.288*Math.cos(a),.073,.14,.033).rotation.y=a
  }
  cyl(pod,graphite,0,.5,0,.315,.125,.285)
  cyl(pod,silver,0,.573,0,.265,.025,.247)
  cyl(pod,black,0,.624,0,.155,.088)
  const rotor=group(pod,0,.688,0)
  spinners.push([rotor,sx*sz])
  cyl(rotor,graphite,0,.006,0,.179,.09,.115)
  cyl(rotor,silver,0,.081,0,.069,.07,.054,6)
  for(let sign of [0,1]){
   const blade=group(rotor);blade.rotation.y=sign*Math.PI
   const poly=new T.Shape()
   poly.moveTo(.08,-.04);poly.lineTo(.412,-.106);poly.bezierCurveTo(.65,-.126,1.12,-.058,1.34,.082);poly.lineTo(1.29,.183);poly.lineTo(.38,.121);poly.lineTo(.08,.046)
   const wing=part(blade,new T.ExtrudeGeometry(poly,{depth:.023,bevelEnabled:false}),black,0,.01,0)
   wing.rotation.x=Math.PI/2+.11
   box(blade,orange,1.247,.013,.108,.068,.029,.133).rotation.y=-.32
  }
  rotor.rotation.y=sx*.55+sz*.85
  // Folding landing struts and rubber feet
  rod(pod,graphite,[0,-.07,0],[sx*.105,-.88,-sz*.16],.125,.068)
  rod(pod,black,[-sx*.28,.01,-sz*.16],[sx*.08,-.66,-sz*.141],.046)
  box(pod,rubber,sx*.107,-.91,-sz*.16,.176,.13,.32,.057)
  cyl(pod,sz===1?led:orange,0,-.123,0,.212,.04)
 }
 // Batch stationary parts by material to keep draw calls low.
 for(const root of [core,lid,base,board,optics,...pods,...spinners.map(s=>s[0])]){
  const byMaterial=new Map()
  root.updateWorldMatrix(true,true)
  const inv=root.matrixWorld.clone().invert()
  root.traverse(node=>{
   if(!node.isMesh || (pods.includes(root)&&node.parent!==root))return
   const mat=node.material,geo=node.geometry.index?node.geometry.toNonIndexed():node.geometry
   geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,node.matrixWorld))
   if(!byMaterial.has(mat))byMaterial.set(mat,[])
   byMaterial.get(mat).push(geo)
  })
  for(const child of [...root.children])if(child.isMesh||!spinners.some(s=>s[0]===child))root.remove(child)
  for(const [mat,geos] of byMaterial)part(root,mergeGeometries(geos),mat,0,0,0)
 }
 let az=-.55,tilt=.34,target=az,pitch=tilt,drag=null,t=0,boom=0,spread=false
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let playing=!reduced.matches,visible=true,last=0,raf=0
 const btn=view.querySelector('[data-explode]'),pause=view.querySelector('[data-play]')
 function frame(now){
  raf=0
  if(!visible||document.hidden||document.querySelector('dialog[open]'))return
  let dt=Math.min(.05,(now-last)/1000)
  if(playing && dt<.027){wake();return}
  last=now
  const f=reduced.matches||!playing?1:1-Math.exp(-dt*11)
  az+=(target-az)*f;tilt+=(pitch-tilt)*f;boom+=(+spread-boom)*f
  if(playing){
   t+=dt
   spinners.forEach(([g,s])=>g.rotation.y+=dt*s*7.9)
  }
  hull.rotation.order='YXZ';hull.rotation.set(.025+Math.cos(t*.96)*.022,az+Math.sin(t*.46)*.048,-.08+Math.sin(t*.75)*.021,'YXZ')
  hull.position.y=Math.sin(t*1.5)*.07
  lid.position.y=1.35*boom;board.position.y=.66*boom;base.position.y=-.53*boom;optics.position.y=-1.2*boom
  pods.forEach(p=>p.position.y=boom*.24)
  spinners.forEach(([g])=>g.position.y=.688+boom*.74)
  const distance=(4.15/(Math.tan(Math.PI*27/360)*camera.aspect))*(1+boom*.17+Math.max(0,tilt-.32)*.82)
  camera.position.set(0,distance*Math.sin(tilt),distance*Math.cos(tilt));camera.lookAt(0,0,0)
  key.position.x=-4+Math.sin(az)*3
  renderer.render(world,camera)
  if(!view.classList.contains('active')){canvas.tabIndex=0;view.classList.add('active')}
  if(playing||Math.abs(az-target)+Math.abs(tilt-pitch)+Math.abs(boom-Number(spread))>.001)wake()
 }
 function wake(){if(!raf)raf=requestAnimationFrame(frame)}
 const resize=new ResizeObserver(()=>{
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(w*h===0)return
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.8,1500/w))
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();wake()
 })
 resize.observe(canvas)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()}).observe(view)
 document.addEventListener('visibilitychange',wake)
 document.querySelector('dialog').addEventListener('close',wake)
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,target,pitch]}
 canvas.onpointermove=e=>{
  if(!drag)return
  target=drag[2]+(e.clientX-drag[0])*.012
  pitch=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.006,-.25,.85);wake()
 }
 canvas.onlostpointercapture=()=>drag=null
 canvas.onkeydown=e=>{
  if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home'].includes(e.key))return
  e.preventDefault()
  if(e.key==='Home'){target=-.55;pitch=.34}
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight')target+=e.key==='ArrowRight'?.26:-.26
  else pitch=T.MathUtils.clamp(pitch+(e.key==='ArrowUp'?.12:-.12),-.25,.85)
  wake()
 }
 btn.onclick=()=>{spread=!spread;btn.setAttribute('aria-pressed',spread);btn.querySelector('span').textContent=spread?'Assemble':'Explode';wake()}
 const sync=()=>{pause.setAttribute('aria-label',playing?'Pause motion':'Play motion');pause.title=pause.getAttribute('aria-label');pause.classList.toggle('paused',!playing);wake()}
 pause.onclick=()=>{playing=!playing;sync()}
 reduced.onchange=()=>{playing=!reduced.matches;sync()}
 canvas.addEventListener('webglcontextlost',()=>{visible=false;canvas.tabIndex=-1;view.classList.remove('active')})
 sync()
}
