
var DashboardService = (function () {

  function getSummary() {
    var employees = EmployeeService.getAll();

    var total = employees.length;


    var active = 0;
    for (var i = 0; i < employees.length; i++) {
      if (employees[i].status === "Active") {
        active++;
      }
    }


    var inactive = 0;
    for (var i = 0; i < employees.length; i++) {
      if (employees[i].status === "Inactive") {
        inactive++;
      }
    }

   
    var departments = {};
    for (var i = 0; i < employees.length; i++) {
      var dept = employees[i].department;

      if (departments[dept]) {
        departments[dept] = departments[dept] + 1;
      } else {
        departments[dept] = 1;
      }
    }

    var summary = {
      total:       total,
      active:      active,
      inactive:    inactive,
      departments: departments
    };

    return summary;
  }

  function getDepartmentBreakdown() {
    var employees = EmployeeService.getAll();

    var breakdown = {};

    for (var i = 0; i < employees.length; i++) {
      var dept = employees[i].department;

      if (breakdown[dept]) {
        breakdown[dept] = breakdown[dept] + 1;
      } else {
        breakdown[dept] = 1;
      }
    }

    return breakdown;
  }


  function getRecentEmployees(n) {
    if (n === undefined) {
      n = 5;
    }

    var employees = EmployeeService.getAll();

    employees.sort(function (a, b) {
      return b.id - a.id;
    });

    var recent = employees.slice(0, n);

    return recent;
  }

  return {
    getSummary:            getSummary,
    getDepartmentBreakdown: getDepartmentBreakdown,
    getRecentEmployees:    getRecentEmployees
  };

})();