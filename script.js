const topicInput = document.getElementById("topicInput");
const addBtn = document.getElementById("addBtn");
const topicList = document.getElementById("topicList");

let topics = JSON.parse(localStorage.getItem("myStudyTopics")) || [];

function saveTopics() {
    localStorage.setItem("myStudyTopics", JSON.stringify(topics));
}

function showTopics() {
    topicList.innerHTML = "";

    topics.forEach((item, index) => {
        const li = document.createElement("li");
        if (item.done) {
            li.classList.add("done");
        }

        const span = document.createElement("span");
        span.textContent = item.text;
        span.style.cursor = "pointer";
        span.addEventListener("click", () => {
            topics[index].done = !topics[index].done;
            saveTopics();
            showTopics();
        });

        const delBtn = document.createElement("button");
        delBtn.textContent = "Delete";
        delBtn.className = "delete-btn";
        delBtn.addEventListener("click", () => {
            topics.splice(index, 1);
            saveTopics();
            showTopics();
        });

        li.appendChild(span);
        li.appendChild(delBtn);
        topicList.appendChild(li);
    });
}

function addTopic() {
    const text = topicInput.value.trim();
    if (text === "") return;

    topics.push({ text: text, done: false });
    topicInput.value = "";
    saveTopics();
    showTopics();
}

addBtn.addEventListener("click", addTopic);
topicInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        addTopic();
    }
});

showTopics();
