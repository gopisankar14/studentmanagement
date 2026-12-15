const STORAGE_KEY = "student-management-records-v1";
const sampleStudents = [
  {id:1,name:"Arun Kumar",roll:"CSE101",department:"CSE",mark:86},
  {id:2,name:"Priya S",roll:"CSE102",department:"CSE",mark:92},
  {id:3,name:"Karthik R",roll:"ECE201",department:"ECE",mark:74}
];
let students = loadStudents();
const form = document.querySelector("#student-form");
const $ = selector => document.querySelector(selector);
function loadStudents(){try{const saved=localStorage.getItem(STORAGE_KEY);return saved?JSON.parse(saved):sampleStudents.map(s=>({...s}));}catch{return sampleStudents.map(s=>({...s}));}}
function persist(){localStorage.setItem(STORAGE_KEY,JSON.stringify(students));}
function grade(mark){if(mark>=90)return "A+";if(mark>=80)return "A";if(mark>=70)return "B";if(mark>=60)return "C";if(mark>=50)return "D";return "Needs support";}
function render(){
  const query=$("#search").value.trim().toLowerCase();
  const filtered=students.filter(s=>[s.name,s.roll,s.department].some(value=>value.toLowerCase().includes(query)));
  $("#total-count").textContent=students.length;
  $("#average-mark").textContent=students.length?(students.reduce((sum,s)=>sum+s.mark,0)/students.length).toFixed(1)+"%":"—";
  const top=students.length?students.reduce((best,s)=>s.mark>best.mark?s:best):null;
  $("#top-student").textContent=top?top.name:"—";
  $("#student-rows").innerHTML=filtered.length?filtered.map(s=>`<tr><td>${escapeHTML(s.name)}</td><td>${escapeHTML(s.roll)}</td><td>${escapeHTML(s.department)}</td><td>${s.mark}</td><td><span class="grade">${grade(s.mark)}</span></td><td><button class="action" data-edit="${s.id}">Edit</button><button class="action delete" data-delete="${s.id}">Delete</button></td></tr>`).join(""):`<tr><td colspan="6" class="empty">No students found.</td></tr>`;
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));}
function showToast(message){const toast=$("#toast");toast.textContent=message;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),2000);}
function resetForm(){form.reset();$("#student-id").value="";$("#form-heading").textContent="Add a student";$("#save-button").textContent="Add student";$("#cancel-edit").hidden=true;}
form.addEventListener("submit",event=>{
  event.preventDefault();
  const id=$("#student-id").value;
  const record={id:id?Number(id):Date.now(),name:$("#name").value.trim(),roll:$("#roll").value.trim().toUpperCase(),department:$("#department").value,mark:Number($("#mark").value)};
  if(!record.name||!record.roll||!record.department||!Number.isFinite(record.mark)||record.mark<0||record.mark>100){showToast("Please enter valid student details.");return;}
  if(students.some(s=>s.roll.toLowerCase()===record.roll.toLowerCase()&&s.id!==record.id)){showToast("That roll number already exists.");return;}
  if(id){students=students.map(s=>s.id===record.id?record:s);showToast("Student record updated.");}else{students.push(record);showToast("Student added successfully.");}
  persist();render();resetForm();
});
$("#student-rows").addEventListener("click",event=>{
  const edit=event.target.closest("[data-edit]");const del=event.target.closest("[data-delete]");
  if(edit){const s=students.find(item=>item.id===Number(edit.dataset.edit));if(!s)return;$("#student-id").value=s.id;$("#name").value=s.name;$("#roll").value=s.roll;$("#department").value=s.department;$("#mark").value=s.mark;$("#form-heading").textContent="Edit student";$("#save-button").textContent="Save changes";$("#cancel-edit").hidden=false;window.scrollTo({top:0,behavior:"smooth"});}
  if(del){const s=students.find(item=>item.id===Number(del.dataset.delete));if(s&&confirm(`Delete ${s.name}'s record?`)){students=students.filter(item=>item.id!==s.id);persist();render();if($("#student-id").value===String(s.id))resetForm();showToast("Student record deleted.");}}
});
$("#cancel-edit").addEventListener("click",resetForm);
$("#search").addEventListener("input",render);
$("#reset-demo").addEventListener("click",()=>{if(confirm("Replace current records with the three sample students?")){students=sampleStudents.map(s=>({...s}));persist();render();resetForm();showToast("Sample data restored.");}});
render();