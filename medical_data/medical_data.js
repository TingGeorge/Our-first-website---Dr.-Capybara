/*彈跳視窗：個資成功、失敗*/
const url = new URLSearchParams(window.location.search);
const change = url.get("change");
if(change === "OK"){
    document.querySelector(".change_OK").style.display = "flex";
    document.querySelector(".modal-overlay").style.display = "flex";

    const okButton = document.querySelector(".change_OK .close");
    okButton.addEventListener("click", function() {
        window.location.href = "../Capybara_AI/Capybara_AI.html";
    });
}
else if(change === "fail"){
    document.querySelector(".change_fail").style.display = "flex";
    document.querySelector(".modal-overlay").style.display = "flex";
}
/*彈跳視窗：關閉*/
document.querySelectorAll(".close").forEach(function(button){
    button.addEventListener("click", function(){
        this.parentElement.style.display = "none";//把div關掉
        document.querySelector(".modal-overlay").style.display = "none";
    });
});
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