import styled from "styled-components";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { mobile } from "../responsive";
import { categories } from "../data";

const TEST_MODE = process.env.REACT_APP_PAYMENTS_TEST_MODE === "true";

const Container = styled.footer`
  display: flex;
  border-top: 1px solid #eee;
  ${mobile({ flexDirection: "column" })};
`;

const Column = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
`;

const Logo = styled.span`
  font-size: 2em;
  font-weight: bold;
`;

const Desc = styled.p`
  margin: 20px 0px;
  line-height: 1.5;
`;

const Title = styled.h3`
  margin-bottom: 20px;
`;

const List = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-wrap: wrap;
`;

const ListItem = styled.li`
  width: 50%;
  margin-bottom: 10px;
`;

const FooterLink = styled(Link)`
  color: inherit;
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
`;

const ExternalLink = styled.a`
  color: inherit;
`;

const Footer = () => {
  const user = useSelector((state) => state.user.currentUser);
  const links = [
    { to: "/", label: "Home" },
    { to: "/products", label: "All products" },
    ...categories.map((item) => ({ to: `/products/${item.cat}`, label: item.title[0] + item.title.slice(1).toLowerCase() })),
    { to: "/cart", label: "Your bag" },
    ...(user ? [] : [{ to: "/login", label: "Sign in" }, { to: "/register", label: "Create an account" }]),
  ];

  return (
    <Container>
      <Column>
        <Logo>DAWN.</Logo>
        <Desc>
          Everyday clothes, shoes and accessories. Pick a color and size, add them to your bag and pay
          on Stripe's secure checkout page.
        </Desc>
      </Column>
      <Column>
        <Title>Shop</Title>
        <List>
          {links.map((link) => (
            <ListItem key={link.to}>
              <FooterLink to={link.to}>{link.label}</FooterLink>
            </ListItem>
          ))}
        </List>
      </Column>
      <Column>
        <Title>About this shop</Title>
        <Desc>
          DAWN is a portfolio project, not a real shop.
          {TEST_MODE && " Payments run in Stripe's test mode, so no money is taken and nothing is shipped."}
        </Desc>
        <Desc>
          Photos from <ExternalLink href="https://www.pexels.com">Pexels</ExternalLink>. Source code on{" "}
          <ExternalLink href="https://github.com/MML711/DAWN">GitHub</ExternalLink>.
        </Desc>
      </Column>
    </Container>
  );
};

export default Footer;
