var StorageService = (function () {

  function buildHeaders(withAuth) {
    var headers = {
      "Content-Type": "application/json"
    };

    if (withAuth !== false) {
      var token = AuthService.getToken ? AuthService.getToken() : null;

      if (token) {
        headers.Authorization = "Bearer " + token;
      }
    }

    return headers;
  }

  async function handleResponse(response) {
    var contentType = response.headers.get("content-type") || "";
    var body = null;

    if (contentType.indexOf("application/json") >= 0) {
      body = await response.json();
    } else {
      body = await response.text();
    }

    if (!response.ok) {
      var error = new Error((body && body.message) || "Request failed.");
      error.status = response.status;
      error.body = body;
      throw error;
    }

    return body;
  }

  async function request(path, options) {
    var response = await fetch(AppConfig.API_BASE_URL + path, options || {});
    return handleResponse(response);
  }

  function buildQuery(query) {
    var params = new URLSearchParams();

    if (query.search) params.append("search", query.search);
    if (query.department && query.department !== "All") params.append("department", query.department);
    if (query.status && query.status !== "All") params.append("status", query.status);
    if (query.sortBy) params.append("sortBy", query.sortBy);
    if (query.sortDir) params.append("sortDir", query.sortDir);
    params.append("page", query.page || 1);
    params.append("pageSize", query.pageSize || AppConfig.PAGE_SIZE);

    return "?" + params.toString();
  }

  async function getAll(query) {
    return request("/employees" + buildQuery(query || {}), {
      method: "GET",
      headers: buildHeaders(true)
    });
  }

  async function getById(id) {
    return request("/employees/" + id, {
      method: "GET",
      headers: buildHeaders(true)
    });
  }

  async function add(employee) {
    return request("/employees", {
      method: "POST",
      headers: buildHeaders(true),
      body: JSON.stringify(employee)
    });
  }

  async function update(id, data) {
    return request("/employees/" + id, {
      method: "PUT",
      headers: buildHeaders(true),
      body: JSON.stringify(data)
    });
  }

  async function remove(id) {
    return request("/employees/" + id, {
      method: "DELETE",
      headers: buildHeaders(true)
    });
  }

  async function getDashboard() {
    return request("/employees/dashboard", {
      method: "GET",
      headers: buildHeaders(true)
    });
  }

  async function login(credentials) {
    return request("/auth/login", {
      method: "POST",
      headers: buildHeaders(false),
      body: JSON.stringify(credentials)
    });
  }

  async function signup(data) {
    return request("/auth/register", {
      method: "POST",
      headers: buildHeaders(false),
      body: JSON.stringify(data)
    });
  }

  return {
    getAll: getAll,
    getById: getById,
    add: add,
    update: update,
    remove: remove,
    getDashboard: getDashboard,
    login: login,
    signup: signup
  };

})();
