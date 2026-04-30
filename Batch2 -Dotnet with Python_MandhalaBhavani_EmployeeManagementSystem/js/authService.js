
var AuthService = (function () {

  
  var adminsList = DataStore.admins.slice();

  var currentUser = null;

  function signup(username, password) {
    var trimmedUsername = username.trim();
    var lowerUsername = trimmedUsername.toLowerCase();

  
    var alreadyExists = false;

    for (var i = 0; i < adminsList.length; i++) {
      if (adminsList[i].username.toLowerCase() === lowerUsername) {
        alreadyExists = true;
        break;
      }
    }

    if (alreadyExists) {
      return {
        success: false,
        message: "Username already exists. Please choose a different one."
      };
    }


    var newUser = {
      username: trimmedUsername,
      password: password
    };

    adminsList.push(newUser);

    return { success: true };
  }

  function login(username, password) {
    var trimmedUsername = username.trim().toLowerCase();

    var foundUser = null;


    for (var i = 0; i < adminsList.length; i++) {
      var admin = adminsList[i];

      if (admin.username.toLowerCase() === trimmedUsername && admin.password === password) {
        foundUser = admin;
        break;
      }
    }

    if (foundUser) {
      currentUser = foundUser;
      return foundUser;
    }


    return null;
  }

  function logout() {
    currentUser = null;
  }

  function isLoggedIn() {
    if (currentUser !== null) {
      return true;
    }
    return false;
  }

  function getCurrentUser() {
    return currentUser;
  }


  return {
    signup:         signup,
    login:          login,
    logout:         logout,
    isLoggedIn:     isLoggedIn,
    getCurrentUser: getCurrentUser
  };

})();