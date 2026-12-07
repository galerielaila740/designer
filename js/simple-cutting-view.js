/* Phase 4 preview adapter. Retains original workshop and export validation. */
function simpleCuttingMarkup(result, {print=false, project="", issues=[], units=[]}={}) {
 const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const fmt=value=>Number.isFinite(value)?String(Number(value.toFixed(6))):"—";
 const band=g=>Array.isArray(g.edges)?g.edges.map((v,i)=>v?["طول 1","طول 2","عرض 1","عرض 2"][i]:null).filter(Boolean).join("، ")||"بدون شريط":"غير محدد";
 const partName=b=>{
  const unit=units[b.ui];
  const location=unit?unit.name||"وحدة "+(b.ui+1):b.fname;
  const identity=b.id||b.pk;
  return [b.name,b.cutRoom,location,identity].filter(Boolean).join(" — ");
 };
 const memberDetails=row=>row.members.map(m=>{
 const g=m.group;
 const names=g.boards.map(partName);
 const ops=(g.ops||[]).map(o=>o.what||o.t||"عملية").join("، ");
 return `<div class="sc-member"><b>${m.qty} قطعة</b> — ${esc(names.join("؛ "))}<br>الشريط: ${esc(band(g))}${ops?" · التشغيل: "+esc(ops):""}</div>`;
 }).join("");
 let last="",html="";
 for(const row of result.rows){
 const key=JSON.stringify([row.materialId,row.thickness]);
 if(key!==last){last=key;html+=`<tr class="sc-group"><th colspan="4">${esc(row.materialName)} — ${fmt(row.thickness)} مم</th></tr>`;}
 const detail=memberDetails(row);
 html+=`<tr><td dir="ltr">${fmt(row.length)}</td><td dir="ltr">${fmt(row.width)}</td><td><b>${row.qty}</b></td><td>${row.grainAxis?esc("عرق "+row.grainAxis+" / "+row.grainSheetAxis):"بدون قيد عرق"}${print?detail:`<details><summary>تفاصيل القطع والتقفيل</summary>${detail}</details>`}</td></tr>`;
 }
 const review=result.special.map(({group})=>{
  const contour=Array.isArray(group.poly)
   ? " — محيط (مم): "+group.poly.map(point=>"("+point.map(value=>fmt(value*10)).join(", ")+")").join("، ")
   : "";
  return group.boards.map(partName).join("؛ ")+" — شكل خاص أو اتجاه عرق يحتاج مراجعة"+contour;
 });
 for(const {group} of result.blocked){
  const members=Array.isArray(group.boards)?group.boards.map(partName).join("؛ "):"";
  review.push((members||group.name||"قطعة")+" — مقاس أو بيانات غير صالحة أو وصلة تحتاج اعتماد");
 }
 review.push(...issues.map(issue=>issue.txt));
 const warnings=review.length?`<h3>مراجعة قبل التشغيل</h3><ul role="status">${[...new Set(review)].map(message=>`<li>${esc(message)}</li>`).join("")}</ul>`:"";
 return `<h2>قائمة التقطيع البسيط</h2>${project?`<p>المشروع: ${esc(project)}</p>`:""}<p>الأبعاد بالمليمتر — بدون توزيع على الشيتات.</p>${warnings}<p><b>${result.total} قطعة مستطيلة · ${result.rows.length} مجموعة</b></p><table class="sc-table"><thead><tr><th>الطول مم</th><th>العرض مم</th><th>العدد</th><th>التفاصيل</th></tr></thead><tbody>${html||'<tr><td colspan="4">لا توجد قطع مستطيلة قابلة للتجميع</td></tr>'}</tbody></table>`;
}
function installSimpleCuttingView(){
 if(typeof renderCutTab0!=="function"||typeof simpleCutting!=="function")return;
 const tab=document.getElementById("tabCut"), body=document.getElementById("cutBody"), mats=document.getElementById("cutMats"), nest=document.getElementById("nestHost");
 if(!tab||!body||!mats||!nest)return;
 if(document.getElementById("simpleCutPanel"))return;
 const toolbar=tab.querySelector(".v3bar");if(!toolbar||!mats.closest(".card"))return;
 const advanced=[body.closest(".card"),mats.closest(".card"),nest.closest(".card"),document.getElementById("cutSummary"),document.getElementById("cutExp"),toolbar.querySelector(".note")].filter(Boolean);
 const saved=advanced.map(e=>e.style.display);
 const panel=document.createElement("div");
 panel.className="card";panel.id="simpleCutPanel";mats.closest(".card").before(panel);
 const controls=document.createElement("span");controls.style.cssText="display:flex;gap:6px;flex-wrap:wrap";
 controls.innerHTML='<button type="button" id="simpleCutMode" aria-pressed="true">تقطيع بسيط</button><button type="button" id="advancedCutMode" aria-pressed="false">تقطيع متقدم</button><button type="button" id="simpleCutPrint">طباعة قائمة القص</button>';
 toolbar.prepend(controls);
 const simple=document.getElementById("simpleCutMode"),adv=document.getElementById("advancedCutMode"),printer=document.getElementById("simpleCutPrint");
 let mode="simple";
 function paint(){
  const on=mode==="simple";simple.classList.toggle("gold",on);adv.classList.toggle("gold",!on);
  simple.setAttribute("aria-pressed",String(on));adv.setAttribute("aria-pressed",String(!on));
  panel.style.display=on?"":"none";printer.style.display=on?"":"none";
  advanced.forEach((e,i)=>e.style.display=on?"none":saved[i]);
 }
 function drawSimple(model,print=false){
  model=model||computeAll();
  const blanks=workshop(model,{blanksOnly:true});
  const current=simpleCutting(blanks.list);
  const issues=model.cutIssues||[...model.issues,...workshopPartIssues(model)];
  const options={project:projName(),issues,units:S.units,print};
  if(print)return {current,markup:simpleCuttingMarkup(current,options)};
  renderGlassOrd(model);
  panel.innerHTML='<p class="note">معاينة — راجع التصميم والتقفيل قبل التشغيل. تعديل الشريط من الوضع المتقدم.</p>'+simpleCuttingMarkup(current,options);
  return blanks;
 }
 renderCutPreview=function(model){
  return mode==="simple"?drawSimple(model):renderCutTab0(model);
 };
 simple.onclick=()=>{mode="simple";paint();refreshCutTab();};
 adv.onclick=()=>{mode="advanced";paint();refreshCutTab();};
 printer.onclick=()=>{
  if(!expGuard())return;
  const {current,markup}=renderCutTab(undefined,model=>drawSimple(model,true));
  if(!current.total||current.blocked.length||current.special.length){showMsg("لا توجد قائمة قص بسيطة جاهزة للطباعة");return;}
  openReport('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>قائمة القص البسيطة</title><style>body{font:14px Tahoma,Arial;margin:18px;color:#111}table{border-collapse:collapse;width:100%}th,td{border:1px solid #888;padding:7px;text-align:center}.sc-group th{background:#eee;text-align:right}.sc-member{text-align:right;font-size:11px;margin:4px 0}tr{break-inside:avoid}@media print{button{display:none}}</style><button onclick="window.print()">طباعة</button>'+markup+'</html>');
 };
 paint();
}
if(typeof module!=="undefined")module.exports={simpleCuttingMarkup};
else installSimpleCuttingView();
