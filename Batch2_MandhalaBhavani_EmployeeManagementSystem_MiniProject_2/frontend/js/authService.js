var AuthService = (function () {

  var session = null;

  async function signup(username, password, role) {
    return StorageService.signup({
      username: username.trim(),
      password: password,
      role: role || "Viewer"
    });
  }

  async function login(username, password) {
    var result = await StorageService.login({
      username: username.trim(),
      password: password
    });

    if (!result.success) {
      return null;
    }

    session = {
      username: result.username,
      role: result.role,
      token: result.token
    };

    return session;
  }

  function logout() {
    session = null;
  }

  function isLoggedIn() {
    return session !== null;
  }

  function getCurrentUser() {
    return session;
  }

  function getToken() {
    return session ? session.token : null;
  }

  function getRole() {
    return session ? session.role : "";
  }

  function isAdmin() {
    return getRole() === "Admin";
  }

  function isViewer() {
    return getRole() === "Viewer";
  }

  return {
    signup: signup,
    login: login,
    logout: logout,
    isLoggedIn: isLoggedIn,
    getCurrentUser: getCurrentUser,
    getToken: getToken,
    getRole: getRole,
    isAdmin: isAdmin,
    isViewer: isViewer
  };

})();
