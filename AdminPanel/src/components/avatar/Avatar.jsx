import React, { useEffect, useState } from "react";
import styles from "./avatar.module.css";

// The user's picture, or their initials when there is none (or it fails to load).
const Avatar = ({ user, size = 32, className = "" }) => {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [user?.img]);

  const style = { width: size, height: size, fontSize: Math.round(size * 0.4) };
  if (user?.img && !broken) {
    return (
      <img
        src={user.img}
        alt=""
        style={style}
        className={`${styles.avatar} ${className}`}
        onError={() => setBroken(true)}
      />
    );
  }
  const initials =
    `${user?.firstname?.[0] || ""}${user?.lastname?.[0] || ""}` ||
    user?.username?.[0] ||
    "?";
  return (
    <span aria-hidden="true" style={style} className={`${styles.avatar} ${styles.initials} ${className}`}>
      {initials.toUpperCase()}
    </span>
  );
};

export default Avatar;
