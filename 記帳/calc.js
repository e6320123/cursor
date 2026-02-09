var util = new Util();
var listener = new ListenEvent();
const fieldNum = 6;
let nowFieldNum = 0
const monthCircle = 12;

var saveObj = [
	{"str":[],"num":fieldNum,saved:false},
	{"str":[],"num":fieldNum,saved:false},
	{"str":[],"num":fieldNum,saved:false},
	{"str":[],"num":fieldNum,saved:false},
	{"str":[],"num":fieldNum,saved:false},
	{"str":[],"num":fieldNum,saved:false},
	{"str":[],"num":fieldNum,saved:false},
	{"str":[],"num":fieldNum,saved:false},
	{"str":[],"num":fieldNum,saved:false},
	{"str":[],"num":fieldNum,saved:false},
	{"str":[],"num":fieldNum,saved:false},
	{"str":[],"num":fieldNum,saved:false}
]; 

function fix() {
    // 初始讀取帶入資料
    const time = new Date();
    const month = time.getMonth()+1;
    const ID = 'load_'+month;
    const load = document.getElementById(ID); 
    load.click();
    if(load) load.click(); // 加 null 檢查
}
function quick_btn(items, cash){
    const {numColumns, dataArr} = getViewData();
    const title = items.innerText;
    // 找第一個空白列填入，沒有空白才新增一列
    let filled = false;
    for (let i = 0; i < dataArr.length; i++) {
        if (!dataArr[i].cash.trim() && !dataArr[i].title.trim()) {
            dataArr[i] = { cash, title };
            filled = true;
            break;
        }
    }
    if (!filled) {
        dataArr.push({ cash, title });
    }
    renderInputList(dataArr.length, dataArr);
    equal.click();
}

//讀取localStorage
saveObj = (localStorage.getItem("Financial_cursor") != null)? JSON.parse(localStorage.getItem("Financial_cursor")) : saveObj ;

function renderInputList(columns, dataArr = []) {
    nowFieldNum = columns;
    const showList = document.getElementById("showList");
    const inputArea = document.getElementById("inputArea");
    const list_proto = document.getElementById("list_proto");
    // 清空列表
    showList.innerHTML = "";
    if (inputArea) inputArea.innerHTML = "";
    // 只建立列表列（同一區塊，點擊即可編輯）
    for (let i = 1; i <= columns; i++) {
        showList.innerHTML += list_proto.innerHTML.replace(/\*/g, i);
    }
    // 填入列表資料（第 2 列起金額一律顯示負數）
    for (let i = 1; i <= columns; i++) {
        if (dataArr[i - 1]) {
            let cash = (dataArr[i - 1].cash || "").trim();
            const title = dataArr[i - 1].title || "";
            const cashEl = util.getSpan(document, 'listCash_' + i);
            const titleEl = util.getSpan(document, 'listTitle_' + i);
            if (cashEl) {
                if (i >= 2 && cash && !cash.startsWith("-")) cash = "-" + cash;
                cashEl.textContent = cash;
            }
            if (titleEl) titleEl.textContent = title;
        }
    }
    setupInlineEdit();
} 
function renderCtrl(){ 
    for (let i = 1; i <= monthCircle; i++) {
        right.innerHTML += save_proto.innerHTML.replace(/\*/g,i);
    }
    let month = new Date().getMonth()*1 + 1;
    sel.value = month;
    sel_btn_save.value = "存入" + month + "月";
}

function addInputEvent() {
    //掛上數字欄改變事件
    var inputSet = document.getElementsByName("input");
    for (var i = 0; i < inputSet.length; i++){
        listener.addSelectOnChange("input"+i,inputSet[i],this,null);
    }
    //掛上標題欄改變事件
    var inputTitleSet = document.getElementsByName("inputTitle");
    for (var i = 0; i < inputTitleSet.length; i++){
        listener.addSelectOnChange("inputTitle"+i,inputTitleSet[i],this,null);
    }
}
function changeField(newColumns) {
    const {numColumns, dataArr} = getViewData();
    const columns = newColumns != null ? newColumns : numColumns;
    renderInputList(columns, dataArr);
    equal.click();
}
function getViewData(){
    var listSet = document.getElementsByName("list");
    var numColumns = listSet ? listSet.length : 0;
    let dataArr = [];
    for (var i = 1; i <= numColumns; i++) {
        const cashEl = document.getElementById('listCash_'+i);
        const titleEl = document.getElementById('listTitle_'+i);
        const cash = cashEl ? cashEl.textContent.trim() : '';
        const title = titleEl ? titleEl.textContent.trim() : '';
        dataArr.push({ cash, title });
    }
    return { numColumns, dataArr };
}

function setupInlineEdit() {
    var listSet = document.getElementsByName("list");
    for (var i = 0; i < listSet.length; i++) {
        var idNum = i + 1;
        var cashEl = document.getElementById('listCash_'+idNum);
        var titleEl = document.getElementById('listTitle_'+idNum);
        if (cashEl) {
            cashEl.onclick = function(ev) {
                if (ev.target.tagName === 'INPUT') return;
                var el = ev.currentTarget;
                if (el.classList.contains('editing')) return;
                var rowId = el.id.replace('listCash_','');
                startEdit(el, 'cash', parseInt(rowId, 10));
            };
        }
        if (titleEl) {
            titleEl.onclick = function(ev) {
                if (ev.target.tagName === 'INPUT') return;
                var el = ev.currentTarget;
                if (el.classList.contains('editing')) return;
                var rowId = el.id.replace('listTitle_','');
                startEdit(el, 'title', parseInt(rowId, 10));
            };
        }
    }
}

function startEdit(el, type, rowIndex) {
    if (el.classList.contains('editing') || el.querySelector('input')) return;
    var current = el.textContent.trim();
    if (type === 'cash') current = current.replace(/^-/, '');
    var input = document.createElement('input');
    input.type = 'text';
    input.value = current;
    input.className = 'inline-edit';
    if (type === 'cash') input.placeholder = '金額';
    else input.placeholder = '名目';
    var commit = function() {
        var val = input.value.trim();
        if (type === 'cash') {
            if (val.indexOf('k') !== -1) val = val.replace('k','000');
            el.textContent = (rowIndex === 1 ? val : (val ? '-'+val : ''));
        } else {
            el.textContent = val;
        }
        el.classList.remove('editing');
        input.remove();
        if (typeof equal !== 'undefined' && equal) equal.click();
    };
    input.onblur = commit;
    input.onkeydown = function(e) {
        if (e.key === 'Enter') { e.preventDefault(); commit(); }
    };
    el.innerHTML = '';
    el.appendChild(input);
    el.classList.add('editing');
    input.focus();
} 


function initAddEvent(){
    listener.addSelectOnChange("sel_month",util.getSpan(document,"sel"),this,null);
    listener.addOnClick("equal",util.getSpan(document,"equal"),this,null);
    listener.addOnClick("clear",util.getSpan(document,"clear"),this,null);
    listener.addOnClick("addField",util.getSpan(document,"addField"),this,null);
    listener.addOnClick("subField",util.getSpan(document,"subField"),this,null);
    for (var i = 1; i <= monthCircle; i++) {
        listener.addOnClick("save_"+i,util.getSpan(document,"save_"+i),this,null);
        listener.addOnClick("load_"+i,util.getSpan(document,"load_"+i),this,null);
    }
    listener.addOnClick("saveLocal",util.getSpan(document,"saveLocal"),this,null);
}
renderInputList(6);
addInputEvent() // 掛上輸入框事件
renderCtrl();
initAddEvent(); 
function listenCenter(eventName,listenData){
    var div = listenData.div;      //loginBtn
    var obj = listenData.object;   //null
    var e = listenData.e;          //onclick
    //對應輸入數字事件
    var inputSet = document.getElementsByName("input");
    for (var i = 0; i < inputSet.length; i++) {
        if(eventName=="input"+i) {
          //自動增加欄位
          // if (inputSet[fieldNum].value.trim() != "") {
          //   if (inputSet.length == fieldNum) {
          //     addField.click();           
          //   }
          // }else{
            equal.click();
          // }
        }
    }
    //對應輸入標題事件
    var inputTitleSet = document.getElementsByName("inputTitle");
    for (var i = 0; i < inputTitleSet.length; i++) {
        if(eventName=="inputTitle"+i) {
            var k = i+1;    //修正對應id
            //輸入標題顯示在旁邊
            var inputTitle = util.getSpan(document,'inputTitle_'+k).value;
            util.getSpan(document,'listTitle_'+k).innerHTML = inputTitle;
            util.getSpan(document,'inputTitle_'+k).value = "";
        }
    }
    // 從列表加總（列表為唯一資料來源）
    if(eventName=="equal"){
        var listSet = document.getElementsByName("list");
        var total = 0;
        for (var i = 0; i < listSet.length; i++) {
            var txt = listSet[i].textContent.trim();
            if (txt) total += parseFloat(txt) || 0;
        }
        util.getSpan(document,"showTotal").innerHTML = total;
    }
    if(eventName=="clear"){
        var listSet = document.getElementsByName("list");
        for (var i = 0; i < listSet.length; i++) {
            var idNum = i + 1;
            var cashEl = document.getElementById('listCash_'+idNum);
            var titleEl = document.getElementById('listTitle_'+idNum);
            if (cashEl) cashEl.textContent = '';
            if (titleEl) titleEl.textContent = '';
        }
        var showTotal = document.getElementById("showTotal");
        if (showTotal) showTotal.innerHTML = "&ensp;";
    }
    if(eventName=="addField"){
        var v = getViewData();
        v.dataArr.push({ cash: '', title: '' });
        nowFieldNum = (v.numColumns || 0) + 1;
        renderInputList(nowFieldNum, v.dataArr);
        equal.click();
    }
    if(eventName=="subField"){
        var v = getViewData();
        if (v.numColumns <= 1) return;
        v.dataArr.pop();
        nowFieldNum = v.numColumns - 1;
        renderInputList(nowFieldNum, v.dataArr);
        equal.click();
    }
    //產生12個月份存讀事件
    for (var k = 1; k <= 12; k++) {
        // 存入saveObj裡
        if(eventName=="save_"+k){
            const aryIdx = k-1;
            if(!saveObj[aryIdx].saved){
                for (let j = 0; j < nowFieldNum; j++) {
                    const idNum = j+1;
                    const cash = document.getElementById('listCash_'+idNum).innerText.trim();
                    const title = document.getElementById('listTitle_'+idNum).innerText.trim();
                    if(!cash&&!title) continue;
                    saveObj[aryIdx].str.push({cash,title});
                }
                saveObj[aryIdx].num = nowFieldNum;
                saveObj[aryIdx].saved = true;
                showBubble("儲存成功！", 1500);
            }else{
              if(confirm("即將覆蓋已有的存檔,確認執行？")){
                // 取畫面資料
                const {numColumns,dataArr} = getViewData();
                saveObj[aryIdx].str=dataArr;
                saveObj[aryIdx].num = numColumns; 
              }
            }
        }
        // 從saveObj裡載入
        if(eventName=="load_"+k){
            const aryIdx = k-1;
            if(!saveObj[aryIdx].saved) return showBubble("此欄位沒有存檔", 1000);
            renderInputList(saveObj[aryIdx].num,saveObj[aryIdx].str);
            initAddEvent();
            //掛上onChange事件
            var inputSet = document.getElementsByName("input");
            for (var i = 0; i < inputSet.length; i++){
                listener.addSelectOnChange("input"+i,inputSet[i],this,null);
            }
            //掛上onChange事件 (標題輸入欄)
            var inputTitleSet = document.getElementsByName("inputTitle");
            for (var i = 0; i < inputTitleSet.length; i++){
                listener.addSelectOnChange("inputTitle"+i,inputTitleSet[i],this,null);
            } 
            equal.click();
            //設置存檔標題
            util.getSpan(document,"saveTitle").innerHTML = k+"月";
        }
    }
    if(eventName == "saveLocal"){
        var saveJson = JSON.stringify(saveObj);
        if(localStorage.getItem("Financial_cursor") == null){
            localStorage.setItem("Financial_cursor", saveJson);
            showBubble("localStorage 儲存成功！", 1500);
        }else{
            if(confirm("即將覆蓋已有的local存檔,確認執行？")) localStorage.setItem("Financial_cursor", saveJson);
        }
    } 
    if(eventName == "sel_month"){ 
      sel_btn_save.value = "存入" + sel.value + "月";
      // sel_btn_load.value = "載入" + sel.value + "月";
      let ID = "load_" + sel.value;
      document.getElementById(ID).click();
    } 
}

fix();

// Toast提示
function showBubble(message, duration = 2000) {
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = message;
  document.body.appendChild(bubble);

  // 觸發動畫
  requestAnimationFrame(() => {
    bubble.classList.add('show');
  });

  // 自動消失
  setTimeout(() => {
    bubble.classList.remove('show');
    // 動畫結束後移除 DOM
    bubble.addEventListener('transitionend', () => {
      bubble.remove();
    });
  }, duration);
}
// 使用方式

// 按鈕或事件觸發：

// showBubble("Hello World!");
// showBubble("成功提示", 4000); // 自訂顯示 4 秒


// 你可以調整 CSS 的 bottom / right 改位置，也可以改 background / color 改外觀。

// 可以多個同時顯示，每個都會自動消失。