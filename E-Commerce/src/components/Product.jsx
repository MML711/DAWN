import styled from "styled-components";
import { Link } from "react-router-dom";

const Card = styled(Link)`
  display: flex;
  flex-direction: column;
  color: inherit;
  text-decoration: none;
`;

// Every photo fills the same frame, whatever its shape.
const Frame = styled.div`
  aspect-ratio: 4 / 5;
  overflow: hidden;
  background-color: #f5fbfd;
`;

const Image = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
  ${Card}:hover & {
    transform: scale(1.05);
  }
  ${({ $soldOut }) => $soldOut && "opacity: 0.6;"}
`;

const Title = styled.span`
  margin-top: 10px;
  font-size: 16px;
`;

const Price = styled.span`
  margin-top: 4px;
  font-weight: 600;
`;

const SoldOut = styled.span`
  margin-left: 4px;
  font-weight: 400;
  color: #777;
`;

const Product = ({ item }) => {
  const soldOut = item.inStock === false;
  return (
    <Card to={`/product/${item._id}`}>
      <Frame>
        <Image src={item.img} alt={item.title} loading="lazy" $soldOut={soldOut} />
      </Frame>
      <Title>{item.title}</Title>
      <Price>
        ${Number(item.price).toFixed(2)}
        {soldOut && <SoldOut> Sold out</SoldOut>}
      </Price>
    </Card>
  );
};

export default Product;
