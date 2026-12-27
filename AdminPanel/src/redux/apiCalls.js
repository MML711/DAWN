import { errorMessage, publicRequest, userRequest } from "../requestMethods";
import {
  addProductFailure,
  addProductStart,
  addProductSuccess,
  deleteProductFailure,
  deleteProductStart,
  deleteProductSuccess,
  getProductFailure,
  getProductStart,
  getProductSuccess,
  updateProductFailure,
  updateProductStart,
  updateProductSuccess,
} from "./productRedux";
import { loginStart, loginSuccess, loginFailure } from "./userRedux";

export const login = async (dispatch, user) => {
  dispatch(loginStart());
  try {
    const res = await publicRequest.post("/auth/login", user);
    // A customer's password is right, but this panel is for admins only, so
    // their session is not kept.
    if (!res.data.isAdmin) {
      dispatch(loginFailure("This account is not an admin."));
      return;
    }
    dispatch(loginSuccess(res.data));
  } catch (err) {
    dispatch(loginFailure(errorMessage(err)));
  }
};

export const getProducts = async (dispatch) => {
  dispatch(getProductStart());
  try {
    const res = await publicRequest.get("/products");
    dispatch(getProductSuccess(res.data));
  } catch (err) {
    dispatch(getProductFailure());
  }
};

// Returns null on success, or the message to show.
export const deleteProduct = async (dispatch, id) => {
  dispatch(deleteProductStart());
  try {
    await userRequest.delete(`/products/${id}`);
    dispatch(deleteProductSuccess(id));
    return null;
  } catch (err) {
    dispatch(deleteProductFailure());
    return errorMessage(err);
  }
};

// Returns null on success, or the message to show.
export const updateProduct = async (dispatch, id, product) => {
  dispatch(updateProductStart());
  try {
    const res = await userRequest.put(`/products/${id}`, product);
    dispatch(updateProductSuccess({ id, product: res.data }));
    return null;
  } catch (err) {
    dispatch(updateProductFailure());
    return errorMessage(err);
  }
};

// Returns null on success, or the message to show.
export const addProduct = async (dispatch, product) => {
  dispatch(addProductStart());
  try {
    const res = await userRequest.post("/products", product);
    dispatch(addProductSuccess(res.data));
    return null;
  } catch (err) {
    dispatch(addProductFailure());
    return errorMessage(err);
  }
};
