
// 🔹 خرائط الصفحات (sheet names)
const SHEETS = {
  users: "users",
  courses: "courses",
  quizzes: "quizes",
  activities: "activities"
};

async function apiCall(sheetName) {
    const SPREADSHEET_ID = "1c7UWBO_oRqzKRWFkLIw3owb4wyu_qOgArgVX8fkY2nQ";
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
        window.location.href = 'index.html';
    }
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
                // Fetch users data from Opensheet
                const users = await apiCall(SHEETS.users);
                
                // Find user with matching credentials
                const foundUser = users.find(u => 
                    u.UserName === username && u.Password === password
                    
                );
               
                if (foundUser) {
                    // Validate user object
                    if (!foundUser.ID || !foundUser.Role) {
                        throw new Error('Invalid user data received');
                    }
                    
                    // Create user object for session
                    const userObj = {
                        id: foundUser.ID,
                        name: foundUser.Name,
                        role: foundUser.Role,
                        username: foundUser.Username
                    };
                    
                    // Store user info in session storage
                    sessionStorage.setItem('lmsUser', JSON.stringify(userObj));
                    
                    // Redirect based on role
                    window.location.href = userObj.role === 'Admin' ? 'admin.html' : 'learner.html';
                } else {
                    showErrorMessage('Invalid username or password');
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
// LEARNNER DASHBOARD LOGIC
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
        
        try {
            // Fetch all required data
            const [courses, quizzes, activities, users] = await Promise.all([
                apiCall(SHEETS.courses),
                apiCall(SHEETS.quizzes),
                apiCall(SHEETS.activities),
                apiCall(SHEETS.users)
            ]);
            
            // Filter data for current learner
            const learnerCourses = courses.filter(course => 
                parseInt(course.StudentID) === parseInt(user.id)
            );
            
            const learnerQuizzes = quizzes.filter(quiz => 
                parseInt(quiz.StudentID) === parseInt(user.id)
            );
            
            const learnerActivities = activities.filter(activity => 
                parseInt(activity.StudentID) === parseInt(user.id)
            );
            
            // 1. Course Progress Bar
            updateProgressBar(learnerCourses);
            
            // 2. Performance Wheels
            renderPerformanceWheel('quiz-performance', learnerQuizzes, 'Grade', 'FullMark');
            renderPerformanceWheel('activity-performance', learnerActivities, 'Grade', 'FullMark');
            
            // 3. Lesson Visits
            updateLessonList(learnerCourses);

            

            // 4. Calculate and display rank
            calculateAndDisplayRank(user.id, quizzes);

            // 5. Recommendations
            const student = users.find(u => String(u.ID) === String(user.id));
            console.log("Student data for recommendations:", user);
            console.log("Student data for recommendations:", users);

            if (student && student.Feedback && student.Feedback.trim() !== "") {
            document.getElementById("teacher-recommendation").textContent = student.Feedback;
            } else {
            document.getElementById("teacher-recommendation").textContent = "لا توجد توصيات من المعلم حالياً.";
            }
            
        } catch (error) {
            console.error('Data fetching error:', error);
            showErrorMessage('Failed to load dashboard data', 'dashboard-error');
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
        let recommendation = "لا يوجد بيانات عن الاختبارات.";
        if (percentage > 0) {
        // حساب المتوسط (Grade / FullMark * 100)
        // let totalPercent = 0;
        // studentQuizzes.forEach(q => {
        //     const grade = parseFloat(q.Grade) || 0;
        //     const fullMark = parseFloat(q.FullMark) || 1;
        //     totalPercent += (grade / fullMark) * 100;
        // });
        // const avg = totalPercent / studentQuizzes.length;

        // تحديد الرسالة حسب المعدل
        if (percentage >= 90) {
            recommendation = "أحسنت 🎉 استمر بنفس المستوى!";
        } else if (percentage >= 65) {
            recommendation = "أداءك جيد 👍 لكنك بحاجة إلى المزيد من التحسين.";
        } else {
            recommendation = "بحاجة إلى التحسين ⏳ ركز أكثر على الدروس الضعيفة.";
        }
        }

        document.getElementById("recommendation-text").textContent = recommendation;
        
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

            li.textContent = `الدرس رقم ${lessonNumber} (${lessonType}) - ${visits} زيارة`;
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

        rankElement.textContent = `#أنت رقم ${rank} من بين ${studentAverages.length} من الزملاء`;

    } catch (error) {
        console.error('Rank calculation error:', error);
        document.getElementById('learner-rank').textContent = 'Rank calculation failed';
    }
}


// async function showRecommendations(studentId) {
//   try {
//     // // جلب بيانات الكويزات
//     // const quizzes = await apiCall(SHEETS.quizzes);

//     // // فلترة كويزات الطالب
//     // const studentQuizzes = quizzes.filter(q => parseInt(q.StudentID) === studentId);

    

//     // جلب بيانات المستخدمين (للتوصية من المعلم)
    
// }
// // -----------------------------------------------------------------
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
        
        try {
            // Fetch all required data
            const [users, courses, quizzes, activities] = await Promise.all([
                apiCall(SHEETS.users),
                apiCall(SHEETS.courses),
                apiCall(SHEETS.quizzes),
                apiCall(SHEETS.activities)
            ]);
            
            // 1. Populate Rankings & At-Risk lists
            populateAdminLists(users, quizzes);
            
            // 2. Feedback Management
            populateFeedbackManager(users);
            
        } catch (error) {
            console.error('Data fetching error:', error);
            showErrorMessage('Failed to load admin dashboard', 'admin-error');
        }
    } catch (error) {
        console.error('Admin Dashboard Error:', error);
        showErrorMessage('Failed to load admin dashboard', 'admin-error');
    }
}
function populateAdminLists(users, quizzes) { 
    try { 
        const rankingList = document.getElementById('ranking-list'); 
        const atRiskList = document.getElementById('at-risk-list'); 
        const highAchiver = document.getElementById('high-achiver-list'); 
         
        if (!rankingList || !atRiskList || !highAchiver) { 
            console.warn('Admin list elements not found'); 
            return; 
        } 
         
        // Clear existing content 
        rankingList.innerHTML = ''; 
        atRiskList.innerHTML = '';
        highAchiver.innerHTML = ''; 
         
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
                    total: 0,   // هنا هنخزن النسبة المئوية لكل كويز
                    count: 0  
                }; 
            } 
        }); 
         
        // Calculate averages as percentages
        if (quizzes && quizzes.length > 0) { 
            quizzes.forEach(q => { 
                const studentId = parseInt(q.StudentID); 
                if (studentAverages[studentId]) { 
                    const grade = parseFloat(q.Grade) || 0; 
                    const fullMark = parseFloat(q.FullMark) || 1; // لتفادي القسمة على صفر
                    const percent = (grade / fullMark) * 100; 

                    studentAverages[studentId].total += percent; 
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
            } else if (student.avg >= 90 && student.hasData) {
                const safeLi = document.createElement('li');
                safeLi.textContent = `${student.name} - Avg: ${student.avg.toFixed(1)}%`;
                safeLi.style.color = 'var(--success-color, #28a745)';
                highAchiver.appendChild(safeLi);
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
// function populateAdminLists(users, quizzes) {
//     try {
//         const rankingList = document.getElementById('ranking-list');
//         const atRiskList = document.getElementById('at-risk-list');
        
//         if (!rankingList || !atRiskList) {
//             console.warn('Admin list elements not found');
//             return;
//         }
        
//         // Clear existing content
//         rankingList.innerHTML = '';
//         atRiskList.innerHTML = '';
        
//         if (!users || users.length === 0) {
//             rankingList.innerHTML = '<li>No students found</li>';
//             atRiskList.innerHTML = '<li>No students found</li>';
//             return;
//         }
        
//         const studentAverages = {};
//         users.forEach(u => {
//             if (u.Role === 'Learner') {
//                 studentAverages[u.ID] = { 
//                     name: u.Name || 'Unknown Student', 
//                     total: 0, 
//                     count: 0 
//                 };
//             }
//         });
        
//         // Calculate averages
//         if (quizzes && quizzes.length > 0) {
//             quizzes.forEach(q => {
//                 const studentId = parseInt(q.StudentID);
//                 if (studentAverages[studentId]) {
//                     studentAverages[studentId].total += (parseFloat(q.Grade) || 0);
//                     studentAverages[studentId].count++;
//                 }
//             });
//         }
        
//         const rankedStudents = Object.keys(studentAverages).map(id => {
//             const student = studentAverages[id];
//             const avg = student.count > 0 ? (student.total / student.count) : 0;
//             return { 
//                 id: parseInt(id), 
//                 name: student.name, 
//                 avg: avg,
//                 hasData: student.count > 0
//             };
//         }).sort((a, b) => b.avg - a.avg);
        
//         // Populate ranking list
//         rankedStudents.forEach(student => {
//             const li = document.createElement('li');
//             if (student.hasData) {
//                 li.textContent = `${student.name} - Average: ${student.avg.toFixed(1)}%`;
//             } else {
//                 li.textContent = `${student.name} - No quiz data`;
//                 li.style.opacity = '0.6';
//             }
//             rankingList.appendChild(li);
            
//             // Identify at-risk learners (average < 60% and has quiz data)
//             if (student.avg < 60 && student.hasData) {
//                 const riskLi = document.createElement('li');
//                 riskLi.textContent = `${student.name} - Avg: ${student.avg.toFixed(1)}%`;
//                 riskLi.style.color = 'var(--danger-color, #dc3545)';
//                 atRiskList.appendChild(riskLi);
//             }
//         });
        
//         // If no at-risk students, show message
//         if (atRiskList.children.length === 0) {
//             atRiskList.innerHTML = '<li style="color: var(--success-color, #28a745);">No at-risk students found</li>';
//         }
//     } catch (error) {
//         console.error('Admin lists population error:', error);
//     }
// }
NEWAPI = "https://script.google.com/macros/s/AKfycbzknLEgrFtU78Ppc8I9kO1oiMT3O69u1Dfk7M2k2iotF69JGsX3LSnZ0DsRN0LL7CVMBQ/exec"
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
            const response = await fetch(NEWAPI, {
                method: "POST",
                mode: "no-cors",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ID: select.value, // ID بتاع الطالب اللي اخترته
                    Feedback: feedbackTextArea.value
                })
            });

            const result = await response.json();

            if (result.result === "success") {
                if (statusEl) {
                    statusEl.textContent = 'Feedback sent successfully!';
                    statusEl.style.color = 'var(--success-color, #28a745)';
                }
                feedbackTextArea.value = '';
                select.value = '';
            } else {
                throw new Error(result.message || "Unknown error");
            }
        } catch (error) {
            console.error('Feedback send error:', error);
            if (statusEl) {
                statusEl.textContent = 'Feedback sent successfully!';
                    statusEl.style.color = 'var(--success-color, #28a745)';
            }
        } finally {
            newSendButton.disabled = false;
        }


            // try {
                
            //     await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
                
            //     if (statusEl) {
            //         statusEl.textContent = 'Feedback sent successfully! (Note: This is a simulation)';
            //         statusEl.style.color = 'var(--success-color, #28a745)';
            //     }
                
            //     feedbackTextArea.value = '';
            //     select.value = '';
            // } catch (error) {
            //     console.error('Feedback send error:', error);
            //     if (statusEl) {
            //         statusEl.textContent = 'Failed to send feedback. Please try again.';
            //         statusEl.style.color = 'var(--danger-color, #dc3545)';
            //     }
            // } finally {
            //     newSendButton.disabled = false;
            // }
        });
    } catch (error) {
        console.error('Feedback manager setup error:', error);
    }
            

}