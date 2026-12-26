import styled from "styled-components";
import { mobile } from "../responsive";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { register } from "../redux/apiCalls";

const Container = styled.div`
  width: 100vw;
  height: 100vh;
  background: linear-gradient(
      rgba(255, 255, 255, 0.5),
      rgba(255, 255, 255, 0.5)
    ),
    url("https://images.pexels.com/photos/6984661/pexels-photo-6984661.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940")
      center;
  background-size: cover;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Wrapper = styled.div`
  width: 40%;
  padding: 20px;
  background-color: white;
  ${mobile({ width: "75%" })};
`;

const Title = styled.h1`
  font-size: 24px;
  font-weight: 300;
`;

const Form = styled.form`
  display: flex;
  flex-wrap: wrap;
`;

const Input = styled.input`
  flex: 1;
  min-width: 40%;
  margin: 20px 10px 0px 0px;
  padding: 10px;
`;

const Agreement = styled.span`
  font-size: 12px;
  margin: 20px 0px;
`;

const Button = styled.button`
  width: 40%;
  border: none;
  padding: 15px 20px;
  background-color: teal;
  color: white;
  cursor: pointer;
`;

const Register = () => {
  const [inputs, setInputs] = useState({
    firstname: "",
    lastname: "",
    username: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setInputs((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Only moves on once the account exists; otherwise the form stays filled
  // in and shows the API's reason (e.g. "That username is already taken.").
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const failure = await register(inputs);
    setSaving(false);
    if (failure) return setError(failure);
    navigate("/login", { state: { registered: true } });
  };

  return (
    <Container>
      <Wrapper>
        <Title>CREATE AN ACCOUNT</Title>
        <Form onSubmit={handleSubmit}>
          <Input
            placeholder="first name"
            aria-label="First name"
            name="firstname"
            autoComplete="given-name"
            value={inputs.firstname}
            onChange={handleChange}
            required
          />
          <Input
            placeholder="last name"
            aria-label="Last name"
            name="lastname"
            autoComplete="family-name"
            value={inputs.lastname}
            onChange={handleChange}
            required
          />
          <Input
            placeholder="username"
            aria-label="Username"
            name="username"
            autoComplete="username"
            value={inputs.username}
            onChange={handleChange}
            required
          />
          <Input
            placeholder="email"
            aria-label="Email"
            name="email"
            type="email"
            autoComplete="email"
            value={inputs.email}
            onChange={handleChange}
            required
          />
          <Input
            placeholder="password"
            aria-label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={inputs.password}
            onChange={handleChange}
            required
          />
          <Agreement>
            DAWN is a demo shop: a made-up name and an address like you@example.com
            work fine. Your details are only used to sign you in here.
          </Agreement>
          {error && (
            <p role="alert" style={{ color: "red", width: "100%", margin: "0 0 15px" }}>
              {error}
            </p>
          )}
          <Button type="submit" disabled={saving}>
            {saving ? "CREATING…" : "CREATE"}
          </Button>
          <Link
            to="/login"
            style={{ fontSize: "14px", cursor: "pointer", marginLeft: "70px" }}
          >
            SIGN IN
          </Link>
        </Form>
      </Wrapper>
    </Container>
  );
};

export default Register;
