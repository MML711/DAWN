import React from "react";
import styles from "./sidebar.module.css";
import { Add, LineStyle, PermIdentity, Storefront } from "@material-ui/icons";
import { NavLink } from "react-router-dom";

const MENUS = [
  { title: "Dashboard", links: [{ to: "/", label: "Home", Icon: LineStyle }] },
  {
    title: "Products",
    links: [
      { to: "/products", label: "All products", Icon: Storefront },
      { to: "/newproduct", label: "New product", Icon: Add },
    ],
  },
  {
    title: "Users",
    links: [
      { to: "/users", label: "All users", Icon: PermIdentity },
      { to: "/newUser", label: "New user", Icon: Add },
    ],
  },
];

const Sidebar = () => {
  return (
    <nav className={styles.sidebar} aria-label="Admin pages">
      <div className={styles.sidebarWrapper}>
        {MENUS.map((menu) => (
          <div className={styles.sidebarMenu} key={menu.title}>
            <h3 className={styles.sidebarTitle}>{menu.title}</h3>
            <ul className={styles.sidebarList}>
              {menu.links.map(({ to, label, Icon }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end
                    className={({ isActive }) => `${styles.sidebarListItem} ${isActive ? styles.active : ""}`}
                  >
                    <Icon className={styles.sidebarIcon} />
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
};

export default Sidebar;
