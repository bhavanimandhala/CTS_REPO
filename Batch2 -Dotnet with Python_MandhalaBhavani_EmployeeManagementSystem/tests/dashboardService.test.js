/**
 * tests/dashboardService.test.js
 * Unit tests for DashboardService.
 * EmployeeService is mocked so tests run purely against aggregation logic.
 */

"use strict";

// ---- Mock dataset ----
const MOCK_EMPLOYEES = [
  { id: 1, firstName: "Priya",  lastName: "Menon",  department: "Engineering", status: "Active"   },
  { id: 2, firstName: "Rahul",  lastName: "Sharma", department: "HR",          status: "Active"   },
  { id: 3, firstName: "Anita",  lastName: "Patel",  department: "Finance",     status: "Inactive" },
  { id: 4, firstName: "Kiran",  lastName: "Reddy",  department: "Engineering", status: "Active"   },
  { id: 5, firstName: "Sneha",  lastName: "Iyer",   department: "Marketing",   status: "Active"   },
  { id: 6, firstName: "Arjun",  lastName: "Kapoor", department: "Operations",  status: "Active"   },
  { id: 7, firstName: "Divya",  lastName: "Nair",   department: "HR",          status: "Active"   },
  { id: 8, firstName: "Ravi",   lastName: "Kumar",  department: "Engineering", status: "Active"   },
  { id: 9, firstName: "Meena",  lastName: "Das",    department: "Finance",     status: "Inactive" },
  { id:10, firstName: "Suresh", lastName: "Naidu",  department: "Operations",  status: "Active"   },
];

// ---- Mock EmployeeService ----
const EmployeeService = {
  getAll: () => MOCK_EMPLOYEES.slice()
};

// ---- Inline DashboardService ----
const DashboardService = (function () {
  function getSummary() {
    const employees = EmployeeService.getAll();
    const total    = employees.length;
    const active   = employees.filter(e => e.status === "Active").length;
    const inactive = employees.filter(e => e.status === "Inactive").length;
    const departments = {};
    employees.forEach(e => { departments[e.department] = (departments[e.department] || 0) + 1; });
    return { total, active, inactive, departments };
  }

  function getDepartmentBreakdown() {
    const employees = EmployeeService.getAll();
    const breakdown = {};
    employees.forEach(e => { breakdown[e.department] = (breakdown[e.department] || 0) + 1; });
    return breakdown;
  }

  function getRecentEmployees(n = 5) {
    return EmployeeService.getAll().sort((a, b) => b.id - a.id).slice(0, n);
  }

  return { getSummary, getDepartmentBreakdown, getRecentEmployees };
})();

// ================================================================
// getSummary
// ================================================================
describe("DashboardService.getSummary", () => {
  test("returns correct total employee count", () => {
    expect(DashboardService.getSummary().total).toBe(10);
  });

  test("returns correct active count", () => {
    expect(DashboardService.getSummary().active).toBe(8);
  });

  test("returns correct inactive count", () => {
    expect(DashboardService.getSummary().inactive).toBe(2);
  });

  test("active + inactive equals total", () => {
    const { total, active, inactive } = DashboardService.getSummary();
    expect(active + inactive).toBe(total);
  });

  test("departments object has correct number of unique departments", () => {
    const { departments } = DashboardService.getSummary();
    expect(Object.keys(departments)).toHaveLength(5);
  });

  test("Engineering has correct count in departments summary", () => {
    const { departments } = DashboardService.getSummary();
    expect(departments["Engineering"]).toBe(3);
  });
});

// ================================================================
// getDepartmentBreakdown
// ================================================================
describe("DashboardService.getDepartmentBreakdown", () => {
  test("returns an object with all 5 departments", () => {
    const breakdown = DashboardService.getDepartmentBreakdown();
    expect(Object.keys(breakdown)).toHaveLength(5);
  });

  test("Engineering count is accurate", () => {
    expect(DashboardService.getDepartmentBreakdown()["Engineering"]).toBe(3);
  });

  test("HR count is accurate", () => {
    expect(DashboardService.getDepartmentBreakdown()["HR"]).toBe(2);
  });

  test("Finance count is accurate", () => {
    expect(DashboardService.getDepartmentBreakdown()["Finance"]).toBe(2);
  });

  test("all department counts sum to total employees", () => {
    const breakdown = DashboardService.getDepartmentBreakdown();
    const sum = Object.values(breakdown).reduce((a, b) => a + b, 0);
    expect(sum).toBe(MOCK_EMPLOYEES.length);
  });
});

// ================================================================
// getRecentEmployees
// ================================================================
describe("DashboardService.getRecentEmployees", () => {
  test("returns 5 employees by default", () => {
    expect(DashboardService.getRecentEmployees()).toHaveLength(5);
  });

  test("returns n employees when n is specified", () => {
    expect(DashboardService.getRecentEmployees(3)).toHaveLength(3);
  });

  test("first entry has the highest id (most recently added)", () => {
    const recent = DashboardService.getRecentEmployees();
    expect(recent[0].id).toBe(10);
  });

  test("results are sorted by id descending", () => {
    const recent = DashboardService.getRecentEmployees();
    for (let i = 0; i < recent.length - 1; i++) {
      expect(recent[i].id).toBeGreaterThan(recent[i + 1].id);
    }
  });

  test("requesting more than available returns all records", () => {
    expect(DashboardService.getRecentEmployees(100)).toHaveLength(MOCK_EMPLOYEES.length);
  });
});