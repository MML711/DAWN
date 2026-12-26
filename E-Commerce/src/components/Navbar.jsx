import { Badge } from "@material-ui/core";
import { Search, ShoppingCartOutlined } from "@material-ui/icons";
import React, { useState } from "react";
import styled from "styled-components";
import { mobile } from "../responsive";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { logout } from "../redux/userRedux";
import SunMark from "./SunMark";

const Container = styled.div`
  height: 60px;
  ${mobile({ height: "50px" })};
`;

const Wrapper = styled.div`
  padding: 10px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  ${mobile({ padding: "10px 0px" })};
`;

const Left = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
`;

const SearchContainer = styled.form`
  border: 0.5px solid lightgray;
  display: flex;
  align-items: center;
  padding: 5px;
  ${mobile({ marginLeft: "10px" })};
`;

const Input = styled.input`
  border: none;
  outline: none;
  ${mobile({ width: "50px" })};
`;

const SearchButton = styled.button`
  display: flex;
  border: none;
  padding: 0;
  background: none;
  color: gray;
  cursor: pointer;
`;

const Center = styled.div`
  flex: 1;
  text-align: center;
`;

const Logo = styled(Link)`
  display: inline-flex;
  align-items: baseline;
  gap: 0.22em;
  font-size: 2em;
  font-weight: bold;
  color: inherit;
  text-decoration: none;
  ${mobile({ fontSize: "24px" })};
`;

// As tall as the capitals (0.7em in Urbanist), in the shipping bar's teal.
// Phones have no room for it beside the search box and the buttons.
const Mark = styled(SunMark)`
  height: 0.7em;
  width: 1.08em;
  color: teal;
  ${mobile({ display: "none" })};
`;

const Right = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  ${mobile({ flex: 2, justifyContent: "center" })};
`;

const MenuItem = styled.div`
  font-size: 14px;
  cursor: pointer;
  margin-left: 25px;
  ${mobile({ fontSize: "12px", marginLeft: "10px" })};
`;

const Button = styled.button`
  border: none;
  padding: 10px;
  background-color: red;
  color: white;
  cursor: pointer;
  font-weight: 600;
`;

const Navbar = () => {
  const quantity = useSelector((state) => state.cart.quantity);
  const user = useSelector((state) => state.user.currentUser);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  // On the results page the box keeps what was searched for.
  const [search, setSearch] = useState(() =>
    location.pathname === "/products" ? new URLSearchParams(location.search).get("search") || "" : ""
  );

  const handleSearch = (e) => {
    e.preventDefault();
    const words = search.trim();
    navigate(words ? `/products?search=${encodeURIComponent(words)}` : "/products");
  };

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <Container>
      <Wrapper>
        <Left>
          <SearchContainer role="search" onSubmit={handleSearch}>
            <Input
              type="search"
              placeholder="Search"
              aria-label="Search products"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <SearchButton type="submit" aria-label="Search">
              <Search style={{ fontSize: 16 }} />
            </SearchButton>
          </SearchContainer>
        </Left>
        <Center>
          <Logo to="/">
            <Mark />
            DAWN.
          </Logo>
        </Center>
        <Right>
          {!user && (
            <Link to="/register">
              <MenuItem>REGISTER</MenuItem>
            </Link>
          )}
          {!user && (
            <Link to="/login">
              <MenuItem>SIGN IN</MenuItem>
            </Link>
          )}
          {user && (
            <Link to="/login">
              <Button onClick={handleLogout}>Log Out</Button>
            </Link>
          )}
          <Link to="/cart">
            <MenuItem>
              <Badge badgeContent={quantity} color="primary" overlap="rectangular">
                <ShoppingCartOutlined />
              </Badge>
            </MenuItem>
          </Link>
        </Right>
      </Wrapper>
    </Container>
  );
};

export default Navbar;
