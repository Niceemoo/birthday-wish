;(()=>{
// Small sprites painted at their native resolution.
const $ = q => document.querySelector(q)
const ink='#42264c', cream='#fff5dd', white='#fffdf2', pink='#ff86ad', light='#ffc6d4', coral='#f35781', berry='#bf3d6a', gold='#ffca53', lemon='#fff390', orange='#e78452', grape='#9670c7', sky='#91d9ed', mint='#8cdabd'
let ctx
function paint(el,w,h,fn){
  let prev=ctx
  el.width=w;el.height=h;ctx=el.getContext('2d')
  fn()
  ctx=prev
}
function rect(x,y,w,h,c=ink){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function line(c,...p){
  for(let i=2;i<p.length;i+=2){
    let a=p[i-2],b=p[i-1],dx=p[i]-a,dy=p[i+1]-b,n=Math.max(Math.abs(dx),Math.abs(dy))||1
    for(let k=0;k<=n;k++)rect(Math.round(a+dx*k/n),Math.round(b+dy*k/n),1,1,c)
  }
}
function poly(c,...p){
  let ys=p.filter((_,i)=>i%2)
  for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
    let xs=[]
    for(let i=0;i<p.length;i+=2){
      let j=(i+2)%p.length, a=p[i+1], b=p[j+1]
      if((a<=y&&b>y)||(a>y&&b<=y))xs.push(p[i]+(y-a)*(p[j]-p[i])/(b-a))
    }
    xs.sort((a,b)=>a-b)
    for(let k=0;k<xs.length;k+=2)rect(Math.round(xs[k]),y,Math.round(xs[k+1])-Math.round(xs[k])+1,1,c)
  }
  line(c,...p,p[0],p[1])
}
function box(x,y,w,h,r,c){
  for(let i=0;i<h;i++){let dx=Math.max(0,r-Math.min(i,h-1-i));rect(x+dx,y+i,w-2*dx,1,c)}
}
function oval(x,y,w,h,c){
  for(let i=-h;i<=h;i++){
    let a=Math.round(w*Math.sqrt(1-i*i/((h+.25)**2)))
    rect(x-a,y+i,a*2+1,1,c)
  }
}
function stroke(draw,n=1,c=ink){
  for(let x=-n;x<=n;x++)for(let y=-n;y<=n;y++){
    if(x*x+y*y>n*n+.5)continue
    ctx.save();ctx.translate(x,y);draw(c);ctx.restore()
  }
}
function flip(w,draw){
  draw();ctx.save();ctx.translate(w,0);ctx.scale(-1,1);draw();ctx.restore()
}
function heart(x,y,s=1){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s)
  ;['..###...###..','. #ppp#.#ppp#.','.#pwwppppppp#','#pwppppppppp#','#ppppppppppp#','#ppppppppppr#','.#ppppppppr#.','..#ppppppr#..','...#ppppr#...','....#ppr#....','.....#r#.....','......#......'].forEach((row,j)=>[...row.replace(' ','')].forEach((v,i)=>{if(v!=='.')rect(i,j,1,1,{'#':ink,p:'#ff6896',w:white,r:berry}[v])}))
  ctx.restore()
}
function icon(q,draw){
  paint($(q),40,36,()=>{stroke(draw,2);draw()})
}
icon('#mail',c=>{
  box(3,7,34,23,2,c||light)
  if(c)return
  rect(5,8,30,1,white)
  poly(cream,4,9,19,20,35,9,35,8,4,8)
  line(berry,4,10,19,21,35,10);line(berry,4,28,15,18);line(berry,24,18,35,28)
  rect(5,28,30,2,pink);heart(13,13)
})
function sunset(){
  const el=$('#sky'), scale=Math.max(2,Math.round(el.clientHeight/270))
  const w=Math.ceil(el.clientWidth/scale),h=Math.ceil(el.clientHeight/scale)
  let seed=39
  const rand=()=>((seed=(seed*16807)%2147483647)/2147483647)
  paint(el,w,h,()=>{
    const g=ctx.createLinearGradient(0,0,0,h)
    ;['#7163be','#a086e2','#de9deb','#ffb4cb','#ffdcad'].forEach((c,i)=>g.addColorStop(i/4,c))
    rect(0,0,w,h,g)
    for(let i=0;i<w*h/540;i++){
      const x=Math.floor(rand()*w),y=Math.floor(rand()*h*.83)
      const c=['#efc2ff','#ffeda6','#fff6ed'][Math.floor(rand()*3)]
      if(i%7===0){rect(x-1,y,3,1,c);rect(x,y-2,1,5,c)}
      else rect(x,y,1,1,c)
    }
    // Small peach wisps
    for(let i=0;i<26;i++){
      let x=~~(rand()*w),y=~~(h*(.3+rand()*.6))
      box(x,y,~~(rand()*30+3),2,1,'#ffcfdd66')
      rect(x+6,y-1,~~(rand()*14+3),1,'#ffe0d860')
    }
    function bank(y,base,light,blush,shade,s){
      const radius=Math.max(12,Math.min(~~(w/12),~~(h/5)))*s
      let u=[]
      for(let x=-6;x<w+radius;x+=Math.floor(radius*.5+rand()*radius*.6)){
        let t=Math.abs(x/w-.5)*2
        let r=Math.round((.42+.6*rand())*radius)
        let top=~~(h*y-r-h*.31*t*t+rand()*9)
        u.push([x,top+r,r])
      }
      for(let [dy,c] of [[0,light],[3,blush],[7,base],[15,shade]]){
        for(let [x,cy,r] of u){
          let a=x+Math.round(dy*.32),b=cy+dy
          oval(a,b,r,Math.max(3,Math.floor(r*.86)),c)
          rect(a-r,b,r*2+1,h,c)
        }
      }
    }
    bank(.94,'#f7afcc','#fff0c8','#ffd6c1','#e798ce',1.25)
    bank(1.05,'#d492d3','#ffd6cf','#ffb7ca','#c28acd',1.05)
    function city(c,mid,win){
      for(let x=0;x<w;){
        let b=~~(7+rand()*15),t=Math.abs(x/w-.5)*2,y=~~(h*mid-rand()*h*.12-h*.16*t*t)
        rect(x,y,b,h,c)
        if(rand()>.6){rect(x+2,y-4,b-6,4,c);rect(x+4,y-9,1,6,c);rect(x+4,y-10,1,1,'#ffedbc')}
        for(let i=x+2;i<x+b-2;i+=4)for(let j=y+3;j<h;j+=5)if(rand()>.5)rect(i,j,2,2,rand()>.45?win:'#ffc999')
        x+=b+1
      }
    }
    city('#ab79c1',1.04,'#dc9ed0')
    city('#745597',1.125,'#ad80b2')
    let r=Math.min(Math.floor(h*.072),Math.floor(w*.058)),mx=~~(w*(w/h<1.6 ? .11 : .15)),my=~~(h*(w/h<1.6 ? .195 : .28))
    for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
      if(x*x+y*y<=r*r&&(x-r*.45)**2+(y+r*.39)**2>r*r*.84)rect(mx+x,my+y,1,1,y>r*.65?'#ffd999':'#fff3bb')
    }
  })
}
sunset()

window.addEventListener("resize",()=>{if($("#gate"))sunset()})
;[[24,27],[78,19],[72,52],[31,62],[14,69],[88,44],[83,73],[34,15],[5,34],[65,66],[90,15],[57,8]].forEach(([x,y],i)=>{
  let star=document.createElement('i'),s=i%3===0?3.8:2.4
  star.style.cssText='width:'+s+'vmin;height:'+s+'vmin;left:'+x+'%;top:'+y+'%;animation-delay:-'+i*.67+'s'
  $('.twinkles').append(star)
})

})()