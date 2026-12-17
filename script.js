// Your MockAPI endpoint
const API_URL = "https://6b23dc8323a1e6774101e7d9.mockapi.io/std";

// Get HTML elements
const studentForm = document.getElementById("studentForm");
const stdNameInput = document.getElementById("std_name");
const stdPhnInput = document.getElementById("std_phn");
const stdAddInput = document.getElementById("std_add");
const studentsList = document.getElementById("studentsList");
const studentCount = document.getElementById("studentCount");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const formHeading = document.getElementById("formHeading");
const formMessage = document.getElementById("formMessage");

// If this is null, the form will add a new student.
// If it contains an ID, the form will update that student.
let editingStudentId = null;

// GET: Fetch all students when the page loads
async function getStudents() {
  studentsList.innerHTML = '<p class="empty-state">Loading students...</p>';

  try {
    const response = await axios.get(API_URL);
    displayStudents(response.data);
  } catch (error) {
    console.error("Error fetching students:", error);
    studentsList.innerHTML =
      '<p class="empty-state">Could not load students. Please check your API URL or internet connection.</p>';
    studentCount.textContent = "0";
  }
}

// Show students on the page
function displayStudents(students) {
  studentCount.textContent = students.length;
  studentsList.innerHTML = "";

  if (students.length === 0) {
    studentsList.innerHTML =
      '<p class="empty-state">No students added yet. Add your first student above.</p>';
    return;
  }

  students.forEach((student) => {
    const studentCard = document.createElement("article");
    studentCard.className = "student-card";

    const studentInfo = document.createElement("div");
    studentInfo.className = "student-info";

    const name = document.createElement("h3");
    name.textContent = student.std_name;

    const mobile = document.createElement("p");
    mobile.textContent = "Mobile: " + student.std_phn;

    const address = document.createElement("p");
    address.textContent = "Address: " + student.std_add;

    studentInfo.append(name, mobile, address);

    const actions = document.createElement("div");
    actions.className = "student-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "btn btn-edit";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => editStudent(student));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn btn-delete";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => deleteStudent(student.id));

    actions.append(editButton, deleteButton);
    studentCard.append(studentInfo, actions);
    studentsList.appendChild(studentCard);
  });
}

// POST: Add a new student OR PUT: Update an existing student
studentForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const studentData = {
    std_name: stdNameInput.value.trim(),
    std_phn: stdPhnInput.value.trim(),
    std_add: stdAddInput.value.trim()
  };

  if (!studentData.std_name || !studentData.std_phn || !studentData.std_add) {
    showMessage("Please fill in all fields.", false);
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = editingStudentId ? "Updating..." : "Adding...";

  try {
    if (editingStudentId) {
      // PUT: Update the selected student
      await axios.put(`${API_URL}/${editingStudentId}`, studentData);
      showMessage("Student updated successfully!", true);
    } else {
      // POST: Create a new student
      await axios.post(API_URL, studentData);
      showMessage("Student added successfully!", true);
    }

    resetForm();
    await getStudents();
  } catch (error) {
    console.error("Error saving student:", error);
    showMessage("Could not save student. Please try again.", false);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = editingStudentId ? "Update Student" : "Add Student";
  }
});

// Put the selected student's details into the form
function editStudent(student) {
  editingStudentId = student.id;

  stdNameInput.value = student.std_name || "";
  stdPhnInput.value = student.std_phn || "";
  stdAddInput.value = student.std_add || "";

  formHeading.textContent = "Edit student";
  submitBtn.textContent = "Update Student";
  cancelEditBtn.classList.remove("hidden");
  formMessage.textContent = "";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// DELETE: Remove a student from MockAPI
async function deleteStudent(studentId) {
  const confirmDelete = confirm("Are you sure you want to delete this student?");
  if (!confirmDelete) return;

  try {
    await axios.delete(`${API_URL}/${studentId}`);

    // If the student being deleted was in edit mode, clear the form.
    if (editingStudentId === studentId) {
      resetForm();
    }

    showMessage("Student deleted successfully!", true);
    await getStudents();
  } catch (error) {
    console.error("Error deleting student:", error);
    showMessage("Could not delete student. Please try again.", false);
  }
}

// Cancel edit and return the form to Add mode
cancelEditBtn.addEventListener("click", resetForm);

function resetForm() {
  studentForm.reset();
  editingStudentId = null;
  formHeading.textContent = "Add a student";
  submitBtn.textContent = "Add Student";
  cancelEditBtn.classList.add("hidden");
}

function showMessage(message, isSuccess) {
  formMessage.textContent = message;
  formMessage.className = isSuccess ? "message success" : "message";
}

// Load existing students on page load
getStudents();
