
var ValidationService = (function () {

  function validateAuthForm(formData) {
    var errors = {};


    if (!formData.username || !formData.username.trim()) {
      errors.username = "Username is required.";
    }


    if (!formData.password || !formData.password.trim()) {
      errors.password = "Password is required.";
    } else if (formData.password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }

  
    if (formData.confirmPassword !== undefined) {
      if (!formData.confirmPassword || !formData.confirmPassword.trim()) {
        errors.confirmPassword = "Please confirm your password.";
      } else if (formData.password !== formData.confirmPassword) {
        errors.confirmPassword = "Passwords do not match.";
      }
    }

    return errors;
  }

  function validateEmployeeForm(data) {
    var errors = {};

    // first name
    if (!data.firstName || !data.firstName.trim()) {
      errors.firstName = "First name is required.";
    }

    // last name
    if (!data.lastName || !data.lastName.trim()) {
      errors.lastName = "Last name is required.";
    }

    if (!data.email || !data.email.trim()) {
      errors.email = "Email address is required.";
    } else {

      var emailRegex = /^\S+@\S+\.\S+$/;

      if (!emailRegex.test(data.email.trim())) {
        errors.email = "Please enter a valid email address.";
      } else {

        var allEmployees = EmployeeService.getAll();
        var isDuplicate  = false;

        for (var i = 0; i < allEmployees.length; i++) {
          var emp = allEmployees[i];

          var sameEmail = emp.email.toLowerCase() === data.email.trim().toLowerCase();
          var differentId = String(emp.id) !== String(data.id);

          if (sameEmail && differentId) {
            isDuplicate = true;
            break;
          }
        }

        if (isDuplicate) {
          errors.email = "This email address is already registered.";
        }
      }
    }


    if (!data.phone || !data.phone.trim()) {
      errors.phone = "Phone number must be exactly 10 digits.";
    } else {
      var phoneRegex = /^\d{10}$/;

      if (!phoneRegex.test(data.phone.trim())) {
        errors.phone = "Phone number must be exactly 10 digits.";
      }
    }


    if (!data.department) {
      errors.department = "Please select a department.";
    }

 
    if (!data.designation || !data.designation.trim()) {
      errors.designation = "Designation is required.";
    }


    if (!data.salary) {
      errors.salary = "Salary must be a positive number.";
    } else if (isNaN(Number(data.salary))) {
      errors.salary = "Salary must be a positive number.";
    } else if (Number(data.salary) <= 0) {
      errors.salary = "Salary must be a positive number.";
    }


    if (!data.joinDate) {
      errors.joinDate = "Join date is required.";
    }


    if (!data.status) {
      errors.status = "Please select a status.";
    }

    return errors;
  }

  return {
    validateAuthForm:    validateAuthForm,
    validateEmployeeForm: validateEmployeeForm
  };

})();