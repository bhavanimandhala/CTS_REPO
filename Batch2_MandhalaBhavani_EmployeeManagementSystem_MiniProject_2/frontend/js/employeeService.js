var EmployeeService = (function () {

  async function getAll(query) {
    return StorageService.getAll(query);
  }

  async function getById(id) {
    return StorageService.getById(id);
  }

  async function add(data) {
    return StorageService.add({
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email: data.email.trim(),
      phone: data.phone.trim(),
      department: data.department,
      designation: data.designation.trim(),
      salary: Number(data.salary),
      joinDate: data.joinDate,
      status: data.status
    });
  }

  async function update(id, data) {
    return StorageService.update(id, {
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email: data.email.trim(),
      phone: data.phone.trim(),
      department: data.department,
      designation: data.designation.trim(),
      salary: Number(data.salary),
      joinDate: data.joinDate,
      status: data.status
    });
  }

  async function remove(id) {
    return StorageService.remove(id);
  }

  return {
    getAll: getAll,
    getById: getById,
    add: add,
    update: update,
    remove: remove
  };

})();
