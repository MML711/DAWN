import React, { useEffect, useState } from "react";
import styles from "./widgetLarge.module.css";
import { userRequest } from "../../requestMethods";
import { format } from "timeago.js";
import Avatar from "../avatar/Avatar";

const customerName = (order) => {
  const { customer } = order;
  if (!customer) return order.address?.name || "Deleted account";
  return [customer.firstname, customer.lastname].filter(Boolean).join(" ") || customer.username;
};

const WidgetLarge = () => {
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    let active = true;
    // The latest 5, newest first, with each customer's name.
    userRequest
      .get("orders", { params: { new: true } })
      .then((res) => active && setOrders(res.data))
      .catch(() => active && setOrders([]));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className={styles.widgetLarge}>
      <h3 className={styles.widgetLargeTitle}>Latest orders</h3>
      {orders && orders.length === 0 && <p className={styles.widgetLargeEmpty}>No orders yet.</p>}
      {orders && orders.length > 0 && (
        <table className={styles.widgetLargeTable}>
          <thead>
            <tr className={styles.widgetLargeTr}>
              <th className={styles.widgetLargeTh}>Customer</th>
              <th className={styles.widgetLargeTh}>Date</th>
              <th className={styles.widgetLargeTh}>Amount</th>
              <th className={styles.widgetLargeTh}>Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr className={styles.widgetLargeTr} key={order._id}>
                <td className={styles.widgetLargeUser}>
                  <Avatar user={order.customer} size={36} className={styles.widgetLargeImg} />
                  <span className={styles.widgetLargeName}>{customerName(order)}</span>
                </td>
                <td className={styles.widgetLargeDate} title={new Date(order.createdAt).toLocaleString()}>
                  {format(order.createdAt)}
                </td>
                <td className={styles.widgetLargeAmount}>${Number(order.amount).toFixed(2)}</td>
                <td className={styles.widgetLargeStatus}>
                  <span className={styles["widgetLargeStatus" + order.status]}>{order.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default WidgetLarge;
