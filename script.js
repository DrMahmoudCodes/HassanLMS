// -----------------------------------------------------------------
// CONFIGURATION
// -----------------------------------------------------------------
const SPREADSHEET_ID = "1c7UWBO_oRqzKRWFkLIw3owb4wyu_qOgArgVX8fkY2nQ";

// 🔹 خرائط الصفحات (sheet names)
const SHEETS = {
  users: "users",
  courses: "courses",
  quizzes: "quizes",
  activities: "activities"
};


async function apiCalll(sheetName) {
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

// IMPORTANT: Replace this with the Web app URL you got from deploying Google Apps Script
const API_URL1 = "https://script.google.com/macros/s/AKfycbxSMfp7xLPb4smmXT5jb0GRgqHrsdYWrUZpKRjnekdgtPhDyArWsebwkncKJ6jKyV-mHQ/exec";
const API_URL = "https://script.google.com/macros/s/AKfycbzMMgfvms5ovgaJCPOoIqKAHg4x9Om3n_B6iSVyzAK5fOT4s1TQHozDv-4e8H7dL7aBUA/exec";

// -----------------------------------------------------------------
// ROUTING & INITIALIZATION
// -----------------------------------------------------------------
// document.addEventListener('DOMContentLoaded', () => {
//     // Check which page we are on
//     if (document.querySelector('.login-container')) {
//         handleLoginPage();
//     } else if (document.title.includes('Learner Dashboard')) {
//         handleLearnerDashboard();
//     } else if (document.title.includes('Admin Dashboard')) {
//         handleAdminDashboard();
//     }
    
//     // Universal logout button handler
//     const logoutBtn = document.getElementById('logout-btn');
//     if (logoutBtn) {
//         logoutBtn.addEventListener('click', logout);
//     }
// });

// function logout() {
//     sessionStorage.removeItem('lmsUser');
//     window.location.href = 'index.html';
// }

// -----------------------------------------------------------------
// LOGIN PAGE LOGIC
// -----------------------------------------------------------------
// function handleLoginPage() {
//     // If user is already logged in, redirect them
//     const user = JSON.parse(sessionStorage.getItem('lmsUser'));
//     if (user) {
//         window.location.href = user.role === 'Admin' ? 'admin.html' : 'learner.html';
//         return;
//     }

//     const loginForm = document.getElementById('login-form');
//     loginForm.addEventListener('submit', async (e) => {
//         e.preventDefault();
//         const username = e.target.username.value;
//         const password = e.target.password.value;
//         const errorMessage = document.getElementById('error-message');

//         try {
//             const response = await fetch(API_URL, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify({ action: 'login', username, password }),
//             });
//             const result = await response.json();

//             if (result.success) {
//                 // Store user info in session storage
//                 sessionStorage.setItem('lmsUser', JSON.stringify(result.user));
//                 // Redirect based on role
//                 window.location.href = result.user.role === 'Admin' ? 'admin.html' : 'learner.html';
//             } else {
//                 errorMessage.textContent = result.message;
//             }
//         } catch (error) {
//             errorMessage.textContent = 'An error occurred. Please try again.';
//             console.error('Login Error:', error);
//         }
//     });
// }

// -----------------------------------------------------------------
// LEARNER DASHBOARD LOGIC
// -----------------------------------------------------------------
// async function handleLearnerDashboard() {
//     const user = JSON.parse(sessionStorage.getItem('lmsUser'));
//     if (!user || user.role !== 'Learner') {
//         window.location.href = 'index.html'; // Redirect if not a logged-in learner
//         return;
//     }

//     document.getElementById('learner-name').textContent = user.name;
    
//     // Fetch all data for this learner
//     const data = await fetch(`${API_URL}?action=getLearnerData&userId=${user.id}`).then(res => res.json());

//     // 1. Course Progress Bar
//     const totalLessons = data.courses[0] ? data.courses[0].TotalLessons : 0;
//     const completedLessons = new Set(data.courses.map(c => c.LessonNumber)).size;
//     const progressPercentage = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;
    
//     document.getElementById('progress-bar').style.width = `${progressPercentage}%`;
//     document.getElementById('progress-text').textContent = `${completedLessons} / ${totalLessons} Lessons Completed`;
    
//     // 2. Performance Wheels
//     renderPerformanceWheel('quiz-performance', data.quizzes, 'Grade', 'FullMark');
//     renderPerformanceWheel('activity-performance', data.activities, 'Grade', 'FullMark');
    
//     // 3. Lesson Visits
//     const lessonList = document.getElementById('lesson-list');
//     data.courses.forEach(course => {
//         const li = document.createElement('li');
//         li.textContent = `Lesson ${course.LessonNumber} (${course.LessonType}) - ${course.Visits} visits`;
//         lessonList.appendChild(li);
//     });

//     // We need all students' data to calculate rank, so let's fetch it
//     // In a real-world scenario, you might create a separate, leaner API endpoint for this
//     const allStudentData = await fetch(`${API_URL}?action=getAdminData`).then(res => res.json());
//     calculateAndDisplayRank(user.id, allStudentData.quizzes);
// }

// function renderPerformanceWheel(elementId, items, scoreKey, maxScoreKey) {
//     const totalScore = items.reduce((sum, item) => sum + item[scoreKey], 0);
//     const totalMaxScore = items.reduce((sum, item) => sum + item[maxScoreKey], 0);
//     const percentage = totalMaxScore > 0 ? Math.round((totalScore / totalMaxScore) * 100) : 0;
    
//     const element = document.getElementById(elementId);
//     element.textContent = `${percentage}%`;

//     let color = 'var(--danger-color)';
//     if (percentage >= 85) color = 'var(--success-color)';
//     else if (percentage >= 60) color = 'var(--warning-color)';
    
//     element.style.background = `conic-gradient(${color} ${percentage}%, var(--light-grey) 0)`;
// }

// function calculateAndDisplayRank(currentUserId, allQuizzes) {
//     const studentScores = {};
//     allQuizzes.forEach(quiz => {
//         if (!studentScores[quiz.StudentID]) {
//             studentScores[quiz.StudentID] = { total: 0, count: 0 };
//         }
//         studentScores[quiz.StudentID].total += quiz.Grade;
//         studentScores[quiz.StudentID].count++;
//     });

//     const studentAverages = Object.keys(studentScores).map(id => ({
//         id: parseInt(id),
//         avg: studentScores[id].total / studentScores[id].count,
//     }));

//     studentAverages.sort((a, b) => b.avg - a.avg);
//     const rank = studentAverages.findIndex(student => student.id === currentUserId) + 1;
    
//     document.getElementById('learner-rank').textContent = `#${rank} out of ${studentAverages.length} learners`;
// }

// -----------------------------------------------------------------
// ADMIN DASHBOARD LOGIC
// -----------------------------------------------------------------
// async function handleAdminDashboard() {
//     const user = JSON.parse(sessionStorage.getItem('lmsUser'));
//     if (!user || user.role !== 'Admin') {
//         window.location.href = 'index.html'; // Redirect if not an admin
//         return;
//     }
    
//     const data = await fetch(`${API_URL}?action=getAdminData`).then(res => res.json());
    
//     // 1. Populate Rankings & At-Risk lists
//     populateAdminLists(data.users, data.quizzes);
    
//     // 2. Feedback Management
//     populateFeedbackManager(data.users);
// }

// function populateAdminLists(users, quizzes) {
//     const rankingList = document.getElementById('ranking-list');
//     const atRiskList = document.getElementById('at-risk-list');
    
//     const studentAverages = {};
//     users.forEach(u => studentAverages[u.ID] = { name: u.Name, total: 0, count: 0 });

//     quizzes.forEach(q => {
//         if (studentAverages[q.StudentID]) {
//             studentAverages[q.StudentID].total += q.Grade;
//             studentAverages[q.StudentID].count++;
//         }
//     });

//     const rankedStudents = Object.keys(studentAverages).map(id => {
//         const avg = studentAverages[id].count > 0 ? (studentAverages[id].total / studentAverages[id].count) : 0;
//         return { id, name: studentAverages[id].name, avg };
//     }).sort((a, b) => b.avg - a.avg);

//     rankedStudents.forEach(student => {
//         const li = document.createElement('li');
//         li.textContent = `${student.name} - Average: ${student.avg.toFixed(1)}%`;
//         rankingList.appendChild(li);

//         // Identify at-risk learners (e.g., average < 60%)
//         if (student.avg < 60 && student.count > 0) {
//             const riskLi = document.createElement('li');
//             riskLi.textContent = `${student.name} - Avg: ${student.avg.toFixed(1)}%`;
//             atRiskList.appendChild(riskLi);
//         }
//     });
// }

// function populateFeedbackManager(users) {
//     const select = document.getElementById('student-select');
//     users.forEach(user => {
//         const option = document.createElement('option');
//         option.value = user.ID;
//         option.textContent = user.Name;
//         select.appendChild(option);
//     });

//     document.getElementById('send-feedback-btn').addEventListener('click', async () => {
//         const userId = select.value;
//         const feedback = document.getElementById('feedback-text').value;
//         const statusEl = document.getElementById('feedback-status');
        
//         statusEl.textContent = 'Sending...';
        
//         const response = await fetch(API_URL, {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify({ action: 'updateFeedback', userId, feedback }),
//         }).then(res => res.json());

//         if (response.success) {
//             statusEl.textContent = 'Feedback sent successfully!';
//             document.getElementById('feedback-text').value = '';
//         } else {
//             statusEl.textContent = 'Failed to send feedback.';
//         }
//     });
// }










// ########################################################################

//const API_URL = "https://script.google.com/macros/s/AKfycbyE5whFy-LKi_kvAuKvsxiggmzUavfRpKIHOZ8xw3CCZnERyGSWSXBJ0QWmT_OYL04gTQ/exec";

// -----------------------------------------------------------------
// UTILITY FUNCTIONS
// -----------------------------------------------------------------

// Loading spinner utility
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

// API call wrapper with error handling
async function apiCall(url, options = {}) {
    try {
        const response = await fetch(url, options);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        
        // Check if API returned an error
        if (data.success === false) {
            throw new Error(data.error || data.message || 'API call failed');
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Safe data access with fallbacks
function safeGet(obj, path, fallback = null) {
    return path.split('.').reduce((current, key) => current && current[key], obj) || fallback;
}

// -----------------------------------------------------------------
// ROUTING & INITIALIZATION
// -----------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
    try {
        // Check which page we are on
        if (document.querySelector('.login-container')) {
            handleLoginPage();
        } else if (document.title.includes('Learner Dashboard')) {
            handleLearnerDashboard();
        } else if (document.title.includes('Admin Dashboard')) {
            handleAdminDashboard();
        }
        
        // Universal logout button handler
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
    try {
        sessionStorage.removeItem('lmsUser');
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Logout Error:', error);
        // Force redirect even if session storage fails
        window.location.href = 'index.html';
    }
}

function showErrorMessage(message, elementId = 'error-message') {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    } else {
        alert(message); // Fallback if no error element exists
    }
}

// -----------------------------------------------------------------
// LOGIN PAGE LOGIC
// -----------------------------------------------------------------
function handleLoginPage() {
    try {
        // If user is already logged in, redirect them
        const user = JSON.parse(sessionStorage.getItem('lmsUser') || 'null');
        if (user && user.id && user.role) {
            window.location.href = user.role === 'Admin' ? 'admin.html' : 'learner.html';
            return;
        }

        const loginForm = document.getElementById('login-form');
        if (!loginForm) {
            throw new Error('Login form not found');
        }

        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const username = e.target.username?.value?.trim();
            const password = e.target.password?.value;
            const errorMessage = document.getElementById('error-message');
            const submitButton = e.target.querySelector('button[type="submit"]');

            // Clear previous errors
            if (errorMessage) {
                errorMessage.textContent = '';
                errorMessage.style.display = 'none';
            }

            // Validate inputs
            if (!username || !password) {
                showErrorMessage('Please enter both username and password');
                return;
            }

            // Disable submit button during login
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = 'Logging in...';
            }

            try {
                const result = await apiCall(API_URL, {
                    method: 'POST',
                    mode: 'no-cors',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: 'login', username, password }),
                });

                if (result.success && result.user) {
                    // Validate user object
                    if (!result.user.id || !result.user.role) {
                        throw new Error('Invalid user data received');
                    }
                    
                    // Store user info in session storage
                    sessionStorage.setItem('lmsUser', JSON.stringify(result.user));
                    
                    // Redirect based on role
                    window.location.href = result.user.role === 'Admin' ? 'admin.html' : 'learner.html';
                } else {
                    showErrorMessage(result.message || 'Login failed');
                }
            } catch (error) {
                showErrorMessage('Login failed. Please check your connection and try again.');
                console.error('Login Error:', error);
            } finally {
                // Re-enable submit button
                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = 'Login';
                }
            }
        });
    } catch (error) {
        console.error('Login Page Error:', error);
        showErrorMessage('Failed to initialize login page');
    }
}

// -----------------------------------------------------------------
// LEARNER DASHBOARD LOGIC
// -----------------------------------------------------------------
async function handleLearnerDashboard() {
    try {
        const user = JSON.parse(sessionStorage.getItem('lmsUser') || 'null');
        if (!user || user.role !== 'Learner') {
            window.location.href = 'index.html';
            return;
        }

        // Set learner name
        const learnerNameEl = document.getElementById('learner-name');
        if (learnerNameEl) {
            learnerNameEl.textContent = user.name || 'Unknown User';
        }
        
        // Show loading states
        showLoading('progress-container');
        showLoading('performance-container');
        showLoading('lesson-container');
        
        // Fetch learner data
        const response = await apiCall(`${API_URL}?action=getLearnerData&userId=${user.id}`);
        const data = response.data || response; // Handle different response structures
        
        if (!data) {
            throw new Error('No data received from server');
        }

        // 1. Course Progress Bar
        updateProgressBar(data.courses || []);
        
        // 2. Performance Wheels
        renderPerformanceWheel('quiz-performance', data.quizzes || [], 'Grade', 'FullMark');
        renderPerformanceWheel('activity-performance', data.activities || [], 'Grade', 'FullMark');
        
        // 3. Lesson Visits
        updateLessonList(data.courses || []);

        // 4. Calculate and display rank
        try {
            const allStudentData = await apiCall(`${API_URL}?action=getAdminData`);
            const adminData = allStudentData.data || allStudentData;
            calculateAndDisplayRank(user.id, adminData.quizzes || []);
        } catch (error) {
            console.error('Failed to fetch ranking data:', error);
            document.getElementById('learner-rank').textContent = 'Rank unavailable';
        }

    } catch (error) {
        console.error('Learner Dashboard Error:', error);
        showErrorMessage('Failed to load dashboard data', 'dashboard-error');
    }
}

function updateProgressBar(courses) {
    try {
        const progressBar = document.getElementById('progress-bar');
        const progressText = document.getElementById('progress-text');
        
        if (!progressBar || !progressText) {
            console.warn('Progress elements not found');
            return;
        }

        if (!courses || courses.length === 0) {
            progressBar.style.width = '0%';
            progressText.textContent = 'No courses enrolled';
            return;
        }

        // Calculate progress more accurately
        const totalLessons = courses.reduce((sum, course) => {
            return sum + (parseInt(course.TotalLessons) || 0);
        }, 0);
        
        const completedLessons = courses.reduce((sum, course) => {
            return sum + (parseInt(course.CompletedLessons) || 0);
        }, 0);

        const progressPercentage = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
        
        progressBar.style.width = `${progressPercentage}%`;
        progressText.textContent = `${completedLessons} / ${totalLessons} Lessons Completed (${progressPercentage}%)`;
        
    } catch (error) {
        console.error('Progress bar update error:', error);
    }
}

function renderPerformanceWheel(elementId, items, scoreKey, maxScoreKey) {
    try {
        const element = document.getElementById(elementId);
        if (!element) {
            console.warn(`Performance wheel element ${elementId} not found`);
            return;
        }

        if (!items || items.length === 0) {
            element.textContent = 'No data';
            element.style.background = 'var(--light-grey)';
            return;
        }

        const totalScore = items.reduce((sum, item) => {
            return sum + (parseFloat(item[scoreKey]) || 0);
        }, 0);
        
        const totalMaxScore = items.reduce((sum, item) => {
            return sum + (parseFloat(item[maxScoreKey]) || 0);
        }, 0);

        const percentage = totalMaxScore > 0 ? Math.round((totalScore / totalMaxScore) * 100) : 0;
        
        element.textContent = `${percentage}%`;

        let color = 'var(--danger-color, #dc3545)';
        if (percentage >= 85) color = 'var(--success-color, #28a745)';
        else if (percentage >= 60) color = 'var(--warning-color, #ffc107)';
        
        element.style.background = `conic-gradient(${color} ${percentage}%, var(--light-grey, #f8f9fa) 0)`;
        
    } catch (error) {
        console.error('Performance wheel render error:', error);
    }
}

function updateLessonList(courses) {
    try {
        const lessonList = document.getElementById('lesson-list');
        if (!lessonList) {
            console.warn('Lesson list element not found');
            return;
        }

        lessonList.innerHTML = ''; // Clear existing content

        if (!courses || courses.length === 0) {
            lessonList.innerHTML = '<li>No lessons available</li>';
            return;
        }

        courses.forEach(course => {
            const li = document.createElement('li');
            const lessonNumber = course.LessonNumber || 'N/A';
            const lessonType = course.LessonType || 'Unknown';
            const visits = course.Visits || 0;
            
            li.textContent = `Lesson ${lessonNumber} (${lessonType}) - ${visits} visits`;
            lessonList.appendChild(li);
        });
        
    } catch (error) {
        console.error('Lesson list update error:', error);
    }
}

function calculateAndDisplayRank(currentUserId, allQuizzes) {
    try {
        const rankElement = document.getElementById('learner-rank');
        if (!rankElement) {
            console.warn('Rank element not found');
            return;
        }

        if (!allQuizzes || allQuizzes.length === 0) {
            rankElement.textContent = 'Rank unavailable - no quiz data';
            return;
        }

        const studentScores = {};
        allQuizzes.forEach(quiz => {
            const studentId = parseInt(quiz.StudentID);
            const grade = parseFloat(quiz.Grade) || 0;
            
            if (!studentScores[studentId]) {
                studentScores[studentId] = { total: 0, count: 0 };
            }
            studentScores[studentId].total += grade;
            studentScores[studentId].count++;
        });

        const studentAverages = Object.keys(studentScores)
            .map(id => ({
                id: parseInt(id),
                avg: studentScores[id].count > 0 ? (studentScores[id].total / studentScores[id].count) : 0,
            }))
            .filter(student => student.avg > 0); // Only include students with quiz data

        studentAverages.sort((a, b) => b.avg - a.avg);
        
        const rankIndex = studentAverages.findIndex(student => student.id === parseInt(currentUserId));
        const rank = rankIndex >= 0 ? rankIndex + 1 : 'N/A';
        
        rankElement.textContent = `#${rank} out of ${studentAverages.length} learners`;
        
    } catch (error) {
        console.error('Rank calculation error:', error);
        document.getElementById('learner-rank').textContent = 'Rank calculation failed';
    }
}

// -----------------------------------------------------------------
// ADMIN DASHBOARD LOGIC
// -----------------------------------------------------------------
async function handleAdminDashboard() {
    try {
        const user = JSON.parse(sessionStorage.getItem('lmsUser') || 'null');
        if (!user || user.role !== 'Admin') {
            window.location.href = 'index.html';
            return;
        }
        
        // Show loading states
        showLoading('ranking-container');
        showLoading('feedback-container');
        
        const response = await apiCall(`${API_URL}?action=getAdminData`);
        const data = response.data || response;
        
        if (!data) {
            throw new Error('No admin data received');
        }

        // 1. Populate Rankings & At-Risk lists
        populateAdminLists(data.users || [], data.quizzes || []);
        
        // 2. Feedback Management
        populateFeedbackManager(data.users || []);
        
    } catch (error) {
        console.error('Admin Dashboard Error:', error);
        showErrorMessage('Failed to load admin dashboard', 'admin-error');
    }
}

function populateAdminLists(users, quizzes) {
    try {
        const rankingList = document.getElementById('ranking-list');
        const atRiskList = document.getElementById('at-risk-list');
        
        if (!rankingList || !atRiskList) {
            console.warn('Admin list elements not found');
            return;
        }

        // Clear existing content
        rankingList.innerHTML = '';
        atRiskList.innerHTML = '';

        if (!users || users.length === 0) {
            rankingList.innerHTML = '<li>No students found</li>';
            atRiskList.innerHTML = '<li>No students found</li>';
            return;
        }

        const studentAverages = {};
        users.forEach(u => {
            if (u.Role === 'Learner') {
                studentAverages[u.ID] = { 
                    name: u.Name || 'Unknown Student', 
                    total: 0, 
                    count: 0 
                };
            }
        });

        // Calculate averages
        if (quizzes && quizzes.length > 0) {
            quizzes.forEach(q => {
                const studentId = parseInt(q.StudentID);
                if (studentAverages[studentId]) {
                    studentAverages[studentId].total += (parseFloat(q.Grade) || 0);
                    studentAverages[studentId].count++;
                }
            });
        }

        const rankedStudents = Object.keys(studentAverages).map(id => {
            const student = studentAverages[id];
            const avg = student.count > 0 ? (student.total / student.count) : 0;
            return { 
                id: parseInt(id), 
                name: student.name, 
                avg: avg,
                hasData: student.count > 0
            };
        }).sort((a, b) => b.avg - a.avg);

        // Populate ranking list
        rankedStudents.forEach(student => {
            const li = document.createElement('li');
            if (student.hasData) {
                li.textContent = `${student.name} - Average: ${student.avg.toFixed(1)}%`;
            } else {
                li.textContent = `${student.name} - No quiz data`;
                li.style.opacity = '0.6';
            }
            rankingList.appendChild(li);

            // Identify at-risk learners (average < 60% and has quiz data)
            if (student.avg < 60 && student.hasData) {
                const riskLi = document.createElement('li');
                riskLi.textContent = `${student.name} - Avg: ${student.avg.toFixed(1)}%`;
                riskLi.style.color = 'var(--danger-color, #dc3545)';
                atRiskList.appendChild(riskLi);
            }
        });

        // If no at-risk students, show message
        if (atRiskList.children.length === 0) {
            atRiskList.innerHTML = '<li style="color: var(--success-color, #28a745);">No at-risk students found</li>';
        }

    } catch (error) {
        console.error('Admin lists population error:', error);
    }
}

function populateFeedbackManager(users) {
    try {
        const select = document.getElementById('student-select');
        const sendButton = document.getElementById('send-feedback-btn');
        
        if (!select || !sendButton) {
            console.warn('Feedback manager elements not found');
            return;
        }

        // Clear existing options
        select.innerHTML = '<option value="">Select a student...</option>';

        // Add student options
        const learners = users.filter(user => user.Role === 'Learner');
        learners.forEach(user => {
            const option = document.createElement('option');
            option.value = user.ID;
            option.textContent = user.Name || `Student ${user.ID}`;
            select.appendChild(option);
        });

        // Remove existing event listeners
        sendButton.replaceWith(sendButton.cloneNode(true));
        const newSendButton = document.getElementById('send-feedback-btn');

        newSendButton.addEventListener('click', async () => {
            const userId = select.value;
            const feedbackTextArea = document.getElementById('feedback-text');
            const statusEl = document.getElementById('feedback-status');
            
            if (!userId) {
                showErrorMessage('Please select a student', 'feedback-status');
                return;
            }

            if (!feedbackTextArea || !feedbackTextArea.value.trim()) {
                showErrorMessage('Please enter feedback message', 'feedback-status');
                return;
            }

            const feedback = feedbackTextArea.value.trim();
            
            if (statusEl) {
                statusEl.textContent = 'Sending feedback...';
                statusEl.style.color = 'var(--primary-color, #007bff)';
            }

            // Disable button during send
            newSendButton.disabled = true;

            try {
                const response = await apiCall(API_URL, {
                    method: 'POST',
                    mode: 'no-cors',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        action: 'updateFeedback', 
                        userId: parseInt(userId), 
                        feedback 
                    }),
                });

                if (response.success) {
                    if (statusEl) {
                        statusEl.textContent = 'Feedback sent successfully!';
                        statusEl.style.color = 'var(--success-color, #28a745)';
                    }
                    feedbackTextArea.value = '';
                    select.value = '';
                } else {
                    throw new Error(response.message || 'Failed to send feedback');
                }
            } catch (error) {
                console.error('Feedback send error:', error);
                if (statusEl) {
                    statusEl.textContent = 'Failed to send feedback. Please try again.';
                    statusEl.style.color = 'var(--danger-color, #dc3545)';
                }
            } finally {
                newSendButton.disabled = false;
            }
        });

    } catch (error) {
        console.error('Feedback manager setup error:', error);
    }
}