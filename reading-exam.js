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
#readingExam .exam-answers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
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
document.head.append(style);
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
let remaining=3600,clock=null,submitted=false,current=1,answers={};
function draw(){
 const nav=$("readingNav"),box=$("readingAnswers");
 nav.innerHTML="";box.innerHTML="";
 for(let n=1;n<=40;n++){
  const b=document.createElement("button");b.type="button";b.textContent=n;b.setAttribute("aria-label","Question "+n+(answers[n]?" — answered":" — not answered"));
  if(answers[n])b.classList.add("answered");if(n===current)b.classList.add("current");
  b.addEventListener("click",()=>{current=n;draw();const input=$("reading-answer-"+n);if(input)input.focus();});
  nav.append(b);
  const label=document.createElement("label");label.className="exam-answer";label.textContent=n+".";
  const input=document.createElement("input");input.id="reading-answer-"+n;input.type="text";input.autocomplete="off";input.value=answers[n]||"";input.setAttribute("aria-label","Answer for question "+n);
  input.addEventListener("focus",()=>{current=n;nav.querySelectorAll("button").forEach((x,i)=>x.classList.toggle("current",i===n-1));});
  input.addEventListener("input",()=>{answers[n]=input.value;nav.children[n-1].classList.toggle("answered",!!input.value.trim());nav.children[n-1].setAttribute("aria-label","Question "+n+(input.value.trim()?" — answered":" — not answered"));});
  label.append(input);box.append(label);
 }
}
function timer(){const m=String(Math.floor(remaining/60)).padStart(2,"0"),s=String(remaining%60).padStart(2,"0");$("readingTimer").textContent=m+":"+s;if(remaining<=300)$("readingTimer").style.color="#c43c35";}
function norm(v){return String(v||"").toLowerCase().trim().replace(/[’']/g,"").replace(/\s+/g," ").replace(/[.,;:]/g,"");}
function band(score){
 const table=[[39,9],[37,8.5],[35,8],[33,7.5],[30,7],[27,6.5],[23,6],[19,5.5],[15,5],[13,4.5],[10,4],[8,3.5],[6,3],[4,2.5],[2,2],[1,1]];
 const hit=table.find(x=>score>=x[0]);return hit?hit[1]:0;
}
function finish(auto=false){
 if(submitted)return;submitted=true;clearInterval(clock);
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
 review.forEach(item=>{const row=document.createElement("div");row.className=item.status==="ok"?"ok":item.status==="bad"?"bad":"";row.textContent="Q"+item.n+": "+(item.actual||"No answer")+" · "+(item.expected===null?"Not scored (key unavailable)":item.ok?"Correct":"Key: "+item.expected.replace(/|/g," / "));list.append(row);});
 result.append(heading,scoreLine,note,list);heading.tabIndex=-1;heading.focus();
 $("readingSubmit").disabled=true;$("readingSubmit").textContent="Submitted";
 $("showKey").classList.remove("hidden");$("showKey").disabled=false;
}
function begin(){
 if(clock)clearInterval(clock);remaining=3600;submitted=false;current=1;answers={};timer();draw();
 document.body.classList.add("reading-exam-active");document.querySelector("main").classList.add("reading-exam-active");
 $("readingExam").classList.remove("hidden");$("key").classList.add("hidden");
 $("showKey").classList.add("hidden");$("showPaper").classList.add("active");$("showKey").classList.remove("active");
 startBtn.classList.add("active");startBtn.textContent="Restart timed practice";
 clock=setInterval(()=>{if(submitted)return;remaining--;timer();if(remaining<=0)finish(true);},1000);
}
startBtn.addEventListener("click",()=>{if(!submitted&&clock){if(confirm("Restart this test? Your current answers will be cleared."))begin();}else begin();});
$("readingSubmit").addEventListener("click",()=>{const blank=40-Object.values(answers).filter(v=>String(v).trim()).length;if(confirm("Submit your Reading test now? "+blank+" questions are blank."))finish(false);});
$("readingExit").addEventListener("click",()=>{if(!submitted&&!confirm("Exit timed practice? Your answers will be lost."))return;clearInterval(clock);clock=null;document.querySelector("main").classList.remove("reading-exam-active");document.body.classList.remove("reading-exam-active");exam.classList.add("hidden");startBtn.classList.remove("active");startBtn.textContent="Start timed practice · 60:00";$("showKey").classList.remove("hidden");});
})();
