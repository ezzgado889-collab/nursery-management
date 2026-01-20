// المستخدمين
let users = JSON.parse(localStorage.getItem("users")) || [];
let currentUser = localStorage.getItem("currentUser");

// بيانات الأطفال
let children = JSON.parse(localStorage.getItem("children")) || [];
let archive = JSON.parse(localStorage.getItem("archive")) || [];

// المصروفات
let salaries = JSON.parse(localStorage.getItem("salaries")) || [];
let otherExpenses = JSON.parse(localStorage.getItem("otherExpenses")) || [];

// طلب إذن الإشعارات
if(Notification.permission !== "granted"){ Notification.requestPermission(); }

// التنقل بين الصفحات
function showSection(id){
document.querySelectorAll("section").forEach(s=>s.classList.remove("active"));
document.getElementById(id).classList.add("active");
}

// تخاطب
function toggleSpeech(){ speechPrice.disabled = !speech.checked; speechPrice.required = speech.checked; }

// تسجيل مستخدم جديد
function register(){
if(!regEmail.value || !regPassword.value){ alert("ادخل كل البيانات"); return; }
users.push({email:regEmail.value,password:regPassword.value});
localStorage.setItem("users",JSON.stringify(users));
alert("تم إنشاء الحساب"); showSection("login");
}

// تسجيل دخول
function login(){
if(!email.value || !password.value){ alert("ادخل البيانات"); return; }
localStorage.setItem("currentUser",email.value); showSection("home"); checkNotifications();
}

// تسجيل خروج
function logout(){ localStorage.removeItem("currentUser"); showSection("login"); }

// حفظ بيانات الطفل
function saveChildData(){
if(!childName.value || !parentName.value || !age.value || !phone.value || !subscription.value || !subscriptionDate.value){ alert("كل البيانات إجبارية"); return; }
if(speech.checked && !speechPrice.value){ alert("سعر التخاطب إجباري"); return; }

let images=[], files=docs.files, loaded=0;
if(files.length===0) finalizeChild([]);
for(let f of files){
let r=new FileReader();
r.onload=e=>{ images.push(e.target.result); loaded++; if(loaded===files.length) finalizeChild(images); };
r.readAsDataURL(f);
}
}

function finalizeChild(images){
children.push({
name:childName.value, parent:parentName.value, age:age.value, phone:phone.value,
subscription:subscription.value, date:subscriptionDate.value, speech:speech.checked,
speechPrice:speechPrice.value, images:images
});
localStorage.setItem("children",JSON.stringify(children));
renderChildren(); showSection("children");
}

// عرض الأطفال
function renderChildren(){
childrenList.innerHTML="";
children.forEach((c,i)=>{
childrenList.innerHTML+=`
<div>
<b>${c.name}</b>
<button onclick="viewChild(${i},false)">👁 معاينة</button>
<button onclick="editChild(${i})">✏ تعديل</button>
<button onclick="deleteChild(${i})">🗑 مسح</button>
<button onclick="sendWhatsAppReminder(${i})">📩 تذكير</button>
<button onclick="archiveChild(${i})">📦 أرشيف</button>
</div>`;
});
}

// أرشيف
function renderArchive(){
archiveList.innerHTML="";
archive.forEach((c,i)=>{
archiveList.innerHTML+=`
<div>
<b>${c.name}</b>
<button onclick="viewChild(${i},true)">👁 معاينة</button>
</div>`;
});
}

// عرض بيانات الطفل
function viewChild(i,isArchive){
let c = isArchive ? archive[i] : children[i];
detailsContent.innerHTML=`
<p>الاسم: ${c.name}</p>
<p>ولي الأمر: ${c.parent}</p>
<p>الهاتف: ${c.phone}</p>
<p>الاشتراك: ${c.subscription}</p>
<p>تاريخ الاشتراك: ${c.date}</p>
<p>تخاطب: ${c.speech?"نعم":"لا"}</p>
${c.speech?`<p>سعر التخاطب: ${c.speechPrice}</p>`:""}
${c.images.map(img=>`<img src="${img}">`).join("")}
${isArchive?`<button onclick="restoreChild(${i})">🔄 إرجاع للبيانات</button>`:""}
`;
showSection("childDetails");
}

// تعديل الطفل
function editChild(i){
let c=children[i];
childName.value=c.name; parentName.value=c.parent; age.value=c.age; phone.value=c.phone;
subscription.value=c.subscription; subscriptionDate.value=c.date;
speech.checked=c.speech; toggleSpeech();
speechPrice.value=c.speechPrice; docs.value='';
children.splice(i,1);
localStorage.setItem("children",JSON.stringify(children));
renderChildren();
}

// حذف الطفل
function deleteChild(i){ if(confirm("هل تريد حذف هذا الطفل؟")){ children.splice(i,1); localStorage.setItem("children",JSON.stringify(children)); renderChildren(); } }

// أرشفة الطفل
function archiveChild(i){
archive.push(children[i]);
children.splice(i,1);
localStorage.setItem("children",JSON.stringify(children));
localStorage.setItem("archive",JSON.stringify(archive));
renderChildren(); renderArchive();
}

// استعادة الطفل من الأرشيف
function restoreChild(i){
children.push(archive[i]);
archive.splice(i,1);
localStorage.setItem("children",JSON.stringify(children));
localStorage.setItem("archive",JSON.stringify(archive));
renderChildren(); renderArchive(); showSection("children");
}

// إشعارات الاشتراك
function checkNotifications(){
let today=new Date().toISOString().split("T")[0];
children.forEach(c=>{ if(c.date===today){ new Notification("موعد اشتراك", {body:`موعد اشتراك الطفل ${c.name}`}); } });
}

// واتساب
function sendWhatsAppReminder(index){
const message="السلام عليكم\nبنفكر حضرتك بميعاد الاشتراك اليوم";
let child=children[index]; if(!child.phone) return alert("رقم ولي الأمر غير موجود");
let phoneNumber=child.phone; if(phoneNumber.startsWith("0")) phoneNumber="20"+phoneNumber.slice(1);
window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`,'_blank');
}

// المصروفات
function addSalary(){ if(!staffName.value||!salary.value){alert("ادخل اسم الميس والراتب");return;} let existing=salaries.find(s=>s.name===staffName.value); if(existing){existing.salary=Number(salary.value);}else{salaries.push({name:staffName.value,salary:Number(salary.value)});} localStorage.setItem("salaries",JSON.stringify(salaries)); renderSalaries(); staffName.value=salary.value=''; }
function renderSalaries(){ salariesList.innerHTML=""; salaries.forEach((s,i)=>{ salariesList.innerHTML+=`<div>${s.name} - ${s.salary} جنيه <button onclick="editSalary(${i})">✏</button> <button onclick="deleteSalary(${i})">🗑</button></div>`; }); }
function editSalary(i){ staffName.value=salaries[i].name; salary.value=salaries[i].salary; }
function deleteSalary(i){ if(confirm("هل تريد حذف هذا الراتب؟")){ salaries.splice(i,1); localStorage.setItem("salaries",JSON.stringify(salaries)); renderSalaries(); } }

function addExpense(){ if(!expenseName.value||!expenseAmount.value){alert("ادخل اسم المصروف والمبلغ");return;} let existing=otherExpenses.find(e=>e.name===expenseName.value); if(existing){existing.amount=Number(expenseAmount.value);}else{otherExpenses.push({name:expenseName.value,amount:Number(expenseAmount.value)});} localStorage.setItem("otherExpenses",JSON.stringify(otherExpenses)); renderExpenses(); expenseName.value=expenseAmount.value=''; }
function renderExpenses(){ expensesList.innerHTML=""; otherExpenses.forEach((e,i)=>{ expensesList.innerHTML+=`<div>${e.name} - ${e.amount} جنيه <button onclick="editExpense(${i})">✏</button> <button onclick="deleteExpense(${i})">🗑</button></div>`; }); }
function editExpense(i){ expenseName.value=otherExpenses[i].name; expenseAmount.value=otherExpenses[i].amount; }
function deleteExpense(i){ if(confirm("هل تريد حذف هذا المصروف؟")){ otherExpenses.splice(i,1); localStorage.setItem("otherExpenses",JSON.stringify(otherExpenses)); renderExpenses(); } }

function calculateFinance(){ let totalSalaries=salaries.reduce((sum,s)=>sum+(s.salary||0),0); let totalOther=otherExpenses.reduce((sum,e)=>sum+(e.amount||0),0); financeReport.innerText=`إجمالي رواتب المعلمات: ${totalSalaries} جنيه  إجمالي المصروفات الأخرى: ${totalOther} جنيه  إجمالي المصروفات: ${totalSalaries+totalOther} جنيه`; }

// التقرير
function generateReport(){
let today=new Date().toISOString().split("T")[0];
let totalChildren=children.length;
let totalArchive=archive.length;
let totalDueToday=children.filter(c=>c.date===today).length;
let totalTeachers=salaries.length;
let totalExpenses=salaries.reduce((a,b)=>a+(b.salary||0),0)+otherExpenses.reduce((a,b)=>a+(b.amount||0),0);
let totalIncome=children.reduce((a,c)=>a+Number(c.subscription)+(c.speech?Number(c.speechPrice):0),0);
let netProfit=totalIncome-totalExpenses;
reportContent.innerHTML=`عدد الأطفال الحاليين: ${totalChildren} <br>عدد الأطفال في الأرشيف: ${totalArchive} <br>عدد الأطفال ميعاد اشتراكهم اليوم: ${totalDueToday} <br>عدد المعلمات: ${totalTeachers} <br>إجمالي المصروفات: ${totalExpenses} جنيه <br>صافي الأرباح: ${netProfit} جنيه`;
}

// عرض البيانات عند فتح الصفحة
renderChildren();
renderArchive();
renderSalaries();
renderExpenses();
checkNotifications();
