import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styles from "./widgetSmall.module.css";
import { Visibility } from "@material-ui/icons";
import { format } from "timeago.js";
import { userRequest } from "../../requestMethods";
import Avatar from "../avatar/Avatar";

const WidgetSmall = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    let active = true;
    // The 5 newest accounts.
    userRequest
      .get("users", { params: { new: true } })
      .then((res) => active && setUsers(res.data))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className={styles.widgetSmall}>
      <span className={styles.widgetSmallTitle}>New members</span>
      <ul className={styles.widgetSmallList}>
        {users.map((user) => (
          <li className={styles.widgetSmallListItem} key={user._id}>
            <Avatar user={user} size={40} />
            <div className={styles.widgetSmallUser}>
              <span className={styles.widgetSmallUsername}>
                {[user.firstname, user.lastname].filter(Boolean).join(" ") || user.username}
              </span>
              <span className={styles.widgetSmallUserTitle}>Joined {format(user.createdAt)}</span>
            </div>
            <Link to={`/user/${user._id}`} className={styles.widgetSmallButton} aria-label={`View ${user.username}`}>
              <Visibility className={styles.widgetSmallIcon} />
              View
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default WidgetSmall;
