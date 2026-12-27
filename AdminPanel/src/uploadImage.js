import {
  getStorage,
  ref,
  uploadBytesResumable,
  getDownloadURL,
} from "firebase/storage";
import app from "./firebase";

// Product images can be uploaded to Firebase Storage when it is set up
// (REACT_APP_FIREBASE_* in .env). Without it, the admin gives an image URL.
export const canUpload = Boolean(process.env.REACT_APP_FIREBASE_API_KEY);

// Uploads one image file and resolves with its public URL.
export const uploadImage = (file) =>
  new Promise((resolve, reject) => {
    const storageRef = ref(getStorage(app), `${Date.now()}-${file.name}`);
    const task = uploadBytesResumable(storageRef, file);
    task.on("state_changed", null, reject, () =>
      getDownloadURL(task.snapshot.ref).then(resolve, reject)
    );
  });
