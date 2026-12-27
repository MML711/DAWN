import React, { useEffect, useState } from "react";
import styles from "./user.module.css";
import {
  CalendarToday,
  MailOutline,
  PermIdentity,
  Publish,
  VerifiedUser,
} from "@material-ui/icons";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { errorMessage, userRequest } from "../../requestMethods";
import { canUpload, uploadImage } from "../../uploadImage";
import Avatar from "../../components/avatar/Avatar";

const toForm = (user) => ({
  firstname: user.firstname,
  lastname: user.lastname,
  username: user.username,
  email: user.email,
  img: user.img || "",
  password: "",
  isAdmin: String(user.isAdmin),
});

const User = () => {
  const { userId } = useParams();
  const isMe = useSelector((state) => state.user.currentUser?._id) === userId;
  const [user, setUser] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [form, setForm] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState({});

  useEffect(() => {
    setUser(null);
    setLoadError(null);
    userRequest
      .get(`/users/find/${userId}`)
      .then((res) => {
        setUser(res.data);
        setForm(toForm(res.data));
      })
      .catch((err) => setLoadError(errorMessage(err)));
  }, [userId]);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setStatus({});
  };

  // Failed saves keep the form as typed, with the reason.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ saving: true });
    let img = form.img.trim();
    if (file) {
      try {
        img = await uploadImage(file);
      } catch (err) {
        return setStatus({ error: `The picture could not be uploaded: ${err.message}` });
      }
    }
    const changes = {
      firstname: form.firstname.trim(),
      lastname: form.lastname.trim(),
      username: form.username.trim(),
      email: form.email.trim(),
      img,
    };
    if (form.password) changes.password = form.password;
    // The API refuses role changes on your own account.
    if (!isMe) changes.isAdmin = form.isAdmin === "true";
    try {
      const res = await userRequest.put(`/users/${userId}`, changes);
      setUser(res.data);
      setForm(toForm(res.data));
      setFile(null);
      setStatus({ saved: true });
    } catch (err) {
      setStatus({ error: errorMessage(err) });
    }
  };

  if (loadError) {
    return (
      <div className={styles.user}>
        <p role="alert">{loadError}</p>
        <Link to="/users">Back to users</Link>
      </div>
    );
  }
  if (!user || !form) return <div className={styles.user}>Loading…</div>;

  return (
    <div className={styles.user}>
      <div className={styles.userTitleContainer}>
        <h1>Edit User</h1>
        <Link to="/newUser">
          <button className={styles.userAddButton}>Create</button>
        </Link>
      </div>
      <div className={styles.userContainer}>
        <div className={styles.userShow}>
          <div className={styles.userShowTop}>
            <Avatar user={user} size={40} />
            <div className={styles.userShowTopTitle}>
              <span className={styles.userShowUserName}>
                {user.firstname} {user.lastname}
              </span>
              <span className={styles.userShowUserTitle}>
                {user.isAdmin ? "Admin" : "Customer"}
              </span>
            </div>
          </div>
          <div className={styles.userShowBottom}>
            <span className={styles.userShowTitle}>Account Details</span>
            <div className={styles.userShowInfo}>
              <PermIdentity className={styles.userShowIcon} />
              <span className={styles.userShowInfoTitle}>{user.username}</span>
            </div>
            <div className={styles.userShowInfo}>
              <CalendarToday className={styles.userShowIcon} />
              <span className={styles.userShowInfoTitle}>
                Joined {new Date(user.createdAt).toLocaleDateString()}
              </span>
            </div>
            <div className={styles.userShowInfo}>
              <VerifiedUser className={styles.userShowIcon} />
              <span className={styles.userShowInfoTitle}>
                {user.isAdmin ? "Can use this admin panel" : "Store account"}
              </span>
            </div>
            <span className={styles.userShowTitle}>Contact Details</span>
            <div className={styles.userShowInfo}>
              <MailOutline className={styles.userShowIcon} />
              <span className={styles.userShowInfoTitle}>{user.email}</span>
            </div>
          </div>
        </div>
        <div className={styles.userUpdate}>
          <span className={styles.userUpdateTitle}>Edit</span>
          <form className={styles.userUpdateForm} onSubmit={handleSubmit}>
            <div className={styles.userUpdateLeft}>
              <div className={styles.userUpdateItem}>
                <label htmlFor="firstname">First name</label>
                <input id="firstname" name="firstname" type="text" className={styles.userUpdateInput} value={form.firstname} onChange={handleChange} required />
              </div>
              <div className={styles.userUpdateItem}>
                <label htmlFor="lastname">Last name</label>
                <input id="lastname" name="lastname" type="text" className={styles.userUpdateInput} value={form.lastname} onChange={handleChange} required />
              </div>
              <div className={styles.userUpdateItem}>
                <label htmlFor="username">Username</label>
                <input id="username" name="username" type="text" autoComplete="off" className={styles.userUpdateInput} value={form.username} onChange={handleChange} required />
              </div>
              <div className={styles.userUpdateItem}>
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" className={styles.userUpdateInput} value={form.email} onChange={handleChange} required />
              </div>
              <div className={styles.userUpdateItem}>
                <label htmlFor="password">New password</label>
                <input id="password" name="password" type="password" autoComplete="new-password" placeholder="Leave blank to keep it" className={styles.userUpdateInput} value={form.password} onChange={handleChange} />
              </div>
              <div className={styles.userUpdateItem}>
                <label htmlFor="img">Picture URL</label>
                <input id="img" name="img" type="url" placeholder="Optional" className={styles.userUpdateInput} value={form.img} onChange={handleChange} disabled={!!file} />
              </div>
              <div className={styles.userUpdateItem}>
                <label htmlFor="isAdmin">Role</label>
                <select id="isAdmin" name="isAdmin" className={styles.userUpdateInput} value={form.isAdmin} onChange={handleChange} disabled={isMe}>
                  <option value="false">Customer</option>
                  <option value="true">Admin</option>
                </select>
                {isMe && <small className={styles.userUpdateHint}>You can't change your own role.</small>}
              </div>
            </div>
            <div className={styles.userUpdateRight}>
              <div className={styles.userUpdateUpload}>
                <Avatar user={{ ...form, img: preview || form.img }} size={100} className={styles.userUpdateImg} />
                {canUpload && (
                  <>
                    <label htmlFor="file" title="Upload a new picture">
                      <Publish className={styles.userUpdateIcon} />
                    </label>
                    <input
                      type="file"
                      id="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={(e) => setFile(e.target.files[0] || null)}
                    />
                  </>
                )}
              </div>
              <div>
                <button type="submit" className={styles.userUpdateButton} disabled={status.saving}>
                  {status.saving ? "Saving…" : "Update"}
                </button>
                {status.saved && <p role="status">Saved.</p>}
                {status.error && <p role="alert" className={styles.userUpdateError}>{status.error}</p>}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default User;
