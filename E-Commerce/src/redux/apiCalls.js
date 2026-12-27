import { errorMessage, publicRequest } from "../requestMethods";
import { loginStart, loginSuccess, loginFailure } from "./userRedux";

// Returns true when signed in, so the page can move on.
export const login = async (dispatch, user) => {
  dispatch(loginStart());
  try {
    const res = await publicRequest.post("/auth/login", user);
    dispatch(loginSuccess(res.data));
    return true;
  } catch (err) {
    dispatch(loginFailure(errorMessage(err)));
    return false;
  }
};

// Returns null on success, or the message to show.
export const register = async (user) => {
  try {
    await publicRequest.post("/auth/register", user);
    return null;
  } catch (err) {
    return errorMessage(err);
  }
};
