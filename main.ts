// Tiny spreadsheet per kit SPEC.md.
import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const X={e:'#DIV/0!'},V={e:'#VALUE!'},R={e:'#REF!'},M={e:'#NAME?'},A={e:'#N/A'},U={e:'#NUM!'},C={e:'#CIRC!'};
const IE=v=>v instanceof Object&&typeof v.e=="string";
const Q=v=>typeof v=='number',S=v=>typeof v=='string',B=v=>typeof v=='boolean';
const cv=t=>{const o=[];for(const l of t.split('\n')){if(!l)continue;const q=l.indexOf('\t'),f=l.slice(0,q);o.push({ref:f,c:f.charCodeAt(0)-64,r:+f.slice(1),s:l.slice(q+1),g:l[q+1]=='='})}return o};
const rr=s=>{const[p,z]=s.split(':'),a=[p.charCodeAt(0)-64,+p.slice(1)],b=z?[z.charCodeAt(0)-64,+z.slice(1)]:a;return[a[0],a[1],b[0],b[1],z?1:0]};
const tt=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const lx=s=>{const T=[];let a=0;for(;;){tt.lastIndex=a;const m=tt.exec(s);if(!m)break;a=tt.lastIndex;T.push(m[1]!=null?['n',+m[1]]:m[2]!=null?['t',m[2].slice(1,-1).replaceAll('""','"')]:m[3]!=null?['r',...rr(m[3].replaceAll('$',''))]:m[4]!=null?['w',m[4].toUpperCase()]:['o',m[5]])}return T};
const fm=v=>IE(v)?v.e:B(v)?v?'TRUE':'FALSE':S(v)?JSON.stringify(v):v===null||v===0?'0':String(v);
const sh=cs=>{const K=(c,r)=>r*32+c,mp=new Map(),fs=cs.filter(f=>f.g);
for(const f of cs)f.v=f.g?void 0:f.s[0]=="'"?f.s.slice(1):f.s=='TRUE'?true:f.s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(f.s)?+f.s:f.s,f.tk=f.g?lx(f.s.slice(1)):0,mp.set(K(f.c,f.r),f);
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/,FI=x=>isFinite(x)?x:U,N2=m=>m?m[2]?+m[1]/100:+m[1]:V;
const NM=v=>Q(v)?v:v===null?0:IE(v)?v:B(v)?v?1:0:N2(NR.exec(v));
const TX=v=>S(v)?v:v===null?'':IE(v)?v:B(v)?v?'TRUE':'FALSE':v===0?'0':(+v.toPrecision(15))+'';
const BL=v=>B(v)?v:IE(v)?v:v===null?false:Q(v)?v!=0:(v=v.toUpperCase())=='TRUE'?true:v=='FALSE'?false:V;
const RK=v=>Q(v)?0:S(v)?1:2;
const OD=(a,b)=>{if(a===null||b===null){if(!a&&!b)return 0;a===null&&(a=Q(b)?0:S(b)?'':false);b===null&&(b=Q(a)?0:S(a)?'':false)}const x=RK(a),y=RK(b);return x!=y?x<y?-1:1:x==1?(a=a.toLowerCase())<(b=b.toLowerCase())?-1:a>b?1:0:+a<+b?-1:+a>+b?1:0};
const TN=v=>{const x=NM(v);return IE(x)?x:Math.trunc(x)};
let tk,i=0;const isO=v=>tk[i]&&tk[i][0]=='o'&&tk[i][1]==v;
const ce=(c,r)=>{const f=mp.get(K(c,r));if(f===undefined)return null;if(!f.g)return f.v;if(f.k)return{e:"#CIRC!"};if(f.v===undefined){const T=tk,J=i;tk=f.tk,i=0;const v=cp();tk=T,i=J,f.v=v??0}return f.v};
const gr=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(ce(c,r));return o};
const ra=()=>{const t=tk[i];if(!t||t[0]!='r')return 0;i++;if(tk[i]&&!isO(',')&&!isO(')'))return i--,0;return t.slice(1,5)};
const pr=()=>{const t=tk[i++],k=t[0];
if(k=='n'||k=='t')return t[1];
if(k=='r')return t[5]?V:ce(t[1],t[2]);
if(k=='w'){if(isO('(')){const f=FN[t[1]]||[],as=[],m=f[1]||[];i++;if(!isO(')'))for(;;){const q=m==1?ra():m[as.length]&&ra();as.push(q||cp());if(!isO(','))break;i++}i++;return f[0]?f[0](as,f[2]):M}
return t[1]=='TRUE'||t[1]=='FALSE'?t[1]=='TRUE':M}
if(t[1]=="("){const e=cp();return i++,e}throw 0};
const un=()=>{if(isO('-')){i++;const x=NM(un());return IE(x)?x:x===0?0:-x}return pr()};
const pc=()=>{const a=un();if(isO('%')){i++;const x=NM(a);return IE(x)?x:x/100}return a};
const pw=()=>{const a=pc();if(isO('^')){i++;const b=pc(),x=NM(a),y=NM(b);if(IE(x))return x;if(IE(y))return y;return!x&&y===0?U:!x&&y<0?X:FI(Math.pow(x,y))}return a};
const lv=(d,os,f)=>()=>{let a=d();for(;;){const o=isO(os[0])?os[0]:os[1]&&isO(os[1])?os[1]:0;if(!o)break;i++;const b=d(),x=NM(a),y=NM(b),r=IE(x)?x:IE(y)?y:f(o,x,y);if(IE(r))return r;a=r}return a};
const mu=lv(pw,'*/',(o,x,y)=>o=='*'?FI(x*y):y===0?X:FI(x/y)),ad=lv(mu,'+-',(o,x,y)=>FI(o=='+'?x+y:x-y));
const ct=()=>{let a=ad();while(isO('&')){i++;const b=ad(),s=TX(a),t=TX(b);if(IE(s))return s;if(IE(t))return t;a=s+t}return a};
const cp=()=>{const a=ct();if(!(tk[i]&&tk[i][0]=='o'&&'=<>'.includes(tk[i][1][0])))return a;const p=tk[i++][1],b=ct(),o=IE(a)?a:IE(b)?b:OD(a,b);if(IE(o))return o;return p=='='?!o:p=='<>'?!!o:p=='<'?o<0:p=='>'?o>0:p=='<='?o<=0:o>=0};
const lk=(v,xs,t)=>{let f=-1;for(let k=0;k<xs.length;k++){const x=xs[k];if(x===null||IE(x)||RK(x)!=RK(v))continue;const o=OD(x,v);if(!t){if(!o)return k}else if(t>0?o<=0:o>=0)f=k;else break}return f};
const na=(a,d)=>{const o=[];for(const e of a)if(e.map)for(const v of gr(e)){if(IE(v))return v;Q(v)&&o.push(v)}else{const v=NM(e);if(IE(v))return v;o.push(v)}if(d<2){let s=0;for(const e of o)s+=e;return d?o.length?FI(s/o.length):X:FI(s)}let m=o.length?o[0]:0;for(const e of o)d==2?e<m&&(m=e):e>m&&(m=e);return m};
const sd=(a,L)=>{if(a.length<1||a.length>2)return V;const t=TX(a[0]);if(IE(t))return t;const n=a.length==2?TN(a[1]):1;return IE(n)?n:n<0?V:L?t.slice(0,n):n?t.slice(-n):''};
const pt=(a,k)=>{if(a.length!=1)return V;const x=NM(a[0]);if(IE(x))return x;const n=Math.floor(x);if(n<61||n>2958465)return U;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
function vv(a){const v=a[0];if(IE(v))return v;if(v===null)return A;if(!a[1].map)return V;const q=a[1],c=TN(a[2]);if(IE(c))return c;const p=a.length==4?BL(a[3]):1;if(IE(p))return p;if(c>q[2]-q[0]+1)return R;const k=lk(v,gr([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?A:ce(q[0]+c-1,q[1]+k)}
function mm(a){const v=a[0];if(IE(v))return v;if(v===null)return A;if(!a[1].map)return V;const q=a[1];let t=1;if(a.length==3){t=TN(a[2]);if(IE(t))return t;t=Math.sign(t)}const k=lk(v,gr(q),t);return k<0?A:k+1}
const FN={SUM:[na,1,0],AVERAGE:[na,1,1],MIN:[na,1,2],MAX:[na,1,3],COUNT:[a=>{let n=0;for(const e of a)if(e.map)for(const v of gr(e))Q(v)&&n++;else{const v=e;(Q(v)||B(v)||S(v)&&!IE(NM(v)))&&n++}return n},1,0],CONCAT:[a=>{let s='';for(const e of a)for(const v of e.map?gr(e):[e]){const t=TX(v);if(IE(t))return t;s+=t}return s},1,0],LEFT:[sd,0,1],RIGHT:[sd,0,0],YEAR:[pt,0,0],MONTH:[pt,0,1],DAY:[pt,0,2],LEN:[a=>{const t=TX(a[0]);return IE(t)?t:t.length},0,0],IF:[a=>{const c=BL(a[0]);return IE(c)?c:c?a[1]:a[2]},0,0],DATE:[a=>{const p=[];for(const e of a){const x=TN(e);if(IE(x))return x;p.push(x)}const y=p[0],mo=y*12+p[1]-1;if(y<1900||y>9999)return U;const yy=Math.floor(mo/12),ser=Date.UTC(yy,mo-yy*12,1)/864e5+p[2]-1+25569;return ser<61||ser>2958465?U:ser},0,0],VLOOKUP:[vv,[0,1,0,0],0],INDEX:[a=>{if(!a[0].map)return V;const q=a[0];let r=TN(a[1]),c=1;if(IE(r))return r;if(a.length==3){c=TN(a[2]);if(IE(c))return c}if(r<1||c<1)return V;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return R;return ce(q[0]+c-1,q[1]+r-1)},[1,0,0],0],MATCH:[mm,[0,1,0],0]};
for(const f of fs){const o=new Set();for(const t of f.tk)if(t[0]=='r'){const c=t[1],r=t[2],d=t[3],e=t[4],x=c<d?c:d,y=c>d?c:d,u=r<e?r:e,v=r>e?r:e;for(const g of fs)g.c>=x&&g.c<=y&&g.r>=u&&g.r<=v&&o.add(g)}f.d=[...o]}
for(const f of fs){const s=new Set([f]),q=[...f.d];for(let k=0;k<q.length;k++){const d=q[k];d===f?f.k=1:s.has(d)||(s.add(d),q.push(...d.d))}}
return ce};
for(const id of readdirSync(I)){const cs=cv(readFileSync(I+'/'+id+'/workbook.txt','utf8')),val=sh(cs);let o='';for(const f of cs)f.g&&(o+=f.ref+'\t'+fm(val(f.c,f.r))+'\n');mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',o)}
