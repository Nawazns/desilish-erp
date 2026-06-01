import { useState, useEffect } from "react";

const KEY = "desilish_erp_v2";
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
const toDay = () => new Date().toISOString().split("T")[0];
const clone = o => JSON.parse(JSON.stringify(o));
const num = v => Number(v) || 0;
const INR = n => `₹${num(n).toLocaleString()}`;

const FLAVORS = [
  {id:"watermelon", name:"Watermelon", emoji:"🍉", bg:"#fee2e2", color:"#991b1b"},
  {id:"lemon",      name:"Lemon",      emoji:"🍋", bg:"#fef9c3", color:"#7c6c00"},
  {id:"pineapple",  name:"Pineapple",  emoji:"🍍", bg:"#d9f99d", color:"#365314"},
  {id:"mango",      name:"Mango",      emoji:"🥭", bg:"#fed7aa", color:"#7c2d12"},
  {id:"blueberry",  name:"Blueberry",  emoji:"🫐", bg:"#dbeafe", color:"#1e3a8a"},
  {id:"grapes",     name:"Grapes",     emoji:"🍇", bg:"#ede9fe", color:"#4c1d95"},
  {id:"orange",     name:"Orange",     emoji:"🍊", bg:"#fde68a", color:"#78350f"},
  {id:"guava",      name:"Guava",      emoji:"🍈", bg:"#bbf7d0", color:"#14532d"},
  {id:"strawberry", name:"Strawberry", emoji:"🍓", bg:"#ffe4e6", color:"#881337"},
  {id:"lychee",     name:"Lychee",     emoji:"🌸", bg:"#fce7f3", color:"#831843"},
];

const flav = id => FLAVORS.find(f => f.id === id) || {name:id, emoji:"🧃", bg:"#f3f4f6", color:"#374151"};
const initWH = () => { const w={bundle1:0,bundle2:0}; FLAVORS.forEach(f=>{w[f.id]=0;}); return w; };

const COMMON_IDS = ["rm1","rm2","rm3","rm4","rm5","rm6","rm7","rm8"];
const CONC_IDS   = ["rm9","rm10","rm11","rm12","rm13","rm14","rm15","rm16","rm17","rm18"];

const INIT = {
  rawMaterials:[
    {id:"rm1",  name:"Basil Seeds",       unit:"kg",  stock:0, minStock:5},
    {id:"rm2",  name:"Sugar",             unit:"kg",  stock:0, minStock:25},
    {id:"rm3",  name:"Water",             unit:"L",   stock:0, minStock:200},
    {id:"rm4",  name:"Preservatives",     unit:"g",   stock:0, minStock:200},
    {id:"rm5",  name:"Bottles (200ml)",   unit:"pcs", stock:0, minStock:500},
    {id:"rm6",  name:"Bottles (300ml)",   unit:"pcs", stock:0, minStock:500},
    {id:"rm7",  name:"Caps",              unit:"pcs", stock:0, minStock:1000},
    {id:"rm8",  name:"Labels",            unit:"pcs", stock:0, minStock:1000},
    {id:"rm9",  name:"Watermelon Conc.", unit:"L", stock:0, minStock:10},
    {id:"rm10", name:"Lemon Conc.",      unit:"L", stock:0, minStock:10},
    {id:"rm11", name:"Pineapple Conc.",  unit:"L", stock:0, minStock:10},
    {id:"rm12", name:"Mango Conc.",      unit:"L", stock:0, minStock:10},
    {id:"rm13", name:"Blueberry Conc.",  unit:"L", stock:0, minStock:10},
    {id:"rm14", name:"Grapes Conc.",     unit:"L", stock:0, minStock:10},
    {id:"rm15", name:"Orange Conc.",     unit:"L", stock:0, minStock:10},
    {id:"rm16", name:"Guava Conc.",      unit:"L", stock:0, minStock:10},
    {id:"rm17", name:"Strawberry Conc.", unit:"L", stock:0, minStock:10},
    {id:"rm18", name:"Lychee Conc.",     unit:"L", stock:0, minStock:10},
  ],
  wh: initWH(),
  prodLogs:[], salesLogs:[], supLedger:[], custLedger:[],
};

// ── Shared UI ────────────────────────────────────────────
const Inp = ({label,type="text",value,onChange,placeholder,min,className=""}) => (
  <div className={`mb-3 ${className}`}>
    {label && <label className="block text-[11px] font-bold text-gray-500 mb-1 uppercase tracking-wide">{label}</label>}
    <input type={type} value={value} onChange={e=>onChange(e.target.value)} min={min} placeholder={placeholder}
      className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm bg-gray-50 focus:outline-none focus:border-green-500 focus:bg-white transition"/>
  </div>
);
const Btn = ({onClick,children,color="green",className="",disabled=false}) => {
  const c={green:"bg-green-700 hover:bg-green-800 text-white",ghost:"bg-gray-100 hover:bg-gray-200 text-gray-800"};
  return <button onClick={onClick} disabled={disabled} className={`${c[color]||c.green} text-sm font-bold px-4 py-2 rounded-xl transition disabled:opacity-40 ${className}`}>{children}</button>;
};
const Card = ({children,className=""}) => <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-4 ${className}`}>{children}</div>;
const Modal = ({title,onClose,children}) => (
  <div className="fixed inset-0 bg-black/60 z-50 flex items-end justify-center" onClick={onClose}>
    <div className="bg-white w-full max-w-lg rounded-t-3xl p-5 max-h-[90vh] overflow-y-auto" onClick={e=>e.stopPropagation()}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-green-800">{title}</h3>
        <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-500 font-bold text-xl">×</button>
      </div>
      {children}
    </div>
  </div>
);

const FlavorGrid = ({wh}) => {
  const total = FLAVORS.reduce((a,f)=>a+num(wh[f.id]),0);
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Flavor Stock</p>
        <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">{total} loose bottles</span>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {FLAVORS.map(f=>(
          <div key={f.id} style={{background:f.bg,color:f.color}} className="rounded-xl p-2 flex items-center gap-2">
            <span className="text-2xl leading-none">{f.emoji}</span>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-bold truncate">{f.name}</p>
              <p className="text-base font-extrabold">{num(wh[f.id])}</p>
            </div>
          </div>
        ))}
        <div className="bg-gray-100 text-gray-700 rounded-xl p-2 flex items-center gap-2">
          <span className="text-2xl">📦</span>
          <div><p className="text-[11px] font-bold">Bundle 1 (×25)</p><p className="text-base font-extrabold">{num(wh.bundle1)}</p></div>
        </div>
        <div className="bg-gray-200 text-gray-700 rounded-xl p-2 flex items-center gap-2">
          <span className="text-2xl">📦</span>
          <div><p className="text-[11px] font-bold">Bundle 2 (×30)</p><p className="text-base font-extrabold">{num(wh.bundle2)}</p></div>
        </div>
      </div>
    </div>
  );
};

// ── MAIN APP ────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("dash");
  const [d, setD] = useState(null);

  // ✅ FIXED: Using localStorage instead of window.storage
  useEffect(()=>{
    try {
      const saved = localStorage.getItem(KEY);
      setD(saved ? JSON.parse(saved) : clone(INIT));
    } catch {
      setD(clone(INIT));
    }
  },[]);

  // ✅ FIXED: Save to localStorage
  const save = nd => {
    setD(nd);
    try { localStorage.setItem(KEY, JSON.stringify(nd)); } catch(e) {}
  };

  if(!d) return (
    <div className="min-h-screen flex items-center justify-center" style={{background:"linear-gradient(135deg,#f0fdf4,#fef9c3)"}}>
      <div className="text-center"><div className="text-5xl mb-2">🧃</div><p className="font-bold text-green-700">Loading Desi Lish ERP…</p></div>
    </div>
  );

  const lowCount = d.rawMaterials.filter(m=>num(m.stock)<=num(m.minStock)).length;
  const TABS = [
    {id:"dash",icon:"📊",lbl:"Dashboard"},{id:"raw",icon:"🥬",lbl:"Stock"},
    {id:"prod",icon:"🏭",lbl:"Produce"},{id:"sales",icon:"🚚",lbl:"Sales"},{id:"acct",icon:"💰",lbl:"Accounts"},
  ];

  return (
    <div className="min-h-screen max-w-md mx-auto flex flex-col bg-gray-50">
      <div style={{background:"linear-gradient(135deg,#166534,#15803d)"}} className="text-white px-5 pt-4 pb-3 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center text-2xl">🧃</div>
          <div>
            <h1 className="font-black text-xl tracking-tight leading-none">Desi Lish</h1>
            <p className="text-green-200 text-[11px] mt-0.5">
              Basil Seed Drink ERP · {new Date().toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}
              {lowCount>0 && <span className="ml-2 bg-red-500 px-1.5 py-0.5 rounded-full text-[10px] font-bold">⚠ {lowCount} low stock</span>}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 pb-20 p-4">
        {tab==="dash"  && <Dashboard d={d}/>}
        {tab==="raw"   && <RawMaterials d={d} save={save}/>}
        {tab==="prod"  && <Production d={d} save={save}/>}
        {tab==="sales" && <SalesPage d={d} save={save}/>}
        {tab==="acct"  && <Accounts d={d} save={save}/>}
      </div>

      <nav className="fixed bottom-0 inset-x-0 max-w-md mx-auto bg-white border-t flex">
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)}
            className={`flex-1 py-2 flex flex-col items-center text-[11px] font-bold transition-all ${tab===t.id?"text-green-700 border-t-2 border-green-600 -mt-px":"text-gray-400"}`}>
            <span className="text-xl leading-none">{t.icon}</span>
            <span className="mt-0.5">{t.lbl}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

// ── DASHBOARD ───────────────────────────────────────────
function Dashboard({d}) {
  const today = toDay();
  const todayProd  = d.prodLogs.filter(l=>l.date===today);
  const todaySales = d.salesLogs.filter(s=>s.date===today);
  const bottles  = todayProd.reduce((a,l)=>a+num(l.bottles),0);
  const revenue  = todaySales.reduce((a,s)=>a+num(s.totalAmt),0);
  const cashIn   = todaySales.reduce((a,s)=>a+num(s.cashRcv),0);
  const credit   = todaySales.reduce((a,s)=>a+(num(s.totalAmt)-num(s.cashRcv)),0);
  const supDebt  = d.supLedger.reduce((a,l)=>a+num(l.balance),0);
  const custCred = d.custLedger.reduce((a,l)=>a+num(l.balance),0);
  const low = d.rawMaterials.filter(m=>num(m.stock)<=num(m.minStock));
  const SC = ({bg,label,val,sub}) => (
    <div style={{background:bg}} className="rounded-2xl p-3">
      <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">{label}</p>
      <p className="text-lg font-black mt-0.5">{val}</p>
      {sub && <p className="text-[10px] opacity-60 mt-0.5">{sub}</p>}
    </div>
  );
  return (
    <div className="space-y-4">
      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Today's Overview</p>
      <div className="grid grid-cols-2 gap-2">
        <SC bg="#dbeafe" label="🏭 Produced"     val={`${bottles} bottles`} sub="all flavors"/>
        <SC bg="#dcfce7" label="💵 Revenue"       val={INR(revenue)}         sub={`Cash: ${INR(cashIn)}`}/>
        <SC bg="#fef3c7" label="📦 Warehouse"     val={`${FLAVORS.reduce((a,f)=>a+num(d.wh[f.id]),0)} btls`} sub={`B1:${d.wh.bundle1} B2:${d.wh.bundle2}`}/>
        <SC bg="#fce7f3" label="📋 Credit Given"  val={INR(credit)}          sub="today"/>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <SC bg="#fee2e2" label="🏪 Owe Suppliers" val={INR(supDebt)}/>
        <SC bg="#fed7aa" label="🤝 Customers Owe" val={INR(custCred)}/>
      </div>
      {todayProd.length>0 && (
        <Card>
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">Today's Batches</p>
          {todayProd.map(l=>{
            const f=flav(l.flavor);
            return (
              <div key={l.id} className="flex items-center gap-2 py-1.5 border-t border-gray-100 first:border-0">
                <span className="text-xl">{f.emoji}</span>
                <span className="font-semibold text-sm flex-1">{f.name}</span>
                <span className="font-extrabold text-sm">{l.bottles} btls</span>
                <span className="text-[11px] text-gray-400">B1:{l.bnd1} B2:{l.bnd2}</span>
              </div>
            );
          })}
        </Card>
      )}
      {todaySales.length>0 && (
        <Card>
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">Recent Sales</p>
          {todaySales.slice(0,3).map(s=>(
            <div key={s.id} className="flex justify-between items-center py-1.5 border-t border-gray-100 first:border-0">
              <div>
                <p className="font-bold text-sm">{s.customer}</p>
                <div className="flex flex-wrap gap-1 mt-0.5">
                  {s.items?.map((i,idx)=>{
                    const label=i.type==="bundle1"?"📦B1":i.type==="bundle2"?"📦B2":`${flav(i.flavorId).emoji}${flav(i.flavorId).name}`;
                    return <span key={idx} className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full font-bold">{i.qty}×{label}</span>;
                  })}
                </div>
              </div>
              <div className="text-right">
                <p className="font-extrabold text-green-700">{INR(s.totalAmt)}</p>
                {(num(s.totalAmt)-num(s.cashRcv))>0 && <p className="text-xs text-orange-500">{INR(num(s.totalAmt)-num(s.cashRcv))} cr</p>}
              </div>
            </div>
          ))}
        </Card>
      )}
      {low.length>0 && (
        <Card className="border-red-200 bg-red-50">
          <p className="font-bold text-red-700 text-sm mb-2">⚠️ Low Stock Alerts ({low.length})</p>
          {low.map(m=>(
            <div key={m.id} className="flex justify-between text-xs text-red-600 py-1 border-t border-red-100 first:border-0">
              <span>{m.name}</span><span className="font-extrabold">{m.stock} {m.unit} <span className="opacity-50">(min {m.minStock})</span></span>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}

// ── RAW MATERIALS ───────────────────────────────────────
function MatRow({m,onChange}) {
  const pct = num(m.minStock)>0 ? num(m.stock)/num(m.minStock) : 2;
  const bar = pct<=0?"#ef4444":pct<1?"#f87171":pct<1.5?"#facc15":"#22c55e";
  return (
    <Card className="flex items-center gap-3 py-3">
      <div style={{background:bar}} className="w-1.5 h-10 rounded-full flex-shrink-0"/>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-sm text-gray-800 truncate">{m.name}</p>
        <p className="text-[11px] text-gray-400">Min: {m.minStock} {m.unit}</p>
      </div>
      <input type="number" min="0" value={m.stock} onChange={e=>onChange(m.id,e.target.value)}
        className="w-20 text-right border-2 border-gray-200 rounded-xl px-2 py-1 text-sm font-bold bg-gray-50 focus:outline-none focus:border-green-500"/>
      <span className="text-xs text-gray-400 w-7 flex-shrink-0">{m.unit}</span>
    </Card>
  );
}

function RawMaterials({d,save}) {
  const [modal,setModal] = useState(null);
  const [sup,setSup] = useState("");
  const [procDate,setProcDate] = useState(toDay());
  const [items,setItems] = useState([{matId:"",qty:"",unitCost:""}]);
  const [newMat,setNewMat] = useState({name:"",unit:"",minStock:""});
  const totalAmt = items.reduce((a,i)=>a+num(i.qty)*num(i.unitCost),0);
  const updateStock = (id,val) => { const nd=clone(d); const m=nd.rawMaterials.find(m=>m.id===id); if(m) m.stock=num(val); save(nd); };
  const addProcure = () => {
    const valid=items.filter(i=>i.matId&&num(i.qty)>0);
    if(!sup.trim()||valid.length===0) return alert("Enter supplier and at least one item.");
    const nd=clone(d);
    valid.forEach(i=>{const m=nd.rawMaterials.find(m=>m.id===i.matId);if(m) m.stock=num(m.stock)+num(i.qty);});
    nd.supLedger.unshift({id:uid(),date:procDate,supplier:sup,
      description:valid.map(i=>{const m=nd.rawMaterials.find(x=>x.id===i.matId);return `${m?.name}(${i.qty}${m?.unit})`;}).join(", "),
      totalAmt,balance:totalAmt,payments:[]});
    save(nd); setModal(null); setSup(""); setItems([{matId:"",qty:"",unitCost:""}]);
  };
  const addMat = () => {
    if(!newMat.name||!newMat.unit) return alert("Name and unit required.");
    const nd=clone(d); nd.rawMaterials.push({id:uid(),name:newMat.name,unit:newMat.unit,stock:0,minStock:num(newMat.minStock)});
    save(nd); setModal(null); setNewMat({name:"",unit:"",minStock:""});
  };
  const low = d.rawMaterials.filter(m=>num(m.stock)<=num(m.minStock));
  const extras = d.rawMaterials.filter(m=>![...COMMON_IDS,...CONC_IDS].includes(m.id));
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Raw Materials</p>
        <div className="flex gap-2">
          <Btn onClick={()=>setModal("mat")} color="ghost" className="text-xs px-3 py-1.5">+ Material</Btn>
          <Btn onClick={()=>setModal("procure")} className="text-xs px-3 py-1.5">+ Buy Stock</Btn>
        </div>
      </div>
      {low.length>0 && <div className="bg-red-50 border border-red-200 rounded-2xl px-4 py-2 text-xs text-red-700 font-bold">⚠️ {low.length} item{low.length>1?"s":""} below minimum</div>}
      <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest">Common Ingredients</p>
      {d.rawMaterials.filter(m=>COMMON_IDS.includes(m.id)).map(m=><MatRow key={m.id} m={m} onChange={updateStock}/>)}
      <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest pt-1">Flavor Concentrates</p>
      {d.rawMaterials.filter(m=>CONC_IDS.includes(m.id)).map(m=><MatRow key={m.id} m={m} onChange={updateStock}/>)}
      {extras.length>0 && <><p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest pt-1">Other</p>{extras.map(m=><MatRow key={m.id} m={m} onChange={updateStock}/>)}</>}
      {modal==="procure" && (
        <Modal title="📦 Buy Stock" onClose={()=>setModal(null)}>
          <Inp label="Supplier" value={sup} onChange={setSup} placeholder="Supplier name"/>
          <Inp label="Date" type="date" value={procDate} onChange={setProcDate}/>
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-2">Items</p>
          {items.map((item,idx)=>(
            <div key={idx} className="flex gap-1.5 mb-2 items-end">
              <select value={item.matId} onChange={e=>{const ni=[...items];ni[idx]={...ni[idx],matId:e.target.value};setItems(ni);}}
                className="flex-1 border-2 border-gray-200 rounded-xl px-2 py-2 text-xs bg-gray-50 focus:outline-none focus:border-green-500">
                <option value="">Select</option>
                <optgroup label="Common">{d.rawMaterials.filter(m=>COMMON_IDS.includes(m.id)).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</optgroup>
                <optgroup label="Concentrates">{d.rawMaterials.filter(m=>CONC_IDS.includes(m.id)).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</optgroup>
                {extras.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              <input type="number" min="0" placeholder="Qty" value={item.qty} onChange={e=>{const ni=[...items];ni[idx]={...ni[idx],qty:e.target.value};setItems(ni);}} className="w-14 border-2 border-gray-200 rounded-xl px-2 py-2 text-xs bg-gray-50 focus:outline-none"/>
              <input type="number" min="0" placeholder="₹/unit" value={item.unitCost} onChange={e=>{const ni=[...items];ni[idx]={...ni[idx],unitCost:e.target.value};setItems(ni);}} className="w-16 border-2 border-gray-200 rounded-xl px-2 py-2 text-xs bg-gray-50 focus:outline-none"/>
              {items.length>1 && <button onClick={()=>setItems(items.filter((_,i)=>i!==idx))} className="text-red-400 text-xl font-bold">×</button>}
            </div>
          ))}
          <button onClick={()=>setItems([...items,{matId:"",qty:"",unitCost:""}])} className="text-green-700 text-xs font-bold mb-4">+ Add Item</button>
          <div className="bg-green-50 rounded-xl p-3 mb-4 flex justify-between"><span className="font-bold text-green-800">Total</span><span className="font-extrabold text-green-800">{INR(totalAmt)}</span></div>
          <Btn onClick={addProcure} className="w-full py-3">Save & Add to Supplier Debt</Btn>
        </Modal>
      )}
      {modal==="mat" && (
        <Modal title="➕ New Material" onClose={()=>setModal(null)}>
          <Inp label="Name" value={newMat.name} onChange={v=>setNewMat({...newMat,name:v})} placeholder="e.g. Citric Acid"/>
          <Inp label="Unit" value={newMat.unit} onChange={v=>setNewMat({...newMat,unit:v})} placeholder="kg / L / g / pcs"/>
          <Inp label="Min Stock Alert Level" type="number" value={newMat.minStock} onChange={v=>setNewMat({...newMat,minStock:v})}/>
          <Btn onClick={addMat} className="w-full py-3">Add Material</Btn>
        </Modal>
      )}
    </div>
  );
}

// ── PRODUCTION ──────────────────────────────────────────
function Production({d,save}) {
  const [showForm,setShowForm] = useState(false);
  const [form,setForm] = useState({date:toDay(),flavor:"watermelon",bottles:"",bnd1:"",bnd2:"",matUsed:[{matId:"",qty:""}],notes:""});
  const f=(k,v)=>setForm(p=>({...p,[k]:v}));
  const loose = num(form.bottles)-num(form.bnd1)*25-num(form.bnd2)*30;
  const valid = loose>=0 && num(form.bottles)>0;
  const logProd = () => {
    if(!valid) return alert(num(form.bottles)===0?"Enter bottles produced.":"Bundle quantities exceed bottles produced.");
    const nd=clone(d);
    form.matUsed.filter(m=>m.matId&&num(m.qty)>0).forEach(item=>{
      const mat=nd.rawMaterials.find(m=>m.id===item.matId);
      if(mat) mat.stock=Math.max(0,num(mat.stock)-num(item.qty));
    });
    nd.wh[form.flavor]=num(nd.wh[form.flavor])+loose;
    nd.wh.bundle1+=num(form.bnd1); nd.wh.bundle2+=num(form.bnd2);
    nd.prodLogs.unshift({id:uid(),date:form.date,flavor:form.flavor,bottles:num(form.bottles),bnd1:num(form.bnd1),bnd2:num(form.bnd2),matUsed:form.matUsed.filter(m=>m.matId&&num(m.qty)>0),notes:form.notes});
    save(nd); setShowForm(false);
    setForm({date:toDay(),flavor:"watermelon",bottles:"",bnd1:"",bnd2:"",matUsed:[{matId:"",qty:""}],notes:""});
  };
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Production</p>
        <Btn onClick={()=>setShowForm(true)} className="text-xs px-3 py-1.5">+ Log Batch</Btn>
      </div>
      <FlavorGrid wh={d.wh}/>
      <div className="space-y-2">
        {d.prodLogs.length===0 && <p className="text-gray-400 text-sm text-center py-6">No batches logged yet</p>}
        {d.prodLogs.slice(0,15).map(l=>{
          const fl=flav(l.flavor);
          return (
            <Card key={l.id} className="flex items-start gap-3">
              <div style={{background:fl.bg,color:fl.color}} className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0">{fl.emoji}</div>
              <div className="flex-1">
                <div className="flex justify-between"><div><p className="font-bold text-sm">{fl.name}</p><p className="text-xs text-gray-400">{l.date}</p></div><p className="font-extrabold">{l.bottles} btls</p></div>
                <p className="text-xs text-gray-500 mt-0.5">Loose:{l.bottles-l.bnd1*25-l.bnd2*30} · B1:{l.bnd1} · B2:{l.bnd2}</p>
                {l.notes && <p className="text-xs text-amber-600 italic mt-1">{l.notes}</p>}
              </div>
            </Card>
          );
        })}
      </div>
      {showForm && (
        <Modal title="🏭 Log Production Batch" onClose={()=>setShowForm(false)}>
          <Inp label="Date" type="date" value={form.date} onChange={v=>f("date",v)}/>
          <div className="mb-3">
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-2">Select Flavor</label>
            <div className="grid grid-cols-2 gap-1.5">
              {FLAVORS.map(fl=>(
                <button key={fl.id} onClick={()=>f("flavor",fl.id)}
                  style={form.flavor===fl.id?{background:fl.bg,color:fl.color,borderColor:fl.color}:{}}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 text-xs font-bold transition ${form.flavor===fl.id?"border-current":"border-gray-200 text-gray-500 hover:border-gray-300"}`}>
                  <span>{fl.emoji}</span>{fl.name}
                </button>
              ))}
            </div>
          </div>
          <Inp label="Total Bottles Produced" type="number" min="0" value={form.bottles} onChange={v=>f("bottles",v)} placeholder="e.g. 200"/>
          <div className="text-[11px] text-gray-500 bg-gray-50 rounded-xl p-2 mb-3">Bundle 1 = 25 bottles (300ml) · Bundle 2 = 30 bottles (200ml)</div>
          <div className="grid grid-cols-2 gap-3">
            <Inp label="Bundle 1 packs" type="number" min="0" value={form.bnd1} onChange={v=>f("bnd1",v)} placeholder="0"/>
            <Inp label="Bundle 2 packs" type="number" min="0" value={form.bnd2} onChange={v=>f("bnd2",v)} placeholder="0"/>
          </div>
          {num(form.bottles)>0 && (
            <div className={`rounded-xl p-2 mb-3 text-xs font-bold ${valid?"bg-green-50 text-green-700":"bg-red-50 text-red-700"}`}>
              {valid?`✓ Loose bottles going to warehouse: ${loose}`:"⚠️ Bundles exceed bottles produced!"}
            </div>
          )}
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-2">Raw Materials Used</p>
          {form.matUsed.map((item,idx)=>(
            <div key={idx} className="flex gap-1.5 mb-2 items-end">
              <select value={item.matId} onChange={e=>{const ni=[...form.matUsed];ni[idx]={...ni[idx],matId:e.target.value};f("matUsed",ni);}}
                className="flex-1 border-2 border-gray-200 rounded-xl px-2 py-2 text-xs bg-gray-50 focus:outline-none focus:border-green-500">
                <option value="">Select material</option>
                {d.rawMaterials.map(m=><option key={m.id} value={m.id}>{m.name} ({m.stock} {m.unit})</option>)}
              </select>
              <input type="number" min="0" placeholder="Qty" value={item.qty} onChange={e=>{const ni=[...form.matUsed];ni[idx]={...ni[idx],qty:e.target.value};f("matUsed",ni);}} className="w-20 border-2 border-gray-200 rounded-xl px-2 py-2 text-xs bg-gray-50 focus:outline-none"/>
              {form.matUsed.length>1 && <button onClick={()=>f("matUsed",form.matUsed.filter((_,i)=>i!==idx))} className="text-red-400 text-xl font-bold">×</button>}
            </div>
          ))}
          <button onClick={()=>f("matUsed",[...form.matUsed,{matId:"",qty:""}])} className="text-green-700 text-xs font-bold mb-3">+ Add Material</button>
          <div className="mb-3">
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1">Notes</label>
            <textarea value={form.notes} onChange={e=>f("notes",e.target.value)} rows={2} className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm bg-gray-50 focus:outline-none focus:border-green-500" placeholder="Optional batch notes..."/>
          </div>
          <Btn onClick={logProd} disabled={!valid} className="w-full py-3">Save Production Batch</Btn>
        </Modal>
      )}
    </div>
  );
}

// ── SALES ───────────────────────────────────────────────
function SalesPage({d,save}) {
  const [showForm,setShowForm] = useState(false);
  const [form,setForm] = useState({date:toDay(),customer:"",phone:"",items:[{type:"flavor",flavorId:"watermelon",qty:"",unitPrice:""}],cashRcv:"",notes:""});
  const F=(k,v)=>setForm(p=>({...p,[k]:v}));
  const totalAmt = form.items.reduce((a,i)=>a+num(i.qty)*num(i.unitPrice),0);
  const creditAmt = Math.max(0,totalAmt-num(form.cashRcv));
  const getStock = item => item.type==="bundle1"?d.wh.bundle1:item.type==="bundle2"?d.wh.bundle2:num(d.wh[item.flavorId]||0);
  const recordSale = () => {
    const valid=form.items.filter(i=>num(i.qty)>0&&num(i.unitPrice)>0);
    if(!form.customer.trim()||valid.length===0) return alert("Enter customer and items.");
    if(num(form.cashRcv)>totalAmt) return alert("Cash cannot exceed total.");
    for(const item of valid){
      const stock=getStock(item);
      const name=item.type==="bundle1"?"Bundle 1":item.type==="bundle2"?"Bundle 2":flav(item.flavorId).name;
      if(stock<num(item.qty)) return alert(`Not enough ${name} in stock. Available: ${stock}`);
    }
    const nd=clone(d);
    valid.forEach(item=>{
      if(item.type==="bundle1") nd.wh.bundle1-=num(item.qty);
      else if(item.type==="bundle2") nd.wh.bundle2-=num(item.qty);
      else nd.wh[item.flavorId]-=num(item.qty);
    });
    if(creditAmt>0) nd.custLedger.unshift({id:uid(),date:form.date,customer:form.customer,phone:form.phone,
      description:valid.map(i=>i.type==="flavor"?`${i.qty}×${flav(i.flavorId).name}`:i.type==="bundle1"?`${i.qty}×B1`:`${i.qty}×B2`).join(", "),
      totalAmt:creditAmt,balance:creditAmt,payments:[]});
    nd.salesLogs.unshift({id:uid(),date:form.date,customer:form.customer,items:valid,totalAmt,cashRcv:num(form.cashRcv),credit:creditAmt,notes:form.notes});
    save(nd); setShowForm(false);
    setForm({date:toDay(),customer:"",phone:"",items:[{type:"flavor",flavorId:"watermelon",qty:"",unitPrice:""}],cashRcv:"",notes:""});
  };
  const today=toDay();
  const todayRev  = d.salesLogs.filter(s=>s.date===today).reduce((a,s)=>a+num(s.totalAmt),0);
  const todayCash = d.salesLogs.filter(s=>s.date===today).reduce((a,s)=>a+num(s.cashRcv),0);
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Sales</p>
        <Btn onClick={()=>setShowForm(true)} className="text-xs px-3 py-1.5">+ Record Sale</Btn>
      </div>
      {d.salesLogs.filter(s=>s.date===today).length>0 && (
        <Card className="bg-green-50 border-green-200">
          <p className="text-[11px] font-bold text-green-700 uppercase tracking-widest mb-2">Today</p>
          <div className="flex gap-6">
            <div><p className="text-[10px] text-gray-500">Revenue</p><p className="font-black text-green-800">{INR(todayRev)}</p></div>
            <div><p className="text-[10px] text-gray-500">Cash</p><p className="font-black text-green-800">{INR(todayCash)}</p></div>
            <div><p className="text-[10px] text-gray-500">Credit</p><p className="font-black text-orange-600">{INR(todayRev-todayCash)}</p></div>
          </div>
        </Card>
      )}
      <div className="space-y-2">
        {d.salesLogs.length===0 && <p className="text-gray-400 text-sm text-center py-8">No sales recorded yet</p>}
        {d.salesLogs.slice(0,20).map(s=>(
          <Card key={s.id}>
            <div className="flex justify-between items-start">
              <div>
                <p className="font-bold text-sm">{s.customer}</p>
                <p className="text-xs text-gray-400">{s.date}</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {s.items?.map((i,idx)=>{
                    const fl=i.type==="flavor"?flav(i.flavorId):null;
                    const label=i.type==="bundle1"?"📦B1":i.type==="bundle2"?"📦B2":`${fl.emoji}${fl.name}`;
                    return <span key={idx} style={fl?{background:fl.bg,color:fl.color}:{background:"#f3f4f6"}} className="text-[10px] px-1.5 py-0.5 rounded-full font-bold">{i.qty}×{label}</span>;
                  })}
                </div>
              </div>
              <div className="text-right ml-2">
                <p className="font-extrabold text-green-700">{INR(s.totalAmt)}</p>
                <p className="text-xs text-gray-400">Cash:{INR(s.cashRcv)}</p>
                {s.credit>0 && <p className="text-xs text-orange-500 font-bold">Cr:{INR(s.credit)}</p>}
              </div>
            </div>
          </Card>
        ))}
      </div>
      {showForm && (
        <Modal title="🚚 Record Sale" onClose={()=>setShowForm(false)}>
          <div className="grid grid-cols-2 gap-3">
            <Inp label="Date" type="date" value={form.date} onChange={v=>F("date",v)}/>
            <Inp label="Customer" value={form.customer} onChange={v=>F("customer",v)} placeholder="Name / Shop"/>
          </div>
          <Inp label="Phone (optional)" value={form.phone} onChange={v=>F("phone",v)} placeholder="Phone number"/>
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-2">Items Sold</p>
          {form.items.map((item,idx)=>{
            const upd=(changes)=>{const ni=[...form.items];ni[idx]={...ni[idx],...changes};F("items",ni);};
            const fl=item.type==="flavor"?flav(item.flavorId):null;
            return (
              <div key={idx} className="mb-3 p-3 rounded-xl border-2 border-gray-200" style={fl?{borderColor:fl.color+"40",background:fl.bg+"60"}:{background:"#f9fafb"}}>
                <div className="flex gap-2 mb-2">
                  <select value={item.type} onChange={e=>upd({type:e.target.value,flavorId:e.target.value==="flavor"?(item.flavorId||"watermelon"):undefined})}
                    className="flex-1 border-2 border-gray-200 rounded-xl px-2 py-1.5 text-xs bg-white focus:outline-none focus:border-green-500">
                    <option value="flavor">🧃 Flavor (Loose Bottle)</option>
                    <option value="bundle1">📦 Bundle 1 (25 btls) · Stock:{d.wh.bundle1}</option>
                    <option value="bundle2">📦 Bundle 2 (30 btls) · Stock:{d.wh.bundle2}</option>
                  </select>
                  {form.items.length>1 && <button onClick={()=>F("items",form.items.filter((_,i)=>i!==idx))} className="text-red-400 text-xl font-bold">×</button>}
                </div>
                {item.type==="flavor" && (
                  <div className="grid grid-cols-2 gap-1 mb-2">
                    {FLAVORS.map(fl=>(
                      <button key={fl.id} onClick={()=>upd({flavorId:fl.id})}
                        style={item.flavorId===fl.id?{background:fl.bg,color:fl.color,borderColor:fl.color}:{}}
                        className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-bold transition ${item.flavorId===fl.id?"border-current":"border-gray-200 text-gray-500"}`}>
                        {fl.emoji} {fl.name} <span className="opacity-50 ml-auto">{num(d.wh[fl.id])}</span>
                      </button>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <input type="number" min="0" placeholder="Qty" value={item.qty} onChange={e=>upd({qty:e.target.value})} className="flex-1 border-2 border-gray-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none"/>
                  <input type="number" min="0" placeholder="₹ Price" value={item.unitPrice} onChange={e=>upd({unitPrice:e.target.value})} className="flex-1 border-2 border-gray-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none"/>
                </div>
                {num(item.qty)>0&&num(item.unitPrice)>0 && <p className="text-xs text-green-700 font-bold mt-1">= {INR(num(item.qty)*num(item.unitPrice))}</p>}
              </div>
            );
          })}
          <button onClick={()=>F("items",[...form.items,{type:"flavor",flavorId:"watermelon",qty:"",unitPrice:""}])} className="text-green-700 text-xs font-bold mb-3">+ Add Item</button>
          <div className="bg-green-50 rounded-xl p-3 mb-3 flex justify-between items-center">
            <span className="font-bold text-green-800">Total</span>
            <span className="font-black text-green-800 text-lg">{INR(totalAmt)}</span>
          </div>
          <Inp label="Cash Received" type="number" min="0" value={form.cashRcv} onChange={v=>F("cashRcv",v)} placeholder="0"/>
          {creditAmt>0 && <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 mb-3 text-xs text-orange-700 font-bold">⚠️ Credit: {INR(creditAmt)} → added to customer ledger automatically</div>}
          <div className="mb-3">
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1">Notes</label>
            <textarea value={form.notes} onChange={e=>F("notes",e.target.value)} rows={2} className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm bg-gray-50 focus:outline-none focus:border-green-500" placeholder="Optional..."/>
          </div>
          <Btn onClick={recordSale} className="w-full py-3">Save Sale</Btn>
        </Modal>
      )}
    </div>
  );
}

// ── ACCOUNTS ────────────────────────────────────────────
function Accounts({d,save}) {
  const [sub,setSub] = useState("sup");
  const [payModal,setPayModal] = useState(null);
  const [payAmt,setPayAmt] = useState("");
  const supDebt  = d.supLedger.reduce((a,l)=>a+num(l.balance),0);
  const custCred = d.custLedger.reduce((a,l)=>a+num(l.balance),0);
  const record = () => {
    const amt=num(payAmt);
    if(amt<=0) return alert("Enter valid amount.");
    if(amt>payModal.entry.balance) return alert(`Exceeds balance of ${INR(payModal.entry.balance)}`);
    const nd=clone(d);
    const ledger=payModal.type==="sup"?nd.supLedger:nd.custLedger;
    const entry=ledger.find(l=>l.id===payModal.entry.id);
    if(!entry) return;
    entry.balance-=amt; entry.payments.push({date:toDay(),amount:amt});
    save(nd); setPayModal(null); setPayAmt("");
  };
  const LCard = ({entry,type}) => (
    <Card className={num(entry.balance)===0?"opacity-40":""}>
      <div className="flex justify-between items-start gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm truncate">{type==="sup"?entry.supplier:entry.customer}</p>
          <p className="text-[11px] text-gray-400">{entry.date}</p>
          <p className="text-xs text-gray-500 truncate mt-0.5">{entry.description}</p>
          {entry.payments?.length>0 && <p className="text-xs text-green-600 mt-0.5">Paid: {INR(entry.payments.reduce((a,p)=>a+num(p.amount),0))}</p>}
        </div>
        <div className="text-right flex-shrink-0">
          <p className={`font-extrabold text-base ${num(entry.balance)===0?"text-green-600":type==="sup"?"text-red-600":"text-orange-600"}`}>
            {num(entry.balance)===0?"✓ Cleared":INR(entry.balance)}
          </p>
          <p className="text-[11px] text-gray-400">of {INR(entry.totalAmt)}</p>
        </div>
      </div>
      {num(entry.balance)>0 && (
        <div className="mt-2 pt-2 border-t border-gray-100 flex justify-end">
          <button onClick={()=>{setPayModal({type,entry});setPayAmt("");}} className="bg-green-700 text-white text-xs font-bold px-4 py-1.5 rounded-full">
            {type==="sup"?"Pay Supplier":"Collect"}
          </button>
        </div>
      )}
    </Card>
  );
  return (
    <div className="space-y-4">
      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Accounts Ledger</p>
      <div className="flex bg-gray-100 rounded-2xl p-1 gap-1">
        <button onClick={()=>setSub("sup")} className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold transition ${sub==="sup"?"bg-white text-red-700 shadow":"text-gray-500"}`}>
          🏪 We Owe<br/><span className="text-sm">{INR(supDebt)}</span>
        </button>
        <button onClick={()=>setSub("cust")} className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold transition ${sub==="cust"?"bg-white text-orange-700 shadow":"text-gray-500"}`}>
          🤝 They Owe<br/><span className="text-sm">{INR(custCred)}</span>
        </button>
      </div>
      <div className="space-y-2">
        {sub==="sup"&&(d.supLedger.length===0?<p className="text-gray-400 text-sm text-center py-8">No supplier debts</p>:d.supLedger.map(l=><LCard key={l.id} entry={l} type="sup"/>))}
        {sub==="cust"&&(d.custLedger.length===0?<p className="text-gray-400 text-sm text-center py-8">No customer credits</p>:d.custLedger.map(l=><LCard key={l.id} entry={l} type="cust"/>))}
      </div>
      {payModal && (
        <Modal title={payModal.type==="sup"?"💸 Pay Supplier":"💰 Collect Payment"} onClose={()=>setPayModal(null)}>
          <p className="font-bold text-gray-700">{payModal.type==="sup"?payModal.entry.supplier:payModal.entry.customer}</p>
          <div className="bg-red-50 rounded-xl p-3 my-3 flex justify-between"><span className="text-sm text-gray-600">Outstanding</span><span className="font-extrabold text-red-700">{INR(payModal.entry.balance)}</span></div>
          <Inp label={payModal.type==="sup"?"Amount Paying":"Amount Collecting"} type="number" min="0" value={payAmt} onChange={setPayAmt} placeholder="Enter amount"/>
          {num(payAmt)>0 && <p className="text-xs text-green-600 bg-green-50 p-2 rounded-xl mb-3">Remaining: {INR(Math.max(0,num(payModal.entry.balance)-num(payAmt)))}</p>}
          <Btn onClick={record} className="w-full py-3">{payModal.type==="sup"?"Record Payment":"Record Collection"}</Btn>
        </Modal>
      )}
    </div>
  );
}
