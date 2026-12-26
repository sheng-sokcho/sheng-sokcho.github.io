/* 두 홈페이지 공용: 공사 전후 비교. 손으로 밀거나, 가만히 두면 천천히 오간다 */
(function(){
"use strict";
var calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
document.querySelectorAll(".ba .cmp").forEach(function(c){
 var r=document.createElement("input");r.type="range";r.min=0;r.max=100;r.value=50;r.setAttribute("aria-label","공사 전후 비교. 왼쪽으로 밀수록 공사 후 모습이 넓게 보입니다");c.appendChild(r);
 var k=document.createElement("i");c.appendChild(k);c.classList.add("on");
 function hold(){if(c.classList.contains("auto")){var x=parseFloat(getComputedStyle(c).getPropertyValue("--x"))||50;c.classList.remove("auto");r.value=x;}}
 r.addEventListener("pointerdown",hold);r.addEventListener("focus",function(){if(r.matches(":focus-visible"))hold();});
 r.addEventListener("input",function(){hold();c.style.setProperty("--x",r.value+"%");});
 if(!calm){c.classList.add("auto");new IntersectionObserver(function(e){c.classList.toggle("off",!e[0].isIntersecting);},{threshold:.15}).observe(c);}
});
})();
/* 에스에이치이엔지 첫 화면: 바닥 속 배관을 비춰 보는 장면(#scan), 새는 자리를 찾는 장면(#leak), 언 관이 녹는 장면(#melt). 외부 라이브러리 없음 */
(function(){
"use strict";
var root=document.documentElement,calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
var VS="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
var LIB="precision highp float;uniform vec2 R;uniform float T;"
+"float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}"
+"float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}"
+"float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+7.1;a*=.5;}return v;}"
+"vec3 heat(float x){x=clamp(x,0.,1.);vec3 c=mix(vec3(.039,.09,.157),vec3(.07,.2,.37),smoothstep(0.,.25,x));c=mix(c,vec3(.45,.2,.2),smoothstep(.22,.42,x));c=mix(c,vec3(.87,.42,.08),smoothstep(.38,.66,x));return mix(c,vec3(1.,.9,.7),smoothstep(.66,1.,x));}";

/* 바닥 난방관: 한 줄로 왔다 갔다 하는 관까지의 거리와, 관을 따라 잰 길이 */
var SCAN=LIB+"uniform vec3 P[12];uniform sampler2D X;"
+"vec2 coil(vec2 p,float g,float W){float r=floor(p.y/g+.5),L=2.*W+1.5708*g;float ev=mod(r,2.);"
+"if(abs(p.x)<W){return vec2(abs(p.y-r*g),r*L+(ev<.5?p.x+W:W-p.x));}"
+"float sd=sign(p.x),k=sd>0.?floor((p.y/g+.5)*.5)*2.:floor((p.y/g-.5)*.5)*2.+1.;vec2 q=p-vec2(sd*W,(k+.5)*g);float l=length(q);"
+"return vec2(abs(l-g*.5),k*L+2.*W+acos(clamp(-q.y/max(l,.001),-1.,1.))*g*.5);}"
+"void main(){vec2 u=(gl_FragCoord.xy-.5*R)/R.y;float as=R.x/R.y;"
+"float z=1./(1.02-u.y);vec2 p=vec2(u.x*z*1.7,z*2.9);p=mat2(.848,.53,-.53,.848)*p;"
+"float g=.36;vec2 c=coil(p-vec2(-1.05,0.),g,1.05);float w=.05;"
+"float pul=.5+.5*sin(c.y*1.15-T*1.5);pul=mix(pul,.5+.5*sin(c.y*.37-T*.8),.45);"
+"float core=exp(-pow(c.x/w,2.)),halo=exp(-c.x/.085);float th=core*(.5+.5*pul)+halo*.26;"
+"float m=0.;for(int i=0;i<12;i++){vec2 d=u-P[i].xy;d.y*=1.35;m=max(m,P[i].z*smoothstep(.46,.02,length(d)));}"
+"float fog=smoothstep(.62,-.15,u.y);float grain=fb(p*vec2(9.,9.))*.5+n(gl_FragCoord.xy*.7)*.12;"
+"vec3 col=vec3(.039,.09,.157)*(.72+.5*grain);"
+"float show=(.1+.9*m)*fog;col=mix(col,heat(th*(.55+.5*m)+.12*m),clamp(show*(th*1.5+.55*m),0.,1.));"
+"vec4 x=texture2D(X,gl_FragCoord.xy/R);float wv=fb(vec2(u.x*2.4-T*.16,u.y*3.+T*.07));"
+"float band=pow(.5+.5*sin(u.x*2.6-T*.75+wv*3.4),5.);float fine=pow(n(vec2(u.x*16.-T*1.6,u.y*9.+T*.3)),3.);"
+"float ht=clamp(.2+band*.86+fine*.3+m*.3,0.,1.);vec3 steel=vec3(.74,.81,.89);"
+"vec3 ink=mix(steel*.8,heat(.42+ht*.6),smoothstep(.2,.62,ht));"
+"col*=1.-.55*x.g;col+=x.g*vec3(.95,.42,.08)*(band*.85+m*.12);col=mix(col,ink,x.r);"
+"col+=x.r*vec3(1.,.93,.8)*pow(band,3.)*.35;gl_FragColor=vec4(col,1.);}";

/* 바닥 위 청음 장비가 물 새는 소리를 따라가 자리를 찾는다 */
var LEAK=LIB+"uniform vec2 M;const vec2 L=vec2(.75,.2);"
+"float py(float x){return .2+.42*sin((x-.75)*.75);}"
+"vec2 path(float t){float c=mod(t,17.);float k=exp(-c*.36);vec2 a=vec2(L.x-3.*k*cos(c*.95),0.);a.y=py(a.x)+.62*exp(-c*.33)*sin(c*1.8);return mix(a,vec2(L.x-3.,py(L.x-3.)),smoothstep(14.4,17.,c));}"
+"float amp(float t){vec2 d=path(t)-L;return exp(-dot(d,d)*1.5);}"
+"float cyl(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xy),p.z))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}"
+"float puck(vec3 p){float a=cyl(p-vec3(0.,0.,.1),.2,.055)-.03;float b=cyl(p-vec3(0.,0.,.2),.105,.05)-.015;float s=cyl(p-vec3(0.,0.,.55),.02,.34)-.006;float g=cyl(p-vec3(0.,0.,.93),.05,.09)-.02;return min(min(a,b),min(s,g));}"
+"void main(){vec2 u=(gl_FragCoord.xy-.5*R)/R.y;float as=R.x/R.y,far=max(1.,1.2/as);vec2 D=path(T);float A=amp(T),c=mod(T,17.),K=smoothstep(.5,.95,A)*smoothstep(7.2,9.,c)*smoothstep(15.2,14.4,c);"
+"vec3 ta=vec3(.1+M.x*.12,.12,.12),o=vec3(-.75+.25*sin(T*.13)+M.x*.35,-4.1*far,2.75*far+M.y*-.25);vec3 f=normalize(ta-o),r=normalize(cross(f,vec3(0.,0.,1.))),up=cross(r,f);vec3 rd=normalize(f*1.62+r*u.x+up*u.y);"
+"vec3 bg=vec3(.039,.09,.157),col=bg;float t=-o.z/rd.z;if(t<0.)t=90.;vec2 p=(o+rd*t).xy;vec2 q=(o+rd*((-.42-o.z)/rd.z)).xy;"
+"if(t<40.){float g=fb(p*4.2)*.62+n(p*58.)*.2+n(p*17.)*.14;col=vec3(.085,.14,.21)*(.42+.95*g);float ld=length(p-L);"
+"float near=exp(-dot(p-D,p-D)*.75);col*=.62+.95*near;"
+"float wet=smoothstep(.98,.55,ld+.55*fb(p*3.2+2.)-.12);col*=1.-.45*wet;col+=wet*vec3(.2,.32,.42)*pow(n(p*7.+T*.12),5.)*1.6;"
+"float dp=abs(q.y-py(q.x))*.93,live=smoothstep(-3.6,-1.6,q.x)*smoothstep(3.6,1.8,q.x);float tube=exp(-pow(dp/.085,2.)),edge=exp(-pow((dp-.1)/.018,2.));"
+"float fl=.5+.5*sin(q.x*9.-T*5.);float up1=smoothstep(L.x+.15,L.x-.1,q.x);col+=live*(vec3(.12,.42,.62)*tube*(.3+.38*fl*(.35+.65*up1))+vec3(.4,.72,.9)*edge*.24);"
+"float lq=length(q-L);col+=vec3(.75,.93,1.)*exp(-lq*lq*110.)*(1.+.3*sin(T*9.))+vec3(.2,.55,.8)*exp(-lq*5.)*.5;"
+"float w=pow(.5+.5*sin(ld*13.-T*5.2),9.);col+=vec3(.45,.8,1.)*w*exp(-ld*1.25)*(.2+.62*A);"
+"float rr=mix(.95,.36,K),ln=exp(-pow((ld-rr)/.011,2.));float an=atan(p.y-L.y,p.x-L.x);ln*=step(.32,abs(fract(an/1.5708+T*.06*(1.-K))-.5)*2.+K);vec2 x=abs(p-L);float cr=(exp(-pow(x.x/.009,2.))*step(x.y,.52)*step(.24,x.y)+exp(-pow(x.y/.009,2.))*step(x.x,.52)*step(.24,x.x));"
+"col=mix(col,vec3(1.,.55,.16),clamp((ln+cr)*K,0.,1.));col+=vec3(.95,.42,.08)*exp(-ld*2.6)*K*.3;"
+"float sh=length((p-D)*vec2(1.,1.1)-vec2(.05,.03));col*=1.-.72*smoothstep(.34,.12,sh);"
+"float ed=smoothstep(3.3,1.3,length((p-vec2(.1,.1))*vec2(.92,1.05)));col=mix(bg,col,ed);}"
+"vec3 oc=vec3(D,.5)-o;float tb=dot(oc,rd);if(length(oc-rd*tb)<.75){float s=max(0.,tb-.8),d=1.,md=9.,mt=0.;for(int i=0;i<48;i++){d=puck(o+rd*s-vec3(D,0.));if(d/s<md){md=d/s;mt=s;}if(d<.001||s>tb+.9)break;s+=d;}float px=.75/R.y;"
+"if(md<px){float cov=d<.001?1.:1.-md/px;vec3 h3=o+rd*mt-vec3(D,0.);vec2 e=vec2(.0015,0.);vec3 N=normalize(vec3(puck(h3+e.xyy)-puck(h3-e.xyy),puck(h3+e.yxy)-puck(h3-e.yxy),puck(h3+e.yyx)-puck(h3-e.yyx)));vec3 v=reflect(rd,N);"
+"float br=n(vec2(length(h3.xy)*150.,1.))*.1;vec3 mc=mix(vec3(.09,.12,.17),vec3(.66,.74,.82),smoothstep(-.1,.95,v.z)*.72+br);mc+=pow(max(dot(v,normalize(vec3(-.5,-.2,.85))),0.),36.)*.95;mc+=pow(1.-max(dot(N,-rd),0.),3.)*vec3(.35,.6,.8)*.55;if(h3.z>.8)mc*=.35;"
+"float led=exp(-pow((h3.z-.1)/.014,2.))*step(.16,length(h3.xy));mc+=mix(vec3(.25,.7,1.),vec3(1.,.5,.12),K)*led*(.35+1.5*A);col=mix(col,mc,cov);}}"
+"float wy=-.43,xx=u.x/as+.5;float hs=amp(T-(1.-xx)*5.5);float sig=(sin(xx*150.-T*9.)*.6+sin(xx*263.+T*13.)*.4)*(.004+.052*hs)*(.55+.45*sin(xx*31.-T*2.));float fd=smoothstep(0.,.12,xx)*smoothstep(1.,.93,xx);"
+"float wl=smoothstep(3.2/R.y,0.,abs(u.y-wy-sig)/(1.+abs(cos(xx*150.-T*9.))*hs*3.));col+=mix(vec3(.3,.62,.82),vec3(1.,.58,.2),smoothstep(.6,.98,hs))*wl*fd*.95;gl_FragColor=vec4(col,1.);}";

/* 달궈진 전화번호가 젖은 바닥에 비친다. 물방울이 떨어지면 일렁인다 */
var CALL=LIB+"uniform sampler2D X;uniform float B;uniform vec3 P[4];"
+"float rip(vec2 p,vec2 c,float a){float d=length((p-c)*vec2(1.,3.4));float r=a*.62;return sin((d-r)*52.)*exp(-pow((d-r)*8.,2.))*exp(-a*1.05)*step(0.,a);}"
+"float drop(vec2 p,float as,float k){float t=T*.42+k*.37,i=floor(t);vec2 c=vec2((h(vec2(i,k+3.))-.5)*as*.95,B-.06-.42*h(vec2(k,i)));return rip(p,c,fract(t)*3.6);}"
+"vec3 word(vec2 uv,float ux,float uy,float soft){vec4 x=texture2D(X,uv);float wv=fb(vec2(ux*2.1-T*.2,uy*3.+T*.08));float band=pow(.5+.5*sin(ux*2.3-T*.85+wv*3.2),2.6);float fine=pow(n(vec2(ux*15.-T*1.7,uy*8.)),3.);float ht=clamp(.24+band*.84+fine*.28,0.,1.);"
+"vec3 ink=mix(vec3(.8,.86,.93),heat(.42+ht*.6),smoothstep(.22,.62,ht))+vec3(1.,.9,.75)*pow(band,3.)*.3;return ink*mix(x.r,x.g*.75,soft)+x.g*vec3(.95,.42,.08)*(band*.8+.06);}"
+"void main(){vec2 u=(gl_FragCoord.xy-.5*R)/R.y;float as=R.x/R.y;vec2 uv=gl_FragCoord.xy/R;vec3 col=vec3(.039,.09,.157);float dy=B-u.y;"
+"if(dy<0.){col+=word(uv,u.x,u.y,0.);}else{float w=0.;for(int i=0;i<4;i++)w+=drop(u,as,float(i));for(int i=0;i<4;i++)w+=rip(u,P[i].xy,P[i].z)*1.3;"
+"float sw=(fb(vec2(u.x*3.,dy*26.-T*.5))-.5)*.02+(n(vec2(u.x*7.+T*.3,dy*70.+T*.9))-.5)*.011;vec2 q=vec2(u.x+sw*(.4+dy*3.)+w*.02,B+dy*.92+w*.03+sw*.6);vec2 m=vec2(q.x/as+.5,q.y+.5);"
+"float k=exp(-dy*3.1)*.62;col*=.93+.12*fb(vec2(u.x*5.,dy*40.));col+=word(m,q.x,q.y,smoothstep(0.,.32,dy))*k;col+=vec3(.55,.75,.95)*max(w,0.)*.11;col+=vec3(.95,.42,.08)*exp(-dy*70.)*.05;"
+"col=mix(col,vec3(.039,.09,.157),smoothstep(-.32,-.5,u.y));}gl_FragColor=vec4(col,1.);}";

/* 세 번 꺾인 유리관. 앞쪽은 온수, 뒤쪽은 얼음 */
var MELT=LIB+"uniform vec2 M;uniform float F;"
+"vec2 crv(vec2 p){float b,s;vec2 o;"
+"b=length(p-vec2(clamp(p.x,-2.7,1.35),.66));o=vec2(b,clamp(p.x,-2.7,1.35)+2.7);"
+"vec2 q=p-vec2(1.35,.33);if(q.x>0.){b=abs(length(q)-.33);if(b<o.x)o=vec2(b,4.05+.33*acos(clamp(q.y/max(length(q),.001),-1.,1.)));}"
+"b=length(p-vec2(clamp(p.x,-1.35,1.35),0.));if(b<o.x)o=vec2(b,5.087+1.35-clamp(p.x,-1.35,1.35));"
+"q=p-vec2(-1.35,-.33);if(q.x<0.){b=abs(length(q)-.33);if(b<o.x)o=vec2(b,7.787+.33*acos(clamp(q.y/max(length(q),.001),-1.,1.)));}"
+"b=length(p-vec2(clamp(p.x,-1.35,2.7),-.66));if(b<o.x)o=vec2(b,8.823+clamp(p.x,-1.35,2.7)+1.35);return o;}"
+"float map(vec3 p){return length(vec2(crv(p.xy).x,p.z))-.185;}"
+"mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}"
+"void main(){vec2 u=(gl_FragCoord.xy-.5*R)/R.y;float as=R.x/R.y;float dist=max(5.9,8.8/as);"
+"float ax=.62+M.y*.12,ay=.3+sin(T*.17)*.1+M.x*.2;"
+"vec3 ro0=vec3(0.,0.,dist),rd=normalize(vec3(u,-1.55));ro0.yz=ro(-ax)*ro0.yz;rd.yz=ro(-ax)*rd.yz;ro0.xz=ro(ay)*ro0.xz;rd.xz=ro(ay)*rd.xz;"
+"vec3 bg=vec3(.039,.09,.157),col=bg;float front=F*12.9,tp=(-.3-ro0.z)/rd.z;"
+"if(tp>0.){vec3 p=ro0+rd*tp;vec2 c=crv(p.xy);float hot=smoothstep(front+.1,front-.5,c.y);"
+"float g=fb(p.xy*5.)*.6+n(p.xy*60.)*.22;vec3 f=vec3(.075,.135,.21)*(.55+.75*g);"
+"f*=mix(.35,1.,smoothstep(.02,.42,c.x));f+=vec3(.95,.4,.08)*exp(-c.x*4.2)*hot*(.5+.1*sin(T*2.+c.y*3.));f+=vec3(.3,.5,.65)*exp(-c.x*5.)*(1.-hot)*.2;"
+"float ed=smoothstep(3.1,1.7,length(p.xy*vec2(.92,1.75)));col=mix(bg,f,ed);}"
+"float t=max(0.,dist-2.6),d=1.,md=9.,mt=0.;for(int i=0;i<72;i++){d=map(ro0+rd*t);if(d/t<md){md=d/t;mt=t;}if(d<.0012||t>dist+4.)break;t+=d;}float px=.75/R.y;"
+"if(md<px){float cov=d<.0012?1.:1.-md/px;vec3 und=col;t=mt;vec3 p=ro0+rd*t;vec2 e=vec2(.002,0.);vec3 N=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));"
+"vec2 c=crv(p.xy);float s=c.y,jag=(fb(p.xy*9.+p.z*6.)-.5)*.5;float hot=smoothstep(front+.07,front-.07,s+jag);float nv=max(dot(N,-rd),0.),fr=pow(1.-nv,3.);"
+"float st=fb(vec2(s*3.2-T*2.4,p.z*9.+c.x*8.)),st2=n(vec2(s*9.-T*5.,p.z*22.));"
+"vec3 wa=heat(.5+.34*nv+.3*(st-.4)+.12*st2);wa=wa*vec3(1.22,1.08,.8)+vec3(1.,.5,.1)*.24*nv;"
+"float cr=fb(p.xy*13.+p.z*11.),vein=smoothstep(.06,0.,abs(fb(p.xy*6.+p.z*5.+3.)-.47));"
+"vec3 ic=mix(vec3(.22,.4,.55),vec3(.8,.92,.98),.25+.6*nv*cr+.35*cr);ic+=vein*.28;"
+"float sp=pow(n(p.xy*95.+N.xy*3.),14.)*(.5+.5*sin(T*3.+h(floor(p.xy*95.))*40.));ic+=sp*2.6;"
+"vec3 b=mix(ic,wa,hot);vec3 l=normalize(vec3(-.4,.8,.7)),l2=normalize(vec3(.7,.2,.6));"
+"b*=.5+.62*max(dot(N,l),0.);vec3 r=reflect(rd,N);b+=vec3(1.)*pow(max(dot(r,l),0.),70.)*1.1+vec3(.65,.8,1.)*pow(max(dot(r,l2),0.),24.)*.24;"
+"b+=smoothstep(.62,.7,r.y)*smoothstep(.86,.76,r.y)*.2;b+=fr*mix(vec3(.55,.75,.9),vec3(1.,.7,.4),hot)*.6;"
+"b+=vec3(1.,.75,.4)*exp(-abs(s-front)*7.)*.75*step(.004,F);"
+"b=mix(b,bg,smoothstep(1.55,2.4,abs(p.x)));col=mix(und,b,cov);}"
+"gl_FragColor=vec4(col,1.);}";

function scene(id,fs,cap,names){
 var cv=document.getElementById(id);if(!cv)return null;
 var gl=cv.getContext("webgl",{alpha:false,antialias:false,powerPreference:"low-power"});if(!gl)return null;
 var pr=gl.createProgram();
 for(var k=0;k<2;k++){var sh=gl.createShader(k?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(sh,k?fs:VS);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){console.warn(id,gl.getShaderInfoLog(sh));return null;}gl.attachShader(pr,sh);}
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;
 gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 var a=gl.getAttribLocation(pr,"a");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 var U={};names.concat("R","T").forEach(function(x){U[x]=gl.getUniformLocation(pr,x);});
 var o={cv:cv,gl:gl,U:U,on:false,t:0,scale:1,slow:0};
 o.size=function(){var q=Math.min(devicePixelRatio||1,cap)*o.scale,w=Math.round(cv.clientWidth*q),hh=Math.round(cv.clientHeight*q);
  if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh;if(o.resized)o.resized(q);}};
 cv.addEventListener("webglcontextlost",function(e){e.preventDefault();o.dead=true;cv.parentNode.classList.remove("live");});
 new IntersectionObserver(function(e){o.on=e[0].isIntersecting;},{rootMargin:"80px"}).observe(cv);
 return o;}

/* 화면의 글자를 그대로 그림으로 옮긴다: 빨강=글자, 초록=번진 빛 */
function ink(s,box,word){
 var gl=s.gl,tx=gl.createTexture(),c2=document.createElement("canvas");
 gl.bindTexture(gl.TEXTURE_2D,tx);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(function(x){gl.texParameteri(gl.TEXTURE_2D,x[0],x[1]);});
 gl.uniform1i(s.U.X,0);
 return function(q){
  c2.width=s.cv.width;c2.height=s.cv.height;var x=c2.getContext("2d"),b=box.getBoundingClientRect(),w=word.getBoundingClientRect(),cs=getComputedStyle(word),str=word.textContent;
  x.fillStyle="#000";x.fillRect(0,0,c2.width,c2.height);x.font=cs.fontWeight+" "+parseFloat(cs.fontSize)*q+"px "+cs.fontFamily;if("letterSpacing" in x)x.letterSpacing=parseFloat(cs.letterSpacing)*q+"px";
  x.textBaseline="alphabetic";var mt=x.measureText(str),X=(w.left-b.left+parseFloat(cs.paddingLeft))*q,Y=(w.top-b.top+(w.height-parseFloat(cs.paddingBottom))/2)*q+(mt.actualBoundingBoxAscent-mt.actualBoundingBoxDescent)/2;
  s.base=.5-(Y+mt.actualBoundingBoxDescent)/c2.height;
  x.globalCompositeOperation="lighter";x.shadowColor="#0f0";x.fillStyle="#0f0";var off=c2.width*2;
  [26,60].forEach(function(r){x.shadowBlur=r*q;x.shadowOffsetX=off;x.fillText(str,X-off,Y);});
  x.shadowBlur=0;x.shadowOffsetX=0;x.shadowColor="transparent";x.fillStyle="#f00";x.fillText(str,X,Y);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c2);};}

/* 머리줄 릴레이: 로고에서 출발한 열이 메뉴를 지나 전화번호까지 간다. 글자마다 자기 자리(--l)만 알려 주면 CSS 가 움직인다 */
function relay(){
 var top=document.querySelector(".top"),el=top.querySelectorAll(".logo,.logo span,.nav a,.menu summary,.call"),end=0;
 function lay(){el.forEach(function(x){var b=x.getBoundingClientRect();if(b.width){x.style.setProperty("--l",Math.round(b.left)+"px");end=Math.max(end,b.right);}});top.style.setProperty("--end",Math.round(end)+"px");}
 lay();addEventListener("resize",function(){end=0;lay();});top.classList.add("relay");}

/* 증서: 마우스를 따라 기울고, 누르면 크게 보인다 */
function wall(){
 var c=document.querySelectorAll(".cert button");if(!c.length)return;var d=document.createElement("dialog");d.className="zoom";d.innerHTML='<img alt=""><button type="button">닫기</button>';document.body.appendChild(d);
 d.addEventListener("click",function(){d.close();});
 c.forEach(function(b,i){b.style.setProperty("--i",i);
  b.addEventListener("click",function(){var m=d.firstChild;m.src=b.dataset.full;m.alt=b.firstChild.alt;d.showModal();});
  if(calm)return;b.addEventListener("pointermove",function(e){if(e.pointerType==="touch")return;var r=b.getBoundingClientRect();b.style.setProperty("--ry",((e.clientX-r.left)/r.width-.5)*16+"deg");b.style.setProperty("--rx",(.5-(e.clientY-r.top)/r.height)*12+"deg");});
  b.addEventListener("pointerleave",function(){b.style.setProperty("--ry","0deg");b.style.setProperty("--rx","0deg");});});}

function begin(){
 relay();wall();
 var list=[],s=scene("scan",SCAN,1.5,["P[0]","X"]),m=scene("melt",MELT,1.25,["M","F"]),k=scene("leak",LEAK,1.4,["M"]),z=scene("call",CALL,1.5,["X","B","P[0]"]);
 if(s){
  var box=s.cv.parentNode,word=box.querySelector(".word"),gl=s.gl,pts=[],aim=null,last=-9;
  for(var i=0;i<12;i++)pts.push([0,-.1,0]);
  s.resized=ink(s,box,word);
  box.addEventListener("pointermove",function(e){var b=box.getBoundingClientRect();aim=[(e.clientX-b.left-b.width/2)/b.height,(b.height/2-e.clientY+b.top)/b.height];last=s.t;},{passive:true});
  s.draw=function(){var t=s.t,as=s.cv.width/s.cv.height,auto=[Math.sin(t*.42)*as*.36,-.12+Math.sin(t*.67)*.2],g=aim&&t-last<2.5?aim:auto,a=pts[0];
   a[0]+=(g[0]-a[0])*.09;a[1]+=(g[1]-a[1])*.09;a[2]=1;
   for(var i=11;i>0;i--){pts[i][0]+=(pts[i-1][0]-pts[i][0])*.2;pts[i][1]+=(pts[i-1][1]-pts[i][1])*.2;pts[i][2]=1-i/13;}
   gl.uniform3fv(s.U["P[0]"],[].concat.apply([],pts));};
  box.classList.add("live");list.push(s);}
 if(m){
  var li=document.querySelectorAll(".thawsteps li"),sec=m.cv.parentNode,mx=0,my=0,cx=0,cy=0;
  sec.addEventListener("pointermove",function(e){var b=sec.getBoundingClientRect();mx=(e.clientX-b.left)/b.width*2-1;my=(e.clientY-b.top)/b.height*2-1;},{passive:true});
  m.t=calm?7:0;
  m.draw=function(){var p=(m.t%17)/17,f=p<.78?p/.78:p<.9?1:1-(p-.9)/.1;f=f*f*(3-2*f);cx+=(mx-cx)*.05;cy+=(my-cy)*.05;m.gl.uniform2f(m.U.M,cx,cy);m.gl.uniform1f(m.U.F,f);
   var st=p<.14?0:p<.6?1:2;for(var i=0;i<li.length;i++)li[i].classList.toggle("on",i===st);};
  sec.classList.add("live");list.push(m);}
 if(k){
  var kl=document.querySelectorAll(".seekwrap ol li"),ks=k.cv.parentNode,ax=0,ay=0,bx=0,by=0;
  ks.addEventListener("pointermove",function(e){var b=ks.getBoundingClientRect();ax=(e.clientX-b.left)/b.width*2-1;ay=(e.clientY-b.top)/b.height*2-1;},{passive:true});
  k.t=calm?11:0;
  k.draw=function(){bx+=(ax-bx)*.05;by+=(ay-by)*.05;k.gl.uniform2f(k.U.M,bx,by);var c=k.t%17,st=c<3.2?0:c<8?1:2;for(var i=0;i<kl.length;i++)kl[i].classList.toggle("on",i===st);};
  ks.classList.add("live");list.push(k);}
 if(z){
  var zb=z.cv.parentNode,zn=zb.querySelector(".num"),zg=z.gl,zp=[],zi=0,zl=-9;for(var y=0;y<4;y++)zp.push([0,0,-1]);
  z.resized=ink(z,zb,zn);z.t=calm?5:0;
  zb.addEventListener("pointermove",function(e){if(z.t-zl<.35)return;var b=zb.getBoundingClientRect();zl=z.t;zp[zi++%4]=[(e.clientX-b.left-b.width/2)/b.height,(b.height/2-e.clientY+b.top)/b.height,z.t];},{passive:true});
  z.draw=function(){zg.uniform1f(z.U.B,z.base-.012);zg.uniform3fv(z.U["P[0]"],[].concat.apply([],zp.map(function(p){return[p[0],p[1],p[2]<0||z.t-p[2]>5?-1:(z.t-p[2])*1.5];})));};
  zb.classList.add("live");list.push(z);}
 var prev=0;
 function paint(o){o.size();o.gl.viewport(0,0,o.cv.width,o.cv.height);o.draw();o.gl.uniform2f(o.U.R,o.cv.width,o.cv.height);o.gl.uniform1f(o.U.T,o.t);o.gl.drawArrays(o.gl.TRIANGLES,0,3);}
 if(calm){list.forEach(function(o){o.t=o.t||4;for(var i=0;i<40&&o===s;i++)o.draw();paint(o);addEventListener("resize",function(){paint(o);});});return;}
 (function loop(now){requestAnimationFrame(loop);var dt=Math.min(.05,(now-prev)/1000||0),raw=now-prev;prev=now;if(root.classList.contains("paused"))return;
  list.forEach(function(o){if(!o.on||o.dead)return;o.t+=dt;paint(o);
   /* 느린 기기에서는 해상도를 낮춰 부드러움을 지킨다 */
   if(raw>34&&raw<400){if(++o.slow>40&&o.scale>.6){o.scale*=.75;o.slow=0;}}else if(o.slow>0)o.slow-=.5;});
 })(0);}
(document.fonts&&document.fonts.load?document.fonts.load('500 100px "Sheng Sans"',"에스에이치이엔지"):Promise.resolve()).then(begin,begin);
})();
