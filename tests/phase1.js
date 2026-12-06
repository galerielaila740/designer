// Evaluated inside the real app in a fresh browser context.
() => {
  const results = [];
  const original=JSON.stringify(projectState());
  function assert(condition, message) {
    if (!condition) throw new Error(message);
  }
  function near(actual, expected) {
    assert(Math.abs(actual - expected) < 0.010001, `expected ${expected}, got ${actual}`);
  }
  function test(name, run) {
    try { run(); results.push("PASS " + name); }
    catch (error) { results.push("FAIL " + name + " " + error.message); }
  }
  function variant(mm, price, sheetW) {
    const id = "fixture" + mm;
    matLib().mats.push({id, name:"Test board", thks:[mm]});
    matLib().cats.push({id:"cat"+mm, mat:id, name:"Test "+mm, sheetW, sheetH:122, prices:{[mm]:price}});
    return "b_" + id;
  }
  const thin = variant(16, 100, 244);
  const decimal = variant(18.5, 200, 252);
  const thick = variant(25, 300, 260);
  syncColorMats();
  const unit = newUnit(100);
  S.units = [unit];
  S.height = 240;
  S.base.h = 10;
  unit.sections = [unit.sections[1]];
  const section = unit.sections[0];
  section.hasDoor = false;
  const zone = section.zones[0];
  section.zones = [zone];
  zone.shelves = 2;
  unit.mats = {shelf:thick};
  const model = computeAll();
  const shelves = model.parts.filter(p=>p.shRef);
  test("DIM-01 side height and opening", () => {
    const sides = model.parts.filter(p=>p.name.startsWith("جانب"));
    near(sides[0].h, 226.4);
    near(sides[1].x-sides[0].x-sides[0].w, 96.4);
  });
  test("MAT-03/04 shelf geometry, A-A and cutting rows", () => {
    near(shelves.length, 2);
    near(shelves[0].h, 2.5);
    near(shelves[0].z, 85.6);
    near(shelves[1].z, 161.9);
    const points = betaSlicePart(shelves[0],"x",50).polys[0];
    near(Math.min(...points.map(p=>p[1])),85.6);
    near(Math.max(...points.map(p=>p[1])),88.1);
    const row = model.cut.find(p=>p.name.startsWith("رف"));
    near(row.thk,25);
    near(row.qty,2);
    assert(row.matKey==="mat:"+thick,"wrong cut material");
    const list = workshop(model).list.filter(row=>row.mat.id===thick);
    near(list.reduce((n,row)=>n+row.qty,0),2);
    near(list[0].thk,25);
    near(list[0].mat.sheetW,260);
  });
  test("SEC-02 rendered A-A shelf contours", () => {
    document.querySelector('[data-tab="sections"]').click();
    betaDrawSection("x",model);
    const paths=[...$("secAA").querySelectorAll("svg path")].filter(path=>path.querySelector("title")?.textContent.startsWith("رف —"));
    near(paths.length,2);
    const boxes=paths.map(path=>path.getBBox()).sort((a,b)=>a.y-b.y);
    near(boxes[0].width,53.6);near(boxes[0].height,2.5);near(boxes[1].y-boxes[0].y,76.3);
  });
  test("MAT-03 closed 3D shelf vertices", () => {
    matById(thick).rgb=[17,77,127];
    V3.changed();
    const scene=V3.arScene({open:false});
    const group=scene?.groups.find(g=>g.rgb.join(",")==="17,77,127");
    assert(group,"missing shelf mesh");
    const heights=group.pos.filter((_,i)=>i%3===1);
    near(Math.max(...heights)-Math.min(...heights),78.8);
    assert(heights.every(y=>[0,2.5,76.3,78.8].some(h=>Math.abs(y-Math.min(...heights)-h)<.011)),"unexpected mesh heights");
  });
  test("MAT-02 / BOQ sheet price sensitivity", () => {
    const count=workshop(model).nest.filter(sheet=>sheet.mat.id===thick).length;
    near(count,1);
    const cost=quickPrice(model);
    matById(thick).price+=37;
    near(quickPrice(model)-cost,37);
    matById(thick).price-=37;
  });
  test("MAT-01/05/08 variant identity and decimal project round trip", () => {
    zone.shelfOv={1:{mid:decimal},2:{mid:thin}};
    const saved=JSON.parse(JSON.stringify(projectState()));
    matLib().cats.find(cat=>cat.mat==="fixture16").prices[16]=999;
    assert(applyProjectState(saved),"reload failed");
    const reopened=computeAll();
    const rows=workshop(reopened).list.filter(r=>[thin,decimal].includes(r.mat.id));
    near(rows.length,2);
    for(const [id,mm,price,width] of [[thin,16,100,244],[decimal,18.5,200,252]]){
      const row=rows.find(r=>r.mat.id===id);
      near(row.thk,mm); near(row.mat.price,price); near(row.mat.sheetW,width);
      near(reopened.parts.find(p=>p.mid===id).h,mm/10);
    }
  });
  // Reload replaces object identity. Restore the simple fixture for independent cases.
  S.units=[unit];
  delete zone.shelfOv;
  test("MAT-04/05 invalid slot, material and direct workshop export", () => {
    unit.mats.shelf="missing-record";
    assert(preCheck().some(i=>i.lvl==="err"&&i.txt.includes("خامة")),"unknown accepted");
    let writes=0;
    const save=saveOut;
    try {saveOut=()=>writes++; $("btnCnc").click(); $("btnXls").click();}
    finally {saveOut=save;}
    near(writes,0);
    const slot={id:"testslot",mat:"fixture16",cat:"cat16",thk:19};
    S.pcol.push(slot); syncColorMats(); unit.mats.shelf="c_testslot";
    near(slot.thk,19);
    assert(!expGuard(),"unavailable thickness accepted");
    unit.mats.shelf=thick;
    assert(expGuard(),"valid model still blocked");
  });
  test("MAT-02 asymmetric structural override is blocked pending layout support", () => {
    section.hasDoor=true;
    unit.mats.ceil=thick;
    const result=computeAll();
    assert(result.issues.some(i=>i.txt.includes("سقف")),"mismatch accepted");
    assert(!expGuard(),"bad ceiling exported");
    delete unit.mats.ceil; section.hasDoor=false;
  });
  test("MAT-01/02 asymmetric sides, caps and partition", () => {
    const other=variant(19,110,244);
    syncColorMats();
    const extra=newSection();
    extra.hasDoor=false; extra.zones=[newZone("open")];
    unit.sections.push(extra);
    unit.pMat={"جانب يمين#1":thin,"جانب شمال#1":other,"أرضية#1":thick,"فاصل رأسي#1|ق1":thick};
    for(const [ceiling,sideHeight] of [[S.assign.carcass,225.7],[other,225.6]]){
      unit.mats.ceil=ceiling;
      const data=computeAll();
      const [left,right]=data.parts.filter(p=>p.name.startsWith("جانب"));
      near(right.x-left.x-left.w,96.5);near(left.h,sideHeight);near(right.h,sideHeight);
      near(left.z,12.5);
      const partition=data.parts.find(p=>p.name.startsWith("فاصل رأسي"));
      near(partition.w,2.5);near(partition.x-left.w,47);near(right.x-partition.x-partition.w,47);
      const upper=data.parts.find(p=>p.name.startsWith("سقف"));
      near(upper.z+upper.h,240);near(left.z+left.h,upper.z);
      assert(!data.issues.length,JSON.stringify(data.issues));
      const cut=workshop(data).list;
      near(cut.find(row=>row.name.startsWith("جانب يمين")).thk,16);
      near(cut.find(row=>row.name.startsWith("جانب شمال")).thk,19);
      near(data.cut.find(row=>row.name.startsWith("فاصل رأسي")).thk,25);
      const section=betaSlicePart(partition,"z",100).polys[0];
      near(Math.max(...section.map(p=>p[0]))-Math.min(...section.map(p=>p[0])),2.5);
    }
    unit.sections.pop();delete unit.mats.ceil;delete unit.pMat;
  });
  test("DIM-02/03 column pins", () => {
    near(colWidths([{w:40},{}],100)[1],60);
    zone.cols=[{w:60},{w:60},{}];
    assert(computeAll().issues.some(i=>i.txt.includes("عروض الأقسام"))&&!expGuard(),"infeasible columns exported");
    delete zone.cols;
  });
  test("DIM-04/05 drawer pins", () => {
    near(drawerFaces({drawers:2,drawerGap:.3,dh:[20,null]},50)[1].h,29.4);
    section.zones=[Object.assign(newZone("drawer"),{drawers:3,drawerGap:.3,dh:[200,200,200]})];
    assert(!expGuard(),"infeasible drawer exported");
    section.zones=[zone];
  });
  test("DIM-07 zone pins and approximate preview", () => {
    const zones=[{type:"open",pin:true,h:40},{type:"open",pin:false,h:20}];
    near(zoneHeights(zones,100,5)[0],40);
    zones[0].h=300;section.zones=zones;
    assert(computeAll().issues.some(i=>i.txt.includes("المناطق")),"missing pin error");
    near(zones[0].h,300);
    section.zones=[{type:"open",h:10,pin:true}];
    assert(!expGuard(),"single impossible pin accepted");
    section.zones=[zone];
  });
  test("MAT-06/07 explicit frame, free-part ID and DIM-06 invalid extent", () => {
    const free=newFreeUnit();
    const part={id:"fixture-narrow",type:"top",ax:"z",mat:decimal,x:2,y:0,z:15,w:1,d:40,h:1.85};
    free.fp=[part]; S.units=[free];
    const data=computeAll();
    const row=workshop(data).list[0];
    near(row.thk,18.5);near(pieceFrame(data.parts[0]).B,40);near(pieceFrame(data.parts[0]).A,1);
    assert(row.mat.id===decimal,"lost part assignment");
    for(const invalid of [0,-2,NaN,Infinity]){
      part.w=invalid;
      assert(computeAll().issues.length>0,"invalid free board accepted: "+invalid);
    }
  });
  test("SEC-01 analytic sections", () => {
    const box={x:10,y:20,z:30,w:40,d:50,h:60};
    assert(JSON.stringify(betaSlicePart(box,"x",30).polys[0])==="[[20,30],[70,30],[70,90],[20,90]]","A-A");
    assert(JSON.stringify(betaSlicePart(box,"z",60).polys[0])==="[[10,20],[50,20],[50,70],[10,70]]","B-B");
    near(betaSlicePart(box,"x",51).polys.length,0);
  });
  test("MAT-03/07 unit-specific back variants and quantity", () => {
    const eight=variant(8,160,244);syncColorMats();
    function cabinet(id){
      const u=newUnit(50);
      u.sections=u.sections.slice(0,1);
      u.sections[0].hasDoor=false;u.sections[0].zones=[newZone("open")];
      u.mats={back:id};return u;
    }
    S.units=[cabinet("m_back6"),cabinet(eight)];
    const data=computeAll();
    const backs=data.parts.filter(p=>p.name.startsWith("ظهر —"));
    near(backs.length,2);near(backs[0].d,.6);near(backs[1].d,.8);
    const rows=workshop(data).list.filter(row=>row.name==="ظهر");
    near(rows.length,2);
    assert(rows.some(row=>row.thk===6&&row.qty===1&&row.mat.id==="m_back6"),"missing 6 mm back");
    assert(rows.some(row=>row.thk===8&&row.qty===1&&row.mat.id===eight),"missing 8 mm back");
  });
  test("MAT-07 double floating shelves use the selected front finish", () => {
    const u=newKitFShelf(90);
    u.fs={n:2,gap:30,dbl:true};u.mats={door:thick};
    S.units=[u];kitAuto(u);
    const data=computeAll();
    const boards=data.parts.filter(p=>p.name.startsWith("رف متعلق"));
    near(boards.length,4);
    for(const [index,z] of [0,2.5,30,32.5].entries()){
      near(boards[index].z-elevOf(0),z);near(boards[index].h,2.5);
    }
    near(u.ov.dims.h,35);
    near(data.cut[0].thk,25);near(data.cut[0].qty,4);
    near(workshop(data).list.reduce((sum,row)=>sum+row.qty,0),4);
  });
  test("MAT-07 manufactured drawer bottom meets both box sides", () => {
    const u=newItem("bench");S.units=[u];u.mats={bottom:"m_bottom3"};
    const m=computeAll();
    const floor=m.parts.find(p=>p.name.startsWith("قاع درج 1"));
    const side=m.parts.find(p=>p.name.startsWith("جنب درج 1"));
    near(floor.h,.3);near(floor.z+floor.h,side.z);
    const cuts=m.cut.filter(p=>p.name.startsWith("قاع درج"));
    assert(cuts.length===2&&cuts.every(p=>p.thk===3&&p.matKey==="mat:m_bottom3"),"drawer bottom cut mismatch");
    near(workshop(m).list.filter(r=>r.mat.id==="m_bottom3").reduce((sum,r)=>sum+r.qty,0),2);
  });
  test("REG-01 legacy material ID and selected thickness", () => {
    const saved=JSON.parse(JSON.stringify(projectState()));
    delete saved.matLib;
    saved.materials.push({id:"legacy",name:"Legacy test",thk:17,price:123,sheetW:244,sheetH:122});
    saved.assign.carcass="legacy"; delete saved.assign.thkMig;
    saved.settings.thk=18;
    assert(applyProjectState(saved),"legacy reload failed");
    syncColorMats();
    assert(S.assign.carcass==="legacy","rewrote old assignment");
    near(matById("legacy").thk,17);
  });
  test("multi-room fatal export restores room selection", () => {
    const first=newFreeUnit(100,240,60);
    const bad=newFreeUnit(100,240,60);
    bad.fp[0].w=-1;
    S.units=[first];roomSync();
    const current=S.roomIdx;
    S.rooms.push({id:uid(),units:[bad],furn:[]});
    assert(!expGuard(true),"invalid second room exported");
    assert(S.roomIdx===current&&S.units[0]===first,"changed active room");
    S.rooms.pop();
  });
  applyProjectState(JSON.parse(original));
  const review=[];
  const families={
    straight:()=>newUnit(100),cornerL:newCorner, diagonal:newCornerDiag,
    open:newOpenUnit,free:newFreeUnit,desk:newDeskUnit,desk2:newDesk2Unit,
    vanity:newVanity2Unit, dresser:newDresserUnit,console:newConsoleUnit,
    night:newNightUnit,coffee:newCoffeeUnit,
    fold:()=>Object.assign(newDeskUnit(),{mode:"fold"}),
    buffet:()=>Object.assign(newDresserUnit(),{mode:"buffet"}),
    deskL:()=>Object.assign(newDeskUnit(),{mode:"L"}),
    tv:()=>{const u=newItem("clad");u.it={...u.it,tv:true};return u;},kitchenBase:()=>newKitBase(60,"drw"),
    kitchenWall:()=>newKitWall(60,"flap"),kitchenTall:()=>newKitTall(60,"oven"),
    gap:()=>newKitGap(60,"dish"),filler:()=>newKitFill(5,"base"),
    floating:newKitFShelf,kitchenCorner:()=>newKitCorner("blindL"),
    ...Object.fromEntries(Object.keys(ITEM_T).map(key=>[key,()=>newItem(key)]))
  };
  for(const [group,types,make] of [["base",KIT_BASE_T,newKitBase],["wall",KIT_WALL_T,newKitWall],["tall",KIT_TALL_T,newKitTall]]){
    for(const type of Object.keys(types))families[group+" "+type]=()=>make(60,type);
  }
  for(const [name,create] of Object.entries(families)){
    test("family smoke "+name,()=>{
      S.units=[create()];
      const m=computeAll();
      assert(m.parts.every(p=>[p.x,p.y,p.z,p.w,p.d,p.h].every(Number.isFinite)),"nonfinite part");
      assert(Number.isFinite(quickPrice(m)),"invalid BOQ");
      near(m.unitSpans.length,1);
      if(m.issues.length)review.push(name+" ("+m.issues.length+")");
    });
  }
  S.units=[];
  for(const type of Object.keys(FURN_T)){
    test("room furniture "+type,()=>{
      S.furn=[{id:uid(),type}];
      const data=computeAll();
      assert(data.furnParts.length>0,"empty furniture");
      assert(data.furnParts.every(p=>[p.w,p.d,p.h].every(n=>Number.isFinite(n)&&n>0)),"invalid geometry");
      assert(Number.isFinite(quickPrice(data)),"nonfinite price");
      if(data.issues.length)review.push("room "+type+" ("+data.issues.length+")");
    });
  }
  if(review.length)results.push("REVIEW model issue counts: "+review.join(", "));
  return results;
}
