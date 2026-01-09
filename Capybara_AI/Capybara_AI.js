let current_mode = 0;  // 0 for Chat, 1 for Interactive
let repeat_press_chat = 0;  // prevent to press the toggle repeatly
let repeat_press_interactive = 0;  // prevent to press the toggle repeatly

// Check if URL has fileName parameter (coming from history page)
const urlParams = new URLSearchParams(window.location.search);
const action = urlParams.get("action");
const fileName = urlParams.get("fileName");

if (action === "Chat" && fileName) {
    document.querySelector("#switch_mode").setAttribute("src", `Chat_mode/ChatMode.html?fileName=${fileName}`);

    document.querySelector("#slide_bar").style.transform = "translateX(0px)";
    document.querySelector("#chat_text").style.opacity = 1;
    document.querySelector("#interactive_text").style.opacity = 0.7;
    current_mode = 0;
    repeat_press_chat++;
    repeat_press_interactive = 0;
} else if (action === "Interactive" && fileName) {
    document.querySelector("#switch_mode").setAttribute("src", `Interactive_mode/InteractiveMode.html?fileName=${fileName}`);

    document.querySelector("#slide_bar").style.transform = "translateX(98px)";
    document.querySelector("#interactive_text").style.opacity = 1;
    document.querySelector("#chat_text").style.opacity = 0.7;
    current_mode = 1;
    repeat_press_interactive++;
    repeat_press_chat = 0;
}

document.querySelector("#chat_text").addEventListener("click", () => {
    if (!repeat_press_chat) {
        document.querySelector("#slide_bar").style.transform = "translateX(0px)";
        document.querySelector("#chat_text").style.opacity = 1;
        document.querySelector("#interactive_text").style.opacity = 0.7;
        current_mode = 0;
        repeat_press_chat++;
        repeat_press_interactive = 0;

        document.querySelector("#switch_mode").setAttribute("src", "Chat_mode/ChatMode.html");
    }
});

document.querySelector("#interactive_text").addEventListener("click", () => {
    if (!repeat_press_interactive) {
        document.querySelector("#slide_bar").style.transform = "translateX(98px)";
        document.querySelector("#interactive_text").style.opacity = 1;
        document.querySelector("#chat_text").style.opacity = 0.7;
        current_mode = 1;
        repeat_press_interactive++;
        repeat_press_chat = 0;

        document.querySelector("#switch_mode").setAttribute("src", "Interactive_mode/InteractiveMode.html");
    }
});