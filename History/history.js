let chats = document.querySelector("#chat_history");
let chat_list = await fetch("info.php?action=get_Chat_list", { method: "GET" });
chat_list = await chat_list.json();

for (let i = 0; i < chat_list.length - 2; i++) {
    chat_list[i] = chat_list[i].replace(".json", "");

    let displayedName = await fetch(`info.php?action=get_displayed_name&fileName=${chat_list[i]}`, { method: "GET" });
    displayedName = (await displayedName.json())["displayed_name"];

    if (displayedName.length > 150) {
        displayedName = displayedName.substring(0, 150);
    }

    chats.insertAdjacentHTML("beforeend", `
        <a href="../Capybara_AI/Capybara_AI.html?action=Chat&fileName=${chat_list[i]}" class="list" data-file-name="${chat_list[i]}">
            <span>${displayedName}</span>
            <button class="delete_chat"><img src="delete.svg" alt="delete"></button>
        </a>
    `);
}

let interactive = document.querySelector("#interactive_history");
let interactive_list = await fetch("info.php?action=get_Interactive_list", { method: "GET" });
interactive_list = await interactive_list.json();

for (let i = 0; i < interactive_list.length - 2; i++) {
    interactive_list[i] = interactive_list[i].replace(".json", "");

    let displayedName = await fetch(`info.php?action=get_displayed_name&fileName=${interactive_list[i]}`, { method: "GET" });
    displayedName = (await displayedName.json())["displayed_name"];

    if (displayedName.length > 150) {
        displayedName = displayedName.substring(0, 150);
    }

    interactive.insertAdjacentHTML("beforeend", `
        <a href="../Capybara_AI/Capybara_AI.html?action=Interactive&fileName=${interactive_list[i]}" class="list" data-file-name="${interactive_list[i]}">
            <span>${displayedName}</span>
            <button class="delete_interactive"><img src="delete.svg" alt="delete"></button>
        </a>
    `);
}

document.querySelectorAll(".delete_chat").forEach((btn) => {
    btn.addEventListener("click", async (event) => {
        event.preventDefault();
        event.stopPropagation();

        const displayedName = event.currentTarget.closest(".list").querySelector("span").textContent;
        const fileName = event.currentTarget.closest(".list").dataset.fileName;

        const clearDB = fetch("info.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "delete_db",
                displayedName: displayedName,
                fileName: fileName,
            }),
        });

        const clearDisplay = fetch("info.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "delete_chat",
                fileName: fileName,
            }),
        });

        await Promise.all([clearDB, clearDisplay]);
        location.reload();
    });
});

document.querySelectorAll(".delete_interactive").forEach((btn) => {
    btn.addEventListener("click", async (event) => {
        event.preventDefault();
        event.stopPropagation();

        const displayedName = event.currentTarget.closest(".list").querySelector("span").textContent;
        const fileName = event.currentTarget.closest(".list").dataset.fileName;

        const clearDB = fetch("info.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "delete_db",
                displayedName: displayedName,
                fileName: fileName,
            }),
        });

        const clearDisplay = fetch("info.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "delete_interactive",
                fileName: fileName,
            }),
        });

        const clearPoints = fetch("info.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "delete_points",
                fileName: fileName,
            }),
        });

        await Promise.all([clearDB, clearDisplay, clearPoints]);
        location.reload();
    });
});
