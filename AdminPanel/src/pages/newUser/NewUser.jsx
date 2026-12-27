import React, { useState } from "react";
import styles from "./newUser.module.css";
import { useNavigate } from "react-router-dom";
import { errorMessage, userRequest } from "../../requestMethods";

const NewUser = () => {
  const [inputs, setInputs] = useState({
    firstname: "",
    lastname: "",
    username: "",
    email: "",
    password: "",
    isAdmin: "false",
  });
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setInputs((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError(null);
  };

  // Accounts are created the way the store creates them; only an admin can
  // then make one an admin, so that is a second request.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const { isAdmin, ...account } = inputs;
    let created;
    try {
      const res = await userRequest.post("/auth/register", {
        ...account,
        firstname: account.firstname.trim(),
        lastname: account.lastname.trim(),
        username: account.username.trim(),
        email: account.email.trim(),
      });
      created = res.data;
    } catch (err) {
      setSaving(false);
      return setError(errorMessage(err));
    }
    if (isAdmin === "true") {
      try {
        await userRequest.put(`/users/${created._id}`, { isAdmin: true });
      } catch (err) {
        setSaving(false);
        return setError(
          `The account was created, but not as an admin: ${errorMessage(err)} You can change its role on the Users page.`
        );
      }
    }
    navigate("/users");
  };

  return (
    <div className={styles.newUser}>
      <h1 className={styles.newUserTitle}>New User</h1>
      <form className={styles.newUserForm} onSubmit={handleSubmit}>
        <div className={styles.newUserItem}>
          <label htmlFor="firstname">First name</label>
          <input id="firstname" name="firstname" type="text" placeholder="Jane" value={inputs.firstname} onChange={handleChange} required />
        </div>
        <div className={styles.newUserItem}>
          <label htmlFor="lastname">Last name</label>
          <input id="lastname" name="lastname" type="text" placeholder="Smith" value={inputs.lastname} onChange={handleChange} required />
        </div>
        <div className={styles.newUserItem}>
          <label htmlFor="username">Username</label>
          <input id="username" name="username" type="text" autoComplete="off" placeholder="jane" value={inputs.username} onChange={handleChange} required />
        </div>
        <div className={styles.newUserItem}>
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" placeholder="jane@example.com" value={inputs.email} onChange={handleChange} required />
        </div>
        <div className={styles.newUserItem}>
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" value={inputs.password} onChange={handleChange} required />
        </div>
        <div className={styles.newUserItem}>
          <label htmlFor="isAdmin">Role</label>
          <select id="isAdmin" name="isAdmin" className={styles.newUserSelect} value={inputs.isAdmin} onChange={handleChange}>
            <option value="false">Customer</option>
            <option value="true">Admin</option>
          </select>
        </div>
        <div className={styles.newUserActions}>
          {error && <p role="alert" className={styles.newUserError}>{error}</p>}
          <button type="submit" className={styles.newUserButton} disabled={saving}>
            {saving ? "Creating…" : "Create"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default NewUser;
