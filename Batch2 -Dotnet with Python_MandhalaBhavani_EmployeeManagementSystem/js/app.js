
$(document).ready(function () {


  var selectedStatus = "All";
  var sortField = null;
  var sortDirection = "asc";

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


  $("#loginForm").submit(function (e) {
    e.preventDefault();


    $("#loginUsernameError").text("");
    $("#loginPasswordError").text("");
    $("#loginError").hide().text("");

    var username = $("#loginUsername").val();
    var password = $("#loginPassword").val();

    var formData = {
      username: username,
      password: password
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


    var user = AuthService.login(username, password);

    if (user) {
      showApp(user);
    } else {
      $("#loginError").text("Invalid username or password. Please try again.").show();
    }
  });


  $("#signupForm").submit(function (e) {
    e.preventDefault();


    $("#signupUsernameError").text("");
    $("#signupPasswordError").text("");
    $("#confirmPasswordError").text("");

    var formData = {
      username:        $("#signupUsername").val(),
      password:        $("#signupPassword").val(),
      confirmPassword: $("#confirmPassword").val()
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

    var result = AuthService.signup(formData.username, formData.password);

    if (!result.success) {
      $("#signupUsernameError").text(result.message);
    } else {
      UIService.showToast("Account created successfully! Please log in.", "success");


      setTimeout(function () {
        $("#signupSection").hide();
        $("#loginSection").show();
        clearBothForms();
      }, 1500);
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

    applyFilters();
  });


  $("#addEmployeeBtn").click(function () {
    UIService.clearForm();
    UIService.updateSaveButton(false);
    UIService.showModal("addEdit");
  });

  $("#addEmployeeBtn2").click(function () {
    UIService.clearForm();
    UIService.updateSaveButton(false);
    UIService.showModal("addEdit");
  });

  $("#addEmployeeBtn3").click(function () {
    UIService.clearForm();
    UIService.updateSaveButton(false);
    UIService.showModal("addEdit");
  });


  $("#employeeForm").submit(function (e) {
    e.preventDefault();

    
    $("[id$='Error']").text("");

   
    var id          = $("#employeeId").val();
    var firstName   = $("#firstName").val();
    var lastName    = $("#lastName").val();
    var email       = $("#email").val();
    var phone       = $("#phone").val();
    var department  = $("#department").val();
    var designation = $("#designation").val();
    var salary      = $("#salary").val();
    var joinDate    = $("#joinDate").val();
    var status      = $("#status").val();

    var formData = {
      id:          id,
      firstName:   firstName,
      lastName:    lastName,
      email:       email,
      phone:       phone,
      department:  department,
      designation: designation,
      salary:      salary,
      joinDate:    joinDate,
      status:      status
    };

    var errors = ValidationService.validateEmployeeForm(formData);

    if (Object.keys(errors).length > 0) {
      UIService.showInlineErrors(errors);
      return;
    }


    if (id) {
      EmployeeService.update(Number(id), formData);
      UIService.showToast("Employee updated successfully.", "success");
    } else {
      EmployeeService.add(formData);
      UIService.showToast("Employee added successfully.", "success");
    }


    bootstrap.Modal.getInstance(document.getElementById("employeeModal")).hide();

    applyFilters();
    refreshDashboard();
  });


  $("#employeeTable").on("click", ".viewBtn", function () {
    var id = Number($(this).data("id"));
    var emp = EmployeeService.getById(id);

    if (!emp) {
      return;
    }

    UIService.renderEmployeeDetails(emp);
    UIService.showModal("view");
  });


  $("#employeeTable").on("click", ".editBtn", function () {
    var id = Number($(this).data("id"));
    var emp = EmployeeService.getById(id);

    if (!emp) {
      return;
    }

    UIService.clearForm();
    UIService.populateForm(emp);
    UIService.updateSaveButton(true);
    UIService.showModal("addEdit");
  });


  $("#employeeTable").on("click", ".deleteBtn", function () {
    var id = Number($(this).data("id"));
    var emp = EmployeeService.getById(id);

    if (!emp) {
      return;
    }


    $("#deleteMessage").html("Are you sure you want to delete <strong>" + emp.firstName + " " + emp.lastName + "</strong>?");

    UIService.showModal("delete");

    $("#confirmDelete").off("click").on("click", function () {
      EmployeeService.remove(id);

      bootstrap.Modal.getInstance(document.getElementById("deleteModal")).hide();

      applyFilters();
      refreshDashboard();

      UIService.showToast("Employee deleted successfully.", "danger");
    });
  });


  $("#searchInput").on("input", function () {
    applyFilters();
  });


  $("#departmentFilter").on("change", function () {
    applyFilters();
  });


  $(".status-filter-btn").on("click", function () {
    selectedStatus = $(this).data("status");


    $(".status-filter-btn").removeClass("btn-primary active-filter").addClass("btn-outline-secondary");


    $(this).removeClass("btn-outline-secondary").addClass("btn-primary active-filter");

    applyFilters();
  });



  $("#sortName").click(function () {
    handleSort("lastName", "nameSortIcon");
  });

  $("#sortSalary").click(function () {
    handleSort("salary", "salarySortIcon");
  });

  $("#sortDate").click(function () {
    handleSort("joinDate", "dateSortIcon");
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

    refreshDashboard();
    applyFilters();
  }

  function showLoginPage() {
    $("#appWrapper").hide();
    $("#mainNavbar").hide();
    $("#loginSection").show();
    $("#signupSection").hide();
    clearBothForms();
  }

  function applyFilters() {
    var query = $("#searchInput").val();
    var dept = $("#departmentFilter").val();


    if (!dept) {
      dept = "All";
    }

    var employees = EmployeeService.applyFilters(query, dept, selectedStatus);


    if (sortField != null) {
      employees = EmployeeService.sortBy(employees, sortField, sortDirection);
    }

    UIService.renderEmployeeTable(employees);


    $("#employeeCount").text(employees.length);
    $("#totalEmployeeCount").text(EmployeeService.getAll().length);
  }

  function refreshDashboard() {
    var summary = DashboardService.getSummary();
    var deptBreakdown = DashboardService.getDepartmentBreakdown();
    var recentEmps = DashboardService.getRecentEmployees();

    UIService.renderDashboardCards(summary);
    UIService.renderDepartmentBreakdown(deptBreakdown);
    UIService.renderRecentEmployees(recentEmps);
  }

  function handleSort(field, iconId) {
    if (sortField === field) {

      if (sortDirection === "asc") {
        sortDirection = "desc";
      } else {
        sortDirection = "asc";
      }
    } else {
      sortField = field;
      sortDirection = "asc";
    }


    $("#nameSortIcon").text("");
    $("#salarySortIcon").text("");
    $("#dateSortIcon").text("");


    if (sortDirection === "asc") {
      $("#" + iconId).text(" ▲");
    } else {
      $("#" + iconId).text(" ▼");
    }

    applyFilters();
  }

  function clearBothForms() {

    $("#loginUsername").val("");
    $("#loginPassword").val("");

    
    $("#signupUsername").val("");
    $("#signupPassword").val("");
    $("#confirmPassword").val("");

  
    $("#loginUsernameError").text("");
    $("#loginPasswordError").text("");
    $("#loginError").hide().text("");


    $("#signupUsernameError").text("");
    $("#signupPasswordError").text("");
    $("#confirmPasswordError").text("");
  }


  if (!AuthService.isLoggedIn()) {
    showLoginPage();
  }

});