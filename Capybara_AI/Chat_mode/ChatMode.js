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
    </system_instructions>
`;

// === Session isolation for independent chatrooms ===
let sessionId = 1;  // Tracks which session is active
let abortController = new AbortController();  // For cancelling in-progress requests

let chat_index = 1;
let chat_history = [
    {
        "role": "system",
        "content": systemInstruction
    },
];

let current_file_path = await fetch("../src/bridgeDB.php?action=get_history_path", { method: "GET" });
current_file_path = await current_file_path.json();

let taiwanNow = new Date().toLocaleString("sv-SE", { timeZone: "Asia/Taipei" }).replace(" ", "_").replace(/:/g, "_");
current_file_path += `/Chat/${taiwanNow}.json`;

async function updateHistoryFile() {
    try {
        const response = await fetch("../src/bridgeDB.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "update_history_file_Chat",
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

const urlParams = new URLSearchParams(window.location.search);
const fileName = urlParams.get("fileName");

if (fileName) {
    const historyData = await fetch(`../src/bridgeDB.php?action=load_chat_history&fileName=${fileName}`, { method: "GET" });
    chat_history = await historyData.json();

    if (chat_history === "failed") {  // load failed -> create new chat history
        console.log("Failed to load chat history.");
        reset_chat();
    } else {  // load success -> update history file & delete old file
        // update the timestamp with the displayed name onto MySQL DB
        const timeUpdated = fetch("../src/bridgeDB.php?action=update_history_time", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "update_history_time",
                displayedName: chat_history[1]["content"],
                fileName: fileName,
                timestamp: taiwanNow,
            }),
        });

        // update the file data in the file system
        const fileUpdated = updateHistoryFile();

        await Promise.all([timeUpdated, fileUpdated]);
        await fetch("../src/bridgeDB.php", {
            method: "POST",
            body: JSON.stringify({
                action: "delete_chat",
                fileName: fileName,
            }),
        });

        const chatroom = document.querySelector(".chat_content");
        for (let i = 1; i < chat_history.length; i++) {  // 0 -> System Prompt
            // odd -> User
            chatroom.insertAdjacentHTML("beforeend", `
                <div class="user_chat">
                    <img class="user_avatar" src="user.png" alt="user">
                    <span class="user_saying">${chat_history[i++]["content"]}</span>
                </div>
            `);
            
            // even -> Bot
            chatroom.insertAdjacentHTML("beforeend", `
                <div class="bot_chat">
                    <img class="bot_avatar" src="capy.png" alt="bot">
                    <span class="bot_saying" id="chat_${chat_index++}">${marked.parse(chat_history[i]["content"])}</span>
                </div>
            `);
        }
        chatroom.scrollTop = chatroom.scrollHeight;
    }
}

async function get_response(currentSessionId) {
    const chatroom = document.querySelector(".chat_content");

    try {
        const response = await fetch("http://localhost:3011/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages: chat_history }),
            signal: abortController.signal,  // Allow cancellation
        });

        // If session changed, stop processing
        if (currentSessionId !== sessionId) return;

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        let bot_response = document.querySelector(`#chat_${chat_index}`);
        let see = document.querySelector(`#capy_thinking_${chat_index++}`);

        let full_response = "";

        while (true) {
            // Check if session is still active
            if (currentSessionId !== sessionId) {
                reader.cancel();
                return;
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
                        }
                    } catch (e) {
                        // Skip invalid JSON
                    }
                }
            }
        }

        // Only update state if session is still active
        if (currentSessionId !== sessionId) return;

        chat_history.push(
            {
                "role": "assistant",
                "content": full_response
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

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function submit_prompt() {
    const user_prompt = document.getElementById("prompt_input");
    if (!user_prompt.value.trim().length) return;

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

    // TODO: Upload the first user's query to the mysql database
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

    // Capture current session ID for this request
    const currentSessionId = sessionId;

    setTimeout(async () => {
        // Check if session is still valid before proceeding
        if (currentSessionId !== sessionId) return;

        chatroom.insertAdjacentHTML("beforeend", `
            <div class="bot_chat">
                <img class="bot_avatar" src="capy.png" alt="bot">
                <span class="capy_thinking" id="capy_thinking_${chat_index}">thinking...</span>
                <span class="bot_saying" id="chat_${chat_index}"></span>
            </div>
        `);
        chatroom.scrollTop = chatroom.scrollHeight;

        chat_history.push(
            {
                "role": "user",
                "content": prompt
            },
        );

        await get_response(currentSessionId);
        
        // Only save history if session is still active
        if (currentSessionId === sessionId) {
            await updateHistoryFile();
        }
    }, 500);
}

async function reset_chat() {
    // === Abort any in-progress requests ===
    abortController.abort();  // Cancel pending fetch
    abortController = new AbortController();  // Create fresh controller for new session
    sessionId++;  // Increment session ID to invalidate old callbacks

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

    // Reset UI and state
    document.querySelector(".chat_content").innerHTML = "";
    chat_index = 1;
    chat_history = [
        {
            "role": "system",
            "content": systemInstruction
        },
    ];
    document.querySelector("#submit_prompt").disabled = false;
    taiwanNow = new Date().toLocaleString("sv-SE", { timeZone: "Asia/Taipei" }).replace(" ", "_").replace(/:/g, "_");
}

document.querySelector("#prompt_input").addEventListener("keydown", (event) => {
    if (event.isComposing) {
        return;
    }

    if (event.key === "Enter" && !event.shiftKey) {  // Press Shift + Enter: Inserts a line break (starts a new line) so you can type a longer paragraph.
        event.preventDefault();
        if (!document.querySelector("#submit_prompt").disabled) submit_prompt();
    }
});

document.querySelector("#new_chat").addEventListener("click", reset_chat);
document.querySelector("#submit_prompt").addEventListener("click", submit_prompt);