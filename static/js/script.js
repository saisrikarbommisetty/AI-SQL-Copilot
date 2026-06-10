const chatBox =
document.getElementById("chat-box");

const historyDiv =
document.getElementById("history");

const promptInput =
document.getElementById("prompt");

const queryCounter =
document.getElementById("queryCount");


/* ==========================
   INITIAL LOAD
========================== */

window.onload = () => {

    loadHistory();

    let count =
    localStorage.getItem(
        "query_count"
    ) || 0;

    queryCounter.innerText = count;
};


/* ==========================
   ENTER TO SEND
========================== */

promptInput.addEventListener(
    "keypress",
    function(e){

        if(e.key === "Enter"){

            sendPrompt();
        }
    }
);


/* ==========================
   SEND PROMPT
========================== */

async function sendPrompt(){

    const prompt =
    promptInput.value.trim();

    if(!prompt) return;

    addUserMessage(prompt);

    promptInput.value = "";

    showTyping();

    try{

        const response =
        await fetch("/generate",{

            method:"POST",

            headers:{
                "Content-Type":
                "application/json"
            },

            body:JSON.stringify({
                prompt:prompt
            })
        });

        const data =
        await response.json();

        removeTyping();

        addSQLResponse(
                data.sql,
                data.valid
                );

                saveConversation(
                prompt,
                data.sql,
                data.valid
                );


        updateCounter();

    }

    catch(error){

        removeTyping();

        addErrorCard();

        console.error(error);
    }
}


/* ==========================
   USER MESSAGE
========================== */

function addUserMessage(message){

    chatBox.innerHTML += `

    <div class="user-message">

        <div class="user-bubble fade-up">

            ${message}

        </div>

    </div>

    `;

    scrollBottom();
}


/* ==========================
   SQL RESPONSE
========================== */

function addSQLResponse(
    sql,
    valid
){

    chatBox.innerHTML += `

    <div class="sql-card fade-up">

        <div class="sql-header">

            <strong>

                Generated SQL

            </strong>

            <div class="action-buttons">

                <button
                    class="copy-btn"
                    onclick="copySQL(this)">

                    Copy

                </button>

                <button
                    class="download-btn"
                    onclick="downloadSQL(\`${sql}\`)">

                    Download

                </button>

            </div>

        </div>

        <pre>

<code class="language-sql">

${sql}

</code>

        </pre>

        <div class="status">

            ${
                valid
                ? "✅ SQL Validated Successfully"
                : "❌ Validation Failed"
            }

        </div>

    </div>

    `;

    if(window.hljs){

        hljs.highlightAll();
    }

    scrollBottom();
}


/* ==========================
   GEMINI ERROR
========================== */

function addErrorCard(){

    chatBox.innerHTML += `

    <div class="sql-card">

        <div class="status">

            ❌ Failed to connect to Gemini API

        </div>

    </div>

    `;

    scrollBottom();
}


/* ==========================
   TYPING
========================== */

function showTyping(){

    chatBox.innerHTML += `

    <div id="typing">

        <div class="loader"></div>

        AI is generating SQL...

    </div>

    `;

    scrollBottom();
}

function removeTyping(){

    const typing =
    document.getElementById("typing");

    if(typing){

        typing.remove();
    }
}


/* ==========================
   COPY SQL
========================== */

function copySQL(button){

    const sql =

    button
    .closest(".sql-card")
    .querySelector("code")
    .innerText;

    navigator.clipboard.writeText(sql);

    button.innerText =
    "Copied ✓";

    setTimeout(()=>{

        button.innerText =
        "Copy";

    },1500);
}


/* ==========================
   DOWNLOAD SQL
========================== */

function downloadSQL(sql){

    const blob =
    new Blob(
        [sql],
        {
            type:"text/plain"
        }
    );

    const link =
    document.createElement("a");

    link.href =
    URL.createObjectURL(blob);

    link.download =
    "query.sql";

    link.click();
}


/* ==========================
   EXAMPLES
========================== */

function fillExample(element){

    promptInput.value =
    element.innerText.trim();

    promptInput.focus();
}


/* ==========================
   HISTORY SAVE
========================== */

function saveConversation(
prompt,
sql,
valid
)
{

let history =
JSON.parse(
    localStorage.getItem(
        "sql_history"
    )
) || [];

history.unshift({

    id:Date.now(),

    prompt:prompt,

    sql:sql,

    valid:valid
});

history =
history.slice(0,20);

localStorage.setItem(
    "sql_history",
    JSON.stringify(history)
);

loadHistory();


}


/* ==========================
   LOAD HISTORY
========================== */
function loadHistory(){

    let history =
    JSON.parse(
        localStorage.getItem(
            "sql_history"
        )
    ) || [];

    historyDiv.innerHTML = "";

    history.forEach((chat,index)=>{

        historyDiv.innerHTML += `

        <div class="history-row">

            <div
                class="history-item"
                onclick="restoreConversation(${chat.id})">

                ${chat.prompt}

            </div>

            <button
                class="delete-chat"
                onclick="deleteConversation(${index})">

                ✕

            </button>

        </div>

        `;

    });

}


/* ==========================
   DELETE ONE CHAT
========================== */

function deleteConversation(index){

let history =
JSON.parse(
    localStorage.getItem(
        "sql_history"
    )
) || [];

history.splice(index,1);

localStorage.setItem(
    "sql_history",
    JSON.stringify(history)
);

loadHistory();


}


/* ==========================
   CLEAR ALL CHATS
========================== */

function clearAllChats(){

    if(confirm(
        "Delete all chat history?"
    )){

        localStorage.removeItem(
            "sql_history"
        );

        loadHistory();
    }
}


/* ==========================
   LOAD PROMPT
========================== */

function restoreConversation(id){

let history =
JSON.parse(
    localStorage.getItem(
        "sql_history"
    )
) || [];

const chat =
history.find(
    item => item.id === id
);

if(!chat) return;

chatBox.innerHTML = "";

addUserMessage(
    chat.prompt
);

addSQLResponse(
    chat.sql,
    chat.valid
);


}



/* ==========================
   QUERY COUNTER
========================== */

function updateCounter(){

    let count =
    parseInt(
        localStorage.getItem(
            "query_count"
        ) || 0
    );

    count++;

    localStorage.setItem(
        "query_count",
        count
    );

    queryCounter.innerText =
    count;
}


/* ==========================
   NEW CHAT
========================== */

function newChat(){

    chatBox.innerHTML = `

    <div class="welcome-card">

        <div class="welcome-icon">

            🚀

        </div>

        <h2>

            Welcome to AI SQL Copilot

        </h2>

        <p>

            Generate SQL from
            Natural Language Instantly

        </p>

    </div>

    `;

    promptInput.focus();
}


/* ==========================
   SCROLL
========================== */

function scrollBottom(){

    chatBox.scrollTop =
    chatBox.scrollHeight;
}