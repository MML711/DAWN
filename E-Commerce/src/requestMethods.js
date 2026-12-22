import axios from "axios";
import { store } from "./redux/store";
import { logout } from "./redux/userRedux";

const BASE_URL = `${process.env.REACT_APP_SERVER_URL}/api/`;

// The API's own explanation of a failed request ({ message }), or a general
// one when the server could not be reached.
export const errorMessage = (err) =>
  err.response?.data?.message || "Could not reach the server. Please try again.";

export const publicRequest = axios.create({
  baseURL: BASE_URL,
});

// For calls that need the user to be signed in. The token is read from the
// store on every request, so it is there straight after signing in.
export const userRequest = axios.create({
  baseURL: BASE_URL,
});

userRequest.interceptors.request.use((config) => {
  const token = store.getState().user.currentUser?.accessToken;
  if (token) config.headers.token = `Bearer ${token}`;
  return config;
});

// 401 means the session has expired or the token is no longer valid: sign
// out, so the app shows the sign-in page instead of failing quietly.
userRequest.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401) store.dispatch(logout());
  return Promise.reject(error);
});
