$(document).ready(function () {

  var state = {
    search: "",
    department: "All",
    status: "All",
    sortBy: "name",
    sortDir: "asc",
    page: 1,
    pageSize: AppConfig.PAGE_SIZE
  };

  var searchTimer = null;

  $("#showSignup").click(function (e) {
    e.preventDefault();
    $("#loginSection").hide();
    $("#signupSection").show();
    clearBothForms();
  });

  $("#showLogin").click(function (e) {
    e.preventDefault();
    $("#signupSection").hide();
    $("#loginSection").show();
    clearBothForms();
  });

  $("#loginForm").submit(async function (e) {
    e.preventDefault();
    $("#loginUsernameError").text("");
    $("#loginPasswordError").text("");
    $("#loginError").hide().text("");

    var formData = {
      username: $("#loginUsername").val(),
      password: $("#loginPassword").val()
    };

    var errors = ValidationService.validateAuthForm(formData);

    if (errors.username) {
      $("#loginUsernameError").text(errors.username);
    }

    if (errors.password) {
      $("#loginPasswordError").text(errors.password);
    }

    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      var user = await AuthService.login(formData.username, formData.password);

      if (user) {
        showApp(user);
      }
    } catch (error) {
      $("#loginError").text((error.body && error.body.message) || "Invalid username or password. Please try again.").show();
    }
  });

  $("#signupForm").submit(async function (e) {
    e.preventDefault();
    $("#signupUsernameError").text("");
    $("#signupPasswordError").text("");
    $("#confirmPasswordError").text("");

    var formData = {
      username: $("#signupUsername").val(),
      password: $("#signupPassword").val(),
      confirmPassword: $("#confirmPassword").val(),
      role: $("#signupRole").val()
    };

    var errors = ValidationService.validateAuthForm(formData);

    if (errors.username) {
      $("#signupUsernameError").text(errors.username);
    }

    if (errors.password) {
      $("#signupPasswordError").text(errors.password);
    }

    if (errors.confirmPassword) {
      $("#confirmPasswordError").text(errors.confirmPassword);
    }

    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      var result = await AuthService.signup(formData.username, formData.password, formData.role);

      if (!result.success) {
        $("#signupUsernameError").text(result.message);
        return;
      }

      UIService.showToast("Account created successfully! Please log in.", "success");

      setTimeout(function () {
        $("#signupSection").hide();
        $("#loginSection").show();
        clearBothForms();
      }, 1500);
    } catch (error) {
      var serverErrors = ValidationService.mapServerErrors(error);

      if (serverErrors.username) {
        $("#signupUsernameError").text(serverErrors.username);
      } else {
        $("#signupUsernameError").text((error.body && error.body.message) || "Unable to create account.");
      }
    }
  });

  $("#logoutBtn").click(function () {
    AuthService.logout();
    showLoginPage();
  });

  $("#navDashboard").click(function () {
    $("#navDashboard").addClass("active-nav");
    $("#navEmployees").removeClass("active-nav");
    $("#dashboardSection").show();
    $("#employeeSection").hide();
    refreshDashboard();
  });

  $("#navEmployees").click(function () {
    $("#navDashboard").removeClass("active-nav");
    $("#navEmployees").addClass("active-nav");
    $("#dashboardSection").hide();
    $("#employeeSection").show();
    loadEmployees();
  });

  $("#addEmployeeBtn, #addEmployeeBtn2, #addEmployeeBtn3").click(function () {
    UIService.clearForm();
    UIService.updateSaveButton(false);
    UIService.showModal("addEdit");
  });

  $("#employeeForm").submit(async function (e) {
    e.preventDefault();
    $("[id$='Error']").text("");

    var formData = {
      id: $("#employeeId").val(),
      firstName: $("#firstName").val(),
      lastName: $("#lastName").val(),
      email: $("#email").val(),
      phone: $("#phone").val(),
      department: $("#department").val(),
      designation: $("#designation").val(),
      salary: $("#salary").val(),
      joinDate: $("#joinDate").val(),
      status: $("#status").val()
    };

    var errors = ValidationService.validateEmployeeForm(formData);

    if (Object.keys(errors).length > 0) {
      UIService.showInlineErrors(errors);
      return;
    }

    try {
      if (formData.id) {
        await EmployeeService.update(Number(formData.id), formData);
        UIService.showToast("Employee updated successfully.", "success");
      } else {
        await EmployeeService.add(formData);
        UIService.showToast("Employee added successfully.", "success");
      }

      bootstrap.Modal.getInstance(document.getElementById("employeeModal")).hide();
      state.page = 1;
      await loadEmployees();
      await refreshDashboard();
    } catch (error) {
      var serverErrors = ValidationService.mapServerErrors(error);

      if (Object.keys(serverErrors).length > 0) {
        UIService.showInlineErrors(serverErrors);
      } else {
        handleApiError(error, "Unable to save employee.");
      }
    }
  });

  $("#employeeTable").on("click", ".viewBtn", async function () {
    try {
      var emp = await EmployeeService.getById(Number($(this).data("id")));

      if (!emp) {
        return;
      }

      UIService.renderEmployeeDetails(emp);
      UIService.showModal("view");
    } catch (error) {
      handleApiError(error, "Unable to load employee details.");
    }
  });

  $("#employeeTable").on("click", ".editBtn", async function () {
    try {
      var emp = await EmployeeService.getById(Number($(this).data("id")));

      if (!emp) {
        return;
      }

      UIService.clearForm();
      UIService.populateForm(emp);
      UIService.updateSaveButton(true);
      UIService.showModal("addEdit");
    } catch (error) {
      handleApiError(error, "Unable to load employee details.");
    }
  });

  $("#employeeTable").on("click", ".deleteBtn", async function () {
    try {
      var id = Number($(this).data("id"));
      var emp = await EmployeeService.getById(id);

      if (!emp) {
        return;
      }

      $("#deleteMessage").html("Are you sure you want to delete <strong>" + emp.firstName + " " + emp.lastName + "</strong>?");
      UIService.showModal("delete");

      $("#confirmDelete").off("click").on("click", async function () {
        try {
          await EmployeeService.remove(id);
          bootstrap.Modal.getInstance(document.getElementById("deleteModal")).hide();
          UIService.showToast("Employee deleted successfully.", "danger");
          await loadEmployeesAfterDelete();
          await refreshDashboard();
        } catch (error) {
          handleApiError(error, "Unable to delete employee.");
        }
      });
    } catch (error) {
      handleApiError(error, "Unable to load employee details.");
    }
  });

  $("#searchInput").on("input", function () {
    state.search = $(this).val().trim();
    state.page = 1;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      loadEmployees();
    }, 350);
  });

  $("#departmentFilter").on("change", function () {
    state.department = $(this).val() || "All";
    state.page = 1;
    loadEmployees();
  });

  $(".status-filter-btn").on("click", function () {
    state.status = $(this).data("status");
    state.page = 1;
    $(".status-filter-btn").removeClass("btn-primary active-filter").addClass("btn-outline-secondary");
    $(this).removeClass("btn-outline-secondary").addClass("btn-primary active-filter");
    loadEmployees();
  });

  $("#sortName").click(function () {
    handleSort("name", "nameSortIcon");
  });

  $("#sortSalary").click(function () {
    handleSort("salary", "salarySortIcon");
  });

  $("#sortDate").click(function () {
    handleSort("joinDate", "dateSortIcon");
  });

  $("#paginationContainer").on("click", ".pagination-btn", function () {
    var page = Number($(this).data("page"));

    if (!page || page < 1 || $(this).closest(".page-item").hasClass("disabled") || $(this).closest(".page-item").hasClass("active")) {
      return;
    }

    state.page = page;
    loadEmployees();
  });

  function showApp(user) {
    $("#currentUserDisplay").text(user.username);
    $("#loginSection").hide();
    $("#signupSection").hide();
    $("#appWrapper").show();
    $("#mainNavbar").show();
    $("#navDashboard").addClass("active-nav");
    $("#navEmployees").removeClass("active-nav");
    $("#dashboardSection").show();
    $("#employeeSection").hide();
    UIService.applyRoleUI();
    refreshDashboard();
    loadEmployees();
  }

  function showLoginPage() {
    $("#appWrapper").hide();
    $("#mainNavbar").hide();
    $("#loginSection").show();
    $("#signupSection").hide();
    clearBothForms();
  }

  async function loadEmployees() {
    try {
      var result = await EmployeeService.getAll(state);
      UIService.renderEmployeeTable(result);
      updateCountLabel(result);
    } catch (error) {
      handleApiError(error, "Unable to load employees.");
    }
  }

  async function loadEmployeesAfterDelete() {
    try {
      var preview = await EmployeeService.getAll(state);

      if (preview.totalCount > 0 && preview.data.length === 0 && state.page > 1) {
        state.page = state.page - 1;
      }

      await loadEmployees();
    } catch (error) {
      handleApiError(error, "Unable to load employees.");
    }
  }

  async function refreshDashboard() {
    try {
      var summary = await DashboardService.getSummary();
      UIService.renderDashboardCards(summary);
      UIService.renderDepartmentBreakdown(summary.departmentBreakdown || []);
      UIService.renderRecentEmployees(summary.recentEmployees || []);
    } catch (error) {
      handleApiError(error, "Unable to load dashboard.");
    }
  }

  function handleSort(field, iconId) {
    if (state.sortBy === field) {
      state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
    } else {
      state.sortBy = field;
      state.sortDir = "asc";
    }

    $("#nameSortIcon").text("");
    $("#salarySortIcon").text("");
    $("#dateSortIcon").text("");
    $("#" + iconId).text(state.sortDir === "asc" ? " ▲" : " ▼");
    loadEmployees();
  }

  function clearBothForms() {
    $("#loginUsername").val("");
    $("#loginPassword").val("");
    $("#signupUsername").val("");
    $("#signupPassword").val("");
    $("#confirmPassword").val("");
    $("#signupRole").val("Viewer");
    $("#loginUsernameError").text("");
    $("#loginPasswordError").text("");
    $("#loginError").hide().text("");
    $("#signupUsernameError").text("");
    $("#signupPasswordError").text("");
    $("#confirmPasswordError").text("");
  }

  function updateCountLabel(result) {
    var totalCount = result.totalCount || 0;
    var start = totalCount === 0 ? 0 : ((result.page - 1) * result.pageSize) + 1;
    var end = totalCount === 0 ? 0 : start + result.data.length - 1;

    $("#employeeRange").text(start + " - " + end);
    $("#totalEmployeeCount").text(totalCount);
  }

  function handleApiError(error, defaultMessage) {
    if (error && (error.status === 401 || error.status === 403)) {
      AuthService.logout();
      showLoginPage();
      UIService.showToast("Your session has ended. Please log in again.", "warning");
      return;
    }

    UIService.showToast((error.body && error.body.message) || defaultMessage, "danger");
  }

  if (!AuthService.isLoggedIn()) {
    showLoginPage();
  }

});
