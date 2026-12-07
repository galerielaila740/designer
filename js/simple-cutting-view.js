/* Phase 4 preview adapter. Retains original workshop and export validation. */
function simpleCuttingMarkup(result, print=false) {
 const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const fmt=value=>Number.isFinite(value)?String(Number(value.toFixed(6))):"—";
 const band=g=>Array.isArray(g.edges)?g.edges.map((v,i)=>v?["طول 1","طول 2","عرض 1","عرض 2"][i]:null).filter(Boolean).join("، ")||"بدون شريط":"غير محدد";
 const memberDetails=row=>row.members.map(m=>{
 const g=m.group;
 const names=g.boards.map(b=>`${b.name||g.name||"قطعة"}${Number.isInteger(b.ui)&&b.ui>=0?" — وحدة "+(b.ui+1):""}`);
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
 const review=[...result.special.map(e=>({group:e.group,reason:"شكل خاص أو اتجاه عرق يحتاج مراجعة"})),...result.blocked.map(e=>({group:e.group,reason:"مقاس/بيانات غير صالحة أو وصلة تحتاج اعتماد"}))];
 return `<h2>قائمة التقطيع البسيط</h2><p>الأبعاد بالمليمتر — بدون توزيع على الشيتات.</p><p><b>${result.total} قطعة مستطيلة · ${result.rows.length} مجموعة</b></p><table class="sc-table"><thead><tr><th>الطول مم</th><th>العرض مم</th><th>العدد</th><th>التفاصيل</th></tr></thead><tbody>${html||'<tr><td colspan="4">لا توجد قطع مستطيلة قابلة للتجميع</td></tr>'}</tbody></table>${review.length?`<h3>قطع خارج القائمة — للمراجعة فقط</h3><ul>${review.map(e=>`<li>${esc(e.group?.name||"قطعة")} — ${esc(e.reason)} — العدد ${esc(e.group?.qty??"غير معروف")}</li>`).join("")}</ul>`:""}`;
}
function installSimpleCuttingView(){
 if(typeof renderCutTab0!=="function"||typeof simpleCutting!=="function")return;
 const tab=document.getElementById("tabCut"), body=document.getElementById("cutBody"), mats=document.getElementById("cutMats"), nest=document.getElementById("nestHost");
 if(!tab||!body||!mats||!nest)return;
 if(document.getElementById("simpleCutPanel"))return;
 const advanced=[body.closest(".card"),mats.closest(".card"),nest.closest(".card"),document.getElementById("cutSummary"),document.getElementById("cutExp")].filter(Boolean);
 const saved=advanced.map(e=>e.style.display);
 const toolbar=tab.querySelector(".v3bar");if(!toolbar||!mats.closest(".card"))return;
 const panel=document.createElement("div");
 panel.className="card";panel.id="simpleCutPanel";mats.closest(".card").before(panel);
 const controls=document.createElement("span");controls.style.cssText="display:flex;gap:6px;flex-wrap:wrap";
 controls.innerHTML='<button type="button" id="simpleCutMode" aria-pressed="true">تقطيع بسيط</button><button type="button" id="advancedCutMode" aria-pressed="false">تقطيع متقدم</button><button type="button" id="simpleCutPrint">طباعة قائمة القص</button>';
 toolbar.prepend(controls);
 const simple=document.getElementById("simpleCutMode"),adv=document.getElementById("advancedCutMode"),printer=document.getElementById("simpleCutPrint");
 let mode="simple",current=null;
 function paint(){
  const on=mode==="simple";simple.classList.toggle("gold",on);adv.classList.toggle("gold",!on);
  simple.setAttribute("aria-pressed",String(on));adv.setAttribute("aria-pressed",String(!on));
  panel.style.display=on?"":"none";printer.style.display=on?"":"none";
  advanced.forEach((e,i)=>e.style.display=on?"none":saved[i]);
  if(on&&current)panel.innerHTML='<p class="note">معاينة — راجع التصميم والتقفيل قبل التشغيل. تعديل الشريط من الوضع المتقدم.</p>'+simpleCuttingMarkup(current);
 }
 const original=renderCutTab0;
 renderCutTab0=function(model){
  const ws=original.apply(this,arguments);
  current=simpleCutting(ws.list);paint();return ws;
 };
 simple.onclick=()=>{mode="simple";renderCutTab();};
 adv.onclick=()=>{mode="advanced";renderCutTab();};
 printer.onclick=()=>{
  if(!expGuard())return;
  renderCutTab();
  if(!current||current.blocked.length||current.special.length){showMsg("القائمة تحتوي قطع تحتاج مراجعة في الوضع المتقدم");return;}
  openReport('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>قائمة القص البسيطة</title><style>body{font:14px Tahoma,Arial;margin:18px;color:#111}table{border-collapse:collapse;width:100%}th,td{border:1px solid #888;padding:7px;text-align:center}.sc-group th{background:#eee;text-align:right}.sc-member{text-align:right;font-size:11px;margin:4px 0}tr{break-inside:avoid}@media print{button{display:none}}</style><button onclick="window.print()">طباعة</button>'+simpleCuttingMarkup(current,true)+'</html>');
 };
 paint();
}
if(typeof module!=="undefined")module.exports={simpleCuttingMarkup};
else installSimpleCuttingView();
