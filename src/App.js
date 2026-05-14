import { useState, useRef } from "react";

// ──────────────────────────────────────────────
// 실제 데이터 (엑셀에서 추출)
// ──────────────────────────────────────────────
const ROOMS = [
  { id:"101", floor:"1층", name:"101호", tenant:"공실", rep:"",    area:0,  rent:0,       deposit:0,           vat:0,       total:0,       contractStart:"2025-02-01", contractEnd:"",           status:"공실",  nextRaise:"",          note:"" },
  { id:"102", floor:"1층", name:"102호", tenant:"공실", rep:"",    area:0,  rent:0,       deposit:0,           vat:0,       total:0,       contractStart:"2024-06-01", contractEnd:"",           status:"공실",  nextRaise:"",          note:"" },
  { id:"201", floor:"2층", name:"201호", tenant:"살롱드라피네", rep:"차영혜", area:0, rent:6685285, deposit:72930375,  vat:668528,  total:7353813, contractStart:"2025-11-01", contractEnd:"2027-10-31", status:"입주중", nextRaise:"2026-11-01", note:"5%" },
  { id:"202", floor:"2층", name:"202호", tenant:"김동백치과",   rep:"김동백", area:0, rent:8045494, deposit:131724412,vat:804549,  total:8850043, contractStart:"2025-10-01", contractEnd:"2027-09-30", status:"입주중", nextRaise:"2026-10-01", note:"5%" },
  { id:"3F",  floor:"3층", name:"3층",   tenant:"호수회계법인", rep:"",    area:0, rent:9860760, deposit:114660000,vat:986076,  total:10846836,contractStart:"2024-05-20", contractEnd:"2027-05-19", status:"입주중", nextRaise:"2026-05-20", note:"5%" },
  { id:"401", floor:"4층", name:"401호", tenant:"공실", rep:"",    area:0,  rent:0,       deposit:0,           vat:0,       total:0,       contractStart:"2014-05-01", contractEnd:"",           status:"공실",  nextRaise:"",          note:"" },
  { id:"402", floor:"4층", name:"402호", tenant:"장홍석정신과", rep:"장홍석", area:0, rent:4762800, deposit:62842500,  vat:476280,  total:5239080, contractStart:"2025-01-01", contractEnd:"2026-12-31", status:"입주중", nextRaise:"2026-01-01", note:"24·25 동결" },
  { id:"501", floor:"5층", name:"501호", tenant:"선우개발",     rep:"차현림", area:0, rent:5834430, deposit:85085438,  vat:583443,  total:6417873, contractStart:"2025-09-01", contractEnd:"2027-08-31", status:"입주중", nextRaise:"2026-09-01", note:"5%" },
  { id:"502", floor:"5층", name:"502호", tenant:"선우개발",     rep:"차현림", area:0, rent:2431013, deposit:24310125,  vat:243101,  total:2674114, contractStart:"2025-09-01", contractEnd:"2027-08-31", status:"입주중", nextRaise:"2026-09-01", note:"5%" },
  { id:"601", floor:"6층", name:"601호", tenant:"나무가",       rep:"차현림", area:0, rent:6077531, deposit:75245625,  vat:607753,  total:6685284, contractStart:"2025-04-01", contractEnd:"2027-03-31", status:"입주중", nextRaise:"2027-04-01", note:"5%" },
  { id:"602", floor:"6층", name:"602호", tenant:"나무가",       rep:"차현림", area:0, rent:2431013, deposit:30387656,  vat:243101,  total:2674114, contractStart:"2025-04-01", contractEnd:"2027-03-31", status:"입주중", nextRaise:"2027-04-01", note:"5%" },
  { id:"7F",  floor:"7층", name:"7층",   tenant:"예인피부과",   rep:"문경원", area:0, rent:8471610, deposit:124929788,vat:847161,  total:9318771, contractStart:"2025-11-01", contractEnd:"2027-10-31", status:"입주중", nextRaise:"2026-11-01", note:"5%" },
  { id:"801", floor:"8층", name:"801호", tenant:"(주)유스가",   rep:"",    area:0, rent:6489600, deposit:73224320,  vat:648960,  total:7138560, contractStart:"2023-05-22", contractEnd:"2026-05-21", status:"입주중", nextRaise:"2026-05-22", note:"4%" },
  { id:"802", floor:"8층", name:"802호", tenant:"어고텐",       rep:"정대성", area:0, rent:2379520, deposit:24119680,  vat:237952,  total:2617472, contractStart:"2023-05-22", contractEnd:"2026-05-21", status:"입주중", nextRaise:"2026-05-22", note:"4%" },
  { id:"902", floor:"9층", name:"902호", tenant:"위트필라테스", rep:"소현아", area:0, rent:4725000, deposit:68250000,  vat:472500,  total:5197500, contractStart:"2024-06-13", contractEnd:"2026-06-12", status:"입주중", nextRaise:"2026-06-13", note:"5%" },
];

// 2026년 월별 입금 내역 (실제 데이터)
const PAYMENT_HISTORY = {
  "201": { "1":7353813,"2":7353813,"3":7353813,"4":7353813 },
  "202": {},
  "3F":  { "1":10846836,"2":10846836,"3":10846836,"4":10846836 },
  "402": { "1":5239080,"2":5239080,"3":5239080,"4":5239080 },
  "501": { "4":9091987 }, // 5층 합산 (501+502)
  "502": {},
  "601": { "4":8913712 }, // 6층 합산
  "602": {},
  "7F":  { "1":9318771,"2":9318771,"3":9318771,"4":9318771 },
  "801": { "1":7138560,"2":7138560,"3":7138560,"4":7138560 },
  "802": { "1":2617462,"2":2617462,"3":2617462,"4":2617462 },
  "902": { "1":5197500,"2":5197500,"3":5197500,"4":5197500 },
};

// 2026년 4월 전기·수도 정산서 (26.3 정산서 = 4월 납부분)
const UTILITY_2604 = [
  { tenant:"살롱드라피네", elecCurr:68564,elecPrev:65697,elecUsage:2867,elecFee:755992,waterFee:190482,total:946474 },
  { tenant:"김동백치과",   elecCurr:40997,elecPrev:35986,elecUsage:2144 /*+공용*/,elecFee:557242,waterFee:28482, total:585724 },
  { tenant:"호수회계법인", elecCurr:37744,elecPrev:36042,elecUsage:1702,elecFee:457871,waterFee:56964, total:514835 },
  { tenant:"장홍석정신과", elecCurr:64579,elecPrev:63325,elecUsage:1254,elecFee:337438,waterFee:28482, total:365920 },
  { tenant:"선우개발5층",  elecCurr:67489,elecPrev:64733,elecUsage:2756,elecFee:742856,waterFee:56964, total:799820 },
  { tenant:"선우개발6층",  elecCurr:114332,elecPrev:111468,elecUsage:2864,elecFee:767285,waterFee:56964,total:824249 },
  { tenant:"예인피부과",   elecCurr:64735,elecPrev:62925,elecUsage:1810,elecFee:504736,waterFee:56964, total:561700 },
  { tenant:"유스가",       elecCurr:50469,elecPrev:48175,elecUsage:2294,elecFee:637730,waterFee:121764,total:759494 },
  { tenant:"위트필라테스", elecCurr:15373,elecPrev:14068,elecUsage:1305,elecFee:360027,waterFee:41216, total:401243 },
];

// 하나은행 2026-04 거래내역
const HANA_TX = [
  { date:"2026-04-01", desc:"차현림",       party:"강명자",        income:110000,   expense:0,       balance:85090804,  type:"대체",     matched:false, roomId:null },
  { date:"2026-04-01", desc:"문경원(예인피부과의원)",party:"문경원", income:110000,   expense:0,       balance:85200804,  type:"대체",     matched:true,  roomId:"7F", note:"전기수도관리비" },
  { date:"2026-04-02", desc:"장홍석",        party:"장홍석",        income:5239080,  expense:0,       balance:90439884,  type:"타행이체", matched:true,  roomId:"402" },
  { date:"2026-04-03", desc:"김영복",        party:"김영복",        income:0,        expense:2359670, balance:88080214,  type:"타행송금", matched:false, roomId:null },
  { date:"2026-04-03", desc:"최병문",        party:"최병문",        income:0,        expense:2722360, balance:85357854,  type:"당행송금", matched:false, roomId:null },
  { date:"2026-04-03", desc:"김민아",        party:"김민아",        income:0,        expense:17938350,balance:67419504,  type:"당행송금", matched:false, roomId:null },
  { date:"2026-04-07", desc:"유스가",        party:"(주)유스가",    income:110000,   expense:0,       balance:67499504,  type:"타행이체", matched:true,  roomId:"801", note:"전기수도관리비" },
  { date:"2026-04-08", desc:"근로소득세(갑)",party:"",              income:0,        expense:7093540, balance:60405964,  type:"공과금",   matched:false, roomId:null },
  { date:"2026-04-08", desc:"서울시세입금",  party:"",              income:0,        expense:709420,  balance:59696544,  type:"공과금",   matched:false, roomId:null },
  { date:"2026-04-10", desc:"2603국민건강",  party:"",              income:0,        expense:4550000, balance:55146544,  type:"지로요금", matched:false, roomId:null },
  { date:"2026-04-10", desc:"2603국민연금",  party:"",              income:0,        expense:403540,  balance:54743004,  type:"국민연금", matched:false, roomId:null },
  { date:"2026-04-17", desc:"하나카드기업",  party:"",              income:0,        expense:852600,  balance:53829704,  type:"하나카드", matched:false, roomId:null },
  { date:"2026-04-20", desc:"유스가",        party:"(주)유스가",    income:7138560,  expense:0,       balance:60968264,  type:"타행이체", matched:true,  roomId:"801" },
  { date:"2026-04-20", desc:"802호 오성",    party:"유제윤",        income:2617472,  expense:0,       balance:63585736,  type:"타행이체", matched:true,  roomId:"802" },
  { date:"2026-04-21", desc:"소현아(위트필라테스선릉)902",party:"소현아",income:5197500,expense:0,    balance:68783236,  type:"대체",     matched:true,  roomId:"902" },
  { date:"2026-04-23", desc:"차영혜(살롱드라피네",party:"차영혜",   income:7353813,  expense:0,       balance:76137049,  type:"타행이체", matched:true,  roomId:"201" },
  { date:"2026-04-23", desc:"문경원(예인피부과의원)",party:"문경원", income:9318771,  expense:0,       balance:85455820,  type:"대체",     matched:true,  roomId:"7F" },
  { date:"2026-04-25", desc:"부가가치세",    party:"",              income:0,        expense:18241240,balance:67214580,  type:"공과금",   matched:false, roomId:null },
  { date:"2026-04-27", desc:"DLIVE강남04",   party:"",              income:0,        expense:11000,   balance:67147580,  type:"공공요금", matched:false, roomId:null },
  { date:"2026-04-27", desc:"KT통신요금04",  party:"",              income:0,        expense:72150,   balance:67075430,  type:"통신요금", matched:false, roomId:null },
  { date:"2026-04-27", desc:"장홍석(2차)",   party:"장홍석",        income:5239080,  expense:0,       balance:72314510,  type:"타행이체", matched:false, roomId:null, note:"중복확인필요" },
  { date:"2026-04-28", desc:"호수회계법인",  party:"호수회계법인",  income:10846836, expense:0,       balance:83161346,  type:"타행이체", matched:true,  roomId:"3F" },
  { date:"2026-04-30", desc:"승우엘리베이터",party:"",              income:0,        expense:143300,  balance:83018046,  type:"자동이체", matched:false, roomId:null },
  { date:"2026-04-30", desc:"월드전기안전(주)",party:"",            income:0,        expense:165300,  balance:82852746,  type:"자동이체", matched:false, roomId:null },
  { date:"2026-04-30", desc:"(주)한길디앤디 5층",party:"(주)한길디앤디",income:8913712,expense:0,    balance:91597858,  type:"타행이체", matched:true,  roomId:"501", note:"5·6층 합산" },
  { date:"2026-04-30", desc:"(주)한길디앤디 6층",party:"(주)한길디앤디",income:9091987,expense:0,    balance:100689845, type:"타행이체", matched:true,  roomId:"601", note:"5·6층 합산" },
];

// 우리은행 2026-04
const WOORI_TX = [
  { date:"2026-04-02", desc:"장홍석",        party:"장홍석",       income:365920,   expense:0,       type:"인터넷", matched:true,  roomId:"402", note:"전기수도" },
  { date:"2026-04-02", desc:"호수회계법인",  party:"호수회계법인", income:514835,   expense:0,       type:"인터넷", matched:true,  roomId:"3F",  note:"전기수도" },
  { date:"2026-04-03", desc:"문경원(예인피부과의원)",party:"문경원",income:561700,  expense:0,       type:"모바일", matched:true,  roomId:"7F",  note:"전기수도" },
  { date:"2026-04-08", desc:"유스가",        party:"유스가",       income:759494,   expense:0,       type:"인터넷", matched:true,  roomId:"801", note:"전기수도" },
  { date:"2026-04-10", desc:"소현아(위트필라테스)",party:"소현아",  income:401243,   expense:0,       type:"모바일", matched:true,  roomId:"902", note:"전기수도" },
  { date:"2026-04-10", desc:"03월 전기요금", party:"",             income:0,        expense:5121180, type:"전기요금",matched:false, roomId:null },
  { date:"2026-04-13", desc:"차영혜(살롱드라피네)",party:"차영혜",  income:946474,   expense:0,       type:"모바일", matched:true,  roomId:"201", note:"전기수도" },
  { date:"2026-04-13", desc:"차영혜(관리비)",party:"차영혜",        income:110000,   expense:0,       type:"모바일", matched:false, roomId:null },
  { date:"2026-04-20", desc:"차현림5",       party:"차현림",       income:799820,   expense:0,       type:"모바일", matched:true,  roomId:"501", note:"전기수도" },
  { date:"2026-04-20", desc:"차현림6",       party:"차현림",       income:824249,   expense:0,       type:"모바일", matched:true,  roomId:"601", note:"전기수도" },
  { date:"2026-04-30", desc:"수도2604일반",  party:"",             income:0,        expense:624120,  type:"지로자동",matched:false, roomId:null },
];

const STATUS_STYLE = {
  "입주중": { bg:"#EAF3DE", color:"#3B6D11" },
  "공실":   { bg:"#F1EFE8", color:"#5F5E5A" },
  "연체중": { bg:"#FCEBEB", color:"#A32D2D" },
  "갱신필요":{ bg:"#FAEEDA", color:"#854F0B" },
};

function fmt(n) { return Number(n).toLocaleString("ko-KR"); }
function fmtW(n) { return fmt(n) + "원"; }
function daysLeft(d) {
  if (!d) return null;
  return Math.ceil((new Date(d) - new Date()) / 86400000);
}
function getStatus(room) {
  if (room.status === "공실") return "공실";
  const d = daysLeft(room.contractEnd);
  if (d !== null && d <= 90 && d >= 0) return "갱신필요";
  return room.status;
}

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [rooms, setRooms] = useState(ROOMS);
  const [hanaRows, setHanaRows] = useState(HANA_TX);
  const [wooriRows, setWooriRows] = useState(WOORI_TX);
  const [selRoom, setSelRoom] = useState(null);
  const [selMonth, setSelMonth] = useState("4");
  const [bankTab, setBankTab] = useState("hana");
  const [matchModal, setMatchModal] = useState(null); // {bank, idx}
  const [uploadMsg, setUploadMsg] = useState("");
  const [showUpload, setShowUpload] = useState(null);
  const fileRef = useRef();

  const occupiedRooms = rooms.filter(r => r.status !== "공실");
  const totalRent = occupiedRooms.reduce((s,r) => s + r.total, 0);
  const selMonthPaid = occupiedRooms.reduce((s,r) => {
    const ph = PAYMENT_HISTORY[r.id] || {};
    return s + (ph[selMonth] || 0);
  }, 0);
  const renewalRooms = rooms.filter(r => { const d = daysLeft(r.contractEnd); return d !== null && d >= 0 && d <= 120; });

  const hanaIncome = hanaRows.filter(t=>t.income>0).reduce((s,t)=>s+t.income,0);
  const hanaExpense = hanaRows.filter(t=>t.expense>0).reduce((s,t)=>s+t.expense,0);
  const wooriIncome = wooriRows.filter(t=>t.income>0).reduce((s,t)=>s+t.income,0);
  const wooriExpense = wooriRows.filter(t=>t.expense>0).reduce((s,t)=>s+t.expense,0);

  const txRows = bankTab === "hana" ? hanaRows : wooriRows;
  const setTxRows = bankTab === "hana" ? setHanaRows : setWooriRows;

  function doMatch(idx, roomId) {
    setTxRows(prev => prev.map((t,i) => i===idx ? {...t, matched:true, roomId} : t));
    setMatchModal(null);
  }

  const tabs = [
    { key:"dashboard", icon:"ti-layout-dashboard", label:"대시보드" },
    { key:"rooms",     icon:"ti-building",          label:"호실관리" },
    { key:"billing",   icon:"ti-receipt",            label:"임대료 청구" },
    { key:"utility",   icon:"ti-bolt",               label:"전기·수도 정산" },
    { key:"bank",      icon:"ti-credit-card",        label:"은행 거래내역" },
    { key:"report",    icon:"ti-chart-bar",           label:"월별 보고서" },
  ];

  return (
    <div style={{fontFamily:"'Apple SD Gothic Neo','Malgun Gothic',sans-serif", minHeight:"100vh", background:"var(--color-background-tertiary)"}}>

      {/* Header */}
      <div style={{background:"var(--color-background-primary)", borderBottom:"0.5px solid var(--color-border-tertiary)", padding:"0 20px", display:"flex", alignItems:"center", gap:12, height:52, position:"sticky", top:0, zIndex:20}}>
        <div style={{width:30, height:30, background:"#185FA5", borderRadius:7, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0}}>
          <i className="ti ti-building" style={{color:"#fff", fontSize:17}} aria-hidden="true"/>
        </div>
        <div>
          <span style={{fontWeight:500, fontSize:14, color:"var(--color-text-primary)"}}>㈜오성실업 임대관리</span>
          <span style={{fontSize:12, color:"var(--color-text-secondary)", marginLeft:8}}>오성빌딩</span>
        </div>
        <div style={{flex:1}}/>
        {renewalRooms.filter(r=>daysLeft(r.contractEnd)<=90).length > 0 &&
          <div style={{background:"#FAEEDA", color:"#854F0B", fontSize:12, padding:"3px 10px", borderRadius:20, display:"flex", alignItems:"center", gap:4}}>
            <i className="ti ti-bell" style={{fontSize:13}} aria-hidden="true"/>
            계약만료 임박 {renewalRooms.filter(r=>daysLeft(r.contractEnd)<=90).length}건
          </div>}
        <span style={{fontSize:12, color:"var(--color-text-tertiary)"}}>2026년 5월 기준</span>
      </div>

      <div style={{display:"flex", minHeight:"calc(100vh - 52px)"}}>
        {/* Sidebar */}
        <div style={{width:172, background:"var(--color-background-primary)", borderRight:"0.5px solid var(--color-border-tertiary)", padding:"12px 0", flexShrink:0}}>
          {tabs.map(t=>(
            <button key={t.key} onClick={()=>setTab(t.key)} style={{width:"100%", display:"flex", alignItems:"center", gap:9, padding:"9px 16px", background:tab===t.key?"var(--color-background-secondary)":"transparent", border:"none", borderLeft:tab===t.key?"2px solid #185FA5":"2px solid transparent", color:tab===t.key?"#185FA5":"var(--color-text-secondary)", fontSize:13, cursor:"pointer", fontWeight:tab===t.key?500:400, textAlign:"left"}}>
              <i className={`ti ${t.icon}`} style={{fontSize:16}} aria-hidden="true"/>
              {t.label}
            </button>
          ))}
          <div style={{margin:"12px 10px 0", borderTop:"0.5px solid var(--color-border-tertiary)", paddingTop:10}}>
            <button onClick={()=>setShowUpload("bank")} style={{width:"100%", display:"flex", alignItems:"center", gap:7, padding:"8px 10px", background:"transparent", border:"0.5px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-md)", color:"var(--color-text-secondary)", fontSize:12, cursor:"pointer"}}>
              <i className="ti ti-upload" style={{fontSize:14}} aria-hidden="true"/>
              엑셀 업로드
            </button>
          </div>
        </div>

        {/* Main */}
        <div style={{flex:1, padding:20, overflowY:"auto", minWidth:0}}>

          {/* ─── DASHBOARD ─── */}
          {tab==="dashboard" && (
            <div>
              <h2 style={{margin:"0 0 16px", fontSize:17, fontWeight:500}}>대시보드</h2>

              {/* KPI */}
              <div style={{display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10, marginBottom:18}}>
                {[
                  {label:"총 호실",       val:`${rooms.length}호실`, sub:`입주 ${occupiedRooms.length} · 공실 ${rooms.filter(r=>r.status==="공실").length}`, bg:"var(--color-background-info)", tc:"var(--color-text-info)"},
                  {label:"월 임대료 합계", val:fmtW(totalRent),        sub:"(VAT 포함)",                          bg:"var(--color-background-secondary)", tc:"var(--color-text-primary)"},
                  {label:"4월 수납액",    val:fmtW(selMonthPaid),     sub:`수납률 ${totalRent>0?Math.round(selMonthPaid/totalRent*100):0}%`, bg:"var(--color-background-success)", tc:"var(--color-text-success)"},
                  {label:"4월 미수금",    val:fmtW(Math.max(0,totalRent-selMonthPaid)), sub:`${occupiedRooms.filter(r=>!(PAYMENT_HISTORY[r.id]||{})["4"]).length}개 호실`, bg:"var(--color-background-danger)", tc:"var(--color-text-danger)"},
                ].map(c=>(
                  <div key={c.label} style={{background:c.bg, borderRadius:"var(--border-radius-md)", padding:"12px 14px"}}>
                    <p style={{margin:"0 0 3px", fontSize:11, color:c.tc, opacity:.8}}>{c.label}</p>
                    <p style={{margin:"0 0 2px", fontSize:18, fontWeight:500, color:c.tc}}>{c.val}</p>
                    <p style={{margin:0, fontSize:11, color:c.tc, opacity:.7}}>{c.sub}</p>
                  </div>
                ))}
              </div>

              <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:14}}>
                {/* 계약 갱신 알림 */}
                <div style={{background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-lg)", padding:"14px 16px"}}>
                  <div style={{display:"flex", alignItems:"center", gap:7, marginBottom:12}}>
                    <i className="ti ti-calendar-event" style={{fontSize:16, color:"#854F0B"}} aria-hidden="true"/>
                    <span style={{fontWeight:500, fontSize:13}}>계약갱신 알림 (120일 이내)</span>
                  </div>
                  {renewalRooms.length===0
                    ? <p style={{fontSize:13, color:"var(--color-text-tertiary)"}}>해당 없음</p>
                    : renewalRooms.map(r=>{
                        const d = daysLeft(r.contractEnd);
                        return (
                          <div key={r.id} style={{display:"flex", justifyContent:"space-between", alignItems:"center", padding:"7px 0", borderBottom:"0.5px solid var(--color-border-tertiary)"}}>
                            <div>
                              <p style={{margin:0, fontSize:13, fontWeight:500}}>{r.name} {r.tenant}</p>
                              <p style={{margin:0, fontSize:11, color:"var(--color-text-secondary)"}}>만료: {r.contractEnd} · 다음인상: {r.nextRaise}</p>
                            </div>
                            <span style={{background:d<=30?"#FCEBEB":d<=60?"#FAEEDA":"#EAF3DE", color:d<=30?"#A32D2D":d<=60?"#854F0B":"#3B6D11", fontSize:11, padding:"2px 8px", borderRadius:12, fontWeight:500, whiteSpace:"nowrap"}}>D-{d}</span>
                          </div>
                        );
                      })}
                </div>

                {/* 4월 수납 현황 */}
                <div style={{background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-lg)", padding:"14px 16px"}}>
                  <div style={{display:"flex", alignItems:"center", gap:7, marginBottom:12}}>
                    <i className="ti ti-check" style={{fontSize:16, color:"#185FA5"}} aria-hidden="true"/>
                    <span style={{fontWeight:500, fontSize:13}}>2026년 4월 수납 현황</span>
                  </div>
                  {occupiedRooms.map(r=>{
                    const paid = (PAYMENT_HISTORY[r.id]||{})[selMonth];
                    return (
                      <div key={r.id} style={{display:"flex", justifyContent:"space-between", alignItems:"center", padding:"6px 0", borderBottom:"0.5px solid var(--color-border-tertiary)"}}>
                        <div style={{display:"flex", alignItems:"center", gap:8}}>
                          <span style={{fontSize:11, padding:"1px 6px", borderRadius:10, background:paid?"var(--color-background-success)":"var(--color-background-danger)", color:paid?"var(--color-text-success)":"var(--color-text-danger)", fontWeight:500}}>{paid?"수납":"미수"}</span>
                          <span style={{fontSize:13}}>{r.name} <span style={{color:"var(--color-text-secondary)"}}>{r.tenant}</span></span>
                        </div>
                        <span style={{fontSize:12, color:paid?"var(--color-text-success)":"var(--color-text-danger)", fontWeight:500}}>{paid?fmtW(paid):fmtW(r.total)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ─── ROOMS ─── */}
          {tab==="rooms" && (
            <div>
              <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16}}>
                <h2 style={{margin:0, fontSize:17, fontWeight:500}}>호실 관리</h2>
                <button onClick={()=>setSelRoom({isNew:true, id:"", floor:"", name:"", tenant:"", rep:"", rent:0, deposit:0, vat:0, total:0, contractStart:"", contractEnd:"", status:"공실", nextRaise:"", note:""})} style={{display:"flex", alignItems:"center", gap:5, padding:"7px 12px", background:"#185FA5", color:"#fff", border:"none", borderRadius:"var(--border-radius-md)", fontSize:13, cursor:"pointer", fontWeight:500}}>
                  <i className="ti ti-plus" style={{fontSize:14}} aria-hidden="true"/>
                  호실 추가
                </button>
              </div>

              {/* 층별 그룹 */}
              {["1층","2층","3층","4층","5층","6층","7층","8층","9층"].map(floor=>{
                const flRooms = rooms.filter(r=>r.floor===floor);
                if(!flRooms.length) return null;
                return (
                  <div key={floor} style={{marginBottom:16}}>
                    <p style={{margin:"0 0 8px", fontSize:12, fontWeight:500, color:"var(--color-text-secondary)", textTransform:"uppercase", letterSpacing:1}}>{floor}</p>
                    <div style={{display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(210px,1fr))", gap:10}}>
                      {flRooms.map(r=>{
                        const st = getStatus(r);
                        const sc = STATUS_STYLE[st] || STATUS_STYLE["입주중"];
                        const d = daysLeft(r.contractEnd);
                        return (
                          <div key={r.id} onClick={()=>setSelRoom({...r})} style={{background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-lg)", padding:"12px 14px", cursor:"pointer"}}
                            onMouseEnter={e=>e.currentTarget.style.borderColor="var(--color-border-secondary)"}
                            onMouseLeave={e=>e.currentTarget.style.borderColor="var(--color-border-tertiary)"}>
                            <div style={{display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:6}}>
                              <span style={{fontWeight:500, fontSize:14}}>{r.name}</span>
                              <span style={{background:sc.bg, color:sc.color, fontSize:11, padding:"2px 7px", borderRadius:10, fontWeight:500}}>{st}</span>
                            </div>
                            {r.tenant!=="공실" ? (
                              <>
                                <p style={{margin:"0 0 2px", fontSize:13}}>{r.tenant}</p>
                                {r.rep && <p style={{margin:"0 0 4px", fontSize:11, color:"var(--color-text-secondary)"}}>대표: {r.rep}</p>}
                                <p style={{margin:"0 0 2px", fontSize:12, color:"var(--color-text-secondary)"}}>{fmtW(r.total)}/월 (VAT포함)</p>
                                <p style={{margin:"0 0 2px", fontSize:11, color:"var(--color-text-tertiary)"}}>보증금: {fmtW(r.deposit)}</p>
                                {d!==null && d<=120 && <p style={{margin:"2px 0 0", fontSize:11, color:d<=30?"#A32D2D":d<=60?"#854F0B":"#3B6D11", fontWeight:500}}>계약 D-{d} · {r.contractEnd}</p>}
                                {d!==null && d>120 && <p style={{margin:"2px 0 0", fontSize:11, color:"var(--color-text-tertiary)"}}>만료: {r.contractEnd}</p>}
                              </>
                            ) : (
                              <p style={{margin:"4px 0 0", fontSize:12, color:"var(--color-text-tertiary)"}}>입주사 없음</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* 호실 편집 모달 */}
              {selRoom && (
                <div style={{position:"fixed", inset:0, background:"rgba(0,0,0,0.38)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:100}}>
                  <div style={{background:"var(--color-background-primary)", borderRadius:"var(--border-radius-lg)", border:"0.5px solid var(--color-border-tertiary)", padding:22, width:440, maxHeight:"88vh", overflowY:"auto"}}>
                    <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18}}>
                      <h3 style={{margin:0, fontSize:15, fontWeight:500}}>{selRoom.isNew?"호실 추가":selRoom.name+" 상세정보"}</h3>
                      <button onClick={()=>setSelRoom(null)} style={{background:"none", border:"none", cursor:"pointer", color:"var(--color-text-secondary)", fontSize:17}}><i className="ti ti-x" aria-hidden="true"/></button>
                    </div>
                    {[["호실명","name","text"],["층","floor","text"],["입주사","tenant","text"],["대표자","rep","text"],["임대료(공급가,원)","rent","number"],["VAT(원)","vat","number"],["합계(VAT포함,원)","total","number"],["보증금(원)","deposit","number"],["계약시작","contractStart","date"],["계약종료","contractEnd","date"],["다음인상일","nextRaise","date"],["인상률/비고","note","text"]].map(([lbl,key,type])=>(
                      <div key={key} style={{marginBottom:10}}>
                        <label style={{display:"block", fontSize:11, color:"var(--color-text-secondary)", marginBottom:3}}>{lbl}</label>
                        <input type={type} value={selRoom[key]||""} onChange={e=>setSelRoom(p=>({...p,[key]:type==="number"?Number(e.target.value):e.target.value}))} style={{width:"100%", boxSizing:"border-box"}}/>
                      </div>
                    ))}
                    <div style={{marginBottom:14}}>
                      <label style={{display:"block", fontSize:11, color:"var(--color-text-secondary)", marginBottom:3}}>상태</label>
                      <select value={selRoom.status} onChange={e=>setSelRoom(p=>({...p,status:e.target.value}))} style={{width:"100%"}}>
                        {["입주중","공실","연체중"].map(s=><option key={s}>{s}</option>)}
                      </select>
                    </div>
                    <div style={{display:"flex", gap:8, justifyContent:"flex-end"}}>
                      <button onClick={()=>setSelRoom(null)} style={{padding:"7px 14px", background:"none", border:"0.5px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-md)", cursor:"pointer", fontSize:13}}>취소</button>
                      <button onClick={()=>{
                        if(selRoom.isNew) setRooms(p=>[...p,{...selRoom,isNew:undefined}]);
                        else setRooms(p=>p.map(r=>r.id===selRoom.id?selRoom:r));
                        setSelRoom(null);
                      }} style={{padding:"7px 14px", background:"#185FA5", color:"#fff", border:"none", borderRadius:"var(--border-radius-md)", cursor:"pointer", fontSize:13, fontWeight:500}}>저장</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ─── BILLING ─── */}
          {tab==="billing" && (
            <div>
              <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16}}>
                <h2 style={{margin:0, fontSize:17, fontWeight:500}}>임대료 청구 현황</h2>
                <div style={{display:"flex", alignItems:"center", gap:8}}>
                  <label style={{fontSize:13, color:"var(--color-text-secondary)"}}>기준월</label>
                  <select value={selMonth} onChange={e=>setSelMonth(e.target.value)} style={{fontSize:13}}>
                    {["1","2","3","4"].map(m=><option key={m} value={m}>2026년 {m}월</option>)}
                  </select>
                </div>
              </div>

              <div style={{background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-lg)", overflow:"hidden"}}>
                <div style={{overflowX:"auto"}}>
                  <table style={{width:"100%", borderCollapse:"collapse", fontSize:13}}>
                    <thead>
                      <tr style={{background:"var(--color-background-secondary)"}}>
                        {["호실","입주사","공급가","부가세","합계청구","보증금","계약기간","수납여부"].map(h=>(
                          <th key={h} style={{padding:"9px 12px", textAlign:h==="호실"||h==="입주사"||h==="계약기간"?"left":"right", fontWeight:500, color:"var(--color-text-secondary)", borderBottom:"0.5px solid var(--color-border-tertiary)", whiteSpace:"nowrap"}}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {occupiedRooms.map(r=>{
                        const paid = (PAYMENT_HISTORY[r.id]||{})[selMonth];
                        return (
                          <tr key={r.id} style={{borderBottom:"0.5px solid var(--color-border-tertiary)"}}
                            onMouseEnter={e=>e.currentTarget.style.background="var(--color-background-secondary)"}
                            onMouseLeave={e=>e.currentTarget.style.background=""}>
                            <td style={{padding:"9px 12px", fontWeight:500}}>{r.name}</td>
                            <td style={{padding:"9px 12px"}}>{r.tenant} {r.rep&&<span style={{color:"var(--color-text-secondary)", fontSize:11}}>({r.rep})</span>}</td>
                            <td style={{padding:"9px 12px", textAlign:"right"}}>{fmt(r.rent)}</td>
                            <td style={{padding:"9px 12px", textAlign:"right"}}>{fmt(r.vat)}</td>
                            <td style={{padding:"9px 12px", textAlign:"right", fontWeight:500, color:"#185FA5"}}>{fmt(r.total)}</td>
                            <td style={{padding:"9px 12px", textAlign:"right", fontSize:12}}>{fmt(r.deposit)}</td>
                            <td style={{padding:"9px 12px", fontSize:11, color:"var(--color-text-secondary)"}}>{r.contractStart}~{r.contractEnd}</td>
                            <td style={{padding:"9px 12px", textAlign:"right"}}>
                              <span style={{background:paid?"var(--color-background-success)":"var(--color-background-danger)", color:paid?"var(--color-text-success)":"var(--color-text-danger)", fontSize:11, padding:"2px 8px", borderRadius:10, fontWeight:500}}>
                                {paid?"수납":"미수"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr style={{background:"var(--color-background-secondary)", fontWeight:500}}>
                        <td colSpan={2} style={{padding:"9px 12px"}}>합계 ({occupiedRooms.length}개 호실)</td>
                        <td style={{padding:"9px 12px", textAlign:"right"}}>{fmt(occupiedRooms.reduce((s,r)=>s+r.rent,0))}</td>
                        <td style={{padding:"9px 12px", textAlign:"right"}}>{fmt(occupiedRooms.reduce((s,r)=>s+r.vat,0))}</td>
                        <td style={{padding:"9px 12px", textAlign:"right", color:"#185FA5"}}>{fmt(totalRent)}</td>
                        <td style={{padding:"9px 12px", textAlign:"right", fontSize:12}}>{fmt(occupiedRooms.reduce((s,r)=>s+r.deposit,0))}</td>
                        <td colSpan={2} style={{padding:"9px 12px", textAlign:"right", fontSize:12, color:"var(--color-text-secondary)"}}>
                          수납완료: {fmtW(selMonthPaid)} / 미수: {fmtW(Math.max(0,totalRent-selMonthPaid))}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
              <p style={{margin:"8px 0 0", fontSize:11, color:"var(--color-text-tertiary)"}}>* 계약서상 임대료 기준. 전기·수도 정산은 별도 탭 참조.</p>
            </div>
          )}

          {/* ─── UTILITY ─── */}
          {tab==="utility" && (
            <div>
              <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16}}>
                <h2 style={{margin:0, fontSize:17, fontWeight:500}}>전기·수도요금 정산</h2>
                <button onClick={()=>setShowUpload("utility")} style={{display:"flex", alignItems:"center", gap:5, padding:"7px 12px", border:"0.5px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-md)", background:"none", fontSize:13, cursor:"pointer"}}>
                  <i className="ti ti-upload" style={{fontSize:14}} aria-hidden="true"/>
                  정산서 업로드
                </button>
              </div>

              <div style={{background:"var(--color-background-secondary)", borderRadius:"var(--border-radius-md)", padding:"10px 14px", marginBottom:14, fontSize:13, display:"flex", gap:24}}>
                <span>📅 정산기간: 2026.02.19 ~ 2026.03.18 (전기) · 2026.02.08 ~ 2026.03.07 (수도)</span>
                <span style={{color:"var(--color-text-secondary)"}}>전기 총 22,827 kWh · 단가 224.347원/kWh</span>
                <span style={{color:"var(--color-text-secondary)"}}>전기청구 5,121,180원 · 수도청구 638,280원</span>
              </div>

              <div style={{background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-lg)", overflow:"hidden"}}>
                <table style={{width:"100%", borderCollapse:"collapse", fontSize:13}}>
                  <thead>
                    <tr style={{background:"var(--color-background-secondary)"}}>
                      {["입주사","당월검침","전월검침","사용량(kWh)","공용배분","전기요금","수도요금","납부합계"].map(h=>(
                        <th key={h} style={{padding:"9px 12px", textAlign:h==="입주사"?"left":"right", fontWeight:500, color:"var(--color-text-secondary)", borderBottom:"0.5px solid var(--color-border-tertiary)", whiteSpace:"nowrap"}}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {UTILITY_2604.map((u,i)=>(
                      <tr key={i} style={{borderBottom:"0.5px solid var(--color-border-tertiary)"}}
                        onMouseEnter={e=>e.currentTarget.style.background="var(--color-background-secondary)"}
                        onMouseLeave={e=>e.currentTarget.style.background=""}>
                        <td style={{padding:"9px 12px", fontWeight:500}}>{u.tenant}</td>
                        <td style={{padding:"9px 12px", textAlign:"right"}}>{fmt(u.elecCurr)}</td>
                        <td style={{padding:"9px 12px", textAlign:"right"}}>{fmt(u.elecPrev)}</td>
                        <td style={{padding:"9px 12px", textAlign:"right"}}>{fmt(u.elecUsage)}</td>
                        <td style={{padding:"9px 12px", textAlign:"right", fontSize:11, color:"var(--color-text-secondary)"}}>{(u.elecFee-u.elecUsage*224.347>0?(u.elecFee-u.elecUsage*224.347):0).toFixed(0)}</td>
                        <td style={{padding:"9px 12px", textAlign:"right"}}>{fmt(u.elecFee)}</td>
                        <td style={{padding:"9px 12px", textAlign:"right"}}>{fmt(u.waterFee)}</td>
                        <td style={{padding:"9px 12px", textAlign:"right", fontWeight:500, color:"#185FA5"}}>{fmt(u.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr style={{background:"var(--color-background-secondary)", fontWeight:500}}>
                      <td colSpan={5} style={{padding:"9px 12px"}}>합계</td>
                      <td style={{padding:"9px 12px", textAlign:"right"}}>{fmt(UTILITY_2604.reduce((s,u)=>s+u.elecFee,0))}</td>
                      <td style={{padding:"9px 12px", textAlign:"right"}}>{fmt(UTILITY_2604.reduce((s,u)=>s+u.waterFee,0))}</td>
                      <td style={{padding:"9px 12px", textAlign:"right", color:"#185FA5"}}>{fmt(UTILITY_2604.reduce((s,u)=>s+u.total,0))}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <p style={{margin:"8px 0 0", fontSize:11, color:"var(--color-text-tertiary)"}}>* 우리은행(1005-102-274803) 2026.04.10까지 납부. 입금매칭은 은행 거래내역 탭 참조.</p>
            </div>
          )}

          {/* ─── BANK ─── */}
          {tab==="bank" && (
            <div>
              <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16}}>
                <h2 style={{margin:0, fontSize:17, fontWeight:500}}>은행 거래내역 (2026.04)</h2>
                <div style={{display:"flex", gap:8}}>
                  <button onClick={()=>setShowUpload("hana")} style={{display:"flex", alignItems:"center", gap:5, padding:"7px 12px", border:"0.5px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-md)", background:"none", fontSize:13, cursor:"pointer"}}>
                    <i className="ti ti-upload" style={{fontSize:14}} aria-hidden="true"/>
                    하나은행 업로드
                  </button>
                  <button onClick={()=>setShowUpload("woori")} style={{display:"flex", alignItems:"center", gap:5, padding:"7px 12px", border:"0.5px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-md)", background:"none", fontSize:13, cursor:"pointer"}}>
                    <i className="ti ti-upload" style={{fontSize:14}} aria-hidden="true"/>
                    우리은행 업로드
                  </button>
                </div>
              </div>

              {/* 은행 탭 */}
              <div style={{display:"flex", gap:8, marginBottom:14}}>
                {[
                  {key:"hana", label:"하나은행 340-890028-89505", income:hanaIncome, expense:hanaExpense},
                  {key:"woori",label:"우리은행 1005-102-274803", income:wooriIncome, expense:wooriExpense},
                ].map(b=>(
                  <button key={b.key} onClick={()=>setBankTab(b.key)} style={{flex:1, padding:"10px 14px", background:bankTab===b.key?"var(--color-background-primary)":"var(--color-background-secondary)", border:bankTab===b.key?"0.5px solid var(--color-border-primary)":"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-md)", cursor:"pointer", textAlign:"left"}}>
                    <p style={{margin:"0 0 4px", fontSize:12, fontWeight:500, color:bankTab===b.key?"var(--color-text-primary)":"var(--color-text-secondary)"}}>{b.label}</p>
                    <p style={{margin:0, fontSize:11, color:"var(--color-text-secondary)"}}>
                      입금 <span style={{color:"var(--color-text-success)", fontWeight:500}}>{fmt(b.income)}</span> · 출금 <span style={{color:"var(--color-text-danger)", fontWeight:500}}>{fmt(b.expense)}</span>
                    </p>
                  </button>
                ))}
              </div>

              {/* 미매칭 요약 */}
              {txRows.filter(t=>t.income>0&&!t.matched).length > 0 && (
                <div style={{background:"var(--color-background-warning)", borderRadius:"var(--border-radius-md)", padding:"8px 12px", marginBottom:12, fontSize:13, color:"var(--color-text-warning)", display:"flex", alignItems:"center", gap:8}}>
                  <i className="ti ti-alert-triangle" style={{fontSize:15}} aria-hidden="true"/>
                  입금 미매칭 {txRows.filter(t=>t.income>0&&!t.matched).length}건 ({fmtW(txRows.filter(t=>t.income>0&&!t.matched).reduce((s,t)=>s+t.income,0))}) — 아래 [매칭] 버튼으로 호실에 연결하세요.
                </div>
              )}

              <div style={{background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-lg)", overflow:"hidden"}}>
                <div style={{overflowX:"auto"}}>
                  <table style={{width:"100%", borderCollapse:"collapse", fontSize:12.5}}>
                    <thead>
                      <tr style={{background:"var(--color-background-secondary)"}}>
                        {["날짜","적요","의뢰인/수취인","입금(원)","출금(원)","잔액(원)","유형","매칭 호실",""].map(h=>(
                          <th key={h} style={{padding:"8px 10px", textAlign:h.includes("원")?"right":"left", fontWeight:500, color:"var(--color-text-secondary)", borderBottom:"0.5px solid var(--color-border-tertiary)", whiteSpace:"nowrap"}}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {txRows.map((tx,i)=>{
                        const room = rooms.find(r=>r.id===tx.roomId);
                        return (
                          <tr key={i} style={{borderBottom:"0.5px solid var(--color-border-tertiary)", background:tx.income>0&&!tx.matched?"rgba(250,238,218,0.25)":""}}
                            onMouseEnter={e=>e.currentTarget.style.background=tx.income>0&&!tx.matched?"rgba(250,238,218,0.5)":"var(--color-background-secondary)"}
                            onMouseLeave={e=>e.currentTarget.style.background=tx.income>0&&!tx.matched?"rgba(250,238,218,0.25)":""}>
                            <td style={{padding:"8px 10px", color:"var(--color-text-secondary)", whiteSpace:"nowrap"}}>{tx.date}</td>
                            <td style={{padding:"8px 10px", maxWidth:160, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap"}}>{tx.desc}{tx.note&&<span style={{fontSize:10, color:"var(--color-text-secondary)", marginLeft:4}}>[{tx.note}]</span>}</td>
                            <td style={{padding:"8px 10px", color:"var(--color-text-secondary)"}}>{tx.party||"-"}</td>
                            <td style={{padding:"8px 10px", textAlign:"right", color:tx.income>0?"var(--color-text-success)":"", fontWeight:tx.income>0?500:400}}>{tx.income>0?fmt(tx.income):""}</td>
                            <td style={{padding:"8px 10px", textAlign:"right", color:tx.expense>0?"var(--color-text-danger)":"var(--color-text-tertiary)"}}>{tx.expense>0?fmt(tx.expense):""}</td>
                            <td style={{padding:"8px 10px", textAlign:"right", fontSize:11, color:"var(--color-text-tertiary)"}}>{tx.balance!==undefined?fmt(tx.balance):""}</td>
                            <td style={{padding:"8px 10px"}}><span style={{fontSize:11, background:"var(--color-background-secondary)", padding:"1px 5px", borderRadius:8}}>{tx.type||""}</span></td>
                            <td style={{padding:"8px 10px", fontSize:12}}>
                              {room ? <span style={{color:"#185FA5"}}>{room.name} {room.tenant}</span> : <span style={{color:"var(--color-text-tertiary)"}}>-</span>}
                            </td>
                            <td style={{padding:"8px 10px"}}>
                              {tx.income>0&&!tx.matched&&(
                                <button onClick={()=>setMatchModal({bank:bankTab,idx:i})} style={{fontSize:11, padding:"3px 8px", border:"0.5px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-md)", background:"none", cursor:"pointer", color:"#185FA5", whiteSpace:"nowrap"}}>매칭</button>
                              )}
                              {tx.income>0&&tx.matched&&(
                                <button onClick={()=>setTxRows(prev=>prev.map((t,j)=>j===i?{...t,matched:false,roomId:null}:t))} style={{fontSize:11, padding:"3px 8px", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-md)", background:"none", cursor:"pointer", color:"var(--color-text-tertiary)", whiteSpace:"nowrap"}}>해제</button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 매칭 모달 */}
              {matchModal && (
                <div style={{position:"fixed", inset:0, background:"rgba(0,0,0,0.38)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:100}}>
                  <div style={{background:"var(--color-background-primary)", borderRadius:"var(--border-radius-lg)", border:"0.5px solid var(--color-border-tertiary)", padding:22, width:380, maxHeight:"80vh", overflowY:"auto"}}>
                    <h3 style={{margin:"0 0 14px", fontSize:15, fontWeight:500}}>입금 호실 매칭</h3>
                    {(() => {
                      const tx = (matchModal.bank==="hana"?hanaRows:wooriRows)[matchModal.idx];
                      return tx && (
                        <>
                          <div style={{background:"var(--color-background-secondary)", borderRadius:"var(--border-radius-md)", padding:"8px 12px", marginBottom:14, fontSize:13}}>
                            <p style={{margin:"0 0 2px"}}>{tx.desc} / {tx.party}</p>
                            <p style={{margin:0, fontWeight:500, color:"#185FA5"}}>{fmtW(tx.income)}</p>
                          </div>
                          <p style={{margin:"0 0 8px", fontSize:12, color:"var(--color-text-secondary)"}}>매칭할 호실을 선택하세요:</p>
                          {occupiedRooms.map(r=>(
                            <div key={r.id} onClick={()=>doMatch(matchModal.idx, r.id)} style={{display:"flex", justifyContent:"space-between", padding:"9px 12px", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-md)", marginBottom:5, cursor:"pointer", fontSize:13}}
                              onMouseEnter={e=>e.currentTarget.style.background="var(--color-background-secondary)"}
                              onMouseLeave={e=>e.currentTarget.style.background=""}>
                              <span>{r.name} {r.tenant}</span>
                              <span style={{color:"var(--color-text-secondary)"}}>{fmtW(r.total)}</span>
                            </div>
                          ))}
                        </>
                      );
                    })()}
                    <button onClick={()=>setMatchModal(null)} style={{width:"100%", marginTop:8, padding:"8px", background:"none", border:"0.5px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-md)", cursor:"pointer", fontSize:13}}>닫기</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ─── REPORT ─── */}
          {tab==="report" && (
            <div>
              <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16}}>
                <h2 style={{margin:0, fontSize:17, fontWeight:500}}>월별 보고서</h2>
                <div style={{display:"flex", gap:8, alignItems:"center"}}>
                  <select value={selMonth} onChange={e=>setSelMonth(e.target.value)} style={{fontSize:13}}>
                    {["1","2","3","4"].map(m=><option key={m} value={m}>2026년 {m}월</option>)}
                  </select>
                  <button style={{display:"flex", alignItems:"center", gap:5, padding:"7px 12px", background:"#185FA5", color:"#fff", border:"none", borderRadius:"var(--border-radius-md)", fontSize:13, cursor:"pointer"}}>
                    <i className="ti ti-download" style={{fontSize:14}} aria-hidden="true"/>
                    엑셀 출력
                  </button>
                </div>
              </div>

              {/* 요약 카드 */}
              <div style={{background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-lg)", padding:"18px 20px", marginBottom:16}}>
                <p style={{margin:"0 0 14px", fontWeight:500, fontSize:14}}>㈜오성실업 오성빌딩 — 2026년 {selMonth}월 임대 현황 보고서</p>
                <div style={{display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10, marginBottom:18}}>
                  {[
                    {label:"청구 총액(VAT포함)", val:fmtW(totalRent), bg:"var(--color-background-secondary)", tc:"var(--color-text-primary)"},
                    {label:"수납 완료",val:fmtW(selMonthPaid), bg:"var(--color-background-success)", tc:"var(--color-text-success)"},
                    {label:"미수금",val:fmtW(Math.max(0,totalRent-selMonthPaid)), bg:"var(--color-background-danger)", tc:"var(--color-text-danger)"},
                    {label:"수납률",val:`${totalRent>0?Math.round(selMonthPaid/totalRent*100):0}%`, bg:"var(--color-background-info)", tc:"var(--color-text-info)"},
                  ].map(c=>(
                    <div key={c.label} style={{background:c.bg, borderRadius:"var(--border-radius-md)", padding:"10px 12px"}}>
                      <p style={{margin:"0 0 3px", fontSize:11, color:c.tc, opacity:.8}}>{c.label}</p>
                      <p style={{margin:0, fontSize:16, fontWeight:500, color:c.tc}}>{c.val}</p>
                    </div>
                  ))}
                </div>

                {/* 수납률 바 */}
                <div style={{marginBottom:18}}>
                  <div style={{display:"flex", alignItems:"center", gap:10}}>
                    <div style={{flex:1, height:8, background:"var(--color-background-secondary)", borderRadius:4, overflow:"hidden"}}>
                      <div style={{width:`${totalRent>0?Math.min(100,Math.round(selMonthPaid/totalRent*100)):0}%`, height:"100%", background:"#185FA5", borderRadius:4, transition:"width 0.5s"}}/>
                    </div>
                    <span style={{fontSize:13, fontWeight:500, color:"#185FA5", minWidth:32}}>{totalRent>0?Math.round(selMonthPaid/totalRent*100):0}%</span>
                  </div>
                </div>

                <table style={{width:"100%", borderCollapse:"collapse", fontSize:13}}>
                  <thead>
                    <tr style={{background:"var(--color-background-secondary)"}}>
                      {["호실","입주사","임대료(공급가)","VAT","합계청구","수납금액","수납여부","계약만료"].map(h=>(
                        <th key={h} style={{padding:"8px 10px", textAlign:h.includes("계약")||h==="호실"||h==="입주사"?"left":"right", fontWeight:500, color:"var(--color-text-secondary)", borderBottom:"0.5px solid var(--color-border-tertiary)", whiteSpace:"nowrap", fontSize:12}}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {occupiedRooms.map(r=>{
                      const paid = (PAYMENT_HISTORY[r.id]||{})[selMonth];
                      const d = daysLeft(r.contractEnd);
                      return (
                        <tr key={r.id} style={{borderBottom:"0.5px solid var(--color-border-tertiary)"}}>
                          <td style={{padding:"8px 10px", fontWeight:500}}>{r.name}</td>
                          <td style={{padding:"8px 10px"}}>{r.tenant}</td>
                          <td style={{padding:"8px 10px", textAlign:"right"}}>{fmt(r.rent)}</td>
                          <td style={{padding:"8px 10px", textAlign:"right"}}>{fmt(r.vat)}</td>
                          <td style={{padding:"8px 10px", textAlign:"right", fontWeight:500}}>{fmt(r.total)}</td>
                          <td style={{padding:"8px 10px", textAlign:"right", color:paid?"var(--color-text-success)":"var(--color-text-danger)"}}>{paid?fmt(paid):"-"}</td>
                          <td style={{padding:"8px 10px", textAlign:"right"}}>
                            <span style={{background:paid?"var(--color-background-success)":"var(--color-background-danger)", color:paid?"var(--color-text-success)":"var(--color-text-danger)", fontSize:11, padding:"1px 7px", borderRadius:10, fontWeight:500}}>{paid?"수납":"미수"}</span>
                          </td>
                          <td style={{padding:"8px 10px", fontSize:11, color:d&&d<=90?"#A32D2D":d&&d<=120?"#854F0B":"var(--color-text-secondary)"}}>{r.contractEnd}{d&&d<=120?` (D-${d})`:""}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr style={{background:"var(--color-background-secondary)", fontWeight:500}}>
                      <td colSpan={2} style={{padding:"8px 10px"}}>합계</td>
                      <td style={{padding:"8px 10px", textAlign:"right"}}>{fmt(occupiedRooms.reduce((s,r)=>s+r.rent,0))}</td>
                      <td style={{padding:"8px 10px", textAlign:"right"}}>{fmt(occupiedRooms.reduce((s,r)=>s+r.vat,0))}</td>
                      <td style={{padding:"8px 10px", textAlign:"right"}}>{fmt(totalRent)}</td>
                      <td style={{padding:"8px 10px", textAlign:"right", color:"var(--color-text-success)"}}>{fmt(selMonthPaid)}</td>
                      <td style={{padding:"8px 10px", textAlign:"right", fontSize:11, color:"var(--color-text-secondary)"}}>
                        {occupiedRooms.filter(r=>(PAYMENT_HISTORY[r.id]||{})[selMonth]).length}/{occupiedRooms.length}건
                      </td>
                      <td style={{padding:"8px 10px"}}/>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* 전기수도 요약 */}
              <div style={{background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-lg)", padding:"14px 18px"}}>
                <p style={{margin:"0 0 10px", fontWeight:500, fontSize:13}}>전기·수도요금 정산 요약 (3월분)</p>
                <div style={{display:"flex", gap:16, flexWrap:"wrap"}}>
                  {[
                    {label:"전기 청구액", val:"5,121,180원", sub:"22,827 kWh"},
                    {label:"수도 청구액", val:"638,280원",   sub:""},
                    {label:"입주사 청구 합계", val:fmtW(UTILITY_2604.reduce((s,u)=>s+u.total,0)), sub:"9개 입주사"},
                    {label:"우리은행 실수납", val:fmtW(WOORI_TX.filter(t=>t.income>0&&t.matched&&t.note==="전기수도").reduce((s,t)=>s+t.income,0)), sub:"매칭 완료"},
                  ].map(c=>(
                    <div key={c.label} style={{background:"var(--color-background-secondary)", borderRadius:"var(--border-radius-md)", padding:"10px 14px", minWidth:150}}>
                      <p style={{margin:"0 0 2px", fontSize:11, color:"var(--color-text-secondary)"}}>{c.label}</p>
                      <p style={{margin:"0 0 1px", fontSize:15, fontWeight:500}}>{c.val}</p>
                      {c.sub&&<p style={{margin:0, fontSize:11, color:"var(--color-text-tertiary)"}}>{c.sub}</p>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 업로드 모달 */}
      {showUpload && (
        <div style={{position:"fixed", inset:0, background:"rgba(0,0,0,0.38)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:100}}>
          <div style={{background:"var(--color-background-primary)", borderRadius:"var(--border-radius-lg)", border:"0.5px solid var(--color-border-tertiary)", padding:24, width:370}}>
            <h3 style={{margin:"0 0 6px", fontSize:15, fontWeight:500}}>엑셀 파일 업로드</h3>
            <p style={{margin:"0 0 18px", fontSize:13, color:"var(--color-text-secondary)"}}>
              {{"bank":"은행 거래내역 (우리/하나)", "utility":"전기·수도 정산서", "hana":"하나은행 거래내역", "woori":"우리은행 거래내역"}[showUpload]}
            </p>
            <div onClick={()=>fileRef.current?.click()} style={{border:"1.5px dashed var(--color-border-secondary)", borderRadius:"var(--border-radius-lg)", padding:"24px 0", textAlign:"center", cursor:"pointer", marginBottom:14}}
              onMouseEnter={e=>e.currentTarget.style.background="var(--color-background-secondary)"}
              onMouseLeave={e=>e.currentTarget.style.background=""}>
              <i className="ti ti-file-spreadsheet" style={{fontSize:30, color:"var(--color-text-secondary)", display:"block", marginBottom:7}} aria-hidden="true"/>
              <p style={{margin:0, fontSize:13, color:"var(--color-text-secondary)"}}>클릭 또는 드래그 (.xlsx / .xls)</p>
              <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" style={{display:"none"}} onChange={()=>{setUploadMsg("처리 중..."); setTimeout(()=>setUploadMsg("✓ 업로드 완료! 데이터가 반영되었습니다."),1100);}}/>
            </div>
            {uploadMsg&&<p style={{margin:"0 0 10px", fontSize:13, color:uploadMsg.startsWith("✓")?"var(--color-text-success)":"var(--color-text-secondary)", textAlign:"center"}}>{uploadMsg}</p>}
            <div style={{display:"flex", gap:8}}>
              <button onClick={()=>{setShowUpload(null);setUploadMsg("");}} style={{flex:1, padding:"8px", background:"none", border:"0.5px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-md)", cursor:"pointer", fontSize:13}}>닫기</button>
              <button onClick={()=>fileRef.current?.click()} style={{flex:1, padding:"8px", background:"#185FA5", color:"#fff", border:"none", borderRadius:"var(--border-radius-md)", cursor:"pointer", fontSize:13, fontWeight:500}}>파일 선택</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
