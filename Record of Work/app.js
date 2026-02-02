// GLOBAL VARIABLES
let selectedRole = "";
let selectedSubject = "";
const username = document.getElementById("username");
const password = document.getElementById("password");
const showPasswordCheckbox = document.getElementById("showPassword");

// Load data
let allTeacherWork = JSON.parse(localStorage.getItem("allTeacherWork")) || [];
let hosRemark = localStorage.getItem("hosRemark") || "";

// TOAST FUNCTION
function showToast(message){
    let toast = document.createElement("div");
    toast.className = "toast";
    toast.innerText = message;
    document.body.appendChild(toast);
    setTimeout(()=> toast.classList.add("show"),100);
    setTimeout(()=>{
        toast.classList.remove("show");
        setTimeout(()=> toast.remove(),500);
    },2500);
}

// LOADING SCREEN
window.onload = ()=>{
    let percent=0;
    const fill = document.getElementById("loaderFill");
    const percentText = document.getElementById("loaderPercent");
    const interval = setInterval(()=>{
        percent++;
        fill.style.width=percent+"%";
        percentText.innerText=percent+"%";
        if(percent>=100){
            clearInterval(interval);
            goTo("subjectScreen");
        }
    },20);
}

// SHOW/HIDE PASSWORD
showPasswordCheckbox.addEventListener('change',()=>{password.type=showPasswordCheckbox.checked?"text":"password";});

// NAVIGATION
function goTo(screenId){
    document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));
    document.getElementById(screenId).classList.add("active");
}

// SUBJECT SELECTION
function selectSubject(subject){
    selectedSubject = subject;
    showToast(`Subject selected: ${subject}`);
    goTo("home");
}

// ROLE SELECTION
function goToRole(role){
    selectedRole=role;
    goTo("login");
}

// LOGIN
function login(){
    const u=username.value.trim();
    const p=password.value.trim();
    if(!u||!p){alert("Please fill in all fields");return;}
    switch(selectedRole){
        case "Teacher": goTo("teacherDashboard"); break;
        case "HOS": displayAllTeacherWork(); displayChart(); goTo("hosDashboard"); break;
        case "HOD": displayHOSWork(); displayChart(); goTo("hodDashboard"); break;
        default: alert("Please select a role first!"); goTo("home");
    }
}

// TEACHER DASHBOARD
function submitToHOS(){
    const work={
        teacherName: document.getElementById("teacherName").value,
        classTaught: document.getElementById("classTaught").value,
        subject:selectedSubject,
        week:document.getElementById("weekNumber").value,
        term:document.getElementById("termNumber").value,
        year:document.getElementById("year").value,
        lesson:document.getElementById("lessonTaught").value,
        topic:document.getElementById("topic").value,
        subTopic:document.getElementById("subTopic").value,
        workCovered:document.getElementById("workCovered").value
    };
    allTeacherWork.push(work);
    localStorage.setItem("allTeacherWork", JSON.stringify(allTeacherWork));
    showToast("Work submitted to HOS successfully!");
    if(document.getElementById("hosDashboard").classList.contains("active")) displayAllTeacherWork();
}
function printTeacher(){window.print();}

// HOS DASHBOARD
function displayAllTeacherWork(){
    const display = document.getElementById("teacherWorkDisplay");
    if(allTeacherWork.length===0){display.innerHTML="<i>No work submitted yet</i>"; return;}
    let html="<table><tr><th>Teacher</th><th>Class</th><th>Subject</th><th>Week</th><th>Lesson</th></tr>";
    allTeacherWork.forEach(w=>{
        html+=`<tr>
            <td>${w.teacherName}</td>
            <td>${w.classTaught}</td>
            <td>${w.subject}</td>
            <td>${w.week}</td>
            <td>${w.lesson}</td>
        </tr>`;
    });
    html+="</table>";
    display.innerHTML=html;
}
function checkTeacherWork(){showToast("Teacher notified: Your work has been checked by HOS!");}
function submitRemarkToHOD(){
    hosRemark=document.getElementById("hosRemark").value;
    localStorage.setItem("hosRemark",hosRemark);
    showToast("Remark submitted to HOD successfully!");
}
function printHOS(){window.print();}

// HOD DASHBOARD
function displayHOSWork(){
    const display=document.getElementById("hosWorkDisplay");
    hosRemark=localStorage.getItem("hosRemark")||"";
    if(!hosRemark){display.innerHTML="<i>No remarks submitted yet</i>"; return;}
    display.innerHTML=`<b>HOS Remark:</b> ${hosRemark}`;
}
function checkHOS(){showToast("HOS notified: Your remark has been checked by HOD!");}
function printHOD(){window.print();}

// LOGOUT
function logout(){
    goTo("subjectScreen");
    username.value=""; password.value=""; showPasswordCheckbox.checked=false; password.type="password";
    document.querySelectorAll("input,textarea").forEach(f=>f.value="");
    selectedRole=""; selectedSubject="";
}

// CHART FUNCTION USING CHART.JS
function displayChart(){
    const ctx = document.getElementById("weeklyChart").getContext("2d");
    // Count lessons per week
    const weeks = [...new Set(allTeacherWork.map(w=>w.week))].sort();
    const lessonsPerWeek = weeks.map(w => allTeacherWork.filter(x=>x.week===w).length);
    if(window.myChart) window.myChart.destroy();
    window.myChart = new Chart(ctx,{
        type:'bar',
        data:{
            labels:weeks,
            datasets:[{
                label:'Number of Lessons Submitted',
                data:lessonsPerWeek,
                backgroundColor:'rgba(0,191,255,0.7)',
                borderColor:'rgba(0,123,255,1)',
                borderWidth:1
            }]
        },
        options:{
            responsive:true,
            plugins:{legend:{display:true}},
            scales:{y:{beginAtZero:true,title:{display:true,text:'Lessons'}}}
        }
    });
}
