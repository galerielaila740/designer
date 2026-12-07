/* Draft reference only; coordinates and band thicknesses in cm.
 * Orthogonal simple polygons, one explicitly supplied deduction per edge.
 * Returns a raw contour in the original datum. Rejects ambiguous geometry.
 */
function offsetOrthogonalContour(points, deductions) {
  const n=points.length, eps=1e-8;
  if(n<4||deductions.length!==n||points.some(p=>p.length!==2||!p.every(Number.isFinite))||deductions.some(d=>!Number.isFinite(d)||d<0))throw Error("Invalid contour inputs");
  const area=p=>p.reduce((a,v,i)=>{const q=p[(i+1)%p.length];return a+v[0]*q[1]-q[0]*v[1]},0)/2;
  const sign=Math.sign(area(points));if(!sign)throw Error("Zero area");
  const edges=points.map((p,i)=>{const q=points[(i+1)%n],dx=q[0]-p[0],dy=q[1]-p[1];if((Math.abs(dx)<eps)===(Math.abs(dy)<eps))throw Error("Nonorthogonal or zero edge");const len=Math.hypot(dx,dy),d=deductions[i];return {axis:Math.abs(dx)>eps?1:0,value:Math.abs(dx)>eps?p[1]+sign*dx/len*d:p[0]-sign*dy/len*d,dx,dy}});
  const out=edges.map((e,i)=>{const prev=edges[(i+n-1)%n];if(prev.axis===e.axis)throw Error("Redundant edge");return e.axis===0?[e.value,prev.value]:[prev.value,e.value]});
  const validate=p=>{for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],e=edges[i];if((b[0]-a[0])*e.dx+(b[1]-a[1])*e.dy<=eps)throw Error("Collapsed or reversed edge");for(let j=i+2;j<n;j++){if(i===0&&j===n-1)continue;const c=p[j],d=p[(j+1)%n];if(Math.max(Math.min(a[0],b[0]),Math.min(c[0],d[0]))<=Math.min(Math.max(a[0],b[0]),Math.max(c[0],d[0]))+eps&&Math.max(Math.min(a[1],b[1]),Math.min(c[1],d[1]))<=Math.min(Math.max(a[1],b[1]),Math.max(c[1],d[1]))+eps)throw Error("Self-intersection");}}};
  validate(points);validate(out);if(Math.sign(area(out))!==sign||Math.abs(area(out))>Math.abs(area(points))+eps)throw Error("Invalid offset area");return out;
}
if(typeof module!=="undefined")module.exports={offsetOrthogonalContour};
