/* Pure projection of workshop().list (cm dimensions, mm thickness). No nesting or production approval. */
function simpleCutting(groups) {
  if (!Array.isArray(groups)) throw new TypeError("Expected workshop list");
  const map=new Map(), special=[], blocked=[];
  let total=0;
  for (let index=0;index<groups.length;index++){
    const g=groups[index]||{};
    const length=g.cutL*10,width=g.cutW*10,thickness=g.thk,qty=g.qty;
    const valid=typeof g.cutL==="number"&&typeof g.cutW==="number"&&Number.isFinite(length)&&length>0&&Number.isFinite(width)&&width>0&&typeof thickness==="number"&&Number.isFinite(thickness)&&thickness>0&&Number.isSafeInteger(qty)&&qty>0&&typeof g.mat?.id==="string"&&g.mat.id.length>0&&Array.isArray(g.boards)&&g.boards.length===qty;
    if(!valid||g.split||g.blocked){blocked.push({group:g,index,reason:!valid?"invalid-blank-or-members":g.split?"split-requires-review":"blocked"});continue;}
    const entry={group:g,index,qty,length,width,thickness,materialId:g.mat.id,materialName:g.mat.name||g.mat.id,grainAxis:g.gAx||null,grainSheetAxis:g.grain?g.mat.grainDir||null:null};
    if(g.poly||g.grain&&(!g.gAx||!g.mat.grainDir)){special.push(entry);continue;}
    const key=JSON.stringify([entry.materialId,thickness,g.cutL,g.cutW,entry.grainAxis,entry.grainSheetAxis]);
    let row=map.get(key);
    if(!row){row={...entry,qty:0,members:[]};delete row.group;delete row.index;map.set(key,row);}
    row.qty+=qty;row.members.push(entry);total+=qty;
  }
  const rows=[...map.values()].sort((a,b)=>a.materialName.localeCompare(b.materialName)||a.materialId.localeCompare(b.materialId)||a.thickness-b.thickness||b.length-a.length||b.width-a.width);
  return {rows,special,blocked,total,specialTotal:special.reduce((n,g)=>n+g.qty,0)};
}
if(typeof module!=="undefined")module.exports={simpleCutting};
