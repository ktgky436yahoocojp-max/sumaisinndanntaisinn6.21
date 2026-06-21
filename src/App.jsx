import { useState } from "react";

const LINE_URL = "https://line.me/R/ti/p/@148cciyn";
const LINE_URL_DAIKO = LINE_URL;

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@400;700;800&family=Yomogi&display=swap');* { box-sizing:border-box; margin:0; padding:0; }`;

function ScoreBar({ pct }) {
  const color = pct>=75?"#4ade80":pct>=50?"#facc15":pct>=25?"#fb923c":"#f87171";
  return <div style={{ height:10, background:"#e5e7eb", borderRadius:99, overflow:"hidden", marginTop:6 }}><div style={{ height:"100%", width:`${pct}%`, background:color, borderRadius:99, transition:"width 0.8s" }} /></div>;
}

function ProgressBar({ cur, total, grad }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12, width:"100%", maxWidth:540 }}>
      <div style={{ flex:1, height:8, background:"#e5e7eb", borderRadius:99, overflow:"hidden" }}>
        <div style={{ height:"100%", width:`${(cur/total)*100}%`, background:grad, borderRadius:99, transition:"width 0.4s" }} />
      </div>
      <span style={{ fontSize:13, color:"#6b7280", whiteSpace:"nowrap", fontFamily:"'M PLUS Rounded 1c',sans-serif" }}>{cur} / {total}</span>
    </div>
  );
}

function getLineType(score, totalMax) {
  const pct = totalMax > 0 ? (score / totalMax) * 100 : 0;
  if (pct >= 75) return "Aタイプ";
  if (pct >= 50) return "Bタイプ";
  if (pct >= 25) return "Cタイプ";
  return "Dタイプ";
}

function getSubType(worstCat) {
  const MAP = {
    "建築年・耐震基準": { emoji:"⏳", name:"旧耐震時代遅れ型" },
    "基礎・地盤":       { emoji:"🧱", name:"躯体疲労進行型" },
    "外観・構造の状態": { emoji:"🏚️", name:"外壁防衛線崩壊型" },
    "屋根・上部構造":   { emoji:"🔩", name:"上部構造脆弱型" },
    "維持管理・記録":   { emoji:"📉", name:"修繕先送り型" },
  };
  return MAP[worstCat] || { emoji:"⚠️", name:"複合リスク型" };
}

function getPercentile(score, totalMax) {
  const pct = totalMax > 0 ? (score / totalMax) * 100 : 0;
  if (pct >= 75) return "上位20%";
  if (pct >= 50) return "上位50%";
  if (pct >= 25) return "上位75%";
  return "下位25%";
}

function calcSumaiAge(score, totalMax) {
  const pct = totalMax > 0 ? score / totalMax : 0;
  return Math.round(85 - pct * 65);
}

function defaultRisk(score, TOTAL_MAX, labels) {
  const pct = TOTAL_MAX > 0 ? (score / TOTAL_MAX) * 100 : 0;
  const levels = [
    { min:75, label:labels[0]||"安心レベル", color:"#16a34a", bg:"#f0fdf4", border:"#86efac", emoji:"🟢", desc:"現時点では大きなリスクは見当たりません。引き続き定期メンテナンスを続けましょう。" },
    { min:50, label:labels[1]||"注意レベル", color:"#d97706", bg:"#fefce8", border:"#fcd34d", emoji:"🟡", desc:"いくつか気になる点があります。専門家による確認をおすすめします。" },
    { min:25, label:labels[2]||"要対策レベル", color:"#ea580c", bg:"#fff7ed", border:"#fdba74", emoji:"🟠", desc:"複数のリスク要因があります。早めに点検・対策を検討してください。" },
    { min:0,  label:labels[3]||"要緊急対応",  color:"#dc2626", bg:"#fef2f2", border:"#fca5a5", emoji:"🔴", desc:"深刻なリスクの可能性があります。専門家による診断を早急に受けることをおすすめします。" },
  ];
  return levels.find(l => pct >= l.min);
}

function LineBanner({ score, totalMax, subType }) {
  const lineType = getLineType(score, totalMax);
  const sendText = subType ? subType.name : lineType;
  const url = LINE_URL + "?oatext=" + encodeURIComponent(sendText);
  return (
    <a href={url} target="_blank" rel="noopener noreferrer"
      style={{ display:"block", width:"100%", maxWidth:540, background:"linear-gradient(135deg,#06c755,#00a040)", border:"2px solid #04a844", boxShadow:"4px 6px 0px #027a30", borderRadius:20, padding:"20px 22px", marginBottom:20, textDecoration:"none" }}>
      <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:14 }}>
        <span style={{ fontSize:24 }}>📮</span>
        <div>
          <div style={{ fontSize:11, color:"#d1fae5", fontWeight:700, fontFamily:"'M PLUS Rounded 1c',sans-serif" }}>あなた専用</div>
          <div style={{ fontSize:17, fontWeight:800, color:"#fff", fontFamily:"'M PLUS Rounded 1c',sans-serif", lineHeight:1.3 }}>この結果の解説を見る（無料）</div>
        </div>
      </div>
      <div style={{ background:"#fff", borderRadius:14, padding:"16px", textAlign:"center" }}>
        {["なぜこの結果になったのか","20年後の危険箇所","今やるべき改善策"].map((t,i)=>(
          <div key={i} style={{ display:"flex", alignItems:"center", gap:6, fontSize:13, color:"#374151", fontFamily:"'M PLUS Rounded 1c',sans-serif", fontWeight:700, marginBottom:6, justifyContent:"center" }}>
            <span style={{ color:"#06c755" }}>✓</span> {t}
          </div>
        ))}
        <div style={{ height:1, background:"#e5e7eb", margin:"12px 0" }} />
        <div style={{ fontSize:15, fontWeight:800, color:"#06c755", fontFamily:"'M PLUS Rounded 1c',sans-serif" }}>🆓 LINEで無料配布中</div>
        <div style={{ fontSize:11, color:"#9ca3af", marginTop:2, fontFamily:"'M PLUS Rounded 1c',sans-serif" }}>お友だち追加だけ・料金一切なし</div>
        {subType && (
          <>
            <div style={{ height:1, background:"#e5e7eb", margin:"12px 0" }} />
            <div style={{ background:"#f0fdf4", borderRadius:10, padding:"10px 14px" }}>
              <div style={{ fontSize:12, color:"#15803d", fontFamily:"'M PLUS Rounded 1c',sans-serif", marginBottom:4 }}>
                追加後にLINEへこのキーワードを送ってください
              </div>
              <div style={{ fontSize:20, fontWeight:900, color:"#15803d", fontFamily:"'Yomogi',cursive", lineHeight:1.3 }}>
                {subType.emoji} {subType.name}
              </div>
            </div>
          </>
        )}
      </div>
    </a>
  );
}

function DaikoCTA() {
  return (
    <div style={{ width:"100%", maxWidth:540, background:"linear-gradient(135deg,#1f2937,#374151)", border:"2.5px solid #4b5563", boxShadow:"4px 6px 0px #111827", borderRadius:24, padding:"28px 24px", marginBottom:20 }}>
      <div style={{ textAlign:"center", marginBottom:16 }}>
        <div style={{ fontSize:36, marginBottom:8 }}>🔎</div>
        <h3 style={{ fontFamily:"'Yomogi',cursive", fontSize:19, color:"#fff", marginBottom:8 }}>自分で調べるのが面倒なら…</h3>
        <p style={{ fontSize:13, color:"#d1d5db", lineHeight:1.7 }}>書類確認・現地確認・詳細レポートまで<br/><b style={{ color:"#fbbf24" }}>マンション管理士が代わりに診断</b>します。</p>
      </div>
      <div style={{ background:"rgba(255,255,255,0.08)", borderRadius:12, padding:"12px 16px", marginBottom:16 }}>
        <div style={{ fontSize:12, color:"#9ca3af", fontFamily:"'M PLUS Rounded 1c',sans-serif", marginBottom:8 }}>この診断ではわからない</div>
        {["20年後のリスク","今やるべき優先対策","住み続けるか、住み替えるかの判断"].map((t,i)=>(
          <div key={i} style={{ display:"flex", alignItems:"center", gap:6, fontSize:13, color:"#fff", fontFamily:"'M PLUS Rounded 1c',sans-serif", fontWeight:700, marginBottom: i<2 ? 6 : 0 }}>
            <span style={{ color:"#fbbf24" }}>✅</span> {t}
          </div>
        ))}
        <div style={{ marginTop:10, fontSize:12, color:"#d1d5db", fontFamily:"'M PLUS Rounded 1c',sans-serif", lineHeight:1.7 }}>を詳しく分析します。</div>
      </div>
      <a href={LINE_URL_DAIKO} target="_blank" rel="noopener noreferrer" style={{ display:"block", width:"100%", padding:"15px 15px 12px", background:"linear-gradient(135deg,#f59e0b,#ef4444)", borderRadius:14, border:"none", boxShadow:"0 3px 0 #92400e", cursor:"pointer", textDecoration:"none", textAlign:"center" }}>
        <div style={{ color:"#fff", fontSize:16, fontWeight:800, fontFamily:"'M PLUS Rounded 1c',sans-serif", marginBottom:8 }}>🔎 プロ代行診断の内容を見てみる</div>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:6, background:"rgba(255,255,255,0.9)", borderRadius:10, padding:"8px 12px" }}>
          <span style={{ fontSize:16 }}>💬</span>
          <span style={{ fontSize:13, color:"#374151", fontWeight:700, fontFamily:"'M PLUS Rounded 1c',sans-serif" }}>LINEお友だちから <span style={{ background:"#fef9c3", padding:"1px 6px", borderRadius:4 }}>「代行」</span> と送ってください</span>
        </div>
      </a>
    </div>
  );
}

// ============================================================
// この診断のデータ
// ============================================================
const CONFIG = {
      titleEmoji:"🏠", title:"戸建て\n耐震・構造リスク診断", subtitle:"15の質問で建物の\n耐震・構造リスクがわかります",
    accent:"#ef4444", accentDark:"#b91c1c", accentBg:"#fef2f2", accentBorder:"#fca5a5",
    grad:"linear-gradient(135deg,#ef4444,#f97316)", wrapBg:"linear-gradient(160deg,#fff5f5 0%,#fff9f3 100%)",
    categoryList:[["📅","建築年・耐震基準","3問"],["🪨","基礎・地盤","3問"],["🔍","外観・構造の状態","4問"],["🏚️","屋根・上部構造","2問"],["📁","維持管理・記録","3問"]],
    categoryComments:{
      "建築年・耐震基準":{high:"耐震基準は現行に適合しています。安心できる状態です。",middle:"耐震性に一部不安があります。耐震診断の実施を検討しましょう。",low:"旧耐震基準の可能性があります。耐震診断・改修を早急に検討してください。"},
      "基礎・地盤":{high:"基礎・地盤のリスクは低い状態です。",middle:"地盤や基礎に確認が必要な点があります。床下点検をおすすめします。",low:"基礎・地盤に深刻なリスクがある可能性があります。専門家の診断を受けてください。"},
      "外観・構造の状態":{high:"外観・構造の状態は良好です。引き続き定期点検を続けましょう。",middle:"外壁や開口部に気になる点があります。専門家による点検をおすすめします。",low:"構造上の問題のサインが見られます。早急な専門家診断が必要です。"},
      "屋根・上部構造":{high:"屋根の形状・重さは地震リスクが低い状態です。",middle:"屋根の仕様に一部懸念点があります。定期的な点検を続けましょう。",low:"重い屋根や特殊形状は地震時のリスクを高めます。専門家への相談をおすすめします。"},
      "維持管理・記録":{high:"メンテナンス記録が整っています。資産価値の維持ができています。",middle:"一部記録・積立が不足しています。計画的なメンテナンス管理をおすすめします。",low:"維持管理が不足しています。早急に修繕計画と費用積立を始めましょう。"},
    },
    nextApps:[
      {emoji:"🪨",label:"基礎・地盤リスク診断",url:"https://sumaishindan-kiso.vercel.app"},
      {emoji:"🔧",label:"設備・インフラ劣化診断",url:"https://sumaishindan-setsubi.vercel.app"},
      {emoji:"💴",label:"家計・住居費の持続力診断",url:"https://sumaishindan-kakei.vercel.app"},
    ],
    getRisk:(s,m)=>defaultRisk(s,m,[]),
    questions:[
      {id:1,category:"建築年・耐震基準",emoji:"📅",text:"建物が建てられたのはいつ頃ですか？",hint:"1981年以前は「旧耐震基準」で設計されており、大地震への対応が不十分な場合があります。",options:[{label:"1981年（昭和56年）以前",score:0},{label:"1981年〜2000年（平成12年）頃",score:1},{label:"2000年以降",score:2},{label:"わからない",score:0}]},
      {id:2,category:"建築年・耐震基準",emoji:"📋",text:"耐震診断や耐震改修を実施したことがありますか？",hint:"旧耐震基準の建物でも、耐震改修で現行基準相当にできます。",options:[{label:"耐震診断・改修ともに実施済み",score:2},{label:"診断のみ実施（改修なし）",score:1},{label:"一度も実施していない",score:0},{label:"わからない",score:0}]},
      {id:3,category:"建築年・耐震基準",emoji:"🏠",text:"建物の構造は何ですか？",hint:"在来工法は施工品質にばらつきがあり、筋交いや金物の適切な施工が重要です。",options:[{label:"木造（在来工法）",score:1},{label:"木造（2×4工法）",score:2},{label:"鉄骨造・RC造",score:2},{label:"わからない",score:0}]},
      {id:4,category:"基礎・地盤",emoji:"🪨",text:"建物の基礎の種類を把握していますか？",hint:"ベタ基礎は地盤への荷重分散が優れており、不同沈下が起きにくいです。",options:[{label:"ベタ基礎（コンクリートが床全面）",score:2},{label:"布基礎（コンクリートが線状）",score:1},{label:"把握していない",score:0}]},
      {id:5,category:"基礎・地盤",emoji:"🌊",text:"地盤調査（ボーリング調査など）を行いましたか？",hint:"軟弱地盤に建つ建物は、地震時に液状化や不同沈下のリスクがあります。",options:[{label:"調査を行い、地盤改良もした",score:2},{label:"調査のみ（改良なし）",score:1},{label:"調査していない・わからない",score:0}]},
      {id:6,category:"基礎・地盤",emoji:"🗺️",text:"ハザードマップで液状化リスクを確認しましたか？",hint:"国土交通省「ハザードマップポータルサイト」で無料確認できます。",options:[{label:"確認済み（リスク低）",score:2},{label:"確認済み（リスク高・対策検討中）",score:1},{label:"確認していない・わからない",score:0}]},
      {id:7,category:"外観・構造の状態",emoji:"🔍",text:"外壁にひび割れ（クラック）はありますか？",hint:"0.3mm以上のひび割れは構造上の問題を示している可能性があります。",options:[{label:"ほとんど見当たらない",score:2},{label:"細いひび割れが数箇所ある",score:1},{label:"幅広いひび割れや段差がある",score:0},{label:"確認したことがない",score:0}]},
      {id:8,category:"外観・構造の状態",emoji:"🚪",text:"ドアや窓の開閉に引っかかりや歪みがありますか？",hint:"建物の歪みや不同沈下が起きると、開口部に影響が出ることがあります。",options:[{label:"スムーズに開閉できる",score:2},{label:"少し引っかかりを感じる",score:1},{label:"明らかな歪みや開閉困難がある",score:0}]},
      {id:9,category:"外観・構造の状態",emoji:"🌧️",text:"雨漏りや天井のシミがありますか？",hint:"雨漏りを放置すると木材の腐食や白蟻被害につながり、構造耐力が低下します。",options:[{label:"まったくない",score:2},{label:"過去にあったが修繕済み",score:1},{label:"現在も雨漏りがある",score:0},{label:"確認したことがない",score:0}]},
      {id:10,category:"外観・構造の状態",emoji:"🐜",text:"シロアリ被害や木材の腐朽を確認したことがありますか？",hint:"木造住宅のシロアリ被害は見えない場所で進行し、耐力壁を著しく弱体化させます。",options:[{label:"定期的に点検・防蟻処理をしている",score:2},{label:"一度点検したが最近はしていない",score:1},{label:"一度も確認したことがない",score:0},{label:"被害が確認されている",score:0}]},
      {id:11,category:"屋根・上部構造",emoji:"🏚️",text:"屋根の形状はどれですか？",hint:"重心が高くなる形状や、重い瓦屋根は地震時の揺れを大きくする場合があります。",options:[{label:"切妻・寄棟（勾配のある一般的な屋根）",score:2},{label:"片流れ屋根",score:1},{label:"陸屋根（フラット）",score:1},{label:"わからない",score:0}]},
      {id:12,category:"屋根・上部構造",emoji:"⚖️",text:"屋根材は何ですか？",hint:"重い屋根材は地震時の慣性力を増大させ、建物への負荷が大きくなります。",options:[{label:"スレート・金属屋根（軽い）",score:2},{label:"セメント瓦",score:1},{label:"日本瓦（重い）",score:0},{label:"わからない",score:0}]},
      {id:13,category:"維持管理・記録",emoji:"📁",text:"建物の設計図書（図面・確認済証など）を保管していますか？",hint:"図面がないと耐震診断や改修工事の費用が大幅に増加します。",options:[{label:"すべて保管している",score:2},{label:"一部しかない",score:1},{label:"ほとんど手元にない",score:0}]},
      {id:14,category:"維持管理・記録",emoji:"🔧",text:"定期的なメンテナンス（外壁塗装・防水など）を行っていますか？",hint:"外壁塗装の目安は10〜15年。放置すると防水機能が低下し構造材の劣化を招きます。",options:[{label:"10〜15年周期で実施している",score:2},{label:"気になった時に対処している",score:1},{label:"ほぼ手を入れたことがない",score:0}]},
      {id:15,category:"維持管理・記録",emoji:"💰",text:"今後の修繕・改修費用を積み立てていますか？",hint:"戸建ては管理組合がないため、修繕費の積み立ては100%オーナー自身の責任です。",options:[{label:"計画的に積み立てている",score:2},{label:"漠然と貯蓄はある",score:1},{label:"特に準備していない",score:0}]},
    ],
};

// ============================================================
// メインアプリ
// ============================================================
export default function App() {
  const config = CONFIG;
  const { questions, accent, accentDark, accentBg, accentBorder, grad, wrapBg, titleEmoji, title, subtitle, categoryList } = config;
  const TOTAL_MAX = questions.reduce((acc,q) => acc + Math.max(...q.options.map(o=>o.score)), 0);
  const CATEGORIES = [...new Set(questions.map(q=>q.category))];

  const [screen, setScreen] = useState("top");
  const [cur, setCur] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flash, setFlash] = useState(null);
  const [hint, setHint] = useState(false);

  const q = questions[cur];
  const totalScore = Object.values(answers).reduce((a,b)=>a+b, 0);
  const risk = config.getRisk(totalScore, TOTAL_MAX);

  function handleSelect(idx, score) {
    if (flash !== null) return;
    setFlash(idx);
    setTimeout(() => {
      const newAns = { ...answers, [q.id]: score };
      setAnswers(newAns);
      setFlash(null);
      setHint(false);
      if (cur + 1 < questions.length) setCur(cur + 1);
      else setScreen("result");
    }, 380);
  }

  function restart() { setScreen("top"); setCur(0); setAnswers({}); setFlash(null); setHint(false); window.scrollTo({top:0}); }

  const wrap = { minHeight:"100vh", background:wrapBg, fontFamily:"'M PLUS Rounded 1c',sans-serif", display:"flex", flexDirection:"column", alignItems:"center", padding:"20px 16px 60px" };
  const card = { width:"100%", maxWidth:540, background:"#fff", borderRadius:24, border:`2.5px solid ${accentBorder}`, boxShadow:`4px 6px 0px ${accentBorder}`, padding:"28px 24px" };

  if (screen === "top") return (
    <div style={wrap}>
      <style>{FONTS}</style>
      <div style={{ width:"100%", maxWidth:540 }}>
        <div style={{ textAlign:"center", marginBottom:28 }}>
          <div style={{ fontSize:52, marginBottom:8 }}>{titleEmoji}</div>
          <h1 style={{ fontFamily:"'Yomogi',cursive", fontSize:26, color:accent, lineHeight:1.4, marginBottom:4, whiteSpace:"pre-wrap" }}>{title}</h1>
          <div style={{ textAlign:"right", marginBottom:8 }}>
            <span style={{ fontSize:10, color:"#9ca3af", fontFamily:"'M PLUS Rounded 1c',sans-serif" }}>マンション管理士監修</span>
          </div>
          <p style={{ fontSize:14, color:"#9ca3af", lineHeight:1.7, whiteSpace:"pre-wrap" }}>{subtitle}</p>
        </div>
        <div style={card}>
          <button onClick={()=>setScreen("quiz")} style={{ width:"100%", padding:"16px", background:grad, color:"#fff", borderRadius:16, border:"none", fontSize:17, fontWeight:800, fontFamily:"'M PLUS Rounded 1c',sans-serif", boxShadow:`0 4px 0 ${accentDark}`, cursor:"pointer", marginBottom:20, display:"block" }}>🚀 診断スタート</button>
          <div style={{ background:accentBg, borderRadius:12, padding:"12px 14px", marginBottom:16, fontSize:13, color:accentDark, lineHeight:1.7 }}>💡 所要時間は約<b>5〜8分</b>。タップするだけで自動で次へ進みます！</div>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {categoryList.map(([em,lb,ct])=>(
              <div key={lb} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", background:accentBg, borderRadius:12, border:`1.5px dashed ${accentBorder}`, padding:"9px 14px" }}>
                <span style={{ fontSize:13, color:"#374151" }}>{em} {lb}</span>
                <span style={{ fontSize:12, color:accent, fontWeight:700 }}>{ct}</span>
              </div>
            ))}
          </div>
        </div>
        <p style={{ textAlign:"center", fontSize:12, color:"#d1d5db", marginTop:20 }}>※ この診断は簡易的な目安です。正確な診断は専門家にご相談ください。</p>
      </div>
    </div>
  );

  if (screen === "quiz") return (
    <div style={wrap}>
      <style>{FONTS}</style>
      <ProgressBar cur={cur+1} total={questions.length} grad={grad} />
      <div style={card}>
        <div style={{ display:"inline-flex", alignItems:"center", gap:6, background:accentBg, border:`2px dashed ${accentBorder}`, borderRadius:20, padding:"4px 14px", fontSize:13, color:accent, fontWeight:700, marginBottom:16 }}>{q.emoji} {q.category}</div>
        <p style={{ fontSize:17, fontWeight:700, color:"#1f2937", lineHeight:1.6, marginBottom:20 }}>Q{q.id}. {q.text}</p>
        <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:16 }}>
          {q.options.map((opt,i)=>{ const isFlash=flash===i; return (
            <button key={i} onClick={()=>handleSelect(i,opt.score)} disabled={flash!==null}
              style={{ width:"100%", padding:"13px 16px", background:isFlash?accentBg:"#f9fafb", border:isFlash?`2.5px solid ${accent}`:"2px solid #e5e7eb", borderRadius:12, textAlign:"left", fontSize:14, color:isFlash?accent:"#374151", fontWeight:isFlash?700:400, fontFamily:"'M PLUS Rounded 1c',sans-serif", cursor:flash!==null?"default":"pointer", transition:"all 0.15s", display:"flex", alignItems:"center", gap:10, transform:isFlash?"scale(0.98)":"scale(1)" }}>
              <span style={{ width:22, height:22, borderRadius:"50%", flexShrink:0, border:isFlash?`2.5px solid ${accent}`:"2px solid #d1d5db", background:isFlash?accent:"transparent", display:"flex", alignItems:"center", justifyContent:"center" }}>
                {isFlash&&<span style={{ width:8, height:8, background:"#fff", borderRadius:"50%", display:"block" }}/>}
              </span>
              {opt.label}
            </button>
          );})}
        </div>
        <div>
          <button onClick={()=>setHint(!hint)} style={{ background:"none", border:"none", color:accent, fontSize:13, fontWeight:700, fontFamily:"'M PLUS Rounded 1c',sans-serif", cursor:"pointer" }}>{hint?"▲ ヒントを閉じる":"💡 ヒントを見る"}</button>
          {hint&&<div style={{ marginTop:8, background:accentBg, border:`1.5px dashed ${accentBorder}`, borderRadius:10, padding:"10px 12px", fontSize:13, color:accentDark, lineHeight:1.7 }}>{q.hint}</div>}
        </div>
      </div>
    </div>
  );

  // RESULT
  const getCatScore = (cat) => {
    const qs = questions.filter(q=>q.category===cat);
    const earned = qs.reduce((a,q)=>a+(answers[q.id]??0), 0);
    const max = qs.reduce((a,q)=>a+Math.max(...q.options.map(o=>o.score)), 0);
    return { earned, max, pct: max>0 ? Math.round((earned/max)*100) : 0 };
  };

  const weakPoints = questions
    .map(q => ({ q, score: answers[q.id]??0, max: Math.max(...q.options.map(o=>o.score)) }))
    .filter(item => item.score < item.max)
    .sort((a,b) => (a.score/a.max) - (b.score/b.max))
    .slice(0,3);

  // カテゴリ別平均でリスクの一番弱い分野を特定
  const catRatios = {};
  questions.forEach(q => {
    const ans = answers[q.id] ?? 0;
    const max = Math.max(...q.options.map(o=>o.score));
    if (!catRatios[q.category]) catRatios[q.category] = { total:0, max:0 };
    catRatios[q.category].total += ans;
    catRatios[q.category].max += max;
  });
  const worstCat = Object.entries(catRatios)
    .map(([cat,v]) => ({ cat, ratio: v.max>0 ? v.total/v.max : 1 }))
    .sort((a,b) => a.ratio - b.ratio)[0]?.cat || "";
  const subType = getSubType(worstCat);

  const getCatComment = (cat, pct) => {
    if (!config.categoryComments) return null;
    const c = config.categoryComments[cat];
    if (!c) return null;
    if (pct >= 70) return c.high;
    if (pct >= 40) return c.middle;
    return c.low;
  };

  return (
    <div style={wrap}>
      <style>{FONTS}</style>
      <div style={{ width:"100%", maxWidth:540 }}>
        <div style={{ width:"100%", maxWidth:540, background:risk.bg, border:`2.5px solid ${risk.border}`, boxShadow:`4px 6px 0px ${risk.border}`, borderRadius:24, padding:"28px 24px", textAlign:"center", marginBottom:20 }}>
          <div style={{ fontSize:48, marginBottom:8 }}>{risk.emoji}</div>

          {/* サブ型（弱点の正体） */}
          <div style={{ marginBottom:10 }}>
            <div style={{ fontSize:13, color:"#6b7280", fontFamily:"'M PLUS Rounded 1c',sans-serif", marginBottom:4 }}>あなたの危機の正体</div>
            <div style={{ fontSize:32, fontWeight:900, fontFamily:"'Yomogi',cursive", lineHeight:1.1, color:risk.color }}>
              {subType.emoji} {subType.name}
            </div>
          </div>

          <div style={{ marginBottom:8 }}>
            <div style={{ fontSize:13, color:"#6b7280", fontFamily:"'M PLUS Rounded 1c',sans-serif", marginBottom:4 }}>診断ランク</div>
            <div style={{ display:"flex", alignItems:"baseline", justifyContent:"center", gap:8 }}>
              <div style={{ fontSize:44, fontWeight:900, color:risk.color, fontFamily:"'Yomogi',cursive", lineHeight:1 }}>{getLineType(totalScore, TOTAL_MAX)}</div>
              <div style={{ background:risk.color, color:"#fff", fontSize:13, fontWeight:800, fontFamily:"'M PLUS Rounded 1c',sans-serif", borderRadius:20, padding:"3px 12px" }}>{getPercentile(totalScore, TOTAL_MAX)}</div>
            </div>
          </div>

          <div style={{ background:"rgba(255,255,255,0.7)", borderRadius:16, padding:"10px 20px", marginBottom:10, display:"inline-block" }}>
            <div style={{ fontSize:11, color:"#6b7280", fontFamily:"'M PLUS Rounded 1c',sans-serif", marginBottom:2 }}>🏠 住まう年齢</div>
            <div style={{ fontSize:36, fontWeight:800, color:risk.color, fontFamily:"'Yomogi',cursive", lineHeight:1 }}>{calcSumaiAge(totalScore, TOTAL_MAX)}<span style={{ fontSize:18 }}>歳</span></div>
          </div>

          <div style={{ fontSize:18, fontWeight:800, color:risk.color, fontFamily:"'Yomogi',cursive", marginBottom:6 }}>{risk.label}</div>
          <div style={{ fontSize:13, color:"#6b7280", marginBottom:8, fontFamily:"'M PLUS Rounded 1c',sans-serif" }}>{totalScore} / {TOTAL_MAX}点</div>
          <p style={{ fontSize:14, color:"#374151", lineHeight:1.7 }}>{risk.desc}</p>
        </div>

        <LineBanner score={totalScore} totalMax={TOTAL_MAX} subType={subType} />

        {weakPoints.length > 0 && (
          <div style={{ ...card, marginBottom:20, border:"2.5px solid #fcd34d", boxShadow:"4px 6px 0px #fcd34d", background:"#fefce8" }}>
            <h3 style={{ fontFamily:"'Yomogi',cursive", fontSize:17, color:"#92400e", marginBottom:14 }}>⚠️ 優先確認事項</h3>
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {weakPoints.map((item,i)=>(
                <div key={i} style={{ display:"flex", alignItems:"flex-start", gap:10, background:"#fff", borderRadius:12, padding:"10px 14px", border:"1.5px solid #fde68a" }}>
                  <span style={{ fontSize:15, fontWeight:800, color:"#d97706", minWidth:22, fontFamily:"'M PLUS Rounded 1c',sans-serif" }}>{"①②③"[i]}</span>
                  <div>
                    <div style={{ fontSize:13, fontWeight:700, color:"#1f2937", fontFamily:"'M PLUS Rounded 1c',sans-serif" }}>{item.q.text}</div>
                    <div style={{ fontSize:11, color:"#9ca3af", marginTop:2, fontFamily:"'M PLUS Rounded 1c',sans-serif" }}>{item.q.category}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ ...card, marginBottom:20 }}>
          <h3 style={{ fontFamily:"'Yomogi',cursive", fontSize:18, color:accent, marginBottom:16 }}>📊 カテゴリ別の結果</h3>
          <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
            {CATEGORIES.map(cat=>{
              const {earned,max,pct}=getCatScore(cat);
              const q0=questions.find(q=>q.category===cat);
              const comment=getCatComment(cat,pct);
              return (
                <div key={cat}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                    <span style={{ fontSize:13, color:"#374151", fontWeight:700 }}>{q0?.emoji} {cat}</span>
                    <span style={{ fontSize:13, color:"#6b7280" }}>{earned}/{max}点</span>
                  </div>
                  <ScoreBar pct={pct}/>
                  {comment && (
                    <div style={{ marginTop:8, fontSize:12, color: pct>=70?"#15803d":pct>=40?"#92400e":"#dc2626", background: pct>=70?"#f0fdf4":pct>=40?"#fefce8":"#fef2f2", borderRadius:8, padding:"7px 10px", lineHeight:1.6, fontFamily:"'M PLUS Rounded 1c',sans-serif" }}>
                      {pct>=70?"✅ ":pct>=40?"💡 ":"⚠️ "}{comment}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <DaikoCTA />
        <button onClick={restart} style={{ width:"100%", maxWidth:540, padding:"12px", background:"#fff", color:accent, borderRadius:14, border:`2px solid ${accentBorder}`, fontSize:14, fontWeight:700, fontFamily:"'M PLUS Rounded 1c',sans-serif", cursor:"pointer" }}>🔄 もう一度診断する</button>
      </div>
    </div>
  );
}
