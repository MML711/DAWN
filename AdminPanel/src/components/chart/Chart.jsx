import React from "react";
import styles from "./chart.module.css";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// aspect: width / height. A chart in a half-width card needs a taller shape,
// or its value axis has room for only a label or two.
const Chart = ({ title, data, dataKey, grid, aspect = 4 / 1 }) => {
  return (
    <div className={styles.chart}>
      <h3 className={styles.chartTitle}>{title}</h3>
      {/* debounce: resize in a later frame. Resizing straight away inside the
          browser's ResizeObserver callback can loop (the chart's height
          follows its width, which a scrollbar changes), and the dev server
          shows that as a full-screen error. */}
      <ResponsiveContainer width="100%" aspect={aspect} debounce={50}>
        <LineChart data={data}>
          <XAxis dataKey="name" stroke="#5550bd" />
          <YAxis stroke="#5550bd" allowDecimals={false} width={48} />
          <Line type="monotone" dataKey={dataKey} stroke="#5550bd" />
          <Tooltip />
          {grid && <CartesianGrid stroke="#e0dfdf" strokeDasharray="5 5" />}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default Chart;
