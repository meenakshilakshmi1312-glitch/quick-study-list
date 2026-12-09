const subjectInput = document.getElementById("subject-input");
const subjectEmoji = document.getElementById("subject-emoji");
const subheadingInput = document.getElementById("subheading-input");
const moduleSelect = document.getElementById("module-select");
const customModuleInput = document.getElementById("custom-module-input");
const addSubjectBtn = document.getElementById("add-subject-btn");
const subjectsContainer = document.getElementById("subjects-container");
const progressFill = document.getElementById("progress-fill");
const progressPercent = document.getElementById("progress-percent");
const progressStatus = document.getElementById("progress-status");

let studyData = JSON.parse(localStorage.getItem("aestheticStudyChecklistV2")) || [
  {
    id: Date.now(),
    emoji: "🧪",
    title: "Chemistry",
    subheading: "Physical & Solutions",
    module: "Module 1",
    topics: [
      { id: Date.now() + 1, text: "Reverse osmosis", done: true },
      { id: Date.now() + 2, text: "Raoult's law & colligative properties", done: false }
    ]
  }
];

moduleSelect.addEventListener("change", () => {
  if (moduleSelect.value === "Custom") {
    customModuleInput.classList.remove("hidden");
    customModuleInput.focus();
  } else {
    customModuleInput.classList.add("hidden");
    customModuleInput.value = "";
  }
});

function saveData() {
  localStorage.setItem("aestheticStudyChecklistV2", JSON.stringify(studyData));
}

function updateProgressGraph() {
  let totalTopics = 0;
  let completedTopics = 0;

  studyData.forEach((subject) => {
    totalTopics += subject.topics.length;
    completedTopics += subject.topics.filter((t) => t.done).length;
  });

  const percent = totalTopics === 0 ? 0 : Math.round((completedTopics / totalTopics) * 100);

  progressFill.style.width = `${percent}%`;
  progressPercent.textContent = `${percent}%`;

  if (percent >= 75) {
    progressFill.classList.add("goal-green");
    progressPercent.classList.add("goal-green");
  } else {
    progressFill.classList.remove("goal-green");
    progressPercent.classList.remove("goal-green");
  }

  if (totalTopics === 0) {
    progressStatus.textContent = "✨ Add a New Subject, Subheading, Module & bullet topics to track!";
  } else if (percent === 100) {
    progressStatus.textContent = `🎉 Amazing! All ${totalTopics} bullet topics completed!`;
  } else if (percent >= 75) {
    progressStatus.textContent = `💚 Awesome momentum! ${completedTopics}/${totalTopics} done — Graph turned green!`;
  } else {
    progressStatus.textContent = `📖 ${completedTopics} of ${totalTopics} bullet topics completed. Reach 75% to turn the graph green!`;
  }
}

function getSelectedModule() {
  if (moduleSelect.value === "Custom") {
    return customModuleInput.value.trim() || "Custom Module";
  }
  return moduleSelect.value;
}

function addSubject() {
  const title = subjectInput.value.trim();
  const subheading = subheadingInput.value.trim();
  const moduleName = getSelectedModule();

  if (!title) {
    subjectInput.focus();
    return;
  }

  studyData.push({
    id: Date.now(),
    emoji: subjectEmoji.value,
    title,
    subheading,
    module: moduleName,
    topics: []
  });

  subjectInput.value = "";
  subheadingInput.value = "";
  customModuleInput.value = "";
  if (moduleSelect.value === "Custom") {
    moduleSelect.value = "Module 1";
    customModuleInput.classList.add("hidden");
  }

  saveData();
  renderApp();
}

function deleteSubject(subjectId) {
  studyData = studyData.filter((s) => s.id !== subjectId);
  saveData();
  renderApp();
}

function addTopic(subjectId, text) {
  const cleanText = text.trim();
  if (!cleanText) return;

  const subject = studyData.find((s) => s.id === subjectId);
  if (!subject) return;

  subject.topics.push({
    id: Date.now(),
    text: cleanText,
    done: false
  });

  saveData();
  renderApp();
}

function toggleTopic(subjectId, topicId) {
  const subject = studyData.find((s) => s.id === subjectId);
  if (!subject) return;

  const topic = subject.topics.find((t) => t.id === topicId);
  if (topic) {
    topic.done = !topic.done;
    saveData();
    renderApp();
  }
}

function deleteTopic(subjectId, topicId) {
  const subject = studyData.find((s) => s.id === subjectId);
  if (!subject) return;

  subject.topics = subject.topics.filter((t) => t.id !== topicId);
  saveData();
  renderApp();
}

function renderApp() {
  subjectsContainer.innerHTML = "";

  studyData.forEach((subject) => {
    const doneCount = subject.topics.filter((t) => t.done).length;
    const totalCount = subject.topics.length;
    const isAllDone = totalCount > 0 && doneCount === totalCount;

    const card = document.createElement("div");
    card.className = "subject-card";

    card.innerHTML = `
      <div class="subject-header">
        <div>
          <div class="subject-title">
            <span>${subject.emoji} ${subject.title}</span>
            <span class="subject-badge ${isAllDone ? "done" : ""}">${doneCount}/${totalCount}</span>
          </div>
          ${subject.subheading ? `<div class="subject-subheading">🏷️ ${subject.subheading}</div>` : ""}
          <span class="subject-module-tag">🧩 ${subject.module}</span>
        </div>
        <button class="delete-subject-btn" type="button">Remove</button>
      </div>
      <div class="topic-input-row">
        <input type="text" class="topic-input" placeholder="• Add bullet point under ${subject.title}..." />
        <button class="add-topic-btn" type="button">+ Point</button>
      </div>
      <ul class="topic-list"></ul>
    `;

    card.querySelector(".delete-subject-btn").addEventListener("click", () => {
      deleteSubject(subject.id);
    });

    const topicInput = card.querySelector(".topic-input");
    const addTopicBtn = card.querySelector(".add-topic-btn");

    addTopicBtn.addEventListener("click", () => addTopic(subject.id, topicInput.value));
    topicInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") addTopic(subject.id, topicInput.value);
    });

    const ul = card.querySelector(".topic-list");
    subject.topics.forEach((topic) => {
      const li = document.createElement("li");
      li.className = `topic-item ${topic.done ? "completed" : ""}`;
      li.innerHTML = `
        <div class="topic-left">
          <span class="bullet-dot">${topic.done ? "✅" : "•"}</span>
          <span class="topic-text">${topic.text}</span>
        </div>
        <button class="delete-topic-btn" type="button" title="Delete point">✕</button>
      `;

      li.querySelector(".topic-left").addEventListener("click", () => {
        toggleTopic(subject.id, topic.id);
      });

      li.querySelector(".delete-topic-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        deleteTopic(subject.id, topic.id);
      });

      ul.appendChild(li);
    });

    subjectsContainer.appendChild(card);
  });

  updateProgressGraph();
}

addSubjectBtn.addEventListener("click", addSubject);
subjectInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") addSubject();
});

renderApp();
