import styled from "styled-components";
import Product from "./Product";
import { publicRequest } from "../requestMethods";
import { useState, useEffect } from "react";
import { mobile } from "../responsive";

const Grid = styled.div`
  padding: 20px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 30px 20px;
  ${mobile({ gridTemplateColumns: "repeat(2, 1fr)", gap: "20px 10px", padding: "10px" })};
`;

const Heading = styled.h2`
  margin: 20px 20px 0px;
  font-size: 28px;
`;

export const Message = styled.p`
  padding: 20px;
  color: #555;
`;

export const newestFirst = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

export const ProductGrid = ({ products }) => (
  <Grid>
    {products.map((item) => (
      <Product item={item} key={item._id} />
    ))}
  </Grid>
);

// The home page's newest products.
const Products = () => {
  const [products, setProducts] = useState(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    publicRequest
      .get("/products")
      .then((res) => active && setProducts([...res.data].sort(newestFirst).slice(0, 8)))
      .catch(() => active && setLoadError(true));
    return () => {
      active = false;
    };
  }, []);

  return (
    <section>
      <Heading>New arrivals</Heading>
      {loadError && <Message role="alert">The products could not be loaded. Please try again later.</Message>}
      {products && products.length === 0 && <Message>No products yet.</Message>}
      {products && <ProductGrid products={products} />}
    </section>
  );
};

export default Products;
