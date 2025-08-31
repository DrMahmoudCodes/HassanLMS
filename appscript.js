// Replace with your actual Google Sheet ID
const SPREADSHEET_ID = "YOUR_SPREADSHEET_ID";

// Get references to each sheet
const usersSheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName("users");
const coursesSheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName("courses");
const quizzesSheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName("quizzes");
const activitySheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName("activity");

// Main function to handle GET requests (fetching data)
function doGet(e) {
  const action = e.parameter.action;
  let data;

  if (action === "getLearnerData") {
    data = getLearnerData(e.parameter.userId);
  } else if (action === "getAdminData") {
    data = getAdminDashboardData();
  }

  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

// Main function to handle POST requests (login, submitting data, updates)
function doPost(e) {
  const requestData = JSON.parse(e.postData.contents);
  const action = requestData.action;
  let response = {};

  switch (action) {
    case "login":
      response = handleLogin(requestData.username, requestData.password);
      break;
    case "updateFeedback":
      response = updateFeedback(requestData.userId, requestData.feedback);
      break;
    // Add more cases for adding users, courses, etc.
    case "addUser":
       response = addUser(requestData.userData);
       break;
  }

  return ContentService.createTextOutput(JSON.stringify(response)).setMimeType(ContentService.MimeType.JSON);
}

// --- ACTION FUNCTIONS ---

function handleLogin(username, password) {
  const usersData = usersSheet.getDataRange().getValues();
  // Start from 1 to skip header row
  for (let i = 1; i < usersData.length; i++) {
    if (usersData[i][2] === username && usersData[i][3] === password) {
      return {
        success: true,
        user: {
          id: usersData[i][0],
          name: usersData[i][1],
          role: usersData[i][4],
        },
      };
    }
  }
  return { success: false, message: "Invalid credentials" };
}

function getLearnerData(userId) {
  // Convert userId to a number for matching
  const id = parseInt(userId);

  const courses = sheetToJSON(coursesSheet).filter(row => row.StudentID === id);
  const quizzes = sheetToJSON(quizzesSheet).filter(row => row.StudentID === id);
  const activities = sheetToJSON(activitySheet).filter(row => row.StudentID === id);
  const user = sheetToJSON(usersSheet).find(row => row.ID === id);

  return { user, courses, quizzes, activities };
}

function getAdminDashboardData() {
  const users = sheetToJSON(usersSheet).filter(u => u.Role === 'Learner');
  const courses = sheetToJSON(coursesSheet);
  const quizzes = sheetToJSON(quizzesSheet);
  const activities = sheetToJSON(activitySheet);

  return { users, courses, quizzes, activities };
}

function updateFeedback(userId, feedback) {
    const usersData = usersSheet.getDataRange().getValues();
    for (let i = 1; i < usersData.length; i++) {
        // Column 1 is ID (index 0), Column 6 is Feedback (index 5)
        if (usersData[i][0] == userId) {
            usersSheet.getRange(i + 1, 6).setValue(feedback);
            return { success: true, message: "Feedback updated." };
        }
    }
    return { success: false, message: "User not found." };
}


// --- HELPER UTILITY ---

// Converts a sheet's data to an array of JSON objects
function sheetToJSON(sheet) {
  const data = sheet.getDataRange().getValues();
  const header = data.shift();
  return data.map(row => {
    let obj = {};
    header.forEach((col, index) => {
      obj[col] = row[index];
    });
    return obj;
  });
}