import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { login } from "../../redux/apiCalls";

// After a successful admin sign-in, App sends /login on to the dashboard.
const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { isFetching, error } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const handleSubmit = (e) => {
    e.preventDefault();
    login(dispatch, { username: username.trim(), password });
  };

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", width: 260 }}
      >
        <h1 style={{ marginBottom: 20, fontSize: 24 }}>DAWN Admin</h1>
        <label htmlFor="username">Username</label>
        <input
          id="username"
          name="username"
          style={{ padding: 10, margin: "5px 0 15px" }}
          type="text"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          style={{ padding: 10, margin: "5px 0 20px" }}
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit" style={{ padding: 10 }} disabled={isFetching}>
          {isFetching ? "Signing in…" : "Login"}
        </button>
        {error && (
          <p role="alert" style={{ color: "#b00020", marginTop: 15 }}>
            {error}
          </p>
        )}
      </form>
    </div>
  );
};

export default Login;
