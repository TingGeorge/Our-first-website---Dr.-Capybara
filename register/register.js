/*眼睛*/
const togglePassword = document.querySelector("#togglePassword");
const passwordField = document.querySelector("#Password");

togglePassword.addEventListener("click", function (){
    
    const type = passwordField.getAttribute("type") === "password" ? "text" : "password";
    
    passwordField.setAttribute("type", type);
    
    this.classList.toggle("fa-eye");
    this.classList.toggle("fa-eye-slash");
});

/*彈跳視窗：註冊成功、重複*/
const urlParams = new URLSearchParams(window.location.search);
const result = urlParams.get("result");

if(result === "success"){
    
    document.querySelector(".success").style.display = "flex";
    document.querySelector(".modal-overlay").style.display = "flex";
    
    document.querySelector(".success .close").addEventListener("click", function(e){
        e.stopImmediatePropagation();//阻止事件繼續傳遞給其他的監聽事件
        document.querySelector(".success").style.display = "none";
        document.querySelector(".info").style.display = "flex";
        document.querySelector(".modal-overlay").style.display = "flex";
    });
} 
else if (result === "duplicate"){
    document.querySelector(".fail_duplicate").style.display = "flex";
    document.querySelector(".modal-overlay").style.display = "flex";
}
/*彈跳視窗：個資成功、失敗*/
const url = new URLSearchParams(window.location.search);
const finish = url.get("finish");
if(finish === "OK"){
    document.querySelector(".finish_OK").style.display = "flex";
    document.querySelector(".modal-overlay").style.display = "flex";

    const okButton = document.querySelector(".finish_OK .close");
    okButton.addEventListener("click", function() {
        window.location.href = "../login/login.html";
    });
}
else if(finish === "fail"){
    document.querySelector(".finish_fail").style.display = "flex";
    document.querySelector(".modal-overlay").style.display = "flex";
}
/*彈跳視窗：關閉*/
document.querySelectorAll(".close").forEach(function(button){
    button.addEventListener("click", function(){
        this.parentElement.style.display = "none";//把div關掉
        document.querySelector(".modal-overlay").style.display = "none";
    });
});

//檢查帳號和密碼是否為空
function check(){

    /*帳號為空*/
    const username = document.getElementById("Username").value;
    if(username == ""){
        document.querySelector(".fail_username").style.display = "flex";
        document.querySelector(".modal-overlay").style.display = "flex";
        document.getElementById("Username").focus();
        return false; //防止表單傳送出去
    }

    /*密碼為空*/
    const Password = document.getElementById("Password").value;
    if(Password == ""){
        document.querySelector(".fail_password").style.display = "flex";
        document.querySelector(".modal-overlay").style.display = "flex";
        document.getElementById("Password").focus();
        return false;//防止表單傳送出去
    } 
    return true;
}

//檢查個資輸入是否為空
function info_check(){

    let flag = true;

    const name = document.getElementById("name");
    if(name.value == ""){
        name.classList.add("error");
        flag = false;
    }
    else{
        name.classList.remove("error");
    }

    const height = document.getElementById("height");
    if(height.value == ""){
        height.classList.add("error");
        flag = false;
    }
    else{
        height.classList.remove("error");
    }

    const weight = document.getElementById("weight");
    if(weight.value == ""){
        weight.classList.add("error");
        flag = false;
    }
    else{
        weight.classList.remove("error");
    }

    if(flag == true){
        return true;
    }
    else{
        return false;
    }
}