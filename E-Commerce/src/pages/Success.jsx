import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import styled from "styled-components";
import Announcement from "../components/Announcement";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { mobile } from "../responsive";
import { errorMessage, userRequest } from "../requestMethods";
import { clearCart } from "../redux/cartRedux";

const Wrapper = styled.div`
  max-width: 640px;
  min-height: 50vh;
  margin: 40px auto;
  padding: 20px;
  ${mobile({ margin: "10px auto" })};
`;

const Title = styled.h1`
  font-weight: 300;
`;

const Lines = styled.ul`
  margin: 30px 0;
  padding: 0;
  list-style: none;
`;

const Line = styled.li`
  display: flex;
  justify-content: space-between;
  gap: 20px;
  padding: 12px 0;
  border-bottom: 1px solid #eee;
`;

const Total = styled(Line)`
  border-bottom: none;
  font-size: 20px;
  font-weight: 500;
`;

const Muted = styled.span`
  color: #777;
  font-size: 14px;
`;

const Action = styled(Link)`
  display: inline-block;
  margin-top: 20px;
  padding: 10px 20px;
  background-color: black;
  color: white;
  font-weight: 600;
  text-decoration: none;
`;

const money = (amount) => `$ ${Number(amount).toFixed(2)}`;

const formatAddress = (address = {}) =>
  [
    address.name,
    address.line1,
    address.line2,
    [address.city, address.state, address.postal_code].filter(Boolean).join(" "),
    address.country,
  ]
    .filter(Boolean)
    .join(", ");

// Stripe sends the customer here after paying, with the session id in the
// address. The API checks the payment with Stripe and returns the order.
const Success = () => {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id");
  const signedIn = useSelector((state) => !!state.user.currentUser);
  const dispatch = useDispatch();
  const [result, setResult] = useState({ status: "loading" });

  useEffect(() => {
    if (!sessionId) {
      setResult({ status: "error", message: "There is no payment to confirm." });
      return;
    }
    if (!signedIn) {
      setResult({ status: "signin" });
      return;
    }
    let current = true;
    setResult({ status: "loading" });
    userRequest
      .post("checkout/confirm", { sessionId })
      .then((res) => {
        if (!current) return;
        setResult(res.data);
        // Paid, or paid with a method that takes a few days to clear.
        if (res.data.status !== "unpaid") dispatch(clearCart());
      })
      .catch((err) => current && setResult({ status: "error", message: errorMessage(err) }));
    return () => {
      current = false;
    };
  }, [sessionId, signedIn, dispatch]);

  const { status, order, message } = result;
  let content;
  if (status === "loading") {
    content = <p role="status">Confirming your payment…</p>;
  } else if (status === "paid") {
    content = (
      <>
        <Title>Thank you for your order!</Title>
        <p>
          Order number <b>{order._id}</b>. We'll let you know when it ships.
        </p>
        <Lines>
          {order.products.map((line) => (
            <Line key={`${line.productId}-${line.color}-${line.size}`}>
              <span>
                {line.title} × {line.quantity}
                {(line.color || line.size) && (
                  <>
                    <br />
                    <Muted>{[line.color, line.size].filter(Boolean).join(", ")}</Muted>
                  </>
                )}
              </span>
              <span>{money(line.price * line.quantity)}</span>
            </Line>
          ))}
          <Total>
            <span>Total paid</span>
            <span>{money(order.amount)}</span>
          </Total>
        </Lines>
        <p>
          <Muted>Shipping to</Muted>
          <br />
          {formatAddress(order.address)}
        </p>
        <Action to="/">CONTINUE SHOPPING</Action>
      </>
    );
  } else if (status === "processing") {
    content = (
      <>
        <Title>Payment received</Title>
        <p>
          Your payment is still being processed. Your order will be confirmed as
          soon as it clears.
        </p>
        <Action to="/">CONTINUE SHOPPING</Action>
      </>
    );
  } else if (status === "unpaid") {
    content = (
      <>
        <Title>Not paid yet</Title>
        <p>This checkout was not completed, so nothing was charged.</p>
        <Action to="/cart">BACK TO YOUR BAG</Action>
      </>
    );
  } else if (status === "signin") {
    content = (
      <>
        <Title>Please sign in</Title>
        <p>Sign in to see your order.</p>
        <Action to="/login" state={{ from: `/success?session_id=${sessionId}` }}>
          SIGN IN
        </Action>
      </>
    );
  } else {
    content = (
      <>
        <Title>Something went wrong</Title>
        <p role="alert">{message}</p>
        <Action to="/cart">BACK TO YOUR BAG</Action>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <Announcement />
      <Wrapper>{content}</Wrapper>
      <Footer />
    </>
  );
};

export default Success;
