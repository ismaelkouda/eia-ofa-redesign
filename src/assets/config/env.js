(function (window) {
  window.__env = window.__env || {};

  // PROD Config
  window.__env.prod = {
    apiUrl: 'http://10.10.50.52:8030/api/v1.0/',
    fileUrl: 'http://10.10.50.52:8030/',
    environmentDeployment: 'PROD',
    enableDebug: false,
  };

  // DEV Config
  window.__env.dev = {
    apiUrl: 'http://10.10.50.52:8030/api/v1.0/',
    fileUrl: 'http://10.10.50.52:8030/',
    environmentDeployment: 'DEV',
    enableDebug: true,
  };

  window.__env.currentEnv = window.__env.dev;
})(this);
