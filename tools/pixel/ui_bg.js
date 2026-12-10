const fs=require("fs");const {png,hex,rnd}=require("./ui_fossil.js");
const W=320,H=180,g=Array.from({length:H},()=>Array(W).fill("#000000"));
const B=[[0,8,0,8,2,10,2,10],[12,4,14,6,13,5,15,7],[3,11,1,9,2,10,0,8],[15,7,13,5,14,6,12,4]];const bay=(x,y)=>(B[y&3][x&3]%16)/16; // simple dither
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const pal=(stops,t)=>{for(let i=0;i<stops.length-1;i++){if(t<=stops[i+1][0]){const u=(t-stops[i][0])/(stops[i+1][0]-stops[i][0]);return[stops[i][1],stops[i+1][1],u]}}const l=stops[stops.length-1][1];return[l,l,0]};
const rgb=h=>hex(h).slice(0,3),toh=c=>"#"+c.map(v=>Math.round(v).toString(16).padStart(2,"0")).join("");
const sky=[[0,rgb("#0a1c1a")],[.45,rgb("#10352c")],[.8,rgb("#2a4a2c")],[1,rgb("#7a4c24")]];
const HZ=140;
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=Math.round(Math.min(1,y/HZ)*14)/14;const [a,b,u]=pal(sky,t);g[y][x]=toh(lerp(a,b,Math.round(u*3)/3));}
// stars
for(let i=0;i<40;i++){const x=Math.floor(rnd(i,1)*W),y=Math.floor(rnd(i,2)*70);if(rnd(i,3)>.35)g[y][x]="#5f7a62";else g[y][x]="#fff3d6"}
// volcano right with glow
const put=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<W&&y<H)g[y][x]=c};
for(let y=40;y<HZ+3;y++)for(let x=240;x<W;x++){const d=Math.hypot(x-296,(y-72)*.8);if(d<44&&bay(x,y)<(1-d/44)*.55){const c=rgb(g[y][x]);g[y][x]=toh(lerp(c,[200,90,30],.45))}}
for(let y=70;y<HZ+3;y++){const half=(y-70)*.95+3;for(let x=Math.floor(296-half);x<=296+half;x++){const edge=x<296-half+2,c=y<76?"#ff8a2a":edge?"#2e2420":(x+y)%7===0?"#241c1a":"#1c1614";put(x,y,y<73&&Math.abs(x-296)<4?"#ffd36a":c)}}
for(let k=0;k<26;k++){const y=64-k*.9,x=296+Math.sin(k*.6)*5+k*.5,r=2+k*.18;for(let a=0;a<12;a++)if(rnd(k*12+a,4)<.5)put(x+Math.cos(a)*r,y+Math.sin(a)*r*.6,k<12?"#3a3330":"#27302a")}
// pterodactyls
const ptero=(x,y)=>{[[0,0],[-1,1],[-2,1],[-3,0],[-4,0],[1,1],[2,1],[3,0],[4,0],[0,1]].forEach(([dx,dy])=>put(x+dx,y+dy,"#0a1210"))};ptero(40,34);ptero(52,42);ptero(262,30);
// hills
for(let x=0;x<W;x++){const h=HZ-8-Math.sin(x*.045)*5-Math.sin(x*.11+1)*3;for(let y=Math.floor(h);y<HZ+2;y++)put(x,y,y<h+1.5?"#1b4a32":"#0f2a1e")}
// palms/ferns
const palm=(bx,by,hh,lean,sc)=>{for(let i=0;i<=hh;i++){const t=i/hh;put(bx+lean*t*t*hh*.35,by-i,"#0a1510");put(bx+lean*t*t*hh*.35+1,by-i,i%4===0?"#26331f":"#14201a")}const tx=bx+lean*hh*.35,ty=by-hh;
 for(let f=0;f<9;f++){const a=-Math.PI+f*Math.PI/8,len=(11+rnd(f,5)*4)*sc;for(let s=0;s<=len;s++){const t=s/len,x=tx+Math.cos(a)*s,y=ty+Math.sin(a)*s*.6+t*t*len*.55;put(x,y,t<.55?"#2a6a3a":"#17402a");put(x,y-1,t<.55?"#3a8a48":"#1e5232");put(x+1,y,"#17402a");if(t>.2&&s%2===0)put(x,y+1,"#0e2a1d")}}};
palm(20,HZ+1,70,-1,1.3);palm(44,HZ+3,46,.8,1.1);palm(7,HZ+3,40,-.6,1);palm(278,HZ+4,44,.7,1.1);palm(306,HZ+4,64,-.8,1.3);
// ground strata
const bands=[["#4a3220",10],["#3a2616",14],["#52391f",8],["#2c1c10",16],["#43301c",10],["#221509",30]];
for(let x=0;x<W;x++){let y=HZ+(x<60||x>250?2:5)+Math.sin(x*.09)*1.5;put(x,Math.round(y)-1,"#6a8a3a");put(x,Math.round(y),"#3f6a2a");
 let acc=Math.round(y)+1,bi=0;while(acc<H){const[c,hh]=bands[bi%bands.length];const wob=Math.round(Math.sin(x*.07+bi*2)*1.6+Math.sin(x*.19+bi)*.8);for(let k=0;k<hh+wob&&acc<H;k++,acc++){let col=c;const r=rnd(x*181+acc,7);if(r<.05)col=toh(lerp(rgb(c),[255,230,180],.14));else if(r>.95)col=toh(lerp(rgb(c),[0,0,0],.35));put(x,acc,col)}bi++}}
// pebbles
for(let i=0;i<60;i++){const x=Math.floor(rnd(i,11)*W),y=HZ+10+Math.floor(rnd(i,12)*(H-HZ-12));const c=rnd(i,13)<.5?"#6b5236":"#2c1d10";put(x,y,c);put(x+1,y,c);if(rnd(i,14)<.5)put(x,y+1,c)}
// fossils (low contrast, pressed into strata)
const FC="#7a6040",FD="#2a1a0c";
const bone=(x,y,len,ang)=>{const ux=Math.cos(ang),uy=Math.sin(ang);for(let s=0;s<=len;s++){put(x+ux*s,y+uy*s,FC);put(x+ux*s+1,y+uy*s+1,FD)}[[0,1],[-1,1]].forEach(()=>{});for(const e of [0,len])for(const [dx,dy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){put(x+ux*e+dx*1.1*(uy?1:1),y+uy*e+dy*1.1,FC)}};
bone(70,146,24,.2);bone(250,160,20,-.3);bone(150,172,28,.05);bone(30,165,16,.9);
const spiral=(cx,cy,R)=>{for(let t=0;t<12;t+=.08){const r=R*(1-t/13),a=t;put(cx+Math.cos(a)*r,cy+Math.sin(a)*r,FC)}for(let a=0;a<6.3;a+=.05)put(cx+Math.cos(a)*R,cy+Math.sin(a)*R,FC)};spiral(110,164,8);spiral(285,150,6);
const skull=(x,y)=>{for(let i=-5;i<=5;i++)for(let j=-3;j<=2;j++)if(i*i/25+j*j/9<=1.1)put(x+i,y+j,(i+j)%5===0?FD:FC);for(let i=3;i<=11;i++)put(x+i,y+1,FC);for(let i=3;i<=10;i+=2)put(x+i,y+2,FC);put(x+2,y-1,"#1a1008");put(x+3,y-1,"#1a1008")};skull(200,168);
const foot=(x,y)=>{for(const [dx,dy] of [[0,0],[-3,-3],[0,-4],[3,-3],[0,2],[-1,1],[1,1]])put(x+dx,y+dy,FD)};foot(20,140);foot(305,170);
// vignette
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot((x-160)/190,(y-90)/130);const v=Math.max(0,d-.75)*.9;if(v>0&&bay(x+1,y+2)<v)g[y][x]=toh(lerp(rgb(g[y][x]),[0,0,0],.45))}
const buf=Buffer.alloc(W*H*4);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=hex(g[y][x]),o=(y*W+x)*4;buf[o]=v[0];buf[o+1]=v[1];buf[o+2]=v[2];buf[o+3]=255}
fs.writeFileSync("bg.png",png(W,H,buf));
