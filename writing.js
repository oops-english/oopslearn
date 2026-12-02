/* Oops! IELTS Writing Lab */
(() => {
"use strict";
const API_URL = "https://oops-writing-ai.linhtranpham1703.workers.dev";
const $ = id => document.getElementById(id);
let task = "task1", timerId = null, seconds = 1200, started = false;
const storeKey = "oops-writing-draft-v1";
function words(s){return (s.trim().match(/\\S+/g)||[]).length;}
function updateWords(){const n=words($("essay").value);$("wordCount").textContent=n+" words";$("sideWords").textContent=n;$("targetWords").textContent=task==="task1"?"Recommended: at least 150 words":"Recommended: at least 250 words";}
function setTask(next){task=next;document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.task===task));$("taskTitle").textContent=task==="task1"?"Academic Writing Task 1":"Academic Writing Task 2";$("imageField").classList.toggle("hidden",task!=="task1");$("targetWords").textContent=task==="task1"?"Recommended: at least 150 words":"Recommended: at least 250 words";$("timeSelect").value=task==="task1"?"20":"40";resetTimer();$("prompt").value="";$("essay").value="";$("result").classList.add("hidden");updateWords();}
function resetTimer(){if(timerId)clearInterval(timerId);timerId=null;started=false;seconds=Number($("timeSelect").value)*60;renderTimer();$("timerBtn").textContent="Bắt đầu tính giờ";}
function renderTimer(){const m=String(Math.floor(seconds/60)).padStart(2,"0"),s=String(seconds%60).padStart(2,"0");$("timer").textContent=m+":"+s;}
function showStatus(message,error=false){$("status").textContent=message;$("status").classList.remove("hidden","error");if(error)$("status").classList.add("error");}
function fileAsBase64(file){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve({mimeType:file.type,data:String(r.result).split(",")[1]});r.onerror=reject;r.readAsDataURL(file);});}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderResult(data){
 const r=$("result"),criteria=data.criteria||[];
 r.innerHTML='<div class="scoretop"><div class="overall">'+escapeHtml(data.overall)+'</div><div><div class="eyebrow" style="color:#148778">AI ESTIMATED BAND</div><h2 style="margin:5px 0">Writing assessment</h2><p class="hint">'+escapeHtml(data.task_coverage||"")+'</p></div></div>'+
 '<div class="criteria">'+criteria.map(c=>'<div class="criterion"><strong>'+escapeHtml(c.band)+'</strong><span>'+escapeHtml(c.name)+'</span></div>').join("")+'</div>'+
 '<h3>Nhận xét theo tiêu chí</h3>'+criteria.map(c=>'<div class="correction"><b>'+escapeHtml(c.name)+' · Band '+escapeHtml(c.band)+'</b><p>'+escapeHtml(c.feedback)+'</p><ul>'+((c.evidence||[]).map(e=>'<li>'+escapeHtml(e)+'</li>').join(""))+'</ul></div>').join("")+
 '<h3>Điểm mạnh</h3><ul>'+((data.strengths||[]).map(x=>'<li>'+escapeHtml(x)+'</li>').join(""))+'</ul>'+
 '<h3>Ưu tiên cải thiện</h3><ol>'+((data.priorities||[]).map(x=>'<li>'+escapeHtml(x)+'</li>').join(""))+'</ol>'+
 '<h3>Chữa lỗi cụ thể</h3>'+((data.corrections||[]).length?(data.corrections||[]).map(c=>'<div class="correction"><del>'+escapeHtml(c.original)+'</del><br><ins>'+escapeHtml(c.corrected)+'</ins><p>'+escapeHtml(c.reason)+' · '+escapeHtml(c.category)+'</p></div>').join(""):'<p class="hint">AI không phát hiện lỗi câu cụ thể cần sửa trong bài này.</p>')+
 '<h3>Bản viết chỉnh sửa tham khảo</h3><div class="improved">'+escapeHtml(data.improved_version||"")+'</div>'+
 '<p class="hint" style="margin-top:15px">'+escapeHtml(data.disclaimer||"Điểm ước tính, không phải kết quả IELTS chính thức.")+'</p>';
 r.classList.remove("hidden");r.scrollIntoView({behavior:"smooth",block:"start"});
}
async function submit(){
 const prompt=$("prompt").value.trim(),essay=$("essay").value.trim();
 if(!prompt||!essay){showStatus("Hãy nhập đề bài và bài viết trước khi nộp.",true);return;}
 if(API_URL.includes("PASTE_CLOUDFLARE")){showStatus("Giao diện đã sẵn sàng nhưng backend AI chưa được triển khai. Cần gắn URL Cloudflare Worker sau khi cấu hình khóa AI an toàn.",true);return;}
 $("submitBtn").disabled=true;$("submitBtn").textContent="AI đang chấm bài…";showStatus("Đang gửi bài đến AI. Quá trình có thể mất một lúc.");
 try{
  const payload={task,prompt,essay};
  const f=$("chartImage").files[0];if(task==="task1"&&f)payload.image=await fileAsBase64(f);
  const response=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
  const data=await response.json();if(!response.ok)throw new Error(data.error||"Không thể chấm bài.");
  renderResult(data.result);showStatus("Đã chấm xong. Hãy xem kỹ nhận xét và tự đối chiếu với bài viết của mình.");
 }catch(e){showStatus(e.message||"Lỗi kết nối AI.",true);}
 finally{$("submitBtn").disabled=false;$("submitBtn").textContent="Nộp bài & chấm AI →";}
}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>setTask(b.dataset.task)));
$("essay").addEventListener("input",updateWords);
$("submitBtn").addEventListener("click",submit);
$("saveBtn").addEventListener("click",()=>{localStorage.setItem(storeKey,JSON.stringify({task,prompt:$("prompt").value,essay:$("essay").value}));showStatus("Đã lưu bản nháp trên trình duyệt này.");});
$("clearBtn").addEventListener("click",()=>{if(!confirm("Xóa nội dung đang viết?"))return;$("essay").value="";$("prompt").value="";$("result").classList.add("hidden");updateWords();});
$("timeSelect").addEventListener("change",resetTimer);
$("timerBtn").addEventListener("click",()=>{if(started){clearInterval(timerId);timerId=null;started=false;$("timerBtn").textContent="Tiếp tục";return;}if(seconds<=0)seconds=Number($("timeSelect").value)*60;if(Number($("timeSelect").value)===0){showStatus("Đã chọn chế độ không giới hạn thời gian.");return;}started=true;$("timerBtn").textContent="Tạm dừng";timerId=setInterval(()=>{seconds--;renderTimer();if(seconds<=0){clearInterval(timerId);timerId=null;started=false;$("timerBtn").textContent="Hết giờ";showStatus("Đã hết thời gian gợi ý. Bạn vẫn có thể nộp bài.");}},1000);});
try{const d=JSON.parse(localStorage.getItem(storeKey)||"null");if(d){setTask(d.task||"task1");$("prompt").value=d.prompt||"";$("essay").value=d.essay||"";updateWords();}}catch{}
updateWords();resetTimer();
})();