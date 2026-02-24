document.addEventListener("DOMContentLoaded", () => {

/* =====================================================
   0. viewport補助
===================================================== */
if (!document.querySelector("meta[name='viewport']")) {
  const meta = document.createElement("meta");
  meta.name = "viewport";
  meta.content = "width=device-width, initial-scale=1.0";
  document.head.appendChild(meta);
}

/* =====================================================
   1. 進捗バー
===================================================== */

const progressWrap = document.createElement("div");
Object.assign(progressWrap.style,{
  position:"fixed",
  top:"0",
  left:"0",
  right:"0",
  width:"100%",
  height:"44px",
  background: getComputedStyle(document.documentElement).getPropertyValue('--border') || "#e5e7eb",
  zIndex:"70000",
  boxSizing:"border-box"
});

const progressBar = document.createElement("div");
Object.assign(progressBar.style,{
  height:"100%",
  width:"0%",
  background:"linear-gradient(90deg,#6366f1,#4f46e5)",
  transition:"width 0.2s ease"
});

const progressText = document.createElement("div");
Object.assign(progressText.style,{
  position:"absolute",
  width:"100%",
  textAlign:"center",
  lineHeight:"44px",
  fontWeight:"600",
  fontSize:"15px",
  color:getComputedStyle(document.documentElement).getPropertyValue('--text') || "#111"
});
progressText.id = "progressText";

progressWrap.appendChild(progressBar);
progressWrap.appendChild(progressText);
document.body.appendChild(progressWrap);

window.addEventListener("scroll", () => {
  const scrollTop = window.scrollY;
  const height = document.body.scrollHeight - window.innerHeight;
  const percent = height > 0 ? Math.min((scrollTop / height) * 100, 100) : 0;
  progressBar.style.width = percent + "%";
  progressText.textContent = "学習進捗 " + Math.round(percent) + "%";
});

/* =====================================================
   2. スマホ対応スライド目次
===================================================== */

const headings = document.querySelectorAll("h2");

if (headings.length > 0) {

  const menuBtn = document.createElement("button");
  menuBtn.innerText = "📚";
  Object.assign(menuBtn.style,{
    position:"fixed",
    top:"50px",
    right:"15px",
    width:"52px",
    height:"52px",
    borderRadius:"50%",
    border:"none",
    fontSize:"20px",
    background:getComputedStyle(document.documentElement).getPropertyValue('--accent') || "#4f46e5",
    color: getComputedStyle(document.documentElement).getPropertyValue('--text') === '#1f2937' ? '#fff' : '#fff',
    zIndex:"60000",
    boxShadow:"0 4px 12px rgba(0,0,0,0.3)",
    cursor:"pointer"
  });
  document.body.appendChild(menuBtn);

  const overlay = document.createElement("div");
  Object.assign(overlay.style,{
    position:"fixed",
    top:"0",
    left:"0",
    right:"0",
    bottom:"0",
    background: getComputedStyle(document.documentElement).getPropertyValue('--overlay') || "rgba(0,0,0,0.45)",
    display:"none",
    zIndex:"59999",
    pointerEvents:"auto"
  });
  document.body.appendChild(overlay);

  const drawer = document.createElement("div");
  Object.assign(drawer.style,{
    position:"fixed",
    top:"0",
    right:"-100%",
    width:"85%",
    maxWidth:"340px",
    height:"100%",
    background:getComputedStyle(document.documentElement).getPropertyValue('--card-bg') || "#fff",
    padding:"30px 20px",
    transition:"right 0.3s ease",
    zIndex:"60000",
    overflowY:"auto"
  });

  const title = document.createElement("h3");
  title.innerText = "セクション一覧";
  drawer.appendChild(title);

  headings.forEach((h2,index)=>{
    const id="section_"+index;
    h2.id=id;

    const link=document.createElement("div");
    link.innerText=h2.innerText;
    Object.assign(link.style,{
      padding:"12px",
      marginBottom:"8px",
      background:getComputedStyle(document.documentElement).getPropertyValue('--th-bg') || "#f3f4f6",
      borderRadius:"8px",
      cursor:"pointer"
    });

    link.onclick=()=>{
      drawer.style.right="-100%";
      overlay.style.display="none";
      document.getElementById(id).scrollIntoView({behavior:"smooth"});
    };

    drawer.appendChild(link);
  });

  document.body.appendChild(drawer);

  menuBtn.onclick=()=>{
    drawer.style.right="0";
    overlay.style.display="block";
    document.body.style.overflow = "hidden";
  };

  overlay.onclick=()=>{
    drawer.style.right="-100%";
    overlay.style.display="none";
    document.body.style.overflow = "";
  };
}

/* =====================================================
   3. クイズ機能
===================================================== */

document.querySelectorAll(".contains-task-list").forEach((list)=>{

  const checkboxes=list.querySelectorAll("input[type='checkbox']");
  const nestedLists=list.querySelectorAll("ul ul, ol ul");

  nestedLists.forEach(n=>n.style.display="none");

  const correctAnswers=[];

  checkboxes.forEach((box,i)=>{
    if(box.checked) correctAnswers.push(i);

    box.checked=false;
    box.disabled=false;
    box.style.pointerEvents="auto";
    box.style.display="inline-block";
    box.style.marginRight="8px";
  });

  const totalCount=checkboxes.length;

  const gradeBtn=document.createElement("button");
  gradeBtn.textContent="採点する";
  styleBtn(gradeBtn);

  const retryBtn=document.createElement("button");
  retryBtn.textContent="もう一度挑戦";
  styleBtn(retryBtn);
  retryBtn.style.display="none";

  const resultBox=document.createElement("div");
  resultBox.style.marginTop="15px";
  resultBox.style.fontWeight="bold";

  list.appendChild(gradeBtn);
  list.appendChild(retryBtn);
  list.appendChild(resultBox);

  gradeBtn.onclick=()=>{

    let score=0;

    checkboxes.forEach((box,i)=>{
      const li=box.closest("li");
      const isCorrect=correctAnswers.includes(i);
      const userSelected=box.checked;

      li.style.padding="10px";
      li.style.borderRadius="8px";

      if(isCorrect && userSelected){
        li.style.background="#dcfce7";
        score++;
      }
      else if(!isCorrect && !userSelected){
        score++;
        li.style.background="";
      }
      else if(!isCorrect && userSelected){
        li.style.background="#fee2e2";
      }
      else if(isCorrect && !userSelected){
        li.style.background="#dbeafe";
      }
    });

    const percent=Math.round((score/totalCount)*100);

    resultBox.textContent=
      `正答率：${percent}%（${score}/${totalCount}ポイント）`;

    nestedLists.forEach(n=>n.style.display="block");

    gradeBtn.style.display="none";
    retryBtn.style.display="inline-block";
  };

  retryBtn.onclick=()=>{
    checkboxes.forEach(box=>box.checked=false);
    list.querySelectorAll("li").forEach(li=>li.style.background="");
    nestedLists.forEach(n=>n.style.display="none");
    resultBox.textContent="";
    gradeBtn.style.display="inline-block";
    retryBtn.style.display="none";
  };

});

/* =====================================================
   4. スクロール位置保存
===================================================== */

const SCROLL_KEY="learning_scroll_final";

if(localStorage.getItem(SCROLL_KEY)){
  window.scrollTo(0,parseInt(localStorage.getItem(SCROLL_KEY)));
}

window.addEventListener("beforeunload",()=>{
  localStorage.setItem(SCROLL_KEY,window.scrollY);
});

/* =====================================================
   共通ボタンスタイル
===================================================== */

function styleBtn(btn){
  Object.assign(btn.style,{
    marginTop:"15px",
    marginRight:"10px",
    padding:"10px 18px",
    border:"none",
    borderRadius:"8px",
    background:"#4f46e5",
    color:"#fff",
    cursor:"pointer"
  });
}

});
