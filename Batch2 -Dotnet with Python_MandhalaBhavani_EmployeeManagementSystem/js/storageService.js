
var StorageService = (function () {

  var employees = [];

  try {
    var stored = localStorage.getItem("ems_employees");

    if (stored) {
      employees = JSON.parse(stored);
    } else {

      employees = JSON.parse(JSON.stringify(DataStore.employees));
    }
  } catch (e) {

    employees = JSON.parse(JSON.stringify(DataStore.employees));
  }


  var nextIdCounter = 1;

  if (employees.length > 0) {
  
    var highestId = 0;

    for (var i = 0; i < employees.length; i++) {
      if (employees[i].id > highestId) {
        highestId = employees[i].id;
      }
    }

    nextIdCounter = highestId + 1;
  }


  function saveToStorage() {
    try {
      localStorage.setItem("ems_employees", JSON.stringify(employees));
    } catch (e) {

    }
  }

  function getAll() {

    return employees.slice();
  }

  function getById(id) {
    var found = null;

    for (var i = 0; i < employees.length; i++) {
      if (employees[i].id === id) {
        found = employees[i];
        break;
      }
    }

    return found;
  }

  function add(employee) {
 
    var newEmployee = {
      id:          nextIdCounter,
      firstName:   employee.firstName,
      lastName:    employee.lastName,
      email:       employee.email,
      phone:       employee.phone,
      department:  employee.department,
      designation: employee.designation,
      salary:      employee.salary,
      joinDate:    employee.joinDate,
      status:      employee.status
    };

    nextIdCounter++;

    employees.push(newEmployee);
    saveToStorage();

    return newEmployee;
  }

  function update(id, data) {

    var idx = -1;

    for (var i = 0; i < employees.length; i++) {
      if (employees[i].id === id) {
        idx = i;
        break;
      }
    }

    if (idx === -1) {
      return null; 
    }


    employees[idx].firstName   = data.firstName;
    employees[idx].lastName    = data.lastName;
    employees[idx].email       = data.email;
    employees[idx].phone       = data.phone;
    employees[idx].department  = data.department;
    employees[idx].designation = data.designation;
    employees[idx].salary      = data.salary;
    employees[idx].joinDate    = data.joinDate;
    employees[idx].status      = data.status;

    saveToStorage();

    return employees[idx];
  }

  function remove(id) {
    var newList = [];

    for (var i = 0; i < employees.length; i++) {
      if (employees[i].id !== id) {
        newList.push(employees[i]);
      }
    }

    employees = newList;

    saveToStorage();
  }

  function nextId() {
    return nextIdCounter;
  }

  return {
    getAll:   getAll,
    getById:  getById,
    add:      add,
    update:   update,
    remove:   remove,
    nextId:   nextId
  };

})();