/**
 * tests/employeeService.test.js
 * Unit tests for EmployeeService.
 * StorageService is mocked so tests run purely against business logic.
 */

"use strict";

// ---- Mock StorageService ----
let _store = [];
let _nextId = 1;

const StorageService = {
  getAll:   () => _store.slice(),
  getById:  (id) => _store.find(e => e.id === id) || null,
  add:      (emp) => { const r = { ...emp, id: _nextId++ }; _store.push(r); return r; },
  update:   (id, data) => {
    const idx = _store.findIndex(e => e.id === id);
    if (idx === -1) return null;
    _store[idx] = { ..._store[idx], ...data, id };
    return _store[idx];
  },
  remove:   (id) => { _store = _store.filter(e => e.id !== id); },
  nextId:   () => _nextId
};

// ---- Inline EmployeeService (no DOM, no module system) ----
const EmployeeService = (function () {
  function getAll()        { return StorageService.getAll(); }
  function getById(id)     { return StorageService.getById(id); }
  function add(data) {
    return StorageService.add({
      firstName: data.firstName.trim(), lastName: data.lastName.trim(),
      email: data.email.trim(), phone: data.phone.trim(),
      department: data.department, designation: data.designation.trim(),
      salary: Number(data.salary), joinDate: data.joinDate, status: data.status
    });
  }
  function update(id, data) {
    return StorageService.update(id, {
      firstName: data.firstName.trim(), lastName: data.lastName.trim(),
      email: data.email.trim(), phone: data.phone.trim(),
      department: data.department, designation: data.designation.trim(),
      salary: Number(data.salary), joinDate: data.joinDate, status: data.status
    });
  }
  function remove(id) { StorageService.remove(id); }
  function search(query) {
    if (!query || !query.trim()) return getAll();
    const q = query.trim().toLowerCase();
    return getAll().filter(e =>
      (e.firstName + " " + e.lastName).toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q)
    );
  }
  function filterByDepartment(dept) {
    if (!dept || dept === "All") return getAll();
    return getAll().filter(e => e.department === dept);
  }
  function filterByStatus(status) {
    if (!status || status === "All") return getAll();
    return getAll().filter(e => e.status === status);
  }
  function applyFilters(searchQuery = "", dept = "All", status = "All") {
    let data = search(searchQuery);
    if (dept !== "All")   data = data.filter(e => e.department === dept);
    if (status !== "All") data = data.filter(e => e.status === status);
    return data;
  }
  function sortBy(employees, field, direction = "asc") {
    return employees.slice().sort((a, b) => {
      let vA = a[field], vB = b[field];
      if (field === "salary")   { vA = Number(vA); vB = Number(vB); }
      else if (field === "joinDate") { vA = new Date(vA); vB = new Date(vB); }
      else { vA = String(vA).toLowerCase(); vB = String(vB).toLowerCase(); }
      return vA < vB ? (direction === "asc" ? -1 : 1)
           : vA > vB ? (direction === "asc" ?  1 : -1) : 0;
    });
  }
  return { getAll, getById, add, update, remove, search, filterByDepartment, filterByStatus, applyFilters, sortBy };
})();

// ---- Seed data ----
function seed() {
  _store = [];
  _nextId = 1;
  EmployeeService.add({ firstName: "Priya",  lastName: "Menon",  email: "priya@xyz.com",  phone: "9876543210", department: "Engineering", designation: "Software Engineer", salary: 750000, joinDate: "2022-06-15", status: "Active"   });
  EmployeeService.add({ firstName: "Rahul",  lastName: "Sharma", email: "rahul@xyz.com",  phone: "9876543211", department: "HR",          designation: "HR Executive",       salary: 450000, joinDate: "2021-03-10", status: "Active"   });
  EmployeeService.add({ firstName: "Anita",  lastName: "Patel",  email: "anita@xyz.com",  phone: "9876543212", department: "Finance",     designation: "Accountant",         salary: 550000, joinDate: "2020-02-18", status: "Inactive" });
  EmployeeService.add({ firstName: "Kiran",  lastName: "Reddy",  email: "kiran@xyz.com",  phone: "9876543213", department: "Engineering", designation: "Developer",           salary: 650000, joinDate: "2022-09-10", status: "Active"   });
  EmployeeService.add({ firstName: "Sneha",  lastName: "Iyer",   email: "sneha@xyz.com",  phone: "9876543214", department: "Marketing",   designation: "Mktg Executive",      salary: 500000, joinDate: "2021-11-21", status: "Active"   });
}

beforeEach(seed);

// ================================================================
// getAll
// ================================================================
describe("EmployeeService.getAll", () => {
  test("returns all seeded records", () => {
    expect(EmployeeService.getAll()).toHaveLength(5);
  });

  test("returns a copy — mutations do not affect the store", () => {
    const list = EmployeeService.getAll();
    list.pop();
    expect(EmployeeService.getAll()).toHaveLength(5);
  });
});

// ================================================================
// add
// ================================================================
describe("EmployeeService.add", () => {
  test("adds a new employee and auto-increments ID", () => {
    const emp = EmployeeService.add({
      firstName: "New", lastName: "Person", email: "new@xyz.com",
      phone: "1234567890", department: "Finance", designation: "Analyst",
      salary: "600000", joinDate: "2024-01-01", status: "Active"
    });
    expect(emp.id).toBe(6);
    expect(EmployeeService.getAll()).toHaveLength(6);
  });

  test("trims whitespace from string fields on add", () => {
    const emp = EmployeeService.add({
      firstName: "  Trimmed  ", lastName: " Name ", email: "trim@xyz.com",
      phone: "9000000000", department: "HR", designation: "  Exec  ",
      salary: 400000, joinDate: "2024-02-01", status: "Active"
    });
    expect(emp.firstName).toBe("Trimmed");
    expect(emp.designation).toBe("Exec");
  });

  test("coerces salary to a number on add", () => {
    const emp = EmployeeService.add({
      firstName: "A", lastName: "B", email: "ab@xyz.com",
      phone: "9000000001", department: "Finance", designation: "Analyst",
      salary: "750000", joinDate: "2024-01-01", status: "Active"
    });
    expect(typeof emp.salary).toBe("number");
    expect(emp.salary).toBe(750000);
  });
});

// ================================================================
// update
// ================================================================
describe("EmployeeService.update", () => {
  test("updates an existing employee's fields", () => {
    const original = EmployeeService.getAll()[0];
    const updated = EmployeeService.update(original.id, {
      ...original, designation: "Senior Engineer", salary: "850000"
    });
    expect(updated.designation).toBe("Senior Engineer");
    expect(updated.salary).toBe(850000);
  });

  test("preserves the original ID after update", () => {
    const original = EmployeeService.getAll()[0];
    const updated = EmployeeService.update(original.id, { ...original, firstName: "Changed" });
    expect(updated.id).toBe(original.id);
  });

  test("returns null for a non-existent ID", () => {
    const original = EmployeeService.getAll()[0];
    expect(EmployeeService.update(9999, { ...original })).toBeNull();
  });
});

// ================================================================
// remove
// ================================================================
describe("EmployeeService.remove", () => {
  test("removes the correct employee", () => {
    const id = EmployeeService.getAll()[0].id;
    EmployeeService.remove(id);
    expect(EmployeeService.getAll()).toHaveLength(4);
    expect(EmployeeService.getById(id)).toBeNull();
  });

  test("IDs of remaining employees are unchanged after deletion", () => {
    const before = EmployeeService.getAll().map(e => e.id);
    EmployeeService.remove(before[0]);
    const after = EmployeeService.getAll().map(e => e.id);
    expect(after).toEqual(before.slice(1));
  });

  test("removing a non-existent ID does not crash or alter store", () => {
    EmployeeService.remove(9999);
    expect(EmployeeService.getAll()).toHaveLength(5);
  });
});

// ================================================================
// search
// ================================================================
describe("EmployeeService.search", () => {
  test("finds by first name (case-insensitive)", () => {
    expect(EmployeeService.search("priya")).toHaveLength(1);
  });

  test("finds by partial last name", () => {
    expect(EmployeeService.search("men")).toHaveLength(1);
  });

  test("finds by email", () => {
    const result = EmployeeService.search("rahul@xyz.com");
    expect(result[0].firstName).toBe("Rahul");
  });

  test("returns empty array when no match", () => {
    expect(EmployeeService.search("zzznomatch")).toHaveLength(0);
  });

  test("empty query returns all employees", () => {
    expect(EmployeeService.search("")).toHaveLength(5);
  });
});

// ================================================================
// filterByDepartment
// ================================================================
describe("EmployeeService.filterByDepartment", () => {
  test("filters correctly by Engineering", () => {
    const result = EmployeeService.filterByDepartment("Engineering");
    expect(result.every(e => e.department === "Engineering")).toBe(true);
    expect(result).toHaveLength(2);
  });

  test("'All' returns every employee", () => {
    expect(EmployeeService.filterByDepartment("All")).toHaveLength(5);
  });

  test("unknown department returns empty array", () => {
    expect(EmployeeService.filterByDepartment("Legal")).toHaveLength(0);
  });
});

// ================================================================
// filterByStatus
// ================================================================
describe("EmployeeService.filterByStatus", () => {
  test("returns only Active employees", () => {
    const result = EmployeeService.filterByStatus("Active");
    expect(result.every(e => e.status === "Active")).toBe(true);
  });

  test("returns only Inactive employees", () => {
    const result = EmployeeService.filterByStatus("Inactive");
    expect(result.every(e => e.status === "Inactive")).toBe(true);
    expect(result).toHaveLength(1);
  });

  test("'All' returns every employee", () => {
    expect(EmployeeService.filterByStatus("All")).toHaveLength(5);
  });
});

// ================================================================
// applyFilters (AND logic)
// ================================================================
describe("EmployeeService.applyFilters", () => {
  test("search + department filters combine correctly", () => {
    const result = EmployeeService.applyFilters("priya", "Engineering", "All");
    expect(result).toHaveLength(1);
    expect(result[0].email).toBe("priya@xyz.com");
  });

  test("search + status combine correctly", () => {
    const result = EmployeeService.applyFilters("", "All", "Inactive");
    expect(result.every(e => e.status === "Inactive")).toBe(true);
  });

  test("all three filters return empty when no match", () => {
    expect(EmployeeService.applyFilters("priya", "HR", "All")).toHaveLength(0);
  });

  test("no filters returns all employees", () => {
    expect(EmployeeService.applyFilters()).toHaveLength(5);
  });
});

// ================================================================
// sortBy
// ================================================================
describe("EmployeeService.sortBy", () => {
  test("sorts by lastName ascending", () => {
    const all    = EmployeeService.getAll();
    const sorted = EmployeeService.sortBy(all, "lastName", "asc");
    const names  = sorted.map(e => e.lastName);
    expect(names).toEqual([...names].sort());
  });

  test("sorts by salary descending", () => {
    const all    = EmployeeService.getAll();
    const sorted = EmployeeService.sortBy(all, "salary", "desc");
    for (let i = 0; i < sorted.length - 1; i++) {
      expect(sorted[i].salary).toBeGreaterThanOrEqual(sorted[i + 1].salary);
    }
  });

  test("sorts by joinDate ascending (oldest first)", () => {
    const all    = EmployeeService.getAll();
    const sorted = EmployeeService.sortBy(all, "joinDate", "asc");
    for (let i = 0; i < sorted.length - 1; i++) {
      expect(new Date(sorted[i].joinDate) <= new Date(sorted[i + 1].joinDate)).toBe(true);
    }
  });

  test("does not mutate the original array", () => {
    const all = EmployeeService.getAll();
    const originalFirst = all[0].id;
    EmployeeService.sortBy(all, "salary", "desc");
    expect(all[0].id).toBe(originalFirst);
  });
});