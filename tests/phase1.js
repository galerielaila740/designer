// Evaluated inside the real app in a fresh browser context.
(focused = false) => {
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
  test("pilot folding-desk fixing and back use separate stock", () => {
    const unit=Object.assign(newDeskUnit(),{mode:"fold"});
    S.units=[unit];
    const model=computeAll();
    const rail=model.parts.find(p=>p.name.startsWith("مرابط الحيطة"));
    const back=model.parts.find(p=>p.name.startsWith("ظهر المكتب"));
    near(back.d,.6); near(rail.d,1.8); near(rail.y,back.y+back.d);
    const row=workshop(model).list.find(r=>r.boards.includes(rail));
    near(row.qty,1); near(row.thk,18); near(row.L,106.4); near(row.W,5);
    near(row.cutL,106.2); near(row.cutW,4.8);
    const cut=model.cut.find(p=>p.name===rail.name);
    near(cut.qty,1); near(cut.L,row.L); near(cut.W,row.W); near(cut.thk,row.thk);
    assert(!model.issues.length,model.issues.map(i=>i.txt).join(" / "));
  });
  for(const [label,create,name,length,width] of [
    ["TV",()=>{const unit=newItem("clad");unit.it={...unit.it,tv:true};return unit;},"رف تحت الشاشة",180,30],
    ["laundry",()=>newItem("laundry"),"رف شايل النشافة",64,62.4]
  ]){
    test(`pilot ${label} shelf is cut as two physical boards`, () => {
      S.units=[create()];
      const model=computeAll();
      const parts=model.parts.filter(p=>p.name.startsWith(name+" — "));
      near(parts.length,2); near(parts[0].h,1.8); near(parts[1].h,1.8);
      near(parts[0].z+parts[0].h,parts[1].z);
      const row=workshop(model).list.find(r=>r.boards.includes(parts[0]));
      assert(row.boards.includes(parts[1]),"missing second shelf board");
      near(row.qty,2); near(row.thk,18); near(row.L,length); near(row.W,width);
      const cut=model.cut.find(p=>p.name===parts[0].name);
      near(cut.qty,2); near(cut.thk,row.thk);
      near(Math.max(cut.L,cut.W),row.L); near(Math.min(cut.L,cut.W),row.W);
      assert(!model.issues.length,model.issues.map(i=>i.txt).join(" / "));
    });
  }
  for(const [type,name,count] of [["slope","سقف مايل",1],["roundEnd","وزرة مدوّرة",1],["table","رجل خشب",4]]){
    test(`pilot ${type} keeps unsupported stock out of sheet cuts`, () => {
      S.units=[newItem(type)];
      const model=computeAll(),parts=model.parts.filter(p=>p.name.startsWith(name+" — "));
      near(parts.length,count);
      assert(parts.every(p=>p.noBoard&&p.productionHold),"missing production hold");
      near(model.issues.filter(i=>i.lvl==="err"&&i.txt.startsWith(name+" — ")).length,count);
      assert(!model.cut.some(p=>p.name.startsWith(name)),"unsupported legacy cut");
      assert(!workshop(model).list.some(r=>r.name.startsWith(name)),"unsupported workshop cut");
      assert(!expGuard(false),"unsupported stock exported");
    });
  }
  test("pilot hinged wardrobe and drawer fronts preserve grain and edge deductions", () => {
    const unit=newUnit(100);
    S.units=[unit];
    const material=matById(roleMatId("door",unitA(unit)));
    const originalStock={grain:material.grain,grainDir:material.grainDir,sheetW:material.sheetW,sheetH:material.sheetH};
    Object.assign(material,{grain:true,grainDir:"W",sheetW:122,sheetH:244});
    try {
      const model=computeAll(),ws=workshop(model);
      assert(!model.issues.length,model.issues.map(i=>i.txt).join(" / "));
      for(const {name,qty,length,width,grain,world} of [
        {name:"ضلفة",qty:2,length:220,width:49.85,grain:"B",world:"z"},
        {name:"وش درج",qty:3,length:42,width:23.13,grain:"A",world:"x"}
      ]){
        const row=ws.list.find(r=>r.name===name);
        assert(row,"missing workshop row for "+name);
        near(row.qty,qty); near(row.L,length); near(row.W,width); near(row.thk,18);
        assert(row.mat.id===material.id&&row.gAx===grain,"wrong stock or grain");
        assert(row.boards.every(b=>grainWorld(b)===world),"wrong model grain orientation");
        assert(row.edges.every(edge=>edge===1),"expected four banded edges");
        near(row.cutL,length-.2); near(row.cutW,width-.2);
        const placements=ws.nest.flatMap(sheet=>sheet.items).filter(item=>item.gp===row);
        near(placements.length,qty);
        assert(placements.every(item=>item.rot&&!item.over),"grain across sheet width lost during nesting");
      }
      Object.assign(material,{sheetW:244,sheetH:122});
      assert(preCheck().some(i=>i.lvl==="err"&&i.txt.includes("الوصلة المقترحة")),"auto-split grained door accepted");
      assert(!expGuard(false),"grained door exported as joined pieces");
    } finally {Object.assign(material,originalStock);}
  });
  test("pilot grooved drawer bottom geometry includes the full blank", () => {
    const unit=newUnit(60),section=unit.sections[0];
    unit.sections=[section]; section.hasDoor=false; section.zones=[newZone("drawer")];
    S.units=[unit];
    const model=computeAll(),ws=workshop(model);
    const bottom=ws.list.find(r=>r.name==="قاع صندوق");
    near(bottom.qty,3); near(bottom.thk,3); near(bottom.L,42.9); near(bottom.W,41.7);
    near(bottom.cutL,bottom.L); near(bottom.cutW,bottom.W);
    const cuts=model.cut.filter(row=>row.name.startsWith("قاع صندوق"));
    near(cuts.reduce((qty,row)=>qty+row.qty,0),3);
    for(const cut of cuts){near(cut.L,bottom.L);near(cut.W,bottom.W);near(cut.thk,bottom.thk);}
    for(const name of ["جنب صندوق","صدر/ضهر صندوق"]){
      const row=ws.list.find(r=>r.name===name);
      near(row.qty,6); near(row.thk,18);
      const legacy=model.cut.filter(cut=>cut.name.startsWith(name+" — "));
      near(legacy.reduce((qty,cut)=>qty+cut.qty,0),row.qty);
      for(const cut of legacy){near(cut.L,row.L);near(cut.W,row.W);near(cut.thk,row.thk);}
    }
    for(const part of bottom.boards){
      near(part.d,bottom.L); near(part.w,bottom.W); near(part.h,.3);
      const sides=model.parts.filter(p=>p.dBox&&p.anim?.id===part.anim?.id&&p.name.startsWith("جنب صندوق"));
      near(sides.length,2); near(sides[0].x+sides[0].w-part.x,.75);
    }
    S.drawerDef={...S.drawerDef,grooveD:18};
    assert(!expGuard(false),"through groove accepted");
    applyProjectState(JSON.parse(original));
  });
  test("pilot mixed-thickness front cuts agree with closed WebGL vertices", () => {
    const unit=newUnit(100);
    const stock=matById(roleMatId("door",unitA(unit)));
    const doors={...stock,id:"pilot_door_185",rgb:[17,77,127],thk:18.5};
    const drawers={...stock,id:"pilot_drawer_16",rgb:[127,77,17],thk:16};
    S.materials.push(doors,drawers);
    unit.mats={door:doors.id,dfront:drawers.id,dfrontIn:drawers.id}; S.units=[unit];
    const model=computeAll(),ws=workshop(model);
    V3.changed();
    const scene=V3.arScene({open:false});
    for(const [material,quantity,span,axis] of [[doors,2,220,1],[drawers,3,42,0]]){
      const row=ws.list.find(r=>r.mat.id===material.id);
      near(row.qty,quantity); near(row.thk,material.thk);
      const legacy=model.cut.filter(r=>r.name.startsWith(row.name+" — "));
      near(legacy.reduce((sum,r)=>sum+r.qty,0),quantity);
      for(const cut of legacy){
        near(cut.L,row.L); near(cut.W,row.W); near(cut.thk,row.thk);
        assert(cut.matKey==="mat:"+material.id,"legacy material differs from workshop");
      }
      const mesh=scene?.groups.find(group=>group.rgb.join(",")===material.rgb.join(","));
      assert(mesh,"missing closed face mesh");
      const extent=axis=>{
        const values=mesh.pos.filter((_,index)=>index%3===axis);
        return Math.max(...values)-Math.min(...values);
      };
      near(extent(2),row.thk/10); near(extent(axis),span);
    }
    assert(!model.issues.length,model.issues.map(i=>i.txt).join(" / "));
    applyProjectState(JSON.parse(original));
  });
  test("factory coplanar L arm adjustment retains outside envelope and divider center", () => {
    const input=[{a0:0,w:40},{a0:40.3,w:40},{a0:80.6,w:40}];
    const output=aluAdjustCoplanarLeaves(input,"alu",.3);
    near(output[0].a0,0);near(output[2].a0+output[2].w,120.6);
    for(let i=1;i<output.length;i++){
      near(output[i].a0-output[i-1].a0-output[i-1].w,.5);
      near((output[i].a0+output[i-1].a0+output[i-1].w)/2,input[i].a0-.15);
    }
    near(input[0].w,40);
    near(aluAdjustCoplanarLeaves(input,"flat",.3)[0].w,40);
  });
  test("factory mixed leaf gap layout preserves wood gaps and external clearances", () => {
    const unit=newUnit(120);
    unit.ov={...unit.ov,doors:{style:"flat",gap:.3,mount:"overlay"}};
    unit.sections[0].leaves=3; unit.sections[0].leafStyles=["flat","flat","alu"];
    unit.sections[1].leafStyles=["flat"];
    const left=aluSectionLayout(unit,0,3,.3,.2,.1,.1,false);
    const right=aluSectionLayout(unit,1,1,.3,.2,.1,.1,false);
    near(left.gaps[0],.3); near(left.gaps[1],.5);
    near(left.offset(2),.8); near(left.total,.8);
    near(left.extraRight+right.extraLeft+.2,.5);
    near(left.left,.1); near(right.right,.1);
  });
  test("factory aluminum and wood main fronts match the complete supplier order", () => {
    const unit=newUnit(120);
    unit.ov={...unit.ov,doors:{style:"flat",gap:.3,mount:"overlay"}};
    unit.sections=[Object.assign(newSection(),{leaves:2,leafStyles:["alu","flat"],zones:[newZone("shelves")]})];
    S.units=[unit];
    const model=computeAll(),groups=new Map();
    for(const p of model.parts){
      if(p.anim?.kind!=="door"||!["alu","door","glass"].includes(p.mat)||p.fin)continue;
      const g=groups.get(p.anim.id)||{min:Infinity,max:-Infinity};
      g.min=Math.min(g.min,p.x);g.max=Math.max(g.max,p.x+p.w);groups.set(p.anim.id,g);
    }
    const spans=[...groups.values()].sort((a,b)=>a.min-b.min);
    near(spans.length,2); near(spans[1].min-spans[0].max,.5);
    const order=glassOrder(model);
    near(order.alu.reduce((n,r)=>n+r.qty,0),1);
    near(order.alu[0].W,spans[0].max-spans[0].min);
    near(order.glass.length,0);
    assert(workshop(model).list.some(r=>r.name==="ضلفة"),"adjacent wood door omitted");
  });
  test("pilot aluminum door is ordered complete and stays outside sheet cuts", () => {
    const unit=newUnit(100);
    unit.ov={...unit.ov,doors:{style:"alu"}}; S.units=[unit];
    const model=computeAll();
    near(model.parts.filter(p=>p.mat==="alu"&&p.anim?.kind==="door").length,8);
    near(model.issues.filter(i=>i.lvl==="err"&&i.txt.includes("قطاع الألومنيوم")).length,0);
    const order=glassOrder(model); near(order.alu.reduce((n,r)=>n+r.qty,0),2);
    near(order.glass.length,0);
    assert(!workshop(model).list.some(r=>r.name==="ضلفة"),"aluminum listed as sheet stock");
    assert(!preCheck().some(i=>i.txt.includes("خصومات الزجاج")),"supplier fabrication wrongly blocks finished-door order");
  });
  for(const [name,create,span] of [["L",newCorner,100],["diagonal",newCornerDiag,90]]){
    test(`pilot ${name} corner preserves its finished contour and blocks unverified band deductions`, () => {
      const unit=create();
      const stock=matById(roleMatId("ceil",unitA(unit)));
      const top={...stock,id:"pilot_corner_"+name,rgb:[81,174,39]};
      S.materials.push(top); unit.mats={ceil:top.id}; S.units=[unit];
      const model=computeAll(),row=workshop(model).list.find(r=>r.mat.id===top.id);
      near(row.qty,1); near(row.L,span); near(row.W,span); near(row.thk,18);
      const part=row.boards[0];
      near(part.h,1.8); near(part.w,span); near(part.d,span);
      assert(row.poly.length===part.shape.pts.length,"corner contour lost");
      V3.changed();
      const mesh=V3.arScene({open:false})?.groups.find(group=>group.rgb.join(",")===top.rgb.join(","));
      assert(mesh,"missing closed corner top mesh");
      const actual=new Set(),expected=new Set();
      const key=(x,y,z)=>[x,y,z].map(n=>n.toFixed(2)).join(",");
      for(let i=0;i<mesh.pos.length;i+=3)actual.add(key(mesh.pos[i],-mesh.pos[i+2],mesh.pos[i+1]));
      for(const [x,y] of row.poly){
        expected.add(key(part.x+x,part.y+y,part.z));
        expected.add(key(part.x+x,part.y+y,part.z+part.h));
      }
      near(actual.size,expected.size);
      assert([...expected].every(vertex=>actual.has(vertex)),"closed mesh and cut contour differ");
      assert(preCheck().some(i=>i.lvl==="err"&&i.txt.includes("القطعة المشكلة")),"unverified contour offset allowed");
      assert(!expGuard(false),"corner exported with scaled contour");
    });
  }
  function wardrobeFixture(width=100,depth=60) {
    const unit=newUnit(width);
    unit.sections=[Object.assign(newSection(),{leaves:2,zones:[newZone("open")]})];
    unit.ov={dims:{d:depth,h:240},base:{type:"floor"},doors:{style:"flat",mount:"overlay",gap:.8}};
    S.units=[unit];
    S.active=0;
    return unit;
  }
  const framePart=part=>!part.anim&&/^(جانب|أرضية|سقف|قاع(?:[/]سقف)? البلاكار)/.test(part.name);
  const quantity=rows=>rows.reduce((total,row)=>total+row.qty,0);
  function checkFrameDepth(model,count,depth) {
    const parts=model.parts.filter(framePart);
    near(parts.length,count);
    for(const part of parts){near(part.y,0);near(part.d,depth);}
    const cuts=model.cut.filter(framePart);
    near(quantity(cuts),count);
    for(const cut of cuts)near(cut.W,depth);
    const rows=workshop(model).list.filter(row=>row.boards.some(framePart));
    near(quantity(rows),count);
    for(const row of rows)assert([row.L,row.W].some(size=>Math.abs(size-depth)<.011),"missing finished depth in workshop");
    return parts;
  }
  function frontBounds(model,match) {
    const leaves=new Map();
    for(const part of model.parts.filter(p=>p.anim?.id&&match(p)&&["door","alu","glass"].includes(p.mat)&&!p.fin)){
      const bounds=leaves.get(part.anim.id)||{x0:Infinity,x1:-Infinity,z0:Infinity,z1:-Infinity};
      bounds.x0=Math.min(bounds.x0,part.x);bounds.x1=Math.max(bounds.x1,part.x+part.w);
      bounds.z0=Math.min(bounds.z0,part.z);bounds.z1=Math.max(bounds.z1,part.z+part.h);
      leaves.set(part.anim.id,bounds);
    }
    return [...leaves.values()].sort((a,b)=>a.x0-b.x0);
  }
  test("DEP-01 600 mm nominal depth in geometry, section, elevation, cut lists and BOQ",()=>{
    const unit=wardrobeFixture();
    unit.sections[0].hasDoor=false;
    const stock=matById(roleMatId("ceil",unitA(unit)));
    const top={...stock,id:"fixture_dep_top",rgb:[81,174,39],thk:19};
    S.materials.push(top);unit.mats={ceil:top.id};
    const model=computeAll(),parts=checkFrameDepth(model,4,58);
    for(const part of parts){
      const profile=betaSlicePart(part,"x",part.x+part.w/2).polys[0];
      near(Math.min(...profile.map(([y])=>y)),0);
      near(Math.max(...profile.map(([y])=>y)),58);
    }
    drawElevation();
    assert($("svgHost").textContent.includes("600")&&$("svgHost").textContent.includes("580"),"nominal or physical depth missing from elevation");
    V3.changed();
    const mesh=V3.arScene({open:false})?.groups.find(group=>group.rgb.join(",")===top.rgb.join(","));
    assert(mesh,"missing closed top mesh");
    const depth=mesh.pos.filter((_,index)=>index%3===2);
    near(Math.max(...depth)-Math.min(...depth),58);
    assert(Number.isFinite(quickPrice(model))&&quickPrice(model)>0,"wardrobe missing from estimate");
  });
  test("DEP-02 depth follows nominal input and is independent of door material",()=>{
    const unit=wardrobeFixture(100,45);
    checkFrameDepth(computeAll(),4,43);
    unit.ov.dims.d=75;
    checkFrameDepth(computeAll(),4,73);
    unit.ov.doors.style="alu";
    checkFrameDepth(computeAll(),4,73);
    near(uDims(unit).d,75);
  });
  test("DEP-03 invalid depth preserves input and blocks fabrication",()=>{
    const unit=wardrobeFixture();
    for(const depth of [2,1.5,0,-2]){
      unit.ov.dims.d=depth;
      const model=computeAll();
      assert(model.issues.some(issue=>issue.txt.includes("20 مم")),"missing invalid depth error");
      assert(!expGuard(false),"invalid depth accepted for export");
      assert(unit.ov.dims.d===depth,"entered depth changed");
    }
  });
  for(const [id,mode,sideCount,sharedCount,boxCount] of [
    ["BLK-01",{},2,1,0],
    ["BLK-02",{cross:true},4,1,0],
    ["BLK-02",{split:true},4,1,0],
    ["BLK-03",{box:true},4,0,2]
  ]){
    test(id+" preserves sides and shared or separate boards "+JSON.stringify(mode),()=>{
      const unit=wardrobeFixture();
      Object.assign(unit.blakar,{on:true,door:true,crossAuto:false,...mode});
      const model=computeAll(),parts=checkFrameDepth(model,2+sideCount+sharedCount+boxCount,58);
      near(parts.filter(part=>part.name.startsWith("جانب")).length,sideCount);
      near(parts.filter(part=>part.name.startsWith("قاع/سقف البلاكار المشترك")).length,sharedCount);
      near(parts.filter(part=>/^(قاع البلاكار|سقف تحت البلاكار)/.test(part.name)).length,boxCount);
      const lower=frontBounds(model,p=>p.ref?.t==="leaf"),upper=frontBounds(model,p=>p.ref?.t==="blk");
      near(lower.length,2);near(upper.length,2);
      near(upper[0].z0-lower[0].z1,.3);
    });
  }
  test("BLK-04 mixed stock and independently sized upper and lower leaves",()=>{
    const unit=wardrobeFixture();
    const topId=variant(25,300,260),sideId=variant(16,100,244);
    syncColorMats();
    unit.mats={ceil:topId,exterior:sideId,endside:sideId};
    Object.assign(unit.blakar,{on:true,door:true,box:true,crossAuto:false});
    unit.sections[0].leafStyles=["flat","flat"];
    unit.sections[0].blkStyles=["alu","flat"];
    const model=computeAll(),parts=checkFrameDepth(model,8,58);
    for(const cap of parts.filter(part=>part.name.startsWith("سقف")))near(cap.h,2.5);
    for(const side of parts.filter(part=>part.name.startsWith("جانب")))near(side.w,1.6);
    const lower=frontBounds(model,p=>p.ref?.t==="leaf"),upper=frontBounds(model,p=>p.ref?.t==="blk");
    near(lower[1].x0-lower[0].x1,.8);
    near(upper[1].x0-upper[0].x1,.5);
    near(upper[0].z0-lower[0].z1,.3);
    near(lower[0].x1-lower[0].x0,49.6);
    near(upper[0].x1-upper[0].x0,49.75);
    const order=glassOrder(model).alu;
    near(quantity(order),1);
    assert(order.some(row=>Math.abs(row.W-(upper[0].x1-upper[0].x0))<.011),JSON.stringify({upper,order}));
  });
  test("BLK-04 independently divided upper and L arm have separate horizontal and vertical gaps",()=>{
    const unit=wardrobeFixture();
    Object.assign(unit.blakar,{on:true,door:true,ind:true,secs:[{leaves:2}],styles:{0:"alu"},crossAuto:false});
    let model=computeAll(),lower=frontBounds(model,p=>p.ref?.t==="leaf"),upper=frontBounds(model,p=>p.ref?.t==="blkI");
    near(upper[1].x0-upper[0].x1,.5);near(upper[0].z0-lower[0].z1,.3);
    const corner=newCorner();
    corner.cA.n=2;
    corner.ov={dims:{d:60,dB:60,h:240},doors:{style:"flat"}};
    corner.blkStyleA="alu";
    Object.assign(corner.blakar,{on:true,door:true,crossAuto:false});
    S.units=[corner];
    model=computeAll();lower=frontBounds(model,p=>p.ref?.t==="cA");upper=frontBounds(model,p=>p.ref?.t==="cblkA");
    near(upper.length,2);near(upper[1].x0-upper[0].x1,.5);near(upper[0].z0-lower[0].z1,.3);
    near(model.parts.find(p=>p.name.startsWith("جنب A")).d,58);
    near(model.parts.find(p=>p.name.startsWith("جنب B")).w,58);
  });
  test("FRONT-01 a mixed 1000 mm span gives two 497.5 mm leaves and exact supplier width",()=>{
    const unit=wardrobeFixture();
    unit.sections[0].leafStyles=["alu","flat"];
    const model=computeAll(),leaves=frontBounds(model,p=>p.ref?.t==="leaf");
    near(leaves.length,2);
    for(const leaf of leaves)near(leaf.x1-leaf.x0,49.75);
    near(leaves[1].x0-leaves[0].x1,.5);
    near(glassOrder(model).alu[0].W,49.75);
  });
  test("FRONT-02 wood blank deducts four bands and aluminum order retains finished size",()=>{
    const unit=wardrobeFixture(50);
    unit.ov.dims.h=200;
    unit.sections[0].leaves=1;
    let model=computeAll(),row=workshop(model).list.find(row=>row.name==="ضلفة");
    near(row.L,200);near(row.W,50);near(row.cutL,199.8);near(row.cutW,49.8);
    unit.ov.doors.style="alu";
    model=computeAll();row=glassOrder(model).alu[0];
    near(row.W,50);near(row.H,200);near(row.qty,1);
    assert(!workshop(model).list.some(row=>row.name==="ضلفة"),"aluminum included in wood blanks");
    assert(!model.cut.some(row=>row.name.startsWith("ضلفة")),"aluminum included in legacy wood cuts");
  });
  test("SLIDE-01 three staggered leaves close at both jambs and match cutting and BOQ",()=>{
    const unit=wardrobeFixture(144.35);
    const stock={...matById(roleMatId("door",unitA(unit))),id:"slide_fixture_185",rgb:[29,37,159],thk:18.5};
    S.materials.push(stock);unit.mats={door:stock.id};
    Object.assign(unit.ov.doors,{sliding:true,sldN:3,sldOv:3});
    const model=computeAll(),group=model.sldGroups[0];
    const leaves=frontBounds(model,p=>p.ref?.t==="sld");
    near(leaves.length,3); near(leaves[0].x0,group.x0); near(leaves[2].x1,group.x1);
    near(leaves[0].x1-leaves[1].x0,3); near(leaves[1].x1-leaves[2].x0,3);
    const workshopRows=workshop(model,{blanksOnly:true}).list.filter(row=>row.boards.some(p=>p.ref?.t==="sld"));
    near(quantity(workshopRows),3); near(model.hw.acc.slideKit,3);
    near(simpleCutting(workshopRows).total,3);
    V3.changed();
    const mesh=V3.arScene({open:false})?.groups.find(group=>group.rgb.join(",")===stock.rgb.join(","));
    assert(mesh,"missing closed sliding meshes");
    const meshX=mesh.pos.filter((_,index)=>index%3===0);
    near(Math.max(...meshX)-Math.min(...meshX),group.x1-group.x0);
    const parts=model.parts.filter(p=>p.ref?.t==="sld"&&p.mat==="door");
    for(const part of parts){
      const legacy=model.cut.find(row=>row.name===part.name);
      const row=workshopRows.find(row=>row.boards.some(face=>face.ref.k===part.ref.k));
      near(legacy.W,part.w);near(legacy.thk,stock.thk);near(row.thk,stock.thk);
      assert([row.L,row.W].some(size=>Math.abs(size-part.w)<.001),"workshop leaf width differs from geometry");
      const [section]=betaSlicePart(part,"z",part.z+part.h/2).polys;
      near(Math.min(...section.map(([x])=>x)),part.x);
      near(Math.max(...section.map(([x])=>x)),part.x+part.w);
    }
  });
  test("SLIDE-02 a same-track overlap is a blocking error on its own unit",()=>{
    const unit=wardrobeFixture(145);
    Object.assign(unit.ov.doors,{sliding:true,sldN:3,sldOv:3,sldTr:["f","f","b"]});
    S.units.push(newUnit(100));
    const model=computeAll();
    assert(model.issues.some(issue=>issue.lvl==="err"&&issue.ui===0&&issue.txt.includes("نفس المجرى")),"same-track collision missed");
    assert(preCheck().some(issue=>issue.lvl==="err"&&issue.ui===0&&issue.txt.includes("نفس المجرى")),"cutting preflight missed the collision");
    assert(!expGuard(false),"cutting export accepted overlapping leaves");
    unit.ov.doors.sldTr=["f","b","f"];
    assert(!computeAll().issues.some(issue=>issue.txt.includes("نفس المجرى")),"valid tracks flagged");
  });
  test("SLIDE-03 an overlap larger than the opening blocks fabrication",()=>{
    const unit=wardrobeFixture(100);
    Object.assign(unit.ov.doors,{sliding:true,sldN:3,sldOv:100});
    const model=computeAll();
    assert(model.issues.some(issue=>issue.lvl==="err"&&issue.ui===0&&issue.txt.includes("عرض فتحة الجرار")),"invalid overlap accepted");
    near(frontBounds(model,p=>p.ref?.t==="sld").length,0);
    near(model.hw.acc?.slideKit??0,0);
  });
  test("FRONT-02 sliding aluminum supplier row uses the closed leaf envelope",()=>{
    const unit=wardrobeFixture();
    Object.assign(unit.ov.doors,{style:"alu",sliding:true,sldN:2});
    const model=computeAll(),leaves=frontBounds(model,p=>p.ref?.t==="sld"),rows=glassOrder(model).alu;
    near(leaves.length,2);near(quantity(rows),2);
    for(const leaf of leaves)assert(rows.some(row=>Math.abs(row.W-(leaf.x1-leaf.x0))<.011&&
      Math.abs(row.H-(leaf.z1-leaf.z0))<.011),"finished sliding leaf missing from supplier order");
  });
  test("CUT-01 matching workshop sizes retain distinct default band treatments",()=>{
    const part={name:"رف",mat:"shelf",x:0,y:0,z:0,w:58,d:50,h:1.6,mid:thin};
    const straight=wardrobeFixture();
    S.units=[straight,{...straight,open:true}];
    S.edgeOv={};
    S.band={...S.band,thk:1,deduct:true};
    S.wsx={...S.wsx,edgeRules:{shelf:["front"],open:["front","back"]}};
    const model={parts:[{...part,ui:0},{...part,ui:1}],faces:[],furnParts:[]};
    const rows=workshop(model).list;
    near(rows.length,2);
    assert(rows[0].edges.join()!==rows[1].edges.join(),"band treatments collapsed");
    const result=simpleCutting(rows);
    near(result.total,2);
    near(result.rows[0].length,580);near(result.rows[0].width,499);
    near(result.rows[1].length,580);near(result.rows[1].width,498);
    S.edgeOv[rows[0].legacyKey]=[1,0,0,0];
    near(simpleCutting(workshop(model).list).rows.length,1);
  });
  test("CUT-02 default simple mode keeps export data and prints project provenance after reopen",()=>{
    const unit=wardrobeFixture(50);
    unit.ov.dims.h=200;
    unit.sections[0].hasDoor=false;
    $("projName").value="Synthetic cutting job";
    document.querySelector('[data-tab="cut"]').click();
    assert($("simpleCutMode").getAttribute("aria-pressed")==="true","simple mode missing");
    const before=JSON.stringify(projectState());
    const total=$('simpleCutPanel').querySelector('p b').textContent;
    $('advancedCutMode').click();
    assert($("nestHost").closest(".card").style.display!=="none"&&WS.nest.length,"advanced nesting missing");
    const originalNest=nestSheets;
    try{
      nestSheets=()=>{throw new Error("simple view called nesting");};
      $('simpleCutMode').click();
    }finally{nestSheets=originalNest;}
    assert(JSON.stringify(projectState())===before,"mode switch changed project state");
    assert(applyProjectState(JSON.parse(before)),"saved project could not reopen");
    let report="";
    const originalReport=openReport;
    try{
      openReport=html=>{report=html;};
      $('simpleCutPrint').click();
      assert(report.includes(total)&&report.includes("Synthetic cutting job")&&report.includes("وحدة 1"),"print lost totals or provenance");
      assert(!report.includes("<svg")&&!report.includes("<details"),"print includes diagrams or collapsed details");
      report="";
      S.units[0].ov.dims.d=0;
      $('simpleCutPrint').click();
      assert(!report,"invalid model opened a report");
      refreshCutTab();
      assert($('simpleCutPanel').textContent.includes("20 مم"),"invalid model missing from simple preview");
    }finally{openReport=originalReport;}
  });
  applyProjectState(JSON.parse(original));
  if(focused)return results;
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
