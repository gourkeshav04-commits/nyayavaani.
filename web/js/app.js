"use strict";
/* Set window.NV_API in config.js (e.g. "http://localhost:8000") to use the FastAPI backend. Falls back to the built-in offline engine. */
const $=s=>document.querySelector(s);
const S={lang:"hn",slots:{},step:0,hist:[],saved:false,docs:[],drafts:[],last:"",listening:false};
const LN={hi:["हिन्दी","hi-IN"],hn:["Hinglish","hi-IN"],en:["English","en-IN"]};
/* Seeded, curated sample library. Verify every item on indiacode.nic.in / nalsa.gov.in before real use. */
const KB=[
{id:"wages",kw:"salary wage wages unpaid payment tankhwah vetan paisa sailry मजदूरी वेतन सैलरी तनख्वाह",t:"Code on Wages, 2019",u:"https://indiacode.nic.in",
 hn:"Employer ko wages time par dene hote hain. Agar wages nahi mile, to aap labour authority (Labour Commissioner / Labour Office) mein unpaid wages ka claim kar sakte hain.",
 hi:"नियोक्ता को समय पर वेतन देना होता है। वेतन न मिलने पर आप श्रम प्राधिकरण (लेबर ऑफिस / लेबर कमिश्नर) में बकाया वेतन का दावा कर सकते हैं।",
 en:"Employers must pay wages on time. If wages are unpaid, you can file a claim for unpaid wages with the labour authority (Labour Office / Labour Commissioner)."},
{id:"evid",kw:"evidence proof slip bank record saboot",t:"Evidence checklist (general guidance)",u:"https://labour.gov.in",
 hn:"Salary slip, bank statement, appointment ya joining letter, attendance, WhatsApp/SMS messages aur saathi workers ke naam sambhal kar rakhein. Saboot na ho to bhi complaint ho sakti hai.",
 hi:"सैलरी स्लिप, बैंक स्टेटमेंट, नियुक्ति/जॉइनिंग पत्र, हाज़िरी, WhatsApp/SMS संदेश और साथी कर्मचारियों के नाम सुरक्षित रखें। सबूत न हों तब भी शिकायत हो सकती है।",
 en:"Keep salary slips, bank statements, appointment or joining letter, attendance, WhatsApp/SMS messages and names of co-workers. You can still complain without full proof."},
{id:"nalsa",kw:"free lawyer vakil legal aid nalsa dlsa muft kharcha",t:"Legal Services Authorities Act, 1987 / NALSA",u:"https://nalsa.gov.in",
 hn:"Kuch varg ke logon ko free legal services ka haq hai, aur District Legal Services Authority (DLSA) se madad mil sakti hai. NALSA helpline: 15100.",
 hi:"कुछ वर्ग के लोगों को मुफ़्त कानूनी सहायता का अधिकार है और ज़िला विधिक सेवा प्राधिकरण (DLSA) से मदद मिल सकती है। NALSA हेल्पलाइन: 15100।",
 en:"Certain groups are entitled to free legal services, and the District Legal Services Authority (DLSA) can help. NALSA helpline: 15100."}];
function retrieve(q){q=q.toLowerCase();return KB.map(k=>({k,s:k.kw.split(" ").filter(w=>q.includes(w)).length})).filter(x=>x.s).sort((a,b)=>b.s-a.s).map(x=>x.k)}
const T={
greet:{hi:"नमस्ते! न्यायवाणी में आपका स्वागत है। आप अपनी समस्या अपनी भाषा में बता सकते हैं। मैं आपके कानूनी अधिकार और विकल्प समझने में मदद करूँगा।",hn:"Namaste! NyayaVaani mein aapka swagat hai. Aap apni samasya mujhe apni bhasha mein bata sakte hain. Main aapko aapke legal rights aur available options samajhne mein madad karunga.",en:"Namaste! Welcome to NyayaVaani. Tell me your problem in your own words. I will help you understand your legal rights and options."},
q1:{hi:"समझ गया। क्या आप अभी उसी कंपनी में काम कर रहे हैं, या नौकरी छोड़ चुके हैं?",hn:"Samajh gaya. Kya aap abhi us company mein kaam kar rahe hain ya aapne job chhod di hai?",en:"I understand. Are you still working there, or have you left the job?"},
q2:{hi:"ठीक है। क्या आपके पास सैलरी स्लिप, बैंक स्टेटमेंट या कोई मैसेज जैसा सबूत है?",hn:"Theek hai. Kya aapke paas salary slip, bank statement ya koi message jaisa saboot hai?",en:"Okay. Do you have any proof, like salary slips, bank statements or messages?"},
unclear:{hi:"माफ़ कीजिए, मैं अभी सिर्फ़ वेतन न मिलने जैसे मामलों में मदद कर सकता हूँ। क्या आप थोड़ा और बता सकते हैं? कानूनी सलाह के लिए आप NALSA 15100 पर भी बात कर सकते हैं।",hn:"Maaf kijiye, abhi main sirf salary na milne jaise mamlon mein madad kar sakta hoon. Kya aap thoda aur bata sakte hain? Legal salah ke liye NALSA 15100 par bhi baat kar sakte hain.",en:"Sorry, right now I can only help with cases like unpaid wages. Could you tell me a little more? For legal advice you can also call NALSA on 15100."},
noise:{hi:"माफ़ कीजिए, आपकी आवाज़ साफ़ सुनाई नहीं दी। क्या आप दोबारा बोल सकते हैं?",hn:"Maaf kijiye, aapki awaaz clearly sunai nahi di. Kya aap dobara bol sakte hain?",en:"Sorry, I could not hear you clearly. Could you say that again?"},
conf:{hi:"क्या मैंने आपकी बात सही समझी?",hn:"Kya maine aapki baat sahi samjhi?",en:"Did I understand you correctly?"},
where:{hi:"आप अपने ज़िले के लेबर ऑफिस / श्रम आयुक्त कार्यालय में जा सकते हैं। मुफ़्त मदद के लिए ज़िला विधिक सेवा प्राधिकरण (DLSA) भी है। चाहें तो मैं शिकायत का मसौदा बना दूँ।",hn:"Aap apne zile ke Labour Office / Labour Commissioner karyalay mein ja sakte hain. Free madad ke liye District Legal Services Authority (DLSA) bhi hai. Chahein to main complaint ka draft bana doon.",en:"You can go to the Labour Office / Labour Commissioner in your district. The District Legal Services Authority (DLSA) offers free help too. I can prepare a complaint draft if you like."},
intro:{hi:"आपकी बात के आधार पर, ",hn:"Aapki baat ke aadhar par, ",en:"Based on what you told me, "},
close:{hi:" यह सामान्य जानकारी है, कानूनी सलाह नहीं। आगे मैं शिकायत का मसौदा बना सकता हूँ, या मुफ़्त कानूनी मदद ढूँढ सकता हूँ।",hn:" Yeh general jaankari hai, legal salah nahi. Aage main complaint ka draft bana sakta hoon ya free legal madad dhoondh sakta hoon.",en:" This is general information, not legal advice. Next I can prepare a complaint draft or find free legal aid."},
sug:{hi:["मुझे कहाँ जाना पड़ेगा?","शिकायत का मसौदा बनाओ","मुफ़्त वकील कैसे मिलेगा?"],hn:["Iske liye mujhe kahan jaana padega?","Complaint ka draft banao","Free vakil kaise milega?"],en:["Where do I have to go?","Prepare a complaint draft","How do I get a free lawyer?"]}};
const t=k=>T[k][S.lang];
/* language + UI */
function buildLangs(){$("#langs").innerHTML=Object.entries(LN).map(([k,v])=>`<button class="chip ${k===S.lang?"sel":""}" data-l="${k}">${v[0]}</button>`).join("")}
$("#langs").onclick=e=>{const l=e.target.dataset.l;if(l){S.lang=l;buildLangs()}};buildLangs();
function go(id){document.querySelectorAll("section").forEach(s=>s.classList.toggle("on",s.id===id));document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-current",b.dataset.s===id));if(id==="dash")renderDash();if(id==="comp")buildForm();if(id==="aid")renderAid();scrollTo(0,0)}
$("#nav").onclick=e=>{if(e.target.dataset.s)go(e.target.dataset.s)};
$("#start").onclick=()=>{S.saved=$("#consent").checked;go("voice");if(!S.hist.length){addMsg("a",t("greet"));speak(t("greet"));setSug()}};
function net(){const o=navigator.onLine;$("#net").textContent=o?"Online":"Offline – typing still works";$("#net").className=o?"":"off"}
addEventListener("online",net);addEventListener("offline",net);net();
/* waveform */
const wave=$("#wave");for(let i=0;i<24;i++)wave.appendChild(document.createElement("i"));
let wt=null;function waving(on){clearInterval(wt);const b=wave.children;if(on)wt=setInterval(()=>[...b].forEach(x=>x.style.height=(6+Math.random()*30)+"px"),120);else[...b].forEach(x=>x.style.height="6px")}
const st=m=>$("#status").textContent=m;
/* chat */
function addMsg(r,txt,src){const d=document.createElement("div");d.className="m "+r;d.textContent=txt;if(src&&src.length){const s=document.createElement("div");s.className="src";s.innerHTML="Sources: "+src.map(k=>`<a href="${k.u}" target="_blank" rel="noopener">${k.t}</a>`).join("; ");d.appendChild(s)}$("#chat").appendChild(d);$("#chat").scrollTop=1e9;S.hist.push({r,txt});if(r==="a")S.last=txt;persist()}
function setSug(){$("#sugg").innerHTML=t("sug").map(x=>`<span class="chip" tabindex="0" role="button">${x}</span>`).join("")}
$("#sugg").onclick=e=>{if(e.target.classList.contains("chip"))handle(e.target.textContent)};
$("#sugg").onkeydown=e=>{if(e.key==="Enter"&&e.target.classList.contains("chip"))handle(e.target.textContent)};
/* speech */
function speak(txt){if(!("speechSynthesis" in window)){st("Voice replies are not supported here. Please read the text.");return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);u.lang=LN[S.lang][1];u.rate=.92;u.onstart=()=>{st("Speaking…");waving(true)};u.onend=()=>{st("Tap the microphone and speak");waving(false)};speechSynthesis.speak(u)}
$("#stop").onclick=()=>{speechSynthesis.cancel();waving(false);st("Tap the microphone and speak")};
$("#replay").onclick=()=>S.last&&speak(S.last);
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null,pend="";
$("#mic").onclick=()=>{
 if(window.speechSynthesis)speechSynthesis.cancel(); /* interruption: talking over the assistant stops it */
 if(S.listening){rec&&rec.stop();return}
 if(!SR||!navigator.onLine){st("Voice input is unavailable right now. Please type below.");$("#ti").focus();return}
 rec=new SR();rec.lang=LN[S.lang][1];rec.interimResults=true;rec.maxAlternatives=1;
 rec.onstart=()=>{S.listening=true;$("#mic").classList.add("live");st("Listening…");waving(true)};
 rec.onresult=e=>{const r=e.results[e.results.length-1];$("#live").textContent=r[0].transcript;if(r.isFinal){const c=r[0].confidence;if(c&&c<.6){askConfirm(r[0].transcript)}else handle(r[0].transcript)}};
 rec.onerror=e=>{const m=e.error==="no-speech"||e.error==="audio-capture"?t("noise"):"Voice input failed ("+e.error+"). Please type below.";addMsg("a",m);if(e.error==="no-speech")speak(m)};
 rec.onend=()=>{S.listening=false;$("#mic").classList.remove("live");waving(false);if($("#status").textContent==="Listening…")st("Tap the microphone and speak")};
 try{rec.start()}catch(x){}};
function askConfirm(x){pend=x;$("#cq").textContent=`“${x}” – ${t("conf")}`;$("#confirm").style.display="block";speak(t("conf"))}
$("#cy").onclick=()=>{$("#confirm").style.display="none";handle(pend)};
$("#cn").onclick=()=>{$("#confirm").style.display="none";const m=t("noise");addMsg("a",m);speak(m)};
$("#tf").onsubmit=e=>{e.preventDefault();const v=$("#ti").value.trim();if(v){$("#ti").value="";handle(v)}};
/* conversation engine */
const API=(window.NV_API||"");
async function remote(x){if(!API)return false;try{const r=await fetch(API+"/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:x,lang:S.lang,step:S.step,slots:S.slots})});if(!r.ok)return false;const j=await r.json();S.step=j.step;S.slots=j.slots;addMsg("a",j.reply,j.sources);speak(j.reply);if(j.action==="complaint")go("comp");return true}catch(e){return false}}
const R={wage:/salary|sailry|tankh|vetan|wage|paisa|paise|pay\b|paid|unpaid|मजदूरी|वेतन|सैलरी|तनख्वाह|पैसे/i,where:/kahan|kahaan|where|कहाँ|कहां|jaana|go to|office|authority/i,comp:/complaint|shikayat|draft|मसौदा|शिकायत/i,aid:/lawyer|vakil|वकील|free|muft|मुफ़्त|legal aid/i,left:/chhod|chod|left|resign|quit|nikal|छोड़|ex-|no longer|nahi kar raha|नहीं कर/i,work:/kar raha|abhi|still|current|working|haan|yes|जारी|कर रहा/i,proof:/slip|bank|statement|message|whatsapp|proof|saboot|haan|yes|hai\b|have|स्लिप|सबूत|है/i,no:/nahi|no\b|nope|नहीं|none/i};
function detect(x){if(/[\u0900-\u097F]/.test(x))return"Hindi";if(/\b(mera|mere|nahi|hai|kya|hoon|salary nahi|se|ne|mujhe|kar)\b/i.test(x))return/\b(my|what|legal|action|can)\b/i.test(x)?"Hinglish":"Hinglish";return"English"}
function handle(x){
 $("#live").textContent="";addMsg("u",x);const d=detect(x);st("Thinking… (detected: "+d+")");const p=$("#status");
 setTimeout(async()=>{if(!(await remote(x)))reply(x)},500)}
function reply(x){
 const sl=S.slots;let a,src=null;
 if(R.comp.test(x)){a=t("where").split(".")[0]+".";go("comp");addMsg("a",{hi:"ठीक है, शिकायत वाले पेज पर चलते हैं।",hn:"Theek hai, complaint wale page par chalte hain.",en:"Okay, opening the complaint page."}[S.lang]);speak(S.last);return}
 if(R.aid.test(x)&&S.step>=0&&!R.wage.test(x)){a=KB[2][S.lang];src=[KB[2]];addMsg("a",a,src);speak(a);return}
 if(S.step===0){
  if(!R.wage.test(x)){a=t("unclear");addMsg("a",a);speak(a);return}
  sl.problem=x;sl.months=(x.match(/(\d+|teen|tin|three|do|two|char|four)\s*(mahine|mahina|month|months|महीने)/i)||[])[1]||"three";S.step=1;a=t("q1");addMsg("a",a);speak(a);return}
 if(S.step===1){sl.status=R.left.test(x)?"left the job":"still working";S.step=2;a=t("q2");addMsg("a",a);speak(a);return}
 if(S.step===2){sl.proof=R.no.test(x)&&!R.proof.test(x.replace(R.no,""))?"none yet":x;S.step=3;
  const hit=retrieve("salary wage evidence "+x);src=[KB[0],KB[1]];
  a=t("intro")+KB[0][S.lang]+" "+KB[1][S.lang]+t("close");addMsg("a",a,src);speak(a);setSug();return}
 if(R.where.test(x)){a=t("where");addMsg("a",a,[KB[0],KB[2]]);speak(a);return}
 const h=retrieve(x);if(h.length){a=h[0][S.lang];addMsg("a",a,[h[0]]);speak(a)}else{a=t("unclear");addMsg("a",a);speak(a)}}
/* persistence (consent-based, local only) */
function persist(){if(!S.saved)return;try{localStorage.setItem("nv_h",JSON.stringify({h:S.hist,d:S.drafts,o:S.docs}))}catch(e){}}
try{const z=JSON.parse(localStorage.getItem("nv_h")||"null");if(z){S.drafts=z.d||[];S.docs=z.o||[]}}catch(e){}
function renderDash(){const u=S.hist.filter(m=>m.r==="u").slice(-4);$("#d1").innerHTML=u.length?u.map(m=>"• "+esc(m.txt)).join("<br>"):"Nothing saved yet.";
 $("#d2").innerHTML=S.drafts.length?S.drafts.map((d,i)=>`<div>• ${esc(d.t)} <button class="chip" data-i="${i}">Open</button></div>`).join(""):"No drafts yet.";
 $("#d3").innerHTML=S.docs.length?S.docs.map(x=>"• "+esc(x)).join("<br>"):"No documents yet."}
$("#d2").onclick=e=>{const i=e.target.dataset.i;if(i!==undefined){go("comp");$("#cout").style.display="block";$("#ctext").value=S.drafts[i].b}};
$("#del").onclick=()=>{S.hist=[];S.drafts=[];S.docs=[];S.slots={};S.step=0;try{localStorage.removeItem("nv_h")}catch(e){}$("#chat").innerHTML="";renderDash()};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* documents */
const SAMPLE="NOTICE\nDate: 12/11/2026\nTo: Mr. Ramesh Kumar\nYou are required to vacate the premises within 15 days of receipt of this notice. Outstanding rent of Rs. 24,000 must be paid by 30/11/2026. Failure may lead to legal proceedings before the competent court.";
function analyze(name,txt){S.docs.push(name);persist();
 const dates=[...new Set(txt.match(/\b\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}\b/g)||[])],amt=[...new Set(txt.match(/(?:Rs\.?|₹)\s?[\d,]+/gi)||[])],days=txt.match(/\d+\s*days/gi)||[];
 const type=/notice/i.test(txt)?"Legal notice":/salary|appointment|employ/i.test(txt)?"Employment document":/property|sale deed|land/i.test(txt)?"Property document":"Unidentified document";
 const hl=esc(txt).replace(/(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}|(?:Rs\.?|₹)\s?[\d,]+|\d+\s*days)/gi,'<span class="hl">$1</span>');
 const sum=`This looks like a ${type.toLowerCase()}. Important dates: ${dates.join(", ")||"none found"}. Amounts: ${amt.join(", ")||"none found"}. Time limits: ${days.join(", ")||"none found"}. Check the deadlines and keep a copy. A lawyer or DLSA can confirm what it means for you.`;
 $("#docout").innerHTML=`<div class="card"><b>Extracted text</b><p style="white-space:pre-wrap">${hl}</p></div><div class="card"><b>Plain-language summary</b><p>${esc(sum)}</p><button class="btn ac" id="dsp">Listen to summary</button><p class="note">This does not confirm the document is valid or genuine.</p></div>`;
 $("#dsp").onclick=()=>speak(sum)}
$("#sample").onclick=()=>analyze("sample-notice.txt",SAMPLE);
$("#file").onchange=e=>{const f=e.target.files[0];if(!f)return;if(f.type==="text/plain"){const r=new FileReader();r.onload=()=>analyze(f.name,String(r.result));r.readAsText(f)}else{analyze(f.name+" (OCR simulated)",SAMPLE)}};
/* complaint */
const FD=[["name","Your full name"],["village","Your address / district"],["emp","Employer / company name"],["empa","Employer address"],["role","Your job / work"],["mon","Months unpaid"],["wage","Monthly wage (₹)"],["since","Worked since (date)"],["ev","Proof you have"]];
function buildForm(){const s=S.slots;const pre={mon:s.months||"",ev:s.proof||""};$("#cf").innerHTML=FD.map(([k,l])=>`<div><label for="f_${k}">${l}</label><input id="f_${k}" value="${esc(pre[k]||"")}"></div>`).join("")}
$("#gen").onclick=()=>{const v=k=>$("#f_"+k).value.trim()||"[to be filled]";const left=S.slots.status==="left the job"?"I have left the job.":"I am still working there.";
 const b=`To,\nThe Labour Commissioner / Labour Enforcement Officer,\n[District office]\n\nSubject: Complaint for non-payment of wages\n\nRespected Sir/Madam,\n\nI, ${v("name")}, resident of ${v("village")}, worked as ${v("role")} with ${v("emp")}, ${v("empa")}, since ${v("since")}.\n\nMy monthly wage is ₹${v("wage")}. My wages for ${v("mon")} month(s) have not been paid. ${left}\n\nI have requested payment but it remains unpaid. Proof available with me: ${v("ev")}.\n\nI request you to kindly take action, direct the employer to pay my pending wages, and inform me of the next steps.\n\nYours faithfully,\n${v("name")}\nDate: ${new Date().toLocaleDateString("en-IN")}\nSignature: ____________\n\n(Draft prepared with NyayaVaani. General information, not legal advice. Please review before submitting.)`;
 $("#cout").style.display="block";$("#ctext").value=b};
$("#cc").onclick=async()=>{try{await navigator.clipboard.writeText($("#ctext").value);$("#cmsg").textContent="Copied."}catch(e){$("#ctext").select();$("#cmsg").textContent="Select the text and copy it manually."}};
$("#cp").onclick=()=>{try{const w=window.open("","_blank");if(!w)throw 0;w.document.write("<pre style='font:15px monospace;white-space:pre-wrap'>"+esc($("#ctext").value)+"</pre>");w.document.close();w.print()}catch(e){try{print()}catch(x){$("#cmsg").textContent="Printing is blocked here. Copy the text instead."}}};
$("#cs").onclick=()=>{S.drafts.push({t:"Unpaid wages complaint",b:$("#ctext").value});persist();$("#cmsg").textContent="Saved in My cases (this device only)."};
/* legal aid */
function renderAid(){const L=[["NALSA – National Legal Services Authority","Free legal services, DLSA and State authority finder","Helpline 15100","https://nalsa.gov.in"],["India Code","Official text of central laws","","https://indiacode.nic.in"],["Ministry of Labour & Employment","Labour laws and offices","","https://labour.gov.in"],["Women Helpline","24x7 support for women in distress","Call 181","https://wcd.gov.in"],["Emergency","Police, fire, medical","Call 112","https://112.gov.in"]];
 $("#aidl").innerHTML=L.map(x=>`<div class="card"><b>${x[0]}</b><br>${x[1]}${x[2]?`<br><b>${x[2]}</b>`:""}<br><a href="${x[3]}" target="_blank" rel="noopener">${x[3].replace("https://","")}</a></div>`).join("")}
