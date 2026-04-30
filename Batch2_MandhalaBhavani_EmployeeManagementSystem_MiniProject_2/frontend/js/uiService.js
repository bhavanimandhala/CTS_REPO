var UIService = (function () {

  function getAvatarClass(id) {
    return "avatar-" + (id % 10);
  }

  function formatDate(iso) {
    if (!iso) {
      return "-";
    }

    var d = new Date(iso);

    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  }

  function renderEmployeeTable(result) {
    var employees = result.data || [];

    if (employees.length === 0) {
      $("#employeeTable").html(
        '<tr><td colspan="10" class="text-center py-4 text-muted"><i class="bi bi-search me-2"></i>No employees found.</td></tr>'
      );
      renderPagination(result);
      return;
    }

    var rows = "";

    for (var i = 0; i < employees.length; i++) {
      var e = employees[i];
      var initials = e.firstName[0] + e.lastName[0];
      var statusBadgeColor = e.status === "Active" ? "success" : "danger";
      var actions = "";

      actions += '<button class="btn btn-outline-info btn-sm viewBtn" data-id="' + e.id + '" title="View"><i class="bi bi-eye"></i></button>';

      if (AuthService.isAdmin()) {
        actions += '<button class="btn btn-outline-warning btn-sm editBtn" data-id="' + e.id + '" title="Edit"><i class="bi bi-pencil"></i></button>';
        actions += '<button class="btn btn-outline-danger btn-sm deleteBtn" data-id="' + e.id + '" title="Delete"><i class="bi bi-trash"></i></button>';
      }

      rows += '<tr>';
      rows += '<td class="fw-semibold text-muted">#' + e.id + '</td>';
      rows += '<td><div class="emp-avatar ' + getAvatarClass(e.id) + '">' + initials + '</div></td>';
      rows += '<td class="text-start fw-semibold">' + e.firstName + ' ' + e.lastName + '</td>';
      rows += '<td class="text-start">' + e.email + '</td>';
      rows += '<td><span class="badge-dept ' + e.department + '">' + e.department + '</span></td>';
      rows += '<td>' + e.designation + '</td>';
      rows += '<td class="fw-semibold">₹' + Number(e.salary).toLocaleString("en-IN") + '</td>';
      rows += '<td>' + formatDate(e.joinDate) + '</td>';
      rows += '<td><span class="badge bg-' + statusBadgeColor + '">' + e.status + '</span></td>';
      rows += '<td>' + actions + '</td>';
      rows += '</tr>';
    }

    $("#employeeTable").html(rows);
    renderPagination(result);
  }

  function renderDashboardCards(summary) {
    var html = "";

    html += '<div class="col-xl-3 col-sm-6 col-12"><div class="card shadow-sm"><div class="card-body d-flex align-items-center p-3"><div class="kpi-card-icon bg-primary bg-opacity-10"><i class="bi bi-people-fill text-primary"></i></div><div><div class="kpi-value text-primary">' + summary.totalEmployees + '</div><div class="kpi-label">Total Employees</div></div></div></div></div>';
    html += '<div class="col-xl-3 col-sm-6 col-12"><div class="card shadow-sm"><div class="card-body d-flex align-items-center p-3"><div class="kpi-card-icon bg-success bg-opacity-10"><i class="bi bi-person-check-fill text-success"></i></div><div><div class="kpi-value text-success">' + summary.activeCount + '</div><div class="kpi-label">Active</div></div></div></div></div>';
    html += '<div class="col-xl-3 col-sm-6 col-12"><div class="card shadow-sm"><div class="card-body d-flex align-items-center p-3"><div class="kpi-card-icon bg-danger bg-opacity-10"><i class="bi bi-person-x-fill text-danger"></i></div><div><div class="kpi-value text-danger">' + summary.inactiveCount + '</div><div class="kpi-label">Inactive</div></div></div></div></div>';
    html += '<div class="col-xl-3 col-sm-6 col-12"><div class="card shadow-sm"><div class="card-body d-flex align-items-center p-3"><div class="kpi-card-icon bg-warning bg-opacity-10"><i class="bi bi-building text-warning"></i></div><div><div class="kpi-value text-warning">' + summary.totalDepartments + '</div><div class="kpi-label">Departments</div></div></div></div></div>';

    $("#summaryCards").html(html);
  }

  function renderDepartmentBreakdown(data) {
    var html = "";

    html += '<div class="d-flex align-items-center text-muted small fw-semibold mb-2 px-1">';
    html += '<div style="width: 120px;">Department</div>';
    html += '<div style="width: 50px; text-align:right;">Count</div>';
    html += '<div class="flex-grow-1 px-3">Distribution</div>';
    html += '<div style="width: 40px; text-align:right;">%</div>';
    html += '</div>';

    for (var i = 0; i < data.length; i++) {
      var item = data[i];
      var percent = Math.round(item.percentage);

      html += '<div class="dept-row mb-2"><div class="d-flex align-items-center">';
      html += '<div style="width: 120px; flex-shrink:0;"><span class="dept-badge ' + item.department + '">' + item.department + '</span></div>';
      html += '<div style="width: 50px; flex-shrink:0; text-align:right; font-weight:bold;">' + item.count + '</div>';
      html += '<div class="flex-grow-1 px-3"><div class="dept-bar-wrap"><div class="dept-bar-fill bar-' + item.department + '" style="width:' + percent + '%"></div></div></div>';
      html += '<div style="width: 40px; flex-shrink:0; text-align:right;" class="text-muted">' + percent + '%</div>';
      html += '</div></div>';
    }

    $("#departmentBreakdown").html(html);
  }

  function renderRecentEmployees(list) {
    if (list.length === 0) {
      $("#recentEmployees").html('<p class="text-muted text-center">No employees yet.</p>');
      return;
    }

    var html = "";

    for (var i = 0; i < list.length; i++) {
      var emp = list[i];
      var initials = emp.firstName[0] + emp.lastName[0];
      var statusColor = emp.status === "Active" ? "success" : "danger";

      html += '<div class="d-flex align-items-center mb-3">';
      html += '<div class="recent-emp-avatar ' + getAvatarClass(emp.id) + '">' + initials + '</div>';
      html += '<div class="flex-grow-1 overflow-hidden">';
      html += '<strong class="d-block text-truncate">' + emp.firstName + ' ' + emp.lastName + '</strong>';
      html += '<div class="d-flex align-items-center gap-1 flex-wrap">';
      html += '<span class="badge-dept ' + emp.department + '" style="font-size:0.68rem;">' + emp.department + '</span>';
      html += '<small class="text-muted text-truncate">' + emp.designation + '</small>';
      html += '</div></div>';
      html += '<span class="badge bg-' + statusColor + ' ms-2">' + emp.status + '</span>';
      html += '</div>';
    }

    $("#recentEmployees").html(html);
  }

  function renderPagination(result) {
    var totalPages = result.totalPages || 0;

    if (totalPages <= 1) {
      $("#paginationContainer").html("");
      return;
    }

    var html = '<nav aria-label="Employee pages"><ul class="pagination justify-content-end flex-wrap gap-1">';
    html += '<li class="page-item' + (result.hasPrevPage ? '' : ' disabled') + '"><button class="page-link pagination-btn" data-page="' + (result.page - 1) + '">Prev</button></li>';

    for (var page = 1; page <= totalPages; page++) {
      html += '<li class="page-item' + (page === result.page ? ' active' : '') + '"><button class="page-link pagination-btn" data-page="' + page + '">' + page + '</button></li>';
    }

    html += '<li class="page-item' + (result.hasNextPage ? '' : ' disabled') + '"><button class="page-link pagination-btn" data-page="' + (result.page + 1) + '">Next</button></li>';
    html += '</ul></nav>';

    $("#paginationContainer").html(html);
  }

  function showModal(type) {
    if (type === "addEdit") {
      new bootstrap.Modal(document.getElementById("employeeModal")).show();
    } else if (type === "view") {
      new bootstrap.Modal(document.getElementById("viewEmployeeModal")).show();
    } else if (type === "delete") {
      new bootstrap.Modal(document.getElementById("deleteModal")).show();
    }
  }

  function populateForm(employee) {
    $("#employeeId").val(employee.id);
    $("#firstName").val(employee.firstName);
    $("#lastName").val(employee.lastName);
    $("#email").val(employee.email);
    $("#phone").val(employee.phone);
    $("#department").val(employee.department);
    $("#designation").val(employee.designation);
    $("#salary").val(employee.salary);
    $("#joinDate").val((employee.joinDate || "").slice(0, 10));
    $("#status").val(employee.status);
  }

  function clearForm() {
    $("#employeeForm")[0].reset();
    $("#employeeId").val("");
    $("[id$='Error']").text("");
  }

  function updateSaveButton(isEdit) {
    if (isEdit) {
      $("#modalTitle").text("Edit Employee");
      $("#saveEmployeeBtn").html('<i class="bi bi-pencil-square me-1"></i>Update Employee');
    } else {
      $("#modalTitle").text("Add Employee");
      $("#saveEmployeeBtn").html('<i class="bi bi-floppy me-1"></i>Save Employee');
    }
  }

  function renderEmployeeDetails(emp) {
    var initials = emp.firstName[0] + emp.lastName[0];
    var statusColor = emp.status === "Active" ? "success" : "danger";
    var formattedSalary = Number(emp.salary).toLocaleString("en-IN");
    var html = "";

    html += '<div class="text-center mb-4"><div class="emp-view-avatar ' + getAvatarClass(emp.id) + '">' + initials + '</div><h5 class="fw-bold mb-1">' + emp.firstName + ' ' + emp.lastName + '</h5><span class="badge-dept ' + emp.department + '">' + emp.department + '</span></div>';
    html += '<div class="emp-detail-grid">';
    html += '<div class="emp-detail-item"><label>Email</label><div class="value">' + emp.email + '</div></div>';
    html += '<div class="emp-detail-item"><label>Phone</label><div class="value">' + emp.phone + '</div></div>';
    html += '<div class="emp-detail-item"><label>Designation</label><div class="value">' + emp.designation + '</div></div>';
    html += '<div class="emp-detail-item"><label>Annual Salary</label><div class="value">₹' + formattedSalary + '</div></div>';
    html += '<div class="emp-detail-item"><label>Join Date</label><div class="value">' + formatDate(emp.joinDate) + '</div></div>';
    html += '<div class="emp-detail-item"><label>Status</label><div class="value"><span class="badge bg-' + statusColor + '">' + emp.status + '</span></div></div>';
    html += '<div class="emp-detail-item"><label>Employee ID</label><div class="value">#' + emp.id + '</div></div>';
    html += '</div>';

    $("#employeeDetails").html(html);
  }

  function showInlineErrors(errors) {
    for (var field in errors) {
      $("#" + field + "Error").text(errors[field]);
    }
  }

  function showToast(message, type) {
    if (type === undefined) {
      type = "success";
    }

    var icon = "bi-check-circle-fill";

    if (type === "danger") {
      icon = "bi-x-circle-fill";
    } else if (type === "warning") {
      icon = "bi-exclamation-triangle-fill";
    } else if (type === "info") {
      icon = "bi-info-circle-fill";
    }

    var toastHtml = "";
    toastHtml += '<div class="toast align-items-center text-bg-' + type + ' border-0" role="alert">';
    toastHtml += '<div class="d-flex">';
    toastHtml += '<div class="toast-body d-flex align-items-center gap-2"><i class="bi ' + icon + '"></i> ' + message + '</div>';
    toastHtml += '<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>';
    toastHtml += '</div></div>';

    var toastEl = $(toastHtml);
    $("#toastContainer").append(toastEl);

    var bsToast = new bootstrap.Toast(toastEl[0], { delay: 3000 });
    bsToast.show();

    toastEl[0].addEventListener("hidden.bs.toast", function () {
      toastEl.remove();
    });
  }

  function applyRoleUI() {
    var isAdmin = AuthService.isAdmin();

    $("#roleBadge").text(AuthService.getRole() || "Viewer");
    $("#addEmployeeBtn").toggle(isAdmin);
    $("#addEmployeeBtn2").toggle(isAdmin);
    $("#addEmployeeBtn3").toggle(isAdmin);
    $("#viewerNotice").toggle(!isAdmin);
  }

  return {
    renderEmployeeTable: renderEmployeeTable,
    renderDashboardCards: renderDashboardCards,
    renderDepartmentBreakdown: renderDepartmentBreakdown,
    renderRecentEmployees: renderRecentEmployees,
    showModal: showModal,
    populateForm: populateForm,
    clearForm: clearForm,
    updateSaveButton: updateSaveButton,
    renderEmployeeDetails: renderEmployeeDetails,
    showInlineErrors: showInlineErrors,
    showToast: showToast,
    applyRoleUI: applyRoleUI
  };

})();
