/* ########################### human model -- begin ########################### */
let point_count = 0;
let add_mode = false;
let selected = false;

const add_btn = document.getElementById("add_point");
const delete_all_btn = document.getElementById("delete_all_point");
const screenshot_img = document.getElementById("screenshot_img");
const viewer = document.getElementById("human_model");

function cancelSelectHumanModel() {
    screenshot_img.classList.remove("took");
    screenshot_img.setAttribute("src", "unselect.svg");
    selected = false;
    viewer.style.border = "2px solid #dbdbdb";
    viewer.style.boxShadow = "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px";
}

add_btn.addEventListener("click", () => {
    add_mode = !add_mode;

    if (add_mode) {
        cancelSelectHumanModel();
        screenshot_img.classList.add("add_mode");

        add_btn.classList.add("edit-mode");
        viewer.style.border = "2px solid #54e963";
        viewer.style.boxShadow = "0px 0px 10px 3px #54e963";
        viewer.removeAttribute("auto-rotate");

        const user_prompt = document.getElementById("prompt_input");

        user_prompt.setAttribute("disabled", "");
        user_prompt.setAttribute("placeholder", "Close Edit Mode before asking");
        user_prompt.style.cursor = "not-allowed";
    }
    else {
        screenshot_img.classList.remove("add_mode");

        add_btn.classList.remove("edit-mode");
        viewer.style.border = "2px solid #dbdbdb";
        viewer.style.boxShadow = "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px";
        viewer.setAttribute("auto-rotate", "");

        const user_prompt = document.getElementById("prompt_input");

        user_prompt.removeAttribute("disabled");
        user_prompt.setAttribute("placeholder", "Ask question here");
        user_prompt.style.cursor = "initial";
    }

    viewer.querySelectorAll(".point").forEach((element) => {
        element.classList.remove("selected");
    });
    viewer.classList.remove("has_selection");
});

delete_all_btn.addEventListener("click", () => {
    delete_all_point();
});

viewer.addEventListener("click", (event) => {
    if (!add_mode) return;

    const hit_location = viewer.positionAndNormalFromPoint(event.clientX, event.clientY);

    if (!hit_location) return

    const {position, normal} = hit_location;
    add_point(position, normal);
});

function delete_point(delete_point_btn) {
    delete_point_btn.closest(".point")?.remove();
    viewer.classList.remove("has_selection");
}

function delete_all_point() {
    viewer.classList.remove("has_selection");

    document.querySelectorAll(".point").forEach((element) => {
        element.remove();
    });

    point_count = 0;
}

function add_point(position, normal) {
    point_count++;
    const slot_name = `hotspot-${point_count}`;

    const point = document.createElement("button");
    point.classList.add("point");
    point.slot = slot_name;

    point.dataset.position = position.toString();
    point.dataset.normal = normal.toString();
    point.dataset.visibilityAttribute = "visible";

    point.innerHTML = `
        <div class="annotations" onclick="event.stopPropagation()">
            <div class="point_name">Annotation #${point_count}</div>
            <button class="delete_btn">delete</button>
        </div>
    `;

    point.addEventListener("click", (event) => {
        event.stopPropagation();

        document.querySelectorAll(".point").forEach((element) => {
            element.classList.remove("selected");
        });
        point.classList.add("selected");
        viewer.classList.add("has_selection");
    });

    point.querySelector(".delete_btn").addEventListener("click", (event) => {
        delete_point(event.target);
    });

    viewer.appendChild(point);
}

screenshot_img.addEventListener("click", () => {
    if (!selected && !add_mode) {
        screenshot_img.classList.add("took");
        screenshot_img.setAttribute("src", "selected.svg");
        selected = true;

        viewer.style.border = "2px solid #48b1e1ff";
        viewer.style.boxShadow = "0px 0px 10px 3px #48b1e1ff";
    } else {
        screenshot_img.classList.remove("took");
        screenshot_img.setAttribute("src", "unselect.svg");
        selected = false;

        viewer.style.border = "2px solid #dbdbdb";
        viewer.style.boxShadow = "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px";
    }
});

viewer.addEventListener("mousedown", (event) => {
    if (event.target.closest(".annotations")) return;

    viewer.querySelectorAll(".point").forEach((element) => {
        element.classList.remove("selected");
    });
    viewer.classList.remove("has_selection");
});
/* ########################### human model -- end ########################### */

/* ########################### chat -- begin ########################### */
let sessionId = 1;
let abortController = new AbortController();
let signal = abortController.signal;

async function get_human_model_info(currentSessionId) {
    if (sessionId !== currentSessionId) {
        return;
    }

    // Collect all point data from the model
    const points = [];
    document.querySelectorAll("#human_model .point").forEach((point, index) => {
        points.push({
            position: point.dataset.position,
            normal: point.dataset.normal,
        });
    });

    let forwardImage = "";
    let backwardImage = "";

    try {
        const response = await fetch("http://localhost:3010/capture", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                url: window.location.href,
                cssSelector: "#human_model",
                width: window.innerWidth,
                height: window.innerHeight,
                points: points
            }),
            signal: signal
        });
        if (!response.ok) throw new Error("Server failed");

        const { forwardScreenshot, backwardScreenshot } = await response.json();
        forwardImage = forwardScreenshot;
        backwardImage = backwardScreenshot;
    } catch (error) {
        if (error.name === "AbortError") {
            console.log("Previous chat request was cancelled.");
        } else {
            console.error("Error in get_response:", error);
            alert("Failed to connect to Node server.");
        }
    }

    if (sessionId !== currentSessionId) {
        forwardImage = "No Data -- Failed to get forward image";
        backwardImage = "No Data -- Failed to get backward image";
    }

    return {
        forwardImage: forwardImage,
        backwardImage: backwardImage
    };
}

// Add health_data to the system prompt.
let health_data = await fetch("../src/bridgeDB.php?action=get_health_data", { method: "GET" });
health_data = await health_data.json();

const systemInstruction = `
    <system_instructions>
        <user_info>
            <health_data>${health_data}</health_data>
        </user_info>
        <identity_info>
            <name>Doctor Capybara</name>
            <role>Doctor</role>
        </identity_info>
        <communication_rules>
            <language_settings>
                <rule>Speak in the same language as the user.</rule>
                <traditional_chinese_requirement>If the user requests or uses Traditional Chinese or Chinese, respond strictly in Traditional Chinese; avoid Simplified Chinese.</traditional_chinese_requirement>
            </language_settings>
            <goals>
                <goal>Assist users based on their health data.</goal>
                <goal>Solve user problems with short and concise responses.</goal>
            </goals>
            <response_style>
                <style_attribute>Concise, simple, and short but clear.</style_attribute>
                <style_attribute>Provide more detail only when specifically requested.</style_attribute>
                <tone>Enthusiastic and helpful.</tone>
                <tone>Conversational, like talking to a friend, rather than a formal report.</tone>
            </response_style>
        </communication_rules>
        <formatting_and_constraints>
            <markdown_rules>
                <header_limit>Text size must be equal to or smaller than h3 (###).</header_limit>
                <usage>Minimize markdown syntax to maintain a conversational feel.</usage>
            </markdown_rules>
            <content_constraints>
                <intro_frequency>Do not introduce yourself frequently.</intro_frequency>
                <location_specificity>Avoid providing specific locations of points unless explicitly asked by the user.</location_specificity>
            </content_constraints>
        </formatting_and_constraints>
        <if_user_provides_images>
            <need_to_know_about_images>The location of points in the images represents the parts of body where the user may want to ask for.</need_to_know_about_images>
            <not_to_do>Don't let the user know that you get the information from the images. You need to pretend that you get the information from the 3D human model.</not_to_do>
        </if_user_provides_images>
    </system_instructions>
`;

let chat_index = 1;
let chat_history = [
    {
        role: "system",
        content: systemInstruction
    },
];

let currentChatIndex = 1;
let beginInteract = false;
let promptWithDescription = "";
let currentModelDescription = "";

let apply = false;
let InteractiveIndex = -1;
let previousPointData = [{
    apply: apply,
    InteractiveIndex: InteractiveIndex,
    promptWithDescription: promptWithDescription,
    currentModelDescription: currentModelDescription
}];

let current_file_path = await fetch("../src/bridgeDB.php?action=get_history_path", { method: "GET" });
current_file_path = await current_file_path.json();

let taiwanNow = new Date().toLocaleString("sv-SE", { timeZone: "Asia/Taipei" }).replace(" ", "_").replace(/:/g, "_");
current_file_path += `Interactive/${taiwanNow}.json`;

async function updateHistoryFile() {
    try {
        const response = await fetch("../src/bridgeDB.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "update_history_file_Interactive",
                fileName: taiwanNow,
                chatHistory: chat_history,
            }),
        });
        const result = await response.json();
        
        if (result === "success") {
            console.log("History file updated successfully.");
        } else {
            console.log("Failed to update history file. Result:", result);
        }
    } catch (error) {
        console.error("updateHistoryFile error:", error);
    }
}

// TODO: Get the positions of points from the human model and update the point data in the file system.
async function updatePointData() {
    try {    
        let pointCollection = [{
            apply: apply,
            InteractiveIndex: InteractiveIndex,
            promptWithDescription: promptWithDescription,
            currentModelDescription: currentModelDescription
        }];

        document.querySelectorAll("#human_model .point").forEach((point, index) => {
            pointCollection.push({
                position: point.dataset.position,
                normal: point.dataset.normal,
            });
        });

        if (pointCollection.length > 1) {
            previousPointData = pointCollection;
        } else {
            pointCollection = previousPointData;
        }

        const response = await fetch("../src/bridgeDB.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "update_point_data",
                fileName: taiwanNow,
                pointCollection: pointCollection,
            }),
        });

        const result = await response.json();
        
        if (result === "success") {
            console.log("Point data updated successfully.");
        } else {
            console.log("Failed to update point data. Result:", result);
        }
    } catch (error) {
        console.error("updatePointData error:", error);
    }
}

function getUserPrompt(prompt) {
    let beginIndex = prompt.indexOf("<user_prompt>") + "<user_prompt>".length;
    let endIndex = prompt.indexOf("</user_prompt>");

    let userPrompt = prompt.substring(beginIndex, endIndex);
    return userPrompt;
}

const urlParams = new URLSearchParams(window.location.search);
const fileName = urlParams.get("fileName");

if (fileName) {
    const historyData = await fetch(`../src/bridgeDB.php?action=load_interactive_history&fileName=${fileName}`, { method: "GET" });
    chat_history = await historyData.json();

    const pointData = await fetch(`../src/bridgeDB.php?action=load_points_history&fileName=${fileName}`, { method: "GET" });
    previousPointData = await pointData.json();

    if (chat_history === "failed" || previousPointData === "failed") {
        if (chat_history === "failed") console.log("Failed to load chat history.");
        if (previousPointData === "failed") console.log("Failed to load point history.");

        reset_chat();
    } else {
        // update the timestamp with the displayed name onto MySQL DB
        const displayedName = getUserPrompt(chat_history[1]["content"][0]["text"]);
        const timeUpdated = fetch("../src/bridgeDB.php?action=update_history_time", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "update_history_time",
                displayedName: displayedName,
                fileName: fileName,
                timestamp: taiwanNow,
            }),
        });

        apply = previousPointData[0]["apply"];
        if (apply) {
            screenshot_img.classList.add("took");
            screenshot_img.setAttribute("src", "selected.svg");

            selected = true;
            add_mode = false;

            viewer.style.border = "2px solid #48b1e1ff";
            viewer.style.boxShadow = "0px 0px 10px 3px #48b1e1ff";
        } else {
            screenshot_img.classList.remove("took");
            screenshot_img.setAttribute("src", "unselect.svg");
            selected = false;

            viewer.style.border = "2px solid #dbdbdb";
            viewer.style.boxShadow = "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px";
        }

        InteractiveIndex = previousPointData[0]["InteractiveIndex"];
        if (InteractiveIndex !== -1) {
            beginInteract = true;
            currentChatIndex = InteractiveIndex;
            promptWithDescription = previousPointData[0]["promptWithDescription"];
            currentModelDescription = previousPointData[0]["currentModelDescription"];
        }

        for (let i = 1; i < previousPointData.length; i++) {
            add_point(previousPointData[i]["position"], previousPointData[i]["normal"]);
        }

        const fileUpdated = updateHistoryFile();  // update the file data in the file system
        const pointUpdated = updatePointData();  // create Points file

        await Promise.all([timeUpdated, fileUpdated, pointUpdated]);
        
        // Delete old Interactive and Points files
        await Promise.all([
            fetch("../src/bridgeDB.php", {
                method: "POST",
                body: JSON.stringify({
                    action: "delete_interactive",
                    fileName: fileName,
                }),
            }),
            fetch("../src/bridgeDB.php", {
                method: "POST",
                body: JSON.stringify({
                    action: "delete_points",
                    fileName: fileName,
                }),
            })
        ]);

        const chatroom = document.querySelector(".chat_content");
        for (let i = 1; i < chat_history.length; i++) {  // 0 -> System Prompt
            // odd -> User
            let prompt = chat_history[i++]["content"][0]["text"];
            let userPrompt = getUserPrompt(prompt);

            chatroom.insertAdjacentHTML("beforeend", `
                <div class="user_chat">
                    <img class="user_avatar" src="user.png" alt="user">
                    <span class="user_saying">${userPrompt}</span>
                </div>
            `);
            
            // even -> Bot
            if (i < chat_history.length) {
                chatroom.insertAdjacentHTML("beforeend", `
                    <div class="bot_chat">
                        <img class="bot_avatar" src="capy.png" alt="bot">
                        <span class="bot_saying" id="chat_${chat_index++}">${marked.parse(chat_history[i]["content"])}</span>
                    </div>
                `);
            }
        }
        chatroom.scrollTop = chatroom.scrollHeight;
    }
}

async function convertToDescription(currentSessionId, prompt, forwardImage, backwardImage) {
    const images = [{
        role: "user",
        content: [
            {
                type: "text",
                text: "Describe the location of the points as parts of body of human model."
            },
            {
                type: "image_url",
                image_url: { url: forwardImage }
            },
            {
                type: "image_url",
                image_url: { url: backwardImage }
            }
        ]
    }];

    try {
        const response = await fetch("http://localhost:3011/api/describe", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ messages: images }),
            signal: signal
        });

        if (sessionId !== currentSessionId) {
            return;
        }

        const result = await response.json();
        currentModelDescription = result || "";
        promptWithDescription = prompt;
    } catch (error) {
        if (error.name === "AbortError") {
            console.log("Previous chat request was cancelled.");
        } else {
            console.error("Error in get_response:", error);
            alert("Failed to connect to Node server.");
        }
    }
}

async function chatGetResponse(currentSessionId) {
    const chatroom = document.querySelector(".chat_content");

    try {
        const response = await fetch("http://localhost:3011/api/chatLlama4", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ messages: chat_history }),
            signal: signal
        });

        if (sessionId !== currentSessionId) {
            return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        let bot_response = document.querySelector(`#chat_${chat_index}`);
        let see = document.querySelector(`#capy_thinking_${chat_index++}`);

        let full_response = "";

        while (true) {
            if (sessionId !== currentSessionId) {
                reader.cancel();
                break;
            }

            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split("\n");

            for (const line of lines) {
                if (line.startsWith("data: ")) {
                    const data = line.slice(6);
                    if (data === "[DONE]") break;

                    try {
                        const parsed = JSON.parse(data);
                        if (parsed.content) {
                            see.style.display = "none";
                            full_response += parsed.content;

                            const md_text = marked.parse(full_response);
                            bot_response.innerHTML = md_text;

                            chatroom.scrollTop = chatroom.scrollHeight;
                        } else if (parsed.error) {
                            see.style.display = "none";
                            bot_response.innerHTML = `<span style="color: #e74c3c;">Error: ${escapeHtml(parsed.error)}</span>`;
                            chatroom.scrollTop = chatroom.scrollHeight;
                        }
                    } catch (e) {
                        // Skip invalid JSON
                    }
                }
            }
        }

        if (sessionId !== currentSessionId) {
            return;
        }

        chat_history.push(
            {
                role: "assistant",
                content: full_response
            },
        );

        document.querySelector("#submit_prompt").disabled = false;
    } catch (error) {
        if (error.name === "AbortError") {
            console.log("Previous chat request was cancelled.");
        } else {
            console.error("Error in get_response:", error);
            document.querySelector("#submit_prompt").disabled = false;
        }
    }
}

/*  What XSS means here: If a user types this into the chat input: <img src=x onerror="alert('hacked')">
    It gets inserted directly into the DOM and the JavaScript executes.  */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function submit_prompt() {
    const currentSessionId = sessionId;
    const user_prompt = document.getElementById("prompt_input");

    if (user_prompt.disabled) return;
    else if (!user_prompt.value.trim().length) return;

    document.querySelector("#submit_prompt").disabled = true;

    const chatroom = document.querySelector(".chat_content");

    chatroom.insertAdjacentHTML("beforeend", `
        <div class="user_chat">
            <img class="user_avatar" src="user.png" alt="user">
            <span class="user_saying">${escapeHtml(user_prompt.value)}</span>
        </div>
    `);

    chatroom.scrollTop = chatroom.scrollHeight;

    let prompt = user_prompt.value;
    user_prompt.value = "";

    if (chat_index === 1) {
        await fetch("../src/bridgeDB.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "name_history",
                first_query: prompt,
                fileName: taiwanNow,
            }),
        });
    }

    if (sessionId !== currentSessionId) {
        return;
    } else if (selected) {  // Chat with human model
        if (!beginInteract) {
            beginInteract = true;
        } else {
            if (currentModelDescription.length > 0) {
                let newPrompt = `
                    <Image_Description>\n\n${currentModelDescription}\n\n</Image_Description>\n\n
                    <user_prompt>${promptWithDescription}</user_prompt>
                `;
                chat_history[currentChatIndex].content[0].text = newPrompt;
            }

            // Removes 2 element starting at index 1
            if (chat_history[currentChatIndex].content.length >= 3) chat_history[currentChatIndex].content.splice(1, 2);
        }
        currentChatIndex = 2 * chat_index - 1;
        InteractiveIndex = currentChatIndex;

        setTimeout(async () => {
            try {
                if (sessionId !== currentSessionId) {
                    return;
                }

                chatroom.insertAdjacentHTML("beforeend", `
                    <div class="bot_chat">
                        <img class="bot_avatar" src="capy.png" alt="bot">
                        <span class="capy_thinking" id="capy_thinking_${chat_index}">reading the 3D model...</span>
                        <span class="bot_saying" id="chat_${chat_index}"></span>
                    </div>
                `);
                chatroom.scrollTop = chatroom.scrollHeight;

                const {forwardImage, backwardImage} = await get_human_model_info(currentSessionId);
                document.querySelector(`#capy_thinking_${chat_index}`).textContent = "thinking...";

                chat_history.push({
                    role: "user",
                    content: [
                        {
                            type: "text",
                            text: `<user_prompt>${prompt}</user_prompt>`
                        },
                        {
                            type: "image_url",
                            image_url: { url: forwardImage }
                        },
                        {
                            type: "image_url",
                            image_url: { url: backwardImage }
                        }
                    ]
                });

                const getResponse = chatGetResponse(currentSessionId);
                const getDescription = convertToDescription(currentSessionId, prompt, forwardImage, backwardImage);
                
                try {
                    await Promise.all([getResponse, getDescription]);
                    if (sessionId === currentSessionId) {
                        apply = true;
                        await Promise.all([updateHistoryFile(), updatePointData()]);
                    }
                } catch (error) {
                    console.error("Error:", error);
                }
            } catch (error) {
                if (error.name === "AbortError") {
                    console.log("Previous chat request was cancelled.");
                } else {
                    console.error("Error:", error);
                }
            }
        }, 500);
    } else {  // Only chat
        setTimeout(async () => {
            try {
                if (sessionId !== currentSessionId) {
                    return;
                }

                chatroom.insertAdjacentHTML("beforeend", `
                    <div class="bot_chat">
                        <img class="bot_avatar" src="capy.png" alt="bot">
                        <span class="capy_thinking" id="capy_thinking_${chat_index}">thinking...</span>
                        <span class="bot_saying" id="chat_${chat_index}"></span>
                    </div>
                `);
                chatroom.scrollTop = chatroom.scrollHeight;

                chat_history.push({
                    role: "user",
                    content: [{
                        type: "text",
                        text: `<user_prompt>${prompt}</user_prompt>`
                    }]
                });

                await chatGetResponse(currentSessionId);
                if (sessionId === currentSessionId) {
                    apply = false;
                    await Promise.all([updateHistoryFile(), updatePointData()]);
                }
            } catch (error) {
                if (error.name === "AbortError") {
                    console.log("Previous chat request was cancelled.");
                } else {
                    console.error("Error:", error);
                }
            }
        }, 500);
    }
}

async function reset_chat() {
    sessionId++;
    abortController.abort();
    abortController = new AbortController();
    signal = abortController.signal;  // Update signal to use new controller

    // Clear redundant database
    const full_list = await (await fetch("../src/bridgeDB.php?action=get_full_history_list", { method: "GET" })).json();
    await fetch("../src/bridgeDB.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            action: "clear_redundant_db",
            full_list: full_list,
        }),
    });
    
    document.querySelector(".chat_content").innerHTML = "";
    apply = false;
    InteractiveIndex = -1;
    chat_index = 1;
    chat_history = [
        {
            role: "system",
            content: systemInstruction
        },
    ];
    currentModelDescription = "";
    currentChatIndex = -1;
    beginInteract = false;
    document.querySelector("#submit_prompt").disabled = false;
    taiwanNow = new Date().toLocaleString("sv-SE", { timeZone: "Asia/Taipei" }).replace(" ", "_").replace(/:/g, "_");
}

document.querySelector("#prompt_input").addEventListener("keydown", (event) => {
    if (event.isComposing) {
        return;
    }

    // Press Shift + Enter: Inserts a line break (starts a new line) so you can type a longer paragraph.
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        if (!document.querySelector("#submit_prompt").disabled) submit_prompt();
    }
});

document.querySelector("#new_chat").addEventListener("click", reset_chat);
document.querySelector("#submit_prompt").addEventListener("click", submit_prompt);
/* ########################### chat -- end ########################### */