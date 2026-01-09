/*眼睛*/
const togglePassword = document.querySelector("#togglePassword");
const passwordField = document.querySelector("#Password");

togglePassword.addEventListener("click", function (){
    
    const type = passwordField.getAttribute("type") === "password" ? "text" : "password";
    
    passwordField.setAttribute("type", type);
    
    this.classList.toggle("fa-eye");
    this.classList.toggle("fa-eye-slash");
});

/*彈跳視窗：登入成功*/
const urlParams = new URLSearchParams(window.location.search);
    const ans = urlParams.get("ans");

    if(ans === "success"){
        
        document.querySelector(".success").style.display = "flex";
        document.querySelector(".modal-overlay").style.display = "flex";
        
        document.querySelector(".success .close").addEventListener("click", function() {
            window.location.href = '../Capybara_AI/Capybara_AI.html';
        });
    } 
    else if (ans === "error") {
        document.querySelector(".error").style.display = "flex";
        document.querySelector(".modal-overlay").style.display = "flex";
    }
    else if (ans === "undefind") {
        document.querySelector(".undefind").style.display = "flex";
        document.querySelector(".modal-overlay").style.display = "flex";
    }

function check(){
    const username = document.getElementById("Username").value;
    if(username == ""){
        document.querySelector(".fail_username").style.display = "flex";
        document.querySelector(".modal-overlay").style.display = "flex";
        document.getElementById("Username").focus();
        return false;
    }
    const Password = document.getElementById("Password").value;
    if(Password == ""){
        document.querySelector(".fail_password").style.display = "flex";
        document.querySelector(".modal-overlay").style.display = "flex";
        document.getElementById("Password").focus();
        return false;
    }
    return true;
}
/*彈跳視窗：關閉*/
document.querySelectorAll(".close").forEach(function(button){
    button.addEventListener("click", function(){
        this.parentElement.style.display = "none";//把div關掉
        document.querySelector(".modal-overlay").style.display = "none";
    });
});