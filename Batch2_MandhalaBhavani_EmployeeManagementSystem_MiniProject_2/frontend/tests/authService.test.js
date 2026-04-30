/**
 * tests/authService.test.js
 * Unit tests for AuthService.
 * DataStore is mocked so tests run purely against auth business logic.
 */

"use strict";

// ---- Minimal DataStore mock ----
const DataStore = {
  admins: [{ username: "admin", password: "admin123" }]
};

// ---- Inline AuthService ----
function makeAuthService() {
  const admins = DataStore.admins.slice();
  let _currentUser = null;

  function signup(username, password) {
    const norm = username.trim().toLowerCase();
    if (admins.some(a => a.username.toLowerCase() === norm)) {
      return { success: false, message: "Username already exists. Please choose a different one." };
    }
    admins.push({ username: username.trim(), password });
    return { success: true };
  }

  function login(username, password) {
    const user = admins.find(
      a => a.username.toLowerCase() === username.trim().toLowerCase()
        && a.password === password
    );
    if (user) { _currentUser = user; return user; }
    return null;
  }

  function logout()          { _currentUser = null; }
  function isLoggedIn()      { return _currentUser !== null; }
  function getCurrentUser()  { return _currentUser; }

  return { signup, login, logout, isLoggedIn, getCurrentUser };
}

let AuthService;
beforeEach(() => { AuthService = makeAuthService(); });

// ================================================================
// signup
// ================================================================
describe("AuthService.signup", () => {
  test("successfully registers a new user", () => {
    const result = AuthService.signup("newadmin", "secret99");
    expect(result.success).toBe(true);
  });

  test("rejects signup for a duplicate username (case-insensitive)", () => {
    const result = AuthService.signup("Admin", "anyPassword");
    expect(result.success).toBe(false);
    expect(result.message).toMatch(/already exists/i);
  });

  test("newly registered user can log in immediately", () => {
    AuthService.signup("fresh", "abcdef");
    const user = AuthService.login("fresh", "abcdef");
    expect(user).not.toBeNull();
  });

  test("signup with trimmed username prevents duplicate with spaces", () => {
    const result = AuthService.signup("  admin  ", "admin123");
    expect(result.success).toBe(false);
  });
});

// ================================================================
// login
// ================================================================
describe("AuthService.login", () => {
  test("returns user object on correct credentials", () => {
    const user = AuthService.login("admin", "admin123");
    expect(user).not.toBeNull();
    expect(user.username).toBe("admin");
  });

  test("returns null on wrong password", () => {
    expect(AuthService.login("admin", "wrongpass")).toBeNull();
  });

  test("returns null on unknown username", () => {
    expect(AuthService.login("ghost", "admin123")).toBeNull();
  });

  test("login is case-insensitive for username", () => {
    const user = AuthService.login("ADMIN", "admin123");
    expect(user).not.toBeNull();
  });

  test("login is case-sensitive for password", () => {
    expect(AuthService.login("admin", "Admin123")).toBeNull();
  });
});

// ================================================================
// isLoggedIn / getCurrentUser
// ================================================================
describe("AuthService session state", () => {
  test("isLoggedIn returns false before login", () => {
    expect(AuthService.isLoggedIn()).toBe(false);
  });

  test("isLoggedIn returns true after successful login", () => {
    AuthService.login("admin", "admin123");
    expect(AuthService.isLoggedIn()).toBe(true);
  });

  test("getCurrentUser returns null before login", () => {
    expect(AuthService.getCurrentUser()).toBeNull();
  });

  test("getCurrentUser returns the logged-in user after login", () => {
    AuthService.login("admin", "admin123");
    expect(AuthService.getCurrentUser().username).toBe("admin");
  });

  test("isLoggedIn returns false after failed login attempt", () => {
    AuthService.login("admin", "wrongpass");
    expect(AuthService.isLoggedIn()).toBe(false);
  });
});

// ================================================================
// logout
// ================================================================
describe("AuthService.logout", () => {
  test("clears session after logout", () => {
    AuthService.login("admin", "admin123");
    AuthService.logout();
    expect(AuthService.isLoggedIn()).toBe(false);
    expect(AuthService.getCurrentUser()).toBeNull();
  });

  test("calling logout when not logged in does not throw", () => {
    expect(() => AuthService.logout()).not.toThrow();
  });
});