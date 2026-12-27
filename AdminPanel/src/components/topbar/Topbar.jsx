import React from "react";
import styles from "./topbar.module.css";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../redux/userRedux";
import Avatar from "../avatar/Avatar";

const Topbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.currentUser);
  const name = [user?.firstname, user?.lastname].filter(Boolean).join(" ") || user?.username;

  return (
    <header className={styles.topbar}>
      <div className={styles.topbarWrapper}>
        <Link to="/" className={styles.logo}>
          DAWN Admin
        </Link>
        <div className={styles.topRight}>
          {user && (
            <Link to={`/user/${user._id}`} className={styles.topUser} title="Your account">
              <Avatar user={user} size={36} />
              <span className={styles.topUserName}>{name}</span>
            </Link>
          )}
          <button
            type="button"
            className={styles.logoutButton}
            onClick={() => {
              dispatch(logout());
              navigate("/login");
            }}
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
