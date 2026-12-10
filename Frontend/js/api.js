const isLocalLiveServer =
  window.location.hostname === "127.0.0.1" &&
  window.location.port === "5504";

export const API_URL = isLocalLiveServer
  ? "http://127.0.0.1:3000/api"
  : "/api";
