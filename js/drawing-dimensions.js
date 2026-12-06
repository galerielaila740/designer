/* Section dimension overlay: geometry-only, no changes to manufacturing state. */
(function(root){
"use strict";
function mm(cm){return String(Math.round(cm*100)/10)}
function chain(intervals,lo,hi){
 if(!Number.isFinite(lo)||!Number.isFinite(hi)||hi<=lo)return [];
 const sorted=intervals.filter(v=>v.length===2&&v.every(Number.isFinite)&&v[1]>v[0]).map(v=>[Math.max(lo,v[0]),Math.min(hi,v[1])]).filter(v=>v[1]-v[0]>1e-6).sort((a,b)=>a[0]-b[0]);
 const union=[];for(const v of sorted){const last=union[union.length-1];if(last&&v[0]<=last[1]+1e-6)last[1]=Math.max(last[1],v[1]);else union.push(v.slice())}
 const result=[];let cursor=lo;for(const v of union){if(v[0]>cursor+1e-6)result.push({a:cursor,b:v[0],kind:"clear"});result.push({a:v[0],b:v[1],kind:"solid"});cursor=v[1]}if(cursor<hi-1e-6)result.push({a:cursor,b:hi,kind:"clear"});return result;
}
function intersections(polys,axis,at){
 const out=[];const other=1-axis;const hits=[];
 for(const poly of polys){for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];if((a[other]<=at&&b[other]>at)||(b[other]<=at&&a[other]>at))hits.push(a[axis]+(at-a[other])*(b[axis]-a[axis])/(b[other]-a[other]));}}
 hits.sort((a,b)=>a-b);if(hits.length%2)return null;for(let i=0;i<hits.length;i+=2)if(hits[i+1]-hits[i]>1e-6)out.push([hits[i],hits[i+1]]);return out;
}
const api={mm,chain,intersections};if(typeof module!=="undefined"&&module.exports)module.exports=api;
if(!root||typeof document==="undefined")return;
function decorate(host,axis,data){
 const svg=host.querySelector("svg");if(!svg)return;const old=svg.querySelector("[data-drawing-dims]");if(old)old.remove();
 const paths=[...svg.querySelectorAll("path[fill-rule='evenodd']")];if(!paths.length)return;
 const vb=svg.viewBox.baseVal, w=vb.width,h=vb.height;if(!(w>0&&h>0))return;
 // Existing geometry is in cm. Read its exact rendered polygon vertices, not label text.
 const polysByPart=paths.map(p=>{const d=p.getAttribute("d")||"";return d.split("M").slice(1).map(c=>c.replace(/Z/g,"").trim().split(/\s*L\s*/).map(v=>v.trim().split(/\s+/).map(Number))).filter(p=>p.length>=3&&p.every(v=>v.length===2&&v.every(Number.isFinite)))});
 const all=polysByPart.flat().flat();if(!all.length)return;
 const min=[Math.min(...all.map(p=>p[0])),Math.min(...all.map(p=>p[1]))],max=[Math.max(...all.map(p=>p[0])),Math.max(...all.map(p=>p[1]))];
 const ns="http://www.w3.org/2000/svg",g=document.createElementNS(ns,"g");g.setAttribute("data-drawing-dims","1");g.setAttribute("pointer-events","none");
 function add(tag,attrs,txt){const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(txt!=null)el.textContent=txt;g.appendChild(el);return el}
 const font=Math.max(2.5,Math.min(4,Math.max(w,h)*.013)),lane=font*2.6,stroke=.2;
 const color="#E8C468";const selected=host.__drawingDims||{on:true,x:50,y:50};if(!selected.on)return;
 const pos=[min[0]+(max[0]-min[0])*selected.x/100,min[1]+(max[1]-min[1])*selected.y/100];
 for(let a=0;a<2;a++){const at=pos[1-a], intervals=[];let bad=false;for(const p of polysByPart){const v=intersections(p,a,at);if(v===null){bad=true;break}intervals.push(...v)}if(bad)continue;
 const segments=chain(intervals,min[a],max[a]);if(!segments.length)continue;
 const offset=max[1-a]+lane, horizontal=a===0, line=(x1,y1,x2,y2,c=color,dash)=>add("line",{x1,y1,x2,y2,stroke:c,"stroke-width":stroke,...(dash?{"stroke-dasharray":dash}:{})});
 if(horizontal)line(min[0],at,max[0],at,"#8a9199","1 1");else line(at,min[1],at,max[1],"#8a9199","1 1");
 for(const seg of segments){const A=seg.a,B=seg.b,C=(A+B)/2;const label=mm(B-A);if(horizontal){line(A,max[1],A,offset+font*.6);line(B,max[1],B,offset+font*.6);line(A,offset,B,offset);line(A-.5,offset+.5,A+.5,offset-.5);line(B-.5,offset+.5,B+.5,offset-.5)}else{line(max[0],A,offset+font*.6,A);line(max[0],B,offset+font*.6,B);line(offset,A,offset,B);line(offset-.5,A+.5,offset+.5,A-.5);line(offset-.5,B+.5,offset+.5,B-.5)}
 // Very short segments use the table, avoiding overlapping dimension text.
 if(B-A<label.length*font*.62+font){continue}const x=horizontal?C:offset+font*.8,y=horizontal?offset-font*.4:C;
 add("text",{x,y,fill:color,"font-size":font,"text-anchor":"middle",...(horizontal?{}:{transform:"rotate(-90 "+x+" "+y+")"})},label);}
 }
 const table=host.querySelector("[data-drawing-table]");if(table){table.replaceChildren();for(let a=0;a<2;a++){const intervals=[];let bad=false;for(const p of polysByPart){const v=intersections(p,a,pos[1-a]);if(v===null){bad=true;break}intervals.push(...v)}const p=document.createElement("p");p.textContent=(a===0?"أفقي: ":"رأسي: ")+(bad?"قطاع غير مدعوم":chain(intervals,min[a],max[a]).map(v=>(v.kind==="solid"?"مادة ":"فراغ ")+mm(v.b-v.a)).join(" | "))+" مم";table.appendChild(p)}}
 svg.appendChild(g);
 // Expand only right/bottom margins, preserving the original coordinate system.
 svg.setAttribute("viewBox",[vb.x,vb.y,Math.max(w,max[0]-vb.x+lane+font*2),Math.max(h,max[1]-vb.y+lane+font*2)].join(" "));
}
function attach(){if(typeof root.betaDrawSection!=="function")return;const original=root.betaDrawSection;root.betaDrawSection=function(axis,data){original(axis,data);const host=document.getElementById(axis==="x"?"secAA":"secBB");if(!host||!host.querySelector("svg"))return;
 const state=host.__drawingDims||(host.__drawingDims={on:true,x:50,y:50});const box=document.createElement("div");box.className="note";box.innerHTML='<label><input type="checkbox" data-dd="on"> أبعاد القطاع بالمليمتر</label> · <label>موضع القياس الأفقي % <input type="number" min="1" max="99" step="1" data-dd="y" style="width:60px"></label> · <label>موضع القياس الرأسي % <input type="number" min="1" max="99" step="1" data-dd="x" style="width:60px"></label><div data-drawing-table></div><p>الأبعاد على خطي القياس المتقطعين: مادة = امتداد هندسي مقطوع، وليس بالضرورة تخانة لوح واحد. الأبعاد القصيرة تظهر في الجدول. الأبعاد الأصلية الكلية تبقى بالسنتيمتر. مراجعة تجريبية فقط.</p>';
 host.appendChild(box);for(const input of box.querySelectorAll("input")){const k=input.dataset.dd;if(k==="on")input.checked=state.on;else input.value=state[k];input.addEventListener("change",()=>{state[k]=k==="on"?input.checked:Math.max(1,Math.min(99,Number(input.value)||50));root.betaDrawSection(axis,data)})}decorate(host,axis,data);
 };}attach();
})(typeof window!=="undefined"?window:null);
