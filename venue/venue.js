/* The arch, empty, turnable. Metres: x across (0 = low ribbed wall), y along (0 = the way in), z up. Drawn as ink, then printed like the room. */
(function(){
var cv=document.getElementById('arch'),D=window.ROOM; if(!cv||!D)return;
var gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'low-power'}); if(!gl){document.documentElement.classList.add('nogl');return}
var W=D.W,L=D.L,B=D.block,X0=W-B[0],Y0=L-B[1],BH=B[2],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// the curve: through the low wall, the flat wall and the top
var a=D.top-D.spring,b=D.top-D.wall,lo=3.2,hi=9,f=function(r){return Math.sqrt(2*a*r-a*a)+Math.sqrt(2*b*r-b*b)-W},R;for(var i=0;i<50;i++){R=(lo+hi)/2;if(f(R)>0)hi=R;else lo=R}
var CX=Math.sqrt(2*a*R-a*a),CZ=D.top-R,vz=function(x){return CZ+Math.sqrt(Math.max(R*R-(x-CX)*(x-CX),0))},vn=function(x){return [(CX-x)/R,0,-(vz(x)-CZ)/R]};
var F=[],S=[];                                   // faces: pos,normal,ink,middle   strokes: a,b,side,end,width,n1,n2
var sub=function(p,q){return [p[0]-q[0],p[1]-q[1],p[2]-q[2]]},N0=[0,0,0];
function tri(p,n,k,m){for(var i=0;i<3;i++)F.push(p[i][0],p[i][1],p[i][2],n[0],n[1],n[2],k,m[i][0],m[i][1],m[i][2])}
function quad(p,n,k){ // k 0 paper, 1 ink; ink opens from its long middle line
 var e1=sub(p[1],p[0]),e2=sub(p[2],p[1]),l1=Math.hypot.apply(0,e1),l2=Math.hypot.apply(0,e2),h=function(u,v){return [(u[0]+v[0])/2,(u[1]+v[1])/2,(u[2]+v[2])/2]},m;
 if(!k)m=p;else if(l1>l2)m=[h(p[0],p[3]),h(p[1],p[2]),h(p[1],p[2]),h(p[0],p[3])];else m=[h(p[0],p[1]),h(p[0],p[1]),h(p[2],p[3]),h(p[2],p[3])];
 tri([p[0],p[1],p[2]],n,k,[m[0],m[1],m[2]]);tri([p[0],p[2],p[3]],n,k,[m[0],m[2],m[3]])}
function line(p,q,w,n1,n2){n1=n1||N0;n2=n2||n1;[[p,q,-1,0],[p,q,1,0],[p,q,1,1],[p,q,-1,0],[p,q,1,1],[p,q,-1,1]].forEach(function(v){S.push(v[0][0],v[0][1],v[0][2],v[1][0],v[1][1],v[1][2],v[2],v[3],w,n1[0],n1[1],n1[2],n2[0],n2[1],n2[2])})}
function box(x0,x1,y0,y1,z0,z1,k,w){var c=function(i,j,l){return [i?x1:x0,j?y1:y0,l?z1:z0]};
 quad([c(0,0,0),c(1,0,0),c(1,0,1),c(0,0,1)],[0,-1,0],k);quad([c(0,1,0),c(1,1,0),c(1,1,1),c(0,1,1)],[0,1,0],k);quad([c(0,0,0),c(0,1,0),c(0,1,1),c(0,0,1)],[-1,0,0],k);quad([c(1,0,0),c(1,1,0),c(1,1,1),c(1,0,1)],[1,0,0],k);quad([c(0,0,1),c(1,0,1),c(1,1,1),c(0,1,1)],[0,0,1],k);quad([c(0,0,0),c(1,0,0),c(1,1,0),c(0,1,0)],[0,0,-1],k);
 if(w){var X=[1,0,0],x=[-1,0,0],Y=[0,1,0],y=[0,-1,0],Z=[0,0,1],z=[0,0,-1];[[0,0,x,y],[1,0,X,y],[0,1,x,Y],[1,1,X,Y]].forEach(function(e){line(c(e[0],e[1],0),c(e[0],e[1],1),w,e[2],e[3])});[[0,z],[1,Z]].forEach(function(e){line(c(0,0,e[0]),c(1,0,e[0]),w,y,e[1]);line(c(0,1,e[0]),c(1,1,e[0]),w,Y,e[1]);line(c(0,0,e[0]),c(0,1,e[0]),w,x,e[1]);line(c(1,0,e[0]),c(1,1,e[0]),w,X,e[1])})}}
function dot(c,r,n,u,v){for(var i=0;i<6;i++){var t=i*Math.PI/3,s=t+Math.PI/3,p=function(q){return [c[0]+n[0]*.012+r*(u[0]*Math.cos(q)+v[0]*Math.sin(q)),c[1]+n[1]*.012+r*(u[1]*Math.cos(q)+v[1]*Math.sin(q)),c[2]+n[2]*.012+r*(u[2]*Math.cos(q)+v[2]*Math.sin(q))]};tri([c.map(function(z,j){return z+n[j]*.012}),p(t),p(s)],n,1,[c,c,c])}}
var side=[1,0,0],flat=[-1,0,0],end=[0,-1,0],way=[0,1,0],up=[0,0,1],HV=.055,MD=.034,TH=.02,i,x,y;
// floor
quad([[0,0,0],[W,0,0],[W,Y0,0],[0,Y0,0]],up,0);quad([[0,Y0,0],[X0,Y0,0],[X0,L,0],[0,L,0]],up,0);
// low ribbed wall
quad([[0,0,0],[0,L,0],[0,L,D.spring],[0,0,D.spring]],side,0);
function ribs(put,z1,n){[[.06,D.rails[1]-.1],[D.rails[1]+.1,D.rails[0]-.1],[D.rails[0]+.1,z1]].forEach(function(z){if(z[1]-z[0]>.12)line(put(z[0]),put(z[1]),TH,n)})}
for(y=.2;y<L-.05;y+=.245)(function(y){ribs(function(z){return [0,y,z]},0,side)})(y);
D.rails.forEach(function(r){[-.05,.05].forEach(function(o){if(r+o<D.spring-.02)line([0,0,r+o],[0,L,r+o],TH,side);line([0,L,r+o],[X0,L,r+o],TH,end)})});
line([0,0,D.spring],[0,L,D.spring],MD,side);
// flat wall
quad([[W,0,0],[W,Y0,0],[W,Y0,D.wall],[W,0,D.wall]],flat,0);line([W,0,D.wall],[W,Y0,D.wall],MD,flat,vn(W));quad([[W,Y0,BH],[W,L,BH],[W,L,D.wall],[W,Y0,D.wall]],flat,0);line([W,Y0,D.wall],[W,L,D.wall],MD,flat);
// ribbed end, over the block too
var M=44,xs=[];for(i=0;i<=M;i++)xs.push(W*i/M);
for(i=0;i<M;i++){var p=xs[i],q=xs[i+1];quad([[p,L,0],[q,L,0],[q,L,vz(q)],[p,L,vz(p)]],end,0);line([p,L,vz(p)],[q,L,vz(q)],HV,end,vn((p+q)/2));
 quad([[p,0,0],[q,0,0],[q,0,vz(q)],[p,0,vz(p)]],way,0);line([p,0,vz(p)],[q,0,vz(q)],HV,way,vn((p+q)/2));
 quad([[p,0,vz(p)],[q,0,vz(q)],[q,L,vz(q)],[p,L,vz(p)]],vn((p+q)/2),0)}
for(x=.2;x<W-.05;x+=.235)(function(x){ribs(function(z){return [x,L,x>X0?Math.max(z,BH):z]},vz(x)-.1,end)})(x);
// ceiling: ribs, then the riveted bands along and across
for(y=.17;y<L-.05;y+=.2)for(i=0;i<M;i++)line([xs[i],y,vz(xs[i])],[xs[i+1],y,vz(xs[i+1])],.015,vn((xs[i]+xs[i+1])/2));
[3.03,6.03].forEach(function(y){for(i=0;i<M;i++){line([xs[i],y,vz(xs[i])],[xs[i+1],y,vz(xs[i+1])],.045,vn((xs[i]+xs[i+1])/2));if(i%2)dot([xs[i],y+.1,vz(xs[i])],.024,vn(xs[i]),[0,1,0],[vn(xs[i])[2],0,-vn(xs[i])[0]])}});
[1.55,CX,5.3].forEach(function(x){var n=vn(x);line([x,0,vz(x)],[x,L,vz(x)],.03,n);for(y=.27;y<L;y+=.4)dot([x+.07,y,vz(x+.07)],.02,n,[0,1,0],[n[2],0,-n[0]])});
for(i=2;i<M;i+=3)dot([xs[i],L-.02,vz(xs[i])-.12],.024,end,[1,0,0],up);
for(y=.3;y<L;y+=.5)dot([0,y,D.rails[1]],.022,side,[0,1,0],up);for(x=.32;x<X0;x+=.47){dot([x,L,D.rails[1]],.022,end,[1,0,0],up);dot([x,L,D.rails[0]],.022,end,[1,0,0],up)}
// floor lines and corners
line([0,0,0],[0,L,0],HV,side,up);line([0,L,0],[X0,L,0],HV,end,up);line([W,0,0],[W,Y0,0],HV,flat,up);line([0,0,0],[W,0,0],HV,way,up);
line([0,0,0],[0,0,D.spring],HV,side,way);line([0,L,0],[0,L,D.spring],HV,side,end);line([W,0,0],[W,0,D.wall],HV,flat,way);line([W,L,0],[W,L,D.wall],HV,flat,end);
// the white block, its blockwork, what stands on it
box(X0,W,Y0,L,0,BH,0,.04);[[.225,.2,.8],[.675,.7,1.3],[1.125,.25,.6],[1.575,.8,1.4],[2.025,.3,1]].forEach(function(c){line([X0+c[1],Y0,c[0]],[X0+c[2],Y0,c[0]],.013,end)});
for(i=1;i<11;i++)line([X0,Y0+.95+(i*7%5)*.13,i*.225],[X0,L-.1-(i*5%4)*.3,i*.225],.013,flat);
box(X0+.2,X0+.62,Y0+.3,Y0+.75,BH,BH+.42,1);[[1.15,.3],[1.75,.36],[2.5,.27]].forEach(function(l){line([X0+.75,Y0+l[0],BH],[X0+.75,Y0+l[0],BH+l[1]],.035);box(X0+.62,X0+.84,Y0+l[0]-.1,Y0+l[0]+.1,BH+l[1]-.06,BH+l[1]+.12,1)});
// speaker on its stand
var c=[.5,L-.5];line([c[0],c[1],0],[c[0],c[1],1.6],.035);[[.32,-.22],[-.3,-.25],[.05,.36]].forEach(function(o){line([c[0],c[1],.85],[c[0]+o[0],c[1]+o[1],.01],.03)});box(c[0]-.17,c[0]+.17,c[1]-.17,c[1]+.17,1.55,2.05,1);
// the way in: a doorway, and the white panel beside it
var d=D.door,P=D.panel;quad([[d[0],.012,0],[d[1],.012,0],[d[1],.012,d[2]],[d[0],.012,d[2]]],way,1);line([d[0]-.05,.01,0],[d[0]-.05,.01,d[2]+.05],.07);line([d[1]+.05,.01,0],[d[1]+.05,.01,d[2]+.05],.07);line([d[0]-.05,.01,d[2]+.05],[d[1]+.05,.01,d[2]+.05],.07);
(function(){var a=P[0]+.08,b=P[1],q=[[a,.1,.1],[b,.1,.1],[b,.1,P[2]],[a,.1,P[2]]];quad(q,way,0);for(var i=0;i<4;i++)line(q[i],q[(i+1)%4],.035,way)})();[.2,1.05,1.9].forEach(function(o){quad([[P[0]+o,.1,.01],[P[0]+o+.32,.1,.01],[P[0]+o+.32,.1,.08],[P[0]+o,.1,.08]],way,1)});
quad([[1.0,.012,2.62],[1.28,.012,2.62],[1.28,.012,2.74],[1.0,.012,2.74]],way,1);
// strip lights on chains
D.lights.forEach(function(l,i){var h=[.725,.75,.71,.74][i],z=D.lightz;box(l[0]-.05,l[0]+.05,l[1]-h,l[1]+h,z,z+.07,0,.026);[-.6,.6].forEach(function(u){var y=l[1]+h*u,t=vz(l[0]),n=9;for(var j=0;j<n;j++)line([l[0],y,z+.07+(t-z-.07)*j/n],[l[0],y,z+.07+(t-z-.07)*(j+.62)/n],.018)})});

function prog(v,g){var p=gl.createProgram();[[35633,v],[35632,g]].forEach(function(s){var o=gl.createShader(s[0]);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s[1]);gl.compileShader(o);if(!gl.getShaderParameter(o,35713))throw gl.getShaderInfoLog(o);gl.attachShader(p,o)});gl.linkProgram(p);var u={};for(var i=0,n=gl.getProgramParameter(p,35718);i<n;i++){var q=gl.getActiveUniform(p,i).name;u[q]=gl.getUniformLocation(p,q)}return {p:p,u:u}}
var OPEN='uniform float T;float open(vec4 q){float x=clamp(q.x/max(q.w,.001)*.5+.5,0.,1.);float t=clamp((T-x*.62)/.38,0.,1.);return t*t*(3.-2.*t);}';
var PF=prog('layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in float k;layout(location=3)in vec3 m;uniform mat4 M;uniform vec3 E;out float K;out float V;'+OPEN+'void main(){vec4 q=M*vec4(p,1.);if(k>.5)q=M*vec4(mix(m,p,open(q)),1.);V=dot(n,E-p);K=k;gl_Position=q;}','in float K;in float V;out vec4 o;void main(){if(V<0.)discard;o=vec4(K,0.,0.,1.);}');
var PS=prog('layout(location=0)in vec3 a;layout(location=1)in vec3 b;layout(location=2)in vec3 s;layout(location=3)in vec3 n1;layout(location=4)in vec3 n2;uniform mat4 M;uniform vec3 E;uniform vec2 R;uniform float PX,LO,HV;out float V;'+OPEN+
'void main(){vec3 c=(a+b)*.5;V=(dot(n1,n1)<.01)?1.:max(dot(n1,E-c),dot(n2,E-c));vec4 A=M*vec4(a,1.),B=M*vec4(b,1.);float e=.04;if(A.w<e&&B.w>e)A=mix(A,B,(e-A.w)/(B.w-A.w));if(B.w<e&&A.w>e)B=mix(B,A,(e-B.w)/(A.w-B.w));if(A.w<e*.9||B.w<e*.9)V=-1.;vec2 p=A.xy/A.w*R*.5,q=B.xy/B.w*R*.5,d=q-p;float l=length(d);d=l>.001?d/l:vec2(1.,0.);vec4 P=s.y<.5?A:B;float g=open(P);float w=max(s.z*HV*PX/P.w,LO*min(1.,s.z/.03))*g;w=min(w,R.y*.03);vec2 o=(vec2(-d.y,d.x)*s.x+d*(s.y*2.-1.)*.8)*w*.5;P.xy+=o/(R*.5)*P.w;P.z-=.0011*P.w;gl_Position=P;}',
'in float V;out vec4 o;void main(){if(V<=0.)discard;o=vec4(1.);}');
var PP=prog('void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}','uniform sampler2D I;uniform float U,A;out vec4 o;'+
'float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}'+
'void main(){vec2 c=gl_FragCoord.xy,q=c/U,z=1./vec2(textureSize(I,0));vec2 w=(vec2(n(q*.42),n(q*.42+71.))-.5)*1.5+(vec2(n(q*.11+9.),n(q*.11+37.))-.5)*1.1;vec2 t=(c+w*U*A)*z;float r=.42*U;float s=texture(I,t).r*2.;s+=texture(I,t+vec2(r,0.)*z).r+texture(I,t-vec2(r,0.)*z).r+texture(I,t+vec2(0.,r)*z).r+texture(I,t-vec2(0.,r)*z).r;s/=6.;'+
'float g=h(floor(c/max(1.,U*.55)));float dry=smoothstep(.62,.9,n(q*.012+3.))*.34;float e=smoothstep(.2+.16*(g-.5)*2.+dry*.5,.72+.16*(g-.5)*2.+dry*.5,s);e*=.965-.07*g-dry*(.35+.65*g);vec3 pa=vec3(1.);o=vec4(mix(pa,vec3(.169,.149,.157),e),1.);}');
function vao(d,st,at){var v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(34962,gl.createBuffer());gl.bufferData(34962,new Float32Array(d),35044);var o=0;at.forEach(function(n,i){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,5126,false,st*4,o*4);o+=n});return {v:v,n:d.length/st}}
var VF=vao(F,10,[3,3,1,3]),VS=vao(S,15,[3,3,3,3,3]),E0=gl.createVertexArray();
var fb=gl.createFramebuffer(),fr=gl.createFramebuffer(),rc=gl.createRenderbuffer(),rd=gl.createRenderbuffer(),tx=gl.createTexture(),w=0,h=0,dpr=1,ms=Math.min(4,gl.getParameter(36183));
function size(){var r=cv.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);var a=Math.round(r.width*dpr),b=Math.round(r.height*dpr);if(a===w&&b===h||!a||!b)return;w=cv.width=a;h=cv.height=b;
 gl.bindRenderbuffer(36161,rc);gl.renderbufferStorageMultisample(36161,ms,32856,w,h);gl.bindRenderbuffer(36161,rd);gl.renderbufferStorageMultisample(36161,ms,33190,w,h);gl.bindFramebuffer(36160,fb);gl.framebufferRenderbuffer(36160,36064,36161,rc);gl.framebufferRenderbuffer(36160,36096,36161,rd);
 gl.bindTexture(3553,tx);gl.texImage2D(3553,0,32856,w,h,0,6408,5121,null);[[10241,9729],[10240,9729],[10242,33071],[10243,33071]].forEach(function(q){gl.texParameteri(3553,q[0],q[1])});gl.bindFramebuffer(36160,fr);gl.framebufferTexture2D(36160,36064,3553,tx,0);ask()}
function mul(a,b){var o=[];for(var i=0;i<4;i++)for(var j=0;j<4;j++){var s=0;for(var k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o.push(s)}return o}
// two places to stand: above it, and inside it
var DEF={az:2.36,el:.5},v={az:DEF.az,el:DEF.el,az2:Math.PI/2+.12,el2:.02,in:0},goal=0,t0=0,from=0,T=still?1.7:0,T0=0,dirty=true,run=false;
var ease=function(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
function draw(now){run=false;
 if(T0&&T<1){T=Math.min(1,(now-T0)/1700);dirty=true}
 if(t0){var u=Math.min(1,(now-t0)/(still?1:1300));v.in=from+(goal-from)*ease(u);if(u>=1)t0=0;dirty=true}
 if(dirty&&w){dirty=false;var k=v.in,as=w/h,C=[W/2,L/2,.62],fit=Math.max(1,1.52/as),fA=24*Math.PI/180,rad=21.2*fit*(1+.32*Math.max(0,Math.sin(v.el)-.48));
  var eA=[C[0]+rad*Math.cos(v.el)*Math.cos(v.az+Math.PI),C[1]+rad*Math.cos(v.el)*Math.sin(v.az+Math.PI),C[2]+rad*Math.sin(v.el)],dA=[C[0]-eA[0],C[1]-eA[1],C[2]-eA[2]].map(function(x){return x/rad});
  var eB=[2.75,.9+.0,1.6];if(Math.sin(v.az2)<0)eB[1]=.9+(L-2.2)*Math.min(1,-Math.sin(v.az2)*1.1);var dB=[Math.cos(v.el2)*Math.cos(v.az2),Math.cos(v.el2)*Math.sin(v.az2),Math.sin(v.el2)];
  var fB=2*Math.atan(Math.tan(37*Math.PI/180)*Math.min(1.25,Math.max(1,1.05/as))),mix=function(a,b,k){return a+(b-a)*k},eye=[0,1,2].map(function(i){return mix(eA[i],eB[i],k)}),dir=[0,1,2].map(function(i){return mix(dA[i],dB[i],k)}),dl=Math.hypot(dir[0],dir[1],dir[2]);dir=dir.map(function(x){return x/dl});var fov=mix(fA,fB,k*k),near=mix(6,.06,Math.sqrt(k)),far=90;if(k>0&&k<1)near=.3;
  var rt=[dir[1],-dir[0],0],rl=Math.hypot(rt[0],rt[1]);rt=rt.map(function(x){return x/rl});var upv=[rt[1]*dir[2]-rt[2]*dir[1],rt[2]*dir[0]-rt[0]*dir[2],rt[0]*dir[1]-rt[1]*dir[0]],dt=function(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]};
  var V=[rt[0],upv[0],-dir[0],0,rt[1],upv[1],-dir[1],0,rt[2],upv[2],-dir[2],0,-dt(rt,eye),-dt(upv,eye),dt(dir,eye),1],g=1/Math.tan(fov/2),Pm=[g/as,0,0,0,0,g,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0],Mx=new Float32Array(mul(Pm,V));
  gl.bindFramebuffer(36160,fb);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,1);gl.clear(16640);gl.enable(2929);gl.depthFunc(515);var TT=T*1.0;
  gl.useProgram(PF.p);gl.uniformMatrix4fv(PF.u.M,false,Mx);gl.uniform3fv(PF.u.E,eye);gl.uniform1f(PF.u.T,TT);gl.bindVertexArray(VF.v);gl.drawArrays(4,0,VF.n);
  gl.useProgram(PS.p);gl.uniformMatrix4fv(PS.u.M,false,Mx);gl.uniform3fv(PS.u.E,eye);gl.uniform1f(PS.u.T,TT);gl.uniform2f(PS.u.R,w,h);gl.uniform1f(PS.u.PX,g*h/2);gl.uniform1f(PS.u.LO,1.15*dpr);gl.uniform1f(PS.u.HV,mix(1.45,1,k));gl.bindVertexArray(VS.v);gl.drawArrays(4,0,VS.n);
  gl.bindFramebuffer(36008,fb);gl.bindFramebuffer(36009,fr);gl.blitFramebuffer(0,0,w,h,0,0,w,h,16384,9728);
  gl.bindFramebuffer(36160,null);gl.disable(2929);gl.useProgram(PP.p);gl.bindTexture(3553,tx);gl.uniform1f(PP.u.U,dpr);gl.uniform1f(PP.u.A,Math.max(.5,Math.min(1,w/dpr/900)));gl.bindVertexArray(E0);gl.drawArrays(4,0,3);cv.setAttribute('data-drawn','')}
 if(t0||(T0&&T<1))ask()}
function ask(){if(!run){run=true;requestAnimationFrame(draw)}}function mark(){dirty=true;ask()}
new ResizeObserver(function(){size();mark()}).observe(cv);
new IntersectionObserver(function(e,o){if(e[0].isIntersecting&&!T0&&!still){T0=performance.now();mark();o.disconnect()}},{threshold:.15}).observe(cv);
var dn=null;cv.addEventListener('pointerdown',function(e){if(e.button)return;dn=[e.clientX,e.clientY];try{cv.setPointerCapture(e.pointerId)}catch(_){}cv.classList.add('held')});
function turn(dx,dy){if(goal){v.az2+=dx*.0042;v.el2=Math.max(-.5,Math.min(.8,v.el2+dy*.0032))}else{v.az-=dx*.0062;v.el=Math.max(.16,Math.min(1.2,v.el+dy*.005))}mark()}
cv.addEventListener('pointermove',function(e){if(!dn)return;turn(e.clientX-dn[0],e.pointerType==='touch'?0:e.clientY-dn[1]);dn=[e.clientX,e.clientY]});
['pointerup','pointercancel','lostpointercapture'].forEach(function(n){cv.addEventListener(n,function(){dn=null;cv.classList.remove('held')})});
cv.addEventListener('keydown',function(e){var k={ArrowLeft:[-40,0],ArrowRight:[40,0],ArrowUp:[0,30],ArrowDown:[0,-30]}[e.key];if(k){e.preventDefault();turn(k[0],k[1])}});
cv.addEventListener('webglcontextlost',function(e){e.preventDefault();document.documentElement.classList.add('nogl')});
var bt=[].slice.call(document.querySelectorAll('[data-stand]'));function stand(n){bt.forEach(function(b){b.setAttribute('aria-pressed',String(+b.dataset.stand===n))});if(goal===n)return;from=v.in;goal=n;t0=performance.now();mark()}
bt.forEach(function(b){b.addEventListener('click',function(){stand(+b.dataset.stand)})});
window.ARCH={v:v,mark:mark,stand:stand,done:function(){T=1;T0=1;mark()}};size();
})();
