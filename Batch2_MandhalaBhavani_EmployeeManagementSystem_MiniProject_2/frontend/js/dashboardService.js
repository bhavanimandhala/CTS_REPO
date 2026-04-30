var DashboardService = (function () {

  async function getSummary() {
    return StorageService.getDashboard();
  }

  return {
    getSummary: getSummary
  };

})();
