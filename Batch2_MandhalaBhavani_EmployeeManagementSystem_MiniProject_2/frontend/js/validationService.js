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

    if (!data.firstName || !data.firstName.trim()) {
      errors.firstName = "First name is required.";
    }

    if (!data.lastName || !data.lastName.trim()) {
      errors.lastName = "Last name is required.";
    }

    if (!data.email || !data.email.trim()) {
      errors.email = "Email address is required.";
    } else if (!/^\S+@\S+\.\S+$/.test(data.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    if (!data.phone || !data.phone.trim()) {
      errors.phone = "Phone number must be exactly 10 digits.";
    } else if (!/^\d{10}$/.test(data.phone.trim())) {
      errors.phone = "Phone number must be exactly 10 digits.";
    }

    if (!data.department) {
      errors.department = "Please select a department.";
    }

    if (!data.designation || !data.designation.trim()) {
      errors.designation = "Designation is required.";
    }

    if (!data.salary) {
      errors.salary = "Salary must be a positive number.";
    } else if (isNaN(Number(data.salary)) || Number(data.salary) <= 0) {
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

  function mapServerErrors(error) {
    var errors = {};

    if (!error || !error.body || !error.body.errors) {
      return errors;
    }

    for (var key in error.body.errors) {
      if (error.body.errors[key] && error.body.errors[key].length > 0) {
        var normalizedKey = key.charAt(0).toLowerCase() + key.slice(1);
        errors[normalizedKey] = error.body.errors[key][0];
      }
    }

    return errors;
  }

  return {
    validateAuthForm: validateAuthForm,
    validateEmployeeForm: validateEmployeeForm,
    mapServerErrors: mapServerErrors
  };

})();
