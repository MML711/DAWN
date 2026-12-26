import React, { useEffect, useState } from "react";
import styles from "./home.module.css";
import FeaturedInfo from "../../components/featuredInfo/FeaturedInfo";
import Chart from "../../components/chart/Chart";
import WidgetSmall from "../../components/widgetSmall/WidgetSmall";
import WidgetLarge from "../../components/widgetLarge/WidgetLarge";
import { userRequest } from "../../requestMethods";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const Home = () => {
  const [userStats, setUserStats] = useState([]);

  useEffect(() => {
    let active = true;
    // New accounts in each of the last 12 months, oldest first.
    userRequest
      .get("/users/stats", { params: { months: 12 } })
      .then((res) => {
        if (!active) return;
        setUserStats(res.data.map((item) => ({ name: MONTHS[item.month - 1], "New members": item.total })));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className={styles.home}>
      <FeaturedInfo />
      <Chart title="New members per month" data={userStats} grid dataKey="New members" />
      <div className={styles.homeWidgets}>
        <WidgetSmall />
        <WidgetLarge />
      </div>
    </div>
  );
};

export default Home;
