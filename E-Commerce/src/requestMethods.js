import axios from "axios";
import { store } from "./redux/store";

const BASE_URL = `${process.env.REACT_APP_SERVER_URL}/api/`;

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
