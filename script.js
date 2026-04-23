const courses = [
  {
    title: "CLUBE DO LIVRO",
    url: "https://www.youtube.com/playlist?list=PLu5ZEu6dfd9mztlB4iWdVwhS2lBvyiWiR",
    cover:
      "linear-gradient(135deg, rgba(108, 21, 48, 0.12), rgba(212, 176, 106, 0.14)), url('imagens/CLUBE DO LIVRO.jpg')"
  },
  {
    title: "JORNADA MFV 4.0",
    url: "https://www.youtube.com/playlist?list=PLu5ZEu6dfd9kFmcPvqb_7vgZOuheajWLJ",
    cover:
      "linear-gradient(135deg, rgba(108, 21, 48, 0.12), rgba(45, 10, 18, 0.16)), url('imagens/jornada-mfv-4.jpg')"
  },
  {
    title: "MENTORIA VR",
    url: "https://www.youtube.com/playlist?list=PLu5ZEu6dfd9kyYCXNM4SFAoTo4fslFP3d",
    cover:
      "linear-gradient(135deg, rgba(107, 82, 34, 0.12), rgba(108, 21, 48, 0.14)), url('imagens/mentoria-vr.jpg')"
  },
  {
    title: "JORNADA MFV 3.0",
    url: "https://www.youtube.com/playlist?list=PLu5ZEu6dfd9mm3vvNzod3JsrlOvQfO_7b",
    cover:
      "linear-gradient(135deg, rgba(108, 21, 48, 0.1), rgba(212, 176, 106, 0.14)), url('imagens/jornada-mfv-3.jpg')"
  },
  {
    title: "FORMAÇÃO EDF",
    url: "https://www.youtube.com/playlist?list=PLu5ZEu6dfd9lus6BHN8zv56UaEUF2fSq3",
    cover:
      "linear-gradient(135deg, rgba(43, 77, 52, 0.1), rgba(212, 176, 106, 0.14)), url('imagens/formacao-edf.jpg')"
  },
  {
    title: "CLUBE ESCRITORES COM RIQUEZA",
    url: "https://www.youtube.com/playlist?list=PLu5ZEu6dfd9nx-b0gthsTn8OQylmXCUom",
    cover:
      "linear-gradient(135deg, rgba(108, 21, 48, 0.1), rgba(150, 58, 80, 0.12)), url('imagens/clube-escritores.jpg')"
  },
  {
    title: "JORNADA CR",
    url: "https://www.youtube.com/playlist?list=PLu5ZEu6dfd9nsp-t0UsA2GVPa-rEvW6E3",
    cover:
      "linear-gradient(135deg, rgba(96, 36, 54, 0.08), rgba(212, 176, 106, 0.12)), url('imagens/JORNADA CR.jpg')"
  }
];

const USERS_KEY = "portal-users";
const CURRENT_USER_KEY = "portal-current-user";

const courseGrid = document.querySelector("#course-grid");
const courseTemplate = document.querySelector("#course-template");
const searchInput = document.querySelector("#search");
const authModal = document.querySelector("#auth-modal");
const authStatus = document.querySelector("#auth-status");
const authTrigger = document.querySelector("#auth-trigger");
const loginTab = document.querySelector("#login-tab");
const registerTab = document.querySelector("#register-tab");
const authForm = document.querySelector("#auth-form");
const nameInput = document.querySelector("#name-input");
const authSubmit = document.querySelector("#auth-submit");
const authFeedback = document.querySelector("#auth-feedback");
const authCourseMessage = document.querySelector("#auth-course-message");

let authMode = "login";
let pendingCourse = null;

function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

function setUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem(CURRENT_USER_KEY) || "null");
}

function setCurrentUser(user) {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

function clearCurrentUser() {
  localStorage.removeItem(CURRENT_USER_KEY);
}

function updateAuthUI() {
  if (!authStatus || !authTrigger) {
    return;
  }

  const currentUser = getCurrentUser();
  authStatus.textContent = "Login";
  authTrigger.textContent = currentUser ? "Sair" : "Entrar";
  authTrigger.dataset.action = currentUser ? "logout" : "open";
}

function setAuthMode(mode) {
  if (!loginTab || !registerTab || !nameInput || !authSubmit || !authFeedback) {
    return;
  }

  authMode = mode;
  const isRegister = mode === "register";

  loginTab.classList.toggle("is-active", !isRegister);
  registerTab.classList.toggle("is-active", isRegister);
  nameInput.parentElement.hidden = !isRegister;
  nameInput.toggleAttribute("required", isRegister);
  authSubmit.textContent = isRegister ? "Criar conta" : "Entrar";
  authFeedback.textContent = "";
}

function openModal(course = null) {
  if (!authModal || !authCourseMessage) {
    return;
  }

  pendingCourse = course;
  authCourseMessage.textContent = course
    ? `Faça login para liberar o acesso ao curso "${course.title}".`
    : "Entre ou crie sua conta para acessar os cursos.";
  authModal.classList.remove("hidden");
}

function closeModal() {
  if (!authModal || !authForm || !authFeedback) {
    return;
  }

  authModal.classList.add("hidden");
  pendingCourse = null;
  authForm.reset();
  authFeedback.textContent = "";
}

function redirectToCourseIfPossible() {
  if (!pendingCourse) {
    closeModal();
    return;
  }

  window.location.href = pendingCourse.url;
  closeModal();
}

function handleRegister(formData) {
  const users = getUsers();
  const name = formData.get("name").toString().trim();
  const email = formData.get("email").toString().trim().toLowerCase();
  const password = formData.get("password").toString();

  if (!name) {
    authFeedback.textContent = "Informe seu nome para criar a conta.";
    return;
  }

  const existingUser = users.find((user) => user.email === email);
  if (existingUser) {
    authFeedback.textContent = "Já existe uma conta com esse e-mail.";
    return;
  }

  users.push({ name, email, password });
  setUsers(users);
  setCurrentUser({ name, email });
  updateAuthUI();
  authFeedback.textContent = "Conta criada com sucesso.";
  redirectToCourseIfPossible();
}

function handleLogin(formData) {
  const email = formData.get("email").toString().trim().toLowerCase();
  const password = formData.get("password").toString();
  const users = getUsers();
  const matchedUser = users.find((user) => user.email === email && user.password === password);

  if (!matchedUser) {
    authFeedback.textContent = "E-mail ou senha inválidos.";
    return;
  }

  setCurrentUser({ name: matchedUser.name, email: matchedUser.email });
  updateAuthUI();
  authFeedback.textContent = "Login realizado com sucesso.";
  redirectToCourseIfPossible();
}

function handleAuthSubmit(event) {
  event.preventDefault();
  const formData = new FormData(authForm);

  if (authMode === "register") {
    handleRegister(formData);
    return;
  }

  handleLogin(formData);
}

function handleCourseAccess(course) {
  if (!getCurrentUser()) {
    setAuthMode("login");
    openModal(course);
    return;
  }

  window.location.href = course.url;
}

function createCourseCard(course) {
  const node = courseTemplate.content.cloneNode(true);
  const card = node.querySelector(".course-card");
  const cover = node.querySelector(".course-cover");
  const title = node.querySelector(".course-title");
  const button = node.querySelector(".open-course-button");
  const openCourse = () => handleCourseAccess(course);

  cover.style.backgroundImage = course.cover;
  title.textContent = course.title;
  card.addEventListener("click", openCourse);
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    openCourse();
  });

  return node;
}

function renderCourses() {
  if (!courseGrid || !courseTemplate || !searchInput) {
    return;
  }

  const term = searchInput.value.trim().toLowerCase();
  const filteredCourses = courses.filter((course) => course.title.toLowerCase().includes(term));

  courseGrid.innerHTML = "";

  if (!filteredCourses.length) {
    const emptyState = document.createElement("div");
    emptyState.className = "empty-state";
    emptyState.textContent = "Nenhum curso encontrado para essa busca.";
    courseGrid.appendChild(emptyState);
    return;
  }

  filteredCourses.forEach((course) => {
    courseGrid.appendChild(createCourseCard(course));
  });
}

if (authTrigger) {
  authTrigger.addEventListener("click", () => {
    if (authTrigger.dataset.action === "logout") {
      clearCurrentUser();
      updateAuthUI();
      return;
    }

    setAuthMode("login");
    openModal();
  });
}

if (loginTab) {
  loginTab.addEventListener("click", () => setAuthMode("login"));
}

if (registerTab) {
  registerTab.addEventListener("click", () => setAuthMode("register"));
}

if (authForm) {
  authForm.addEventListener("submit", handleAuthSubmit);
}

if (searchInput) {
  searchInput.addEventListener("input", renderCourses);
}

if (authModal) {
  authModal.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }

    if (target.dataset.closeModal === "true") {
      closeModal();
    }
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && authModal && !authModal.classList.contains("hidden")) {
    closeModal();
  }
});

setAuthMode("login");
updateAuthUI();
renderCourses();
