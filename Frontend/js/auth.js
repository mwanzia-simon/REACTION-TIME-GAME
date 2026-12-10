import { showModal } from "./notifications.js";

const API_URL = "http://127.0.0.1:3000/api";
let currentUser = null;

export const getCurrentUser = async () => {
  // If we already have the current user return it
  if (currentUser) return currentUser;

  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      credentials: "include",
    });
    const { user } = await response.json();
    currentUser = user;
    return currentUser;
  } catch (error) {
    console.error("Could not retrieve the current user.", error);
    void showModal(
      "Connection hiccup",
      "We couldn't check your player session. Check your connection and try again.",
      "error",
    );
    return null;
  }
};
