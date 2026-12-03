/* Oops! IELTS Reading VOL 9 computer-style practice layer.
   The original paper text and answer-key documents remain unchanged.
   Test 3 Q40 has no verified key in the supplied answer file and is excluded. */
(function(){
"use strict";
const match=location.pathname.match(/reading-vol9-test(\d+)\.html$/i);
const test=match?Number(match[1]):0;
const KEYS={"1":["false","not given","false","true","true","false","water","cyclones","farming","logging","animals","maps","book","vii","xi","v","iv","ii","ix","vi","a","c","civilisation","barter","silver","inflation","b","h","e","f","c","h","d","naringin","poisonous","genetic","supertasters","top","a","c"],"2":["father","music","secretary","steel","prices","banks","projects","true","true","false","not given","true","true","e","h","semantic equivalence","purpose","stylistic features","content","e","b","d","c","a","b","d","d|d wood|wood","c|c boats|boats","a|a poverty|poverty","b|b agriculture|agriculture","yes","not given","not given","no","yes","c","b","a","a","b"],"3":["true","not given","false","not given","true","false","true","camouflage","hands","birth","veins","heart","signals","iv","viii","ii","iii","i","v","b","c","d","a","sustainability","supervision","mayor","d","g","e","f","b","i","j","f","c","no","not given","yes","not given",null],"4":["need","ashes","cassava","ridges","houses","a","b","c","a","true","not given","false","c","e","d","f","b","a","f","b","c","b","a","words","brainswaves","signal","no","not given","not given","no","yes","not given","a","d","b","d","b","c","f","d"],"5":["false","true","not given","not given","false","true","surfaces","net","rubber","rules","equipment","shape","tournament","v","iii","ix","iv","i","viii","vii","philosophy","science","illness","students","c","d","a","f","e","d","d","a revolving disc","glass tubes","some 800km","frictional electricity","g","e","c","a","f"],"6":["true","false","not given","true","pith","terpenes","poisons","drug","unpleasant","geophagy","salt","detoxify","tablets","vii","iv","i","iii","ix","v","d","a","b","e","commuters","paintings","topics","ix","vii","i","vi","ix","iv","x","ii","c","b","a","ford","larin","color coding"],"7":["true","false","true","not given","true","typhoons","laver","kelp","fishermen","chemicals","markets","jobs","vehicles","e","a","g","b","c","a","d","a","c","gaulish","latin","british","irregular","a","d","a","b","b","c","b","a","d","no","yes","yes","not given","no"],"8":["not given","false","not given","true","false","false","true","computers","space","dentures","toothpaste","toothbrushes","mouthguards","vii","viii","iv","v","i","iii","a","d","c","b","attire","rates","recognition","no","not given","yes","yes","no","c","b","a","c","a","f","e","a","c"],"9":["true","true","false","true","false","not given","not given","flood","drainage","air","water","maintenance","weed","f","b","e","g","c","a","b","d","c","compounds","benefits","fats","fiber","no","not given","not given","yes","b","c","c","d","g","b","f","i","k","d"]};
if(!KEYS[test])return;
const key=KEYS[test];
const $=id=>document.getElementById(id);
const style=document.createElement("style");
style.textContent=`
main.reading-exam-active{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,360px);gap:16px;align-items:start}
main.reading-exam-active>.toolbar{grid-column:1/-1}
main.reading-exam-active>#paper{grid-column:1;grid-row:2;margin-top:0}
main.reading-exam-active>#readingExam{grid-column:2;grid-row:2;position:sticky;top:12px;max-height:calc(100vh - 24px);overflow:auto;margin-top:0}
#readingExam .exam-timer{font-size:34px;font-weight:900;font-variant-numeric:tabular-nums;letter-spacing:1px;color:#6558d3}
#readingExam .exam-head{display:flex;justify-content:space-between;gap:10px;align-items:center}
#readingExam .exam-head h2{margin:0}
#readingExam .exam-hint{font-size:13px;color:#68708b;margin:4px 0 14px}
#readingExam .exam-nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin:12px 0}
#readingExam .exam-nav button{padding:8px 2px;min-height:38px;border:1px solid #d8dbea;background:#f4f4fb;border-radius:8px;color:#20243b}
#readingExam .exam-nav button.answered{background:#d7f1e8;border-color:#48aa91}
#readingExam .exam-nav button.current{outline:3px solid #6558d3}
#readingExam .exam-answers{display:none!important} #readingExam .exam-question-block{padding:12px 0 16px;border-bottom:1px solid #e2e2e2;margin:0 0 10px} #readingExam .exam-question-stem{font:15px/1.55 Arial,sans-serif;color:#111;margin-bottom:8px} #readingExam .exam-question-line{font:15px/1.55 Arial,sans-serif;color:#222;margin:12px 0} #readingExam .exam-question-continuation{font:14px/1.5 Arial,sans-serif;margin:5px 0 8px;color:#222} #readingExam .exam-inline-answers{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px} #readingExam .exam-inline-answer{display:flex;align-items:center;gap:6px;font:14px Arial,sans-serif;color:#111;max-width:100%} #readingExam .exam-inline-answer input,#readingExam .exam-inline-answer select{width:auto;min-width:125px;max-width:220px;height:36px;border:1px solid #777;border-radius:4px;padding:5px 8px;background:#fff;color:#111;font:14px Arial,sans-serif}
#readingExam .exam-answer{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:750}
#readingExam .exam-answer input{min-width:0;width:100%;height:36px;border:1px solid #d5d9e8;border-radius:8px;padding:6px 8px;font:14px Arial,sans-serif}
#readingExam .exam-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
#readingExam .exam-actions button{flex:1}
#readingExam .exam-result{padding:12px;border-radius:12px;background:#f1f0ff;margin:12px 0}
#readingExam .exam-result strong{font-size:26px}
#readingExam .exam-review{display:grid;gap:6px;margin-top:10px}
#readingExam .exam-review div{padding:7px 9px;border-radius:8px;background:#f7f7fc;font-size:13px}
#readingExam .exam-review .ok{border-left:4px solid #36a786}
#readingExam .exam-review .bad{border-left:4px solid #d66b62}
#readingExam .exam-legend{font-size:12px;color:#68708b}
#readingExam .exam-warning{font-size:12px;color:#7b5a13;background:#fff7df;border-radius:9px;padding:9px;margin-top:10px}
@media(max-width:900px){main.reading-exam-active{grid-template-columns:1fr}main.reading-exam-active>#readingExam{grid-column:1;grid-row:2;position:relative;top:auto;max-height:none}main.reading-exam-active>#paper{grid-column:1;grid-row:3}}
`;

style.textContent+=`
#readingExam .exam-answer select{min-width:0;width:100%;height:39px;border:1px solid #888;border-radius:4px;padding:5px 8px;background:#fff;color:#111;font:15px Arial,sans-serif}
body.reading-exam-active #readingExam .exam-answer select{height:39px;border-radius:4px}
#readingExam .exam-answer input::placeholder{color:#777}
`;
document.head.append(style);
const examSkin=document.createElement("style");
examSkin.textContent=`
body.reading-exam-active{overflow:hidden!important;background:#f5f6f7!important;color:#111!important}
body.reading-exam-active>header{display:none!important}
body.reading-exam-active>header>a:first-child{display:none!important}
body.reading-exam-active>header h1{margin:0!important;font-size:18px!important;line-height:1.25!important;color:#111!important;text-align:left!important}
body.reading-exam-active>header p{margin:0!important;color:#222!important;font-size:14px!important;white-space:nowrap!important}
body.reading-exam-active main{position:fixed!important;top:68px!important;bottom:62px!important;left:0!important;right:0!important;width:100%!important;max-width:none!important;margin:0!important;padding:0 18px!important;display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;gap:0!important;overflow:hidden!important;background:#fff!important}
body.reading-exam-active main>.toolbar{display:none!important}
body.reading-exam-active main>#paper{grid-column:1!important;grid-row:1!important;margin:0!important;padding:22px 22px 34px!important;border:0!important;border-right:1px solid #aaa!important;border-radius:0!important;box-shadow:none!important;overflow:auto!important;max-height:none!important;background:#fff!important}
body.reading-exam-active main>#paper h2,body.reading-exam-active main>#paper>.note{display:none!important}
body.reading-exam-active main>#readingExam{grid-column:2!important;grid-row:1!important;position:relative!important;top:auto!important;max-height:none!important;height:100%!important;overflow:auto!important;margin:0!important;padding:20px 22px 34px!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:#fff!important}
body.reading-exam-active #readingExam .exam-head{position:sticky!important;top:-20px!important;z-index:3!important;padding:10px 0!important;background:#fff!important;border-bottom:1px solid #ddd!important}
body.reading-exam-active #readingExam .exam-head h2{font-size:19px!important;color:#111!important}
body.reading-exam-active #readingExam .exam-timer{font-size:22px!important;color:#111!important}
body.reading-exam-active #readingExam .exam-hint{color:#333!important}
body.reading-exam-active #readingExam .exam-nav{display:none!important}
body.reading-exam-active #readingExam .exam-legend{display:none!important}
body.reading-exam-active #readingExam .exam-question-content{margin:8px 0 20px!important;padding:0 0 16px!important;border-bottom:1px solid #ddd!important;white-space:pre-wrap!important;font:15px/1.55 Arial,sans-serif!important;color:#111!important}body.reading-exam-active #readingExam .exam-answers{grid-template-columns:1fr!important;gap:9px!important}
body.reading-exam-active #readingExam .exam-answer{display:grid!important;grid-template-columns:34px minmax(0,1fr)!important;align-items:center!important;gap:8px!important;font-size:14px!important;color:#111!important}
body.reading-exam-active #readingExam .exam-answer input{height:39px!important;border:1px solid #888!important;border-radius:4px!important;background:#fff!important;color:#111!important;font-size:15px!important}
body.reading-exam-active #readingExam .exam-actions{position:sticky!important;bottom:-34px!important;padding:12px 0!important;background:#fff!important;border-top:1px solid #ddd!important}
body.reading-exam-active #readingExam .exam-warning{display:none!important}
#readingExamTopbar{display:none}
#readingExamFooter{display:none}
body.reading-exam-active #readingExamTopbar{position:fixed!important;z-index:1100!important;top:0!important;left:0!important;right:0!important;height:68px!important;display:flex!important;align-items:center!important;justify-content:space-between!important;padding:0 22px!important;background:#fff!important;border-bottom:1px solid #ccc!important;color:#111!important;font:600 15px Arial,sans-serif!important}
#readingExamTopbar .exam-brand{font-size:17px!important;font-weight:800!important}
#readingExamTopbar .exam-clock{font-size:19px!important;font-weight:700!important;font-variant-numeric:tabular-nums!important}#readingExamTopbar #examStartNow{min-height:38px!important;padding:0 18px!important;border:0!important;border-radius:4px!important;background:#087f70!important;color:#fff!important;font-weight:700!important;cursor:pointer!important}
body.reading-exam-active #readingExamFooter{position:fixed!important;z-index:1100!important;left:0!important;right:0!important;bottom:0!important;height:62px!important;display:flex!important;align-items:center!important;gap:12px!important;padding:7px 18px!important;background:#f8f9fa!important;border-top:1px solid #d5d5d5!important;color:#111!important;overflow-x:auto!important}
#readingExamFooter .footer-label{font-weight:800!important;white-space:nowrap!important}
#readingExamFooter .footer-numbers{display:flex!important;align-items:center!important;gap:5px!important;flex:1!important;overflow-x:auto!important}
#readingExamFooter button{min-width:29px!important;height:32px!important;padding:0 7px!important;border:1px solid #aaa!important;border-radius:4px!important;background:#fff!important;color:#111!important;font:14px Arial,sans-serif!important}
#readingExamFooter button.answered{background:#d8eee5!important;border-color:#39876d!important}
#readingExamFooter button.current{outline:2px solid #2788b9!important;outline-offset:1px!important}
#readingExamFooter .finish-exam{min-width:42px!important;height:42px!important;font-size:20px!important;background:#111!important;color:#fff!important}
#readingExamDivider{display:none}
body.reading-exam-active #readingExamDivider{display:block!important;position:fixed!important;z-index:1050!important;top:68px!important;bottom:62px!important;left:50%!important;width:8px!important;transform:translateX(-50%)!important;cursor:col-resize!important;background:transparent!important}
body.reading-exam-active #readingExamDivider:after{content:"↔";position:absolute!important;top:50%!important;left:50%!important;transform:translate(-50%,-50%)!important;width:34px!important;height:34px!important;display:grid!important;place-items:center!important;border:1px solid #aaa!important;background:#fff!important;color:#111!important;font-size:18px!important}
@media(max-width:800px){body.reading-exam-active main{grid-template-columns:1fr!important;overflow:auto!important}body.reading-exam-active main>#paper{display:none!important}body.reading-exam-active main>#readingExam{grid-column:1!important}body.reading-exam-active #readingExamDivider{display:none!important}body.reading-exam-active>header p{display:none!important}}
`;

document.head.append(examSkin);
const examOverrides=document.createElement("style");
examOverrides.textContent=`
body:has(#paper).reading-exam-active{overflow:hidden!important;background:#fff!important}
body:has(#paper).reading-exam-active>header{display:none!important}
body:has(#paper).reading-exam-active main{position:fixed!important;inset:68px 0 62px!important;width:100%!important;max-width:none!important;margin:0!important;padding:0 18px!important;display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;gap:0!important;overflow:hidden!important;background:#fff!important}
body:has(#paper).reading-exam-active main>.toolbar{display:none!important}
body:has(#paper).reading-exam-active main>#paper{display:block!important;grid-column:1!important;grid-row:1!important;width:auto!important;max-width:none!important;height:100%!important;max-height:none!important;overflow:auto!important;margin:0!important;padding:22px 24px 34px!important;border:0!important;border-right:1px solid #aaa!important;border-radius:0!important;box-shadow:none!important;background:#fff!important}
body:has(#paper).reading-exam-active main>#paper h2,body:has(#paper).reading-exam-active main>#paper>.note{display:none!important}
body:has(#paper).reading-exam-active main>#paper .source{max-width:none!important;font:16px/1.55 Arial,sans-serif!important;color:#111!important}
body:has(#paper).reading-exam-active main>#readingExam{display:block!important;grid-column:2!important;grid-row:1!important;position:relative!important;top:auto!important;width:auto!important;max-width:none!important;height:100%!important;max-height:none!important;overflow:auto!important;margin:0!important;padding:18px 24px 34px!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:#fff!important}
body:has(#paper).reading-exam-active #readingExamTopbar{display:flex!important}
body:has(#paper).reading-exam-active #readingExamFooter{display:flex!important}
body:has(#paper).reading-exam-active #readingExamDivider{display:block!important}
body:has(#paper).reading-exam-active .oops-a11y-mode-toggle{z-index:1200!important}
@media(max-width:800px){body:has(#paper).reading-exam-active main{grid-template-columns:1fr!important;overflow:auto!important}body:has(#paper).reading-exam-active main>#paper{display:none!important}body:has(#paper).reading-exam-active main>#readingExam{grid-column:1!important}body:has(#paper).reading-exam-active #readingExamDivider{display:none!important}}
`;
document.head.append(examOverrides);

const examTopbar=document.createElement("div");examTopbar.id="readingExamTopbar";examTopbar.innerHTML='<span class="exam-brand">Oops! IELTS · Reading · VOL 9 · Test '+test+'</span><span id="readingTopClock" class="exam-clock">60:00</span><button id="examStartNow" type="button">Start test</button>';
document.body.append(examTopbar);
const examFooter=document.createElement("div");examFooter.id="readingExamFooter";examFooter.innerHTML='<span class="footer-label">Part 1</span><div class="footer-numbers" id="readingFooterNumbers"></div><button class="finish-exam" id="readingFooterFinish" aria-label="Submit test">✓</button>';
document.body.append(examFooter);
const examDivider=document.createElement("div");examDivider.id="readingExamDivider";examDivider.setAttribute("role","separator");examDivider.setAttribute("aria-label","Resize reading and question panels");document.body.append(examDivider);
let examSplit=50,dragSplit=false;
examDivider.addEventListener("pointerdown",e=>{dragSplit=true;examDivider.setPointerCapture(e.pointerId);});
examDivider.addEventListener("pointermove",e=>{if(!dragSplit)return;examSplit=Math.max(32,Math.min(68,e.clientX/window.innerWidth*100));document.querySelector("body.reading-exam-active main").style.gridTemplateColumns=examSplit+"% "+(100-examSplit)+"%";examDivider.style.left=examSplit+"%";});
examDivider.addEventListener("pointerup",()=>dragSplit=false);
examDivider.addEventListener("pointercancel",()=>dragSplit=false);

const toolbar=document.querySelector(".toolbar");
const startBtn=document.createElement("button");
startBtn.id="startReadingExam";startBtn.textContent="Start timed practice · 60:00";
toolbar.insertBefore(startBtn,$("showKey"));
const exam=document.createElement("section");
exam.className="panel hidden";exam.id="readingExam";
exam.innerHTML=`
 <div class="exam-head"><h2>Reading answer sheet</h2><span class="exam-timer" id="readingTimer" aria-label="Time remaining" aria-live="off">60:00</span></div>
 <p class="exam-hint">IELTS Academic Reading · 60 minutes · 40 questions</p>
 <div class="exam-nav" id="readingNav"></div>
 <p class="exam-legend">Green = answered · Purple outline = selected</p>
 <div class="exam-answers" id="readingAnswers"></div>
 <div class="exam-actions"><button id="readingSubmit" class="active">Submit test</button><button id="readingExit">Exit exam</button></div>
 <div class="exam-warning">During timed practice, the answer key is hidden. Test 3 Question 40 has no verified answer in the supplied key and will not be scored.</div>
 <div id="readingResult" class="hidden"></div>
`;
const paper=$("paper");
paper.insertAdjacentElement("afterend",exam);
const originalSource=paper.querySelector(".source");
let examContentPrepared=false,questionPane=null,questionLines=[];
function prepareExamContent(){
 if(examContentPrepared||!originalSource)return;
 const lines=originalSource.textContent.split("\n"),passage=[],questions=[];
 let inQuestions=false;
 lines.forEach(line=>{
  if(/^PASSAGE\s+\d+/i.test(line.trim()))inQuestions=false;
  if(/^Questions?\s+\d+/i.test(line.trim()))inQuestions=true;
  (inQuestions?questions:passage).push(line);
 });
 originalSource.textContent=passage.join("\n").trim();
 questionLines=questions.join("\n").trim().split("\n");
 questionPane=document.createElement("div");
 questionPane.className="exam-question-content";
 $("readingAnswers").before(questionPane);
 examContentPrepared=true;
}
let remaining=3600,clock=null,submitted=false,current=1,answers={};
const draftKey="oopsIELTSReadingDraftV1:"+test;
function saveDraft(){
 try{localStorage.setItem(draftKey,JSON.stringify({answers,remaining,savedAt:Date.now()}));}catch(e){}
}
function restoreDraft(){
 try{
  const raw=localStorage.getItem(draftKey);if(!raw)return false;
  const draft=JSON.parse(raw);
  if(!draft||typeof draft!=="object"||!draft.answers||typeof draft.answers!=="object")return false;
  answers=draft.answers;
  remaining=Math.max(1,Math.min(3600,Number(draft.remaining)||3600));
  return true;
 }catch(e){return false;}
}
function clearDraft(){try{localStorage.removeItem(draftKey);}catch(e){}}
function makeAnswerControl(n){
 const expected=key[n-1]===null||key[n-1]===undefined?"":String(key[n-1]).toLowerCase();
 let input;
 const setOptions=values=>{input=document.createElement("select");input.append(new Option("Choose…",""));values.forEach(v=>input.append(new Option(v,v)));};
 if(["true","false","not given"].includes(expected))setOptions(["TRUE","FALSE","NOT GIVEN"]);
 else if(/^(i|ii|iii|iv|v|vi|vii|viii|ix|x|xi)$/.test(expected))setOptions(["i","ii","iii","iv","v","vi","vii","viii","ix","x","xi"]);
 else if(/^[a-j]$/.test(expected))setOptions(["A","B","C","D","E","F","G","H","I","J"]);
 else if(["yes","no"].includes(expected))setOptions(["YES","NO","NOT GIVEN"]);
 else{input=document.createElement("input");input.type="text";input.autocomplete="off";input.placeholder="Type your answer";}
 input.id="reading-answer-"+n;input.value=answers[n]||"";input.setAttribute("aria-label","Answer for question "+n);
 input.addEventListener("focus",()=>{current=n;const nav=$("readingNav");nav.querySelectorAll("button").forEach((x,i)=>x.classList.toggle("current",i===n-1));$("readingFooterNumbers").querySelectorAll("button").forEach((x,i)=>x.classList.toggle("current",i===n-1));});
 const saveAnswer=()=>{answers[n]=input.value;const answered=!!String(input.value).trim();const fb=$("readingFooterNumbers").children[n-1];if(fb)fb.classList.toggle("answered",answered);const nb=$("readingNav").children[n-1];if(nb){nb.classList.toggle("answered",answered);nb.setAttribute("aria-label","Question "+n+(answered?" — answered":" — not answered"));}saveDraft();};
 input.addEventListener("input",saveAnswer);input.addEventListener("change",saveAnswer);
 return input;
}
function renderQuestionPane(){
 if(!questionPane)return;
 questionPane.innerHTML="";
 let currentBlock=null;
 const addText=(txt)=>{if(!txt.trim())return;const p=document.createElement("p");p.className="exam-question-line";p.textContent=txt;questionPane.append(p);};
 questionLines.forEach(raw=>{
  const line=raw.trim();
  if(!line)return;
  const paired=line.match(/^(\d{1,2})\s*[-–]\s*(\d{1,2})\s+(.+)$/);
  const numbered=line.match(/^(\d{1,2})[.)]?\s+(.+)$/);
  if(paired){
   const nums=[Number(paired[1]),Number(paired[2])],block=document.createElement("div");block.className="exam-question-block";
   const stem=document.createElement("div");stem.className="exam-question-stem";stem.textContent=nums[0]+"–"+nums[1]+" "+paired[3];block.append(stem);
   const slots=document.createElement("div");slots.className="exam-inline-answers";
   nums.forEach(n=>{const slot=document.createElement("label");slot.className="exam-inline-answer";slot.append(document.createTextNode(n+". "),makeAnswerControl(n));slots.append(slot);});
   block.append(slots);questionPane.append(block);currentBlock=block;return;
  }
  if(numbered && Number(numbered[1])>=1 && Number(numbered[1])<=40){
   const n=Number(numbered[1]),block=document.createElement("div");block.className="exam-question-block";block.dataset.question=n;
   const stem=document.createElement("div");stem.className="exam-question-stem";stem.textContent=n+" "+numbered[2];block.append(stem);
   const slot=document.createElement("label");slot.className="exam-inline-answer";slot.append(document.createTextNode("Answer "+n+": "),makeAnswerControl(n));block.append(slot);
   questionPane.append(block);currentBlock=block;return;
  }
  if(currentBlock && !/^Questions?\s+\d+/i.test(line)){
   const continuation=document.createElement("div");continuation.className="exam-question-continuation";continuation.textContent=line;currentBlock.insertBefore(continuation,currentBlock.lastElementChild);
  }else{addText(line);currentBlock=null;}
 });
}
function draw(){
 const nav=$("readingNav");nav.innerHTML="";
 for(let n=1;n<=40;n++){
  const b=document.createElement("button");b.type="button";b.textContent=n;b.setAttribute("aria-label","Question "+n+(answers[n]?" — answered":" — not answered"));
  if(answers[n])b.classList.add("answered");if(n===current)b.classList.add("current");
  b.addEventListener("click",()=>{current=n;nav.querySelectorAll("button").forEach((x,i)=>x.classList.toggle("current",i===n-1));$("readingFooterNumbers").querySelectorAll("button").forEach((x,i)=>x.classList.toggle("current",i===n-1));const input=$("reading-answer-"+n);if(input)input.focus();});
  nav.append(b);
 }
 renderQuestionPane();
}
function timer(){const m=String(Math.floor(remaining/60)).padStart(2,"0"),s=String(remaining%60).padStart(2,"0");$("readingTimer").textContent=m+":"+s;const topClock=$("readingTopClock");if(topClock)topClock.textContent=m+":"+s+" remaining";if(remaining<=300)$("readingTimer").style.color="#c43c35";}
function norm(v){return String(v||"").toLowerCase().trim().replace(/[’']/g,"").replace(/\s+/g," ").replace(/[.,;:]/g,"");}
function band(score){
 const table=[[39,9],[37,8.5],[35,8],[33,7.5],[30,7],[27,6.5],[23,6],[19,5.5],[15,5],[13,4.5],[10,4],[8,3.5],[6,3],[4,2.5],[2,2],[1,1]];
 const hit=table.find(x=>score>=x[0]);return hit?hit[1]:0;
}
function finish(auto=false){
 if(submitted)return;submitted=true;clearInterval(clock);clearDraft();
 let score=0,marked=0;const review=[];
 for(let n=1;n<=40;n++){
  const expected=key[n-1],actual=norm(answers[n]||"");
  if(expected===null||expected===undefined){review.push({n,actual,expected:null,status:"unscored"});continue;}
  marked++;const accepted=String(expected).split("|").map(norm);const ok=accepted.includes(actual);
  if(ok)score++;review.push({n,actual,expected,ok,status:ok?"ok":"bad"});
 }
 const estimate=band(score);
 const result=$("readingResult");result.classList.remove("hidden");result.setAttribute("role","status");result.setAttribute("aria-live","polite");result.setAttribute("aria-atomic","true");
 result.innerHTML="";
 const heading=document.createElement("h3");heading.textContent=auto?"Time is up · Test submitted":"Test submitted";
 const scoreLine=document.createElement("p");scoreLine.innerHTML="<strong>"+score+" / "+marked+"</strong> correct · Estimated Academic band: "+estimate.toFixed(1);
 const note=document.createElement("p");note.className="exam-hint";note.textContent="Band conversion is approximate. It is not an official IELTS result.";
 const list=document.createElement("div");list.className="exam-review";
 review.forEach(item=>{const row=document.createElement("div");row.className=item.status==="ok"?"ok":item.status==="bad"?"bad":"";row.textContent="Q"+item.n+": "+(item.actual||"No answer")+" · "+(item.expected===null?"Not scored (key unavailable)":item.ok?"Correct":"Key: "+item.expected.replace(/\|/g," / "));list.append(row);});
 result.append(heading,scoreLine,note,list);heading.tabIndex=-1;heading.focus();
 $("readingSubmit").disabled=true;$("readingSubmit").textContent="Submitted";
 $("showKey").classList.remove("hidden");$("showKey").disabled=false;
}
function begin(forceNew=false){
 if(clock)clearInterval(clock);prepareExamContent();submitted=false;current=1;answers={};remaining=3600;if(forceNew)clearDraft();else restoreDraft();timer();draw();
 document.body.classList.add("reading-exam-active");document.querySelector("main").classList.add("reading-exam-active");
 $("readingExam").classList.remove("hidden");$("key").classList.add("hidden");$("readingExamTopbar").style.display="flex";$("readingExamFooter").style.display="flex";$("readingFooterNumbers").innerHTML="";for(let n=1;n<=40;n++){const fb=document.createElement("button");fb.type="button";fb.textContent=n;fb.addEventListener("click",()=>{current=n;const inp=$("reading-answer-"+n);if(inp)inp.focus();$("readingFooterNumbers").querySelectorAll("button").forEach((x,i)=>x.classList.toggle("current",i===n-1));});$("readingFooterNumbers").append(fb);}
 $("showKey").classList.add("hidden");$("showPaper").classList.add("active");$("showKey").classList.remove("active");$("examStartNow").textContent="Restart test";
 startBtn.classList.add("active");startBtn.textContent="Restart timed practice";
 clock=setInterval(()=>{if(submitted)return;remaining--;timer();if(remaining<=0)finish(true);else saveDraft();},1000);
}
function startOrRestart(){if(!submitted&&clock){if(confirm("Restart this test? Your current answers will be cleared."))begin(true);}else begin();}
startBtn.addEventListener("click",startOrRestart);$("examStartNow").addEventListener("click",startOrRestart);
$("readingFooterFinish").addEventListener("click",()=>$("readingSubmit").click());
$("readingSubmit").addEventListener("click",()=>{const blank=40-Object.values(answers).filter(v=>String(v).trim()).length;if(confirm("Submit your Reading test now? "+blank+" questions are blank."))finish(false);});
$("readingExit").addEventListener("click",()=>{if(!submitted&&!confirm("Exit timed practice? Your answers will be lost."))return;clearInterval(clock);clock=null;document.querySelector("main").classList.remove("reading-exam-active");document.body.classList.remove("reading-exam-active");exam.classList.add("hidden");$("readingExamTopbar").style.display="none";$("readingExamFooter").style.display="none";startBtn.classList.remove("active");startBtn.textContent="Start timed practice · 60:00";$("showKey").classList.remove("hidden");});

/* Open directly in the computer-based Reading layout; timer starts only on user action. */
prepareExamContent();
draw();
document.body.classList.add("reading-exam-active");
document.querySelector("main").classList.add("reading-exam-active");
exam.classList.remove("hidden");
$("key").classList.add("hidden");
$("readingExamTopbar").style.display="flex";
$("readingExamFooter").style.display="flex";
timer();
for(let n=1;n<=40;n++){
 const fb=document.createElement("button");fb.type="button";fb.textContent=n;
 fb.addEventListener("click",()=>{current=n;const inp=$("reading-answer-"+n);if(inp)inp.focus();$("readingFooterNumbers").querySelectorAll("button").forEach((x,i)=>x.classList.toggle("current",i===n-1));});
 $("readingFooterNumbers").append(fb);
}
$("showKey").classList.add("hidden");

})();
