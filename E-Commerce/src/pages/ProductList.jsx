import styled from "styled-components";
import Announcement from "../components/Announcement";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { Message, ProductGrid, newestFirst } from "../components/Products";
import { mobile } from "../responsive";
import { useParams, useSearchParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { publicRequest } from "../requestMethods";
import { categories } from "../data";

const Container = styled.div``;

const Title = styled.h1`
  margin: 20px;
`;

const FilterContainer = styled.div`
  display: flex;
  justify-content: space-between;
  ${mobile({ flexDirection: "column" })};
`;

const Filter = styled.div`
  margin: 20px;
  display: flex;
  align-items: center;
  ${mobile({ margin: "0px 20px", flexDirection: "column", alignItems: "stretch" })};
`;

const FilterText = styled.span`
  font-size: 20px;
  font-weight: 600;
  margin-right: 20px;
  ${mobile({ marginRight: "0px" })};
`;

const Select = styled.select`
  padding: 10px;
  margin-right: 20px;
  ${mobile({ margin: "10px 0px" })};
`;

const CLOTHING_SIZES = ["XXS", "XS", "S", "M", "L", "XL", "XXL"];

// Clothing sizes in their usual order, then shoe sizes by number.
const bySize = (a, b) => {
  const ia = CLOTHING_SIZES.indexOf(a);
  const ib = CLOTHING_SIZES.indexOf(b);
  if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  return a.localeCompare(b, undefined, { numeric: true });
};

// Every value of `key` among the products, once each.
const optionsOf = (products, key, compare) =>
  [...new Set(products.flatMap((item) => item[key] || []))].sort(compare);

// True when every word of the search is in the product's name,
// description, categories or colors.
const matches = (item, search) => {
  const text = [item.title, item.desc, ...(item.categories || []), ...(item.color || [])].join(" ").toLowerCase();
  return search.toLowerCase().split(/\s+/).filter(Boolean).every((word) => text.includes(word));
};

const SORTS = {
  newest: newestFirst,
  asc: (a, b) => a.price - b.price,
  desc: (a, b) => b.price - a.price,
};

const ProductList = () => {
  // /products/:category, or /products (everything) with an optional ?search=
  const { category } = useParams();
  const search = useSearchParams()[0].get("search") || "";
  const [products, setProducts] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [filters, setFilters] = useState({ color: "", size: "" });
  const [sort, setSort] = useState("newest");
  const title = category
    ? categories.find((item) => item.cat === category)?.title || category
    : search
    ? `Results for "${search}"`
    : "All products";

  useEffect(() => {
    window.scrollTo(0, 0);
    setProducts(null);
    setLoadError(false);
    setFilters({ color: "", size: "" });
    let active = true;
    publicRequest
      .get("/products", { params: category ? { category } : {} })
      .then((res) => active && setProducts(res.data))
      .catch(() => active && setLoadError(true));
    return () => {
      active = false;
    };
  }, [category]);

  // A new search starts without filters.
  useEffect(() => setFilters({ color: "", size: "" }), [search]);

  const found = useMemo(() => (products || []).filter((item) => matches(item, search)), [products, search]);
  const colors = useMemo(() => optionsOf(found, "color"), [found]);
  const sizes = useMemo(() => optionsOf(found, "size", bySize), [found]);
  const shown = useMemo(
    () =>
      found
        .filter((item) => Object.entries(filters).every(([key, value]) => !value || (item[key] || []).includes(value)))
        .sort(SORTS[sort]),
    [found, filters, sort]
  );

  const handleFilter = (e) => setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  return (
    <Container>
      <Announcement />
      <Navbar />
      <Title>{title}</Title>
      <FilterContainer>
        <Filter>
          <FilterText>Filter:</FilterText>
          <Select name="color" aria-label="Color" value={filters.color} onChange={handleFilter} disabled={!colors.length}>
            <option value="">All colors</option>
            {colors.map((color) => (
              <option key={color}>{color}</option>
            ))}
          </Select>
          <Select name="size" aria-label="Size" value={filters.size} onChange={handleFilter} disabled={!sizes.length}>
            <option value="">All sizes</option>
            {sizes.map((size) => (
              <option key={size}>{size}</option>
            ))}
          </Select>
        </Filter>
        <Filter>
          <FilterText>Sort:</FilterText>
          <Select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest</option>
            <option value="asc">Price, low to high</option>
            <option value="desc">Price, high to low</option>
          </Select>
        </Filter>
      </FilterContainer>
      {loadError && <Message role="alert">The products could not be loaded. Please try again later.</Message>}
      {products && found.length === 0 && (
        <Message>{search ? `Nothing matches "${search}".` : "Nothing in this category yet."}</Message>
      )}
      {found.length > 0 && shown.length === 0 && <Message>No products match these filters.</Message>}
      <ProductGrid products={shown} />
      <Footer />
    </Container>
  );
};

export default ProductList;
