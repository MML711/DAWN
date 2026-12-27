import React, { useEffect, useState } from "react";
import styles from "./featuredInfo.module.css";
import { ArrowDownward, ArrowUpward } from "@material-ui/icons";
import { userRequest } from "../../requestMethods";

const dollars = (amount) =>
  amount.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const average = (month) => (month.orders ? month.total / month.orders : 0);

const CARDS = [
  { title: "Revenue", value: (month) => month.total, format: dollars },
  { title: "Orders", value: (month) => month.orders, format: (count) => count.toLocaleString("en-US") },
  { title: "Average order", value: average, format: dollars },
];

// This month so far against the whole of last month.
const Change = ({ now, before }) => {
  if (!before) return null;
  const percent = Math.round(((now - before) / before) * 100);
  return (
    <span className={styles.featuredMoneyRate}>
      {percent > 0 ? "+" : ""}
      {percent}%
      {percent < 0 ? (
        <ArrowDownward className={styles.featuredIconNegative} />
      ) : (
        <ArrowUpward className={styles.featuredIcon} />
      )}
    </span>
  );
};

const FeaturedInfo = () => {
  const [months, setMonths] = useState(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    // Last month and this month, oldest first.
    userRequest
      .get("orders/income", { params: { months: 2 } })
      .then((res) => active && setMonths(res.data))
      .catch(() => active && setLoadError(true));
    return () => {
      active = false;
    };
  }, []);

  if (loadError) {
    return <p className={styles.featuredSub} role="alert">The sales figures could not be loaded.</p>;
  }
  const [lastMonth, thisMonth] = months || [];

  return (
    <div className={styles.featured}>
      {CARDS.map((card) => (
        <div className={styles.featuredItem} key={card.title}>
          <span className={styles.featuredTitle}>{card.title}</span>
          <div className={styles.featuredMoneyContainer}>
            <span className={styles.featuredMoney}>{thisMonth ? card.format(card.value(thisMonth)) : "…"}</span>
            {thisMonth && <Change now={card.value(thisMonth)} before={card.value(lastMonth)} />}
          </div>
          <span className={styles.featuredSub}>
            {!thisMonth || lastMonth.orders ? "This month, compared to last month" : "This month (no orders last month)"}
          </span>
        </div>
      ))}
    </div>
  );
};

export default FeaturedInfo;
