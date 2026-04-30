
var EmployeeService = (function () {

  function getAll() {
    return StorageService.getAll();
  }

  function getById(id) {
    return StorageService.getById(id);
  }

  function add(data) {

    var employee = {
      firstName:   data.firstName.trim(),
      lastName:    data.lastName.trim(),
      email:       data.email.trim(),
      phone:       data.phone.trim(),
      department:  data.department,
      designation: data.designation.trim(),
      salary:      Number(data.salary),
      joinDate:    data.joinDate,
      status:      data.status
    };

    return StorageService.add(employee);
  }

  function update(id, data) {

    var updates = {
      firstName:   data.firstName.trim(),
      lastName:    data.lastName.trim(),
      email:       data.email.trim(),
      phone:       data.phone.trim(),
      department:  data.department,
      designation: data.designation.trim(),
      salary:      Number(data.salary),
      joinDate:    data.joinDate,
      status:      data.status
    };

    return StorageService.update(id, updates);
  }

  function remove(id) {
    StorageService.remove(id);
  }

  function search(query) {

    if (!query || !query.trim()) {
      return getAll();
    }

    var q = query.trim().toLowerCase();
    var allEmployees = getAll();
    var results = [];

    for (var i = 0; i < allEmployees.length; i++) {
      var emp = allEmployees[i];
      var fullName = (emp.firstName + " " + emp.lastName).toLowerCase();
      var email = emp.email.toLowerCase();

      if (fullName.includes(q) || email.includes(q)) {
        results.push(emp);
      }
    }

    return results;
  }

  function filterByDepartment(dept) {
    if (!dept || dept === "All") {
      return getAll();
    }

    var allEmployees = getAll();
    var filtered = [];

    for (var i = 0; i < allEmployees.length; i++) {
      if (allEmployees[i].department === dept) {
        filtered.push(allEmployees[i]);
      }
    }

    return filtered;
  }

  function filterByStatus(status) {
    if (!status || status === "All") {
      return getAll();
    }

    var allEmployees = getAll();
    var filtered = [];

    for (var i = 0; i < allEmployees.length; i++) {
      if (allEmployees[i].status === status) {
        filtered.push(allEmployees[i]);
      }
    }

    return filtered;
  }

  function applyFilters(searchQuery, dept, status) {

    if (searchQuery === undefined) searchQuery = "";
    if (dept === undefined)        dept = "All";
    if (status === undefined)      status = "All";

    var data = search(searchQuery);

    if (dept !== "All") {
      var deptFiltered = [];
      for (var i = 0; i < data.length; i++) {
        if (data[i].department === dept) {
          deptFiltered.push(data[i]);
        }
      }
      data = deptFiltered;
    }

    if (status !== "All") {
      var statusFiltered = [];
      for (var i = 0; i < data.length; i++) {
        if (data[i].status === status) {
          statusFiltered.push(data[i]);
        }
      }
      data = statusFiltered;
    }

    return data;
  }

  function sortBy(employees, field, direction) {
    if (direction === undefined) {
      direction = "asc";
    }

    var arr = employees.slice();

    arr.sort(function (a, b) {
      var valA = a[field];
      var valB = b[field];

      if (field === "salary") {
        valA = Number(valA);
        valB = Number(valB);
      } else if (field === "joinDate") {
        valA = new Date(valA);
        valB = new Date(valB);
      } else {
        valA = String(valA).toLowerCase();
        valB = String(valB).toLowerCase();
      }

      if (valA < valB) {
        if (direction === "asc") {
          return -1;
        } else {
          return 1;
        }
      }

      if (valA > valB) {
        if (direction === "asc") {
          return 1;
        } else {
          return -1;
        }
      }

      return 0; 
    });

    return arr;
  }

  return {
    getAll:              getAll,
    getById:             getById,
    add:                 add,
    update:              update,
    remove:              remove,
    search:              search,
    filterByDepartment:  filterByDepartment,
    filterByStatus:      filterByStatus,
    applyFilters:        applyFilters,
    sortBy:              sortBy
  };

})();