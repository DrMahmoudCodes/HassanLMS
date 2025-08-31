// 🔹 استبدل بـ Spreadsheet ID بتاعك
const SPREADSHEET_ID = "1c7UWBO_oRqzKRWFkLIw3owb4wyu_qOgArgVX8fkY2nQ";

// 🔹 خرائط الصفحات (sheet names)
const SHEETS = {
  users: "users",
  courses: "courses",
  quizzes: "quizes",
  activities: "activities"
};

// -----------------------------------------------------------------
// Loading Handlers

// -----------------------------------------------------------------
function showLoading(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.innerHTML = '<div class="loading-spinner">Loading...</div>';
  }
}

function hideLoading(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.innerHTML = '';
  }
}

// -----------------------------------------------------------------
// API Call Wrapper (Opensheet)
// -----------------------------------------------------------------
async function apiCall(sheetName) {
  try {
    const url = `https://opensheet.elk.sh/${SPREADSHEET_ID}/${sheetName}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Opensheet API Error:', error);
    throw error;
  }
}

// -----------------------------------------------------------------
// Safe Getter
// -----------------------------------------------------------------
function safeGet(obj, path, fallback = null) {
  return path.split('.').reduce((current, key) => current && current[key], obj) || fallback;
}

// -----------------------------------------------------------------
// Routing & Initialization
// -----------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  try {
    if (document.querySelector('.login-container')) {
      handleLoginPage();
    } else if (document.title.includes('Learner Dashboard')) {
      handleLearnerDashboard();
    } else if (document.title.includes('Admin Dashboard')) {
      handleAdminDashboard();
    }

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', logout);
    }
  } catch (error) {
    console.error('Initialization Error:', error);
    showErrorMessage('Failed to initialize application');
  }
});

function logout() {
  sessionStorage.removeItem('lmsUser');
  window.location.href = 'index.html';
}

function showErrorMessage(message, elementId = 'error-message') {
  const errorElement = document.getElementById(elementId);
  if (errorElement) {
    errorElement.textContent = message;
    errorElement.style.display = 'block';
  } else {
    alert(message);
  }
}

// -----------------------------------------------------------------
// LOGIN PAGE LOGIC (via opensheet users sheet)
// -----------------------------------------------------------------
function handleLoginPage() {
  const user = JSON.parse(sessionStorage.getItem('lmsUser') || 'null');
  if (user && user.id && user.role) {
    window.location.href = user.role === 'Admin' ? 'admin.html' : 'learner.html';
    return;
  }

  const loginForm = document.getElementById('login-form');
  if (!loginForm) return;

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = e.target.username?.value?.trim();
    const password = e.target.password?.value;

    if (!username || !password) {
      showErrorMessage('Please enter both username and password');
      return;
    }

    try {
      const users = await apiCall(SHEETS.users);
      const matchedUser = users.find(
        u => u.UserName === username && u.Password === password
      );

      if (matchedUser) {
        sessionStorage.setItem('lmsUser', JSON.stringify(matchedUser));
        window.location.href = matchedUser.Role === 'Admin' ? 'admin.html' : 'learner.html';
      } else {
        showErrorMessage('Invalid username or password');
      }
    } catch (err) {
      showErrorMessage('Login failed. Please try again.');
    }
  });
}

// -----------------------------------------------------------------
// LEARNER DASHBOARD (example using opensheet)
// -----------------------------------------------------------------
async function handleLearnerDashboard() {
  const user = JSON.parse(sessionStorage.getItem('lmsUser') || 'null');
  if (!user || user.Role !== 'Learner') {
    window.location.href = 'index.html';
    return;
  }

  document.getElementById('learner-name').textContent = user.Name || 'Unknown User';

  showLoading('progress-container');
  showLoading('performance-container');
  showLoading('lesson-container');

  try {
    const courses = await apiCall(SHEETS.courses);
    const quizzes = await apiCall(SHEETS.quizzes);

    updateProgressBar(courses.filter(c => c.StudentID === user.ID));
    renderPerformanceWheel('quiz-performance', quizzes.filter(q => q.StudentID === user.ID), 'Grade', 'FullMark');
    updateLessonList(courses.filter(c => c.StudentID === user.ID));

  } catch (err) {
    showErrorMessage('Failed to load learner dashboard', 'dashboard-error');
  }
}

// -----------------------------------------------------------------
// ADMIN DASHBOARD (example using opensheet)
// -----------------------------------------------------------------
async function handleAdminDashboard() {
  const user = JSON.parse(sessionStorage.getItem('lmsUser') || 'null');
  if (!user || user.Role !== 'Admin') {
    window.location.href = 'index.html';
    return;
  }

  showLoading('ranking-container');
  showLoading('feedback-container');

  try {
    const users = await apiCall(SHEETS.users);
    const quizzes = await apiCall(SHEETS.quizzes);

    populateAdminLists(users, quizzes);
    populateFeedbackManager(users);

  } catch (err) {
    showErrorMessage('Failed to load admin dashboard', 'admin-error');
  }
}
