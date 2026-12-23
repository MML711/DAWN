import { Add, DeleteOutline, Remove } from "@material-ui/icons";
import styled from "styled-components";
import Announcement from "../components/Announcement";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { mobile } from "../responsive";
import { useDispatch, useSelector } from "react-redux";
import { changeQuantity, MAX_QUANTITY, removeProduct } from "../redux/cartRedux";
import { useEffect, useState } from "react";
import { errorMessage, userRequest } from "../requestMethods";
import { Link, useNavigate } from "react-router-dom";

// Shows the Stripe test card under the checkout button (see .env.example).
const TEST_MODE = process.env.REACT_APP_PAYMENTS_TEST_MODE === "true";

const Container = styled.div``;

const Wrapper = styled.div`
  padding: 20px;
  ${mobile({ padding: "10px" })};
`;

const Title = styled.h1`
  font-weight: 300;
  text-align: center;
`;

const Top = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
`;

const TopButton = styled.button`
  padding: 10px;
  font-weight: 600;
  cursor: pointer;
  border: ${(props) => props.type === "filled" && "none"};
  background-color: ${(props) =>
    props.type === "filled" ? "black" : "transparent"};
  color: ${(props) => props.type === "filled" && "white"};
`;

const TopTexts = styled.div`
  ${mobile({ display: "none" })};
`;
const TopText = styled.span`
  text-decoration: underline;
  cursor: pointer;
  margin: 0px 10px;
`;

const Bottom = styled.div`
  display: flex;
  justify-content: space-between;
  ${mobile({ flexDirection: "column" })};
`;

const Info = styled.div`
  flex: 3;
`;

const Product = styled.div`
  display: flex;
  justify-content: space-between;
  ${mobile({ flexDirection: "column" })};
`;

const ProductDetail = styled.div`
  flex: 2;
  display: flex;
`;

const Image = styled.img`
  width: 200px;
`;

const Details = styled.div`
  padding: 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-around;
`;

const ProductName = styled.span``;

const ProductId = styled.span``;

const ProductColor = styled.div`
  width: 20px;
  height: 20px;
  border: 1px solid #ccc;
  border-radius: 50%;
  background-color: ${(props) => props.color};
`;

const ProductSize = styled.span``;

const PriceDetail = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const ProductAmountContainer = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 20px;
`;

const ProductAmount = styled.div`
  font-size: 24px;
  margin: 5px;
  ${mobile({ margin: "5px 15px" })};
`;

const IconButton = styled.button`
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0;
  border: none;
  background: none;
  font: inherit;
  cursor: pointer;
  &:disabled {
    color: #ccc;
    cursor: not-allowed;
  }
`;

const RemoveButton = styled(IconButton)`
  margin-top: 15px;
  color: #777;
  font-size: 14px;
`;

const Empty = styled.p`
  padding: 20px;
`;

const ProductPrice = styled.div`
  font-size: 30px;
  font-weight: 200;
  ${mobile({ marginBottom: "20px" })};
`;

const Hr = styled.hr`
  background-color: #eee;
  border: none;
  height: 1px;
`;

const Summary = styled.div`
  flex: 1;
  border: 0.5px solid lightgray;
  border-radius: 10px;
  padding: 20px;
  min-height: 50vh;
  align-self: flex-start;
`;

const SummaryTitle = styled.h1`
  font-weight: 200;
`;

const SummaryItem = styled.div`
  margin: 30px 0px;
  display: flex;
  justify-content: space-between;
  font-weight: ${(props) => props.type === "total" && "500"};
  font-size: ${(props) => props.type === "total" && "24px"};
`;

const SummaryItemText = styled.span``;

const SummaryItemPrice = styled.span``;

const Button = styled.button`
  width: 100%;
  padding: 10px;
  background-color: black;
  color: white;
  font-weight: 600;
  &:hover {
    cursor: pointer;
  }
  &:disabled {
    background-color: #777;
    cursor: not-allowed;
  }
`;

const CheckoutError = styled.p`
  color: #b00020;
`;

const Note = styled.p`
  margin-top: 15px;
  color: #555;
  font-size: 13px;
`;

const money = (amount) => `$ ${amount.toFixed(2)}`;

const Cart = () => {
  const cart = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const signedIn = useSelector((state) => !!state.user.currentUser);
  const [checkout, setCheckout] = useState({});
  const navigate = useNavigate();

  // The API prices the cart from the database and answers with the address
  // of Stripe's payment page. Stripe sends the customer back to /success.
  const handleCheckout = async () => {
    if (!signedIn) {
      return navigate("/login", {
        state: { from: "/cart", reason: "Please sign in to check out." },
      });
    }
    setCheckout({ starting: true });
    try {
      const res = await userRequest.post("checkout/session", {
        items: cart.products.map(({ _id, quantity, color, size }) => ({
          productId: _id,
          quantity,
          color,
          size,
        })),
      });
      window.location.assign(res.data.url);
    } catch (err) {
      setCheckout({ error: errorMessage(err) });
    }
  };

  // Back from Stripe's page, browsers may restore this page as it was left,
  // button still saying it is on its way to payment.
  useEffect(() => {
    const reset = (e) => e.persisted && setCheckout({});
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const quantity = useSelector((state) => state.cart.quantity);

  return (
    <Container>
      <Navbar />
      <Announcement />
      <Wrapper>
        <Title>YOUR BAG</Title>
        <Top>
          <Link to="/">
            <TopButton>CONTINUE SHOPPING</TopButton>
          </Link>
          <TopTexts>
            <TopText>{`Shopping Bag (${quantity})`}</TopText>
            <TopText>Your Wishlist (0)</TopText>
          </TopTexts>
          {/* <TopButton type="filled">CHECKOUT NOW</TopButton> */}
        </Top>
        <Bottom>
          <Info>
            {cart.products.length === 0 && (
              <Empty>
                Your bag is empty. <Link to="/">Continue shopping</Link>
              </Empty>
            )}
            {cart.products.map((product, index) => (
              <Product key={`${product._id}-${product.color}-${product.size}`}>
                <ProductDetail>
                  <Image src={product.img} alt="" />
                  <Details>
                    <ProductName>
                      <b>Product:</b> {product.title}
                    </ProductName>
                    <ProductId>
                      <b>ID:</b> {product._id}
                    </ProductId>
                    {product.color && (
                      <ProductColor color={product.color} title={product.color} />
                    )}
                    {product.size && (
                      <ProductSize>
                        <b>Size:</b> {product.size}
                      </ProductSize>
                    )}
                  </Details>
                </ProductDetail>
                <PriceDetail>
                  <ProductAmountContainer>
                    <IconButton
                      type="button"
                      aria-label={`One more ${product.title}`}
                      disabled={product.quantity >= MAX_QUANTITY}
                      onClick={() =>
                        dispatch(changeQuantity({ index, quantity: product.quantity + 1 }))
                      }
                    >
                      <Add />
                    </IconButton>
                    <ProductAmount>{product.quantity}</ProductAmount>
                    <IconButton
                      type="button"
                      aria-label={`One less ${product.title}`}
                      disabled={product.quantity <= 1}
                      onClick={() =>
                        dispatch(changeQuantity({ index, quantity: product.quantity - 1 }))
                      }
                    >
                      <Remove />
                    </IconButton>
                  </ProductAmountContainer>
                  <ProductPrice>{money(product.price * product.quantity)}</ProductPrice>
                  <RemoveButton
                    type="button"
                    aria-label={`Remove ${product.title}`}
                    onClick={() => dispatch(removeProduct(index))}
                  >
                    <DeleteOutline fontSize="small" /> Remove
                  </RemoveButton>
                </PriceDetail>
              </Product>
            ))}
            <Hr />
          </Info>
          <Summary>
            <SummaryTitle>ORDER SUMMARY</SummaryTitle>
            <SummaryItem>
              <SummaryItemText>Subtotal</SummaryItemText>
              <SummaryItemPrice>{money(cart.total)}</SummaryItemPrice>
            </SummaryItem>
            <SummaryItem>
              <SummaryItemText>Estimated Shipping</SummaryItemText>
              <SummaryItemPrice>$ 5.90</SummaryItemPrice>
            </SummaryItem>
            <SummaryItem>
              <SummaryItemText>Shipping Discount</SummaryItemText>
              <SummaryItemPrice>$ -5.90</SummaryItemPrice>
            </SummaryItem>
            <SummaryItem type="total">
              <SummaryItemText>Total</SummaryItemText>
              <SummaryItemPrice>{money(cart.total)}</SummaryItemPrice>
            </SummaryItem>
            <Button
              type="button"
              onClick={handleCheckout}
              disabled={cart.products.length === 0 || checkout.starting}
            >
              {checkout.starting ? "TAKING YOU TO PAYMENT…" : "CHECKOUT NOW"}
            </Button>
            {checkout.error && <CheckoutError role="alert">{checkout.error}</CheckoutError>}
            {TEST_MODE && (
              <Note>
                Payments run in Stripe test mode: pay with card 4242 4242 4242 4242,
                any future date and any CVC. No money is taken.
              </Note>
            )}
          </Summary>
        </Bottom>
      </Wrapper>
      <Footer />
    </Container>
  );
};

export default Cart;
