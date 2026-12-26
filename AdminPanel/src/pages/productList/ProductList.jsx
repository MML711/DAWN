import React, { Fragment, useEffect, useMemo } from "react";
import styles from "./productList.module.css";
import { DataGrid } from "@material-ui/data-grid";
import { DeleteOutline } from "@material-ui/icons";
import { Link } from "react-router-dom";
import { deleteProduct, getProducts } from "../../redux/apiCalls";
import { useDispatch, useSelector } from "react-redux";

// Newest first, so a new product is on the first page. Clicking a column
// header still sorts; clicking it a third time goes back to this order.
const newestFirst = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

const ProductList = () => {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.product.products);
  const rows = useMemo(() => [...products].sort(newestFirst), [products]);

  useEffect(() => {
    getProducts(dispatch);
  }, [dispatch]);

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.title}"? This cannot be undone.`)) return;
    const failure = await deleteProduct(dispatch, product._id);
    if (failure) window.alert(`Could not delete "${product.title}": ${failure}`);
  };

  const columns = [
    {
      field: "title",
      headerName: "Product",
      width: 280,
      renderCell: (params) => {
        return (
          <div className={styles.productListItem}>
            <img
              className={styles.productListImg}
              src={params.row.img}
              alt=""
            />
            {params.row.title}
          </div>
        );
      },
    },
    {
      field: "categories",
      headerName: "Category",
      width: 140,
      valueGetter: (params) => (params.row.categories || []).join(", "),
    },
    {
      field: "inStock",
      headerName: "Stock",
      width: 120,
      valueGetter: (params) => (params.row.inStock === false ? "Sold out" : "In stock"),
    },
    {
      field: "price",
      headerName: "Price",
      type: "number",
      width: 110,
      valueFormatter: (params) => `$${Number(params.value).toFixed(2)}`,
    },
    {
      field: "createdAt",
      headerName: "Added",
      type: "date",
      width: 130,
      valueGetter: (params) => new Date(params.row.createdAt),
    },
    {
      field: "action",
      headerName: "Action",
      width: 150,
      sortable: false,
      renderCell: (params) => {
        return (
          <Fragment>
            <Link to={"/product/" + params.row._id}>
              <button className={styles.productListEdit}>Edit</button>
            </Link>
            <button
              type="button"
              className={styles.productListDelete}
              aria-label={`Delete ${params.row.title}`}
              title="Delete"
              onClick={() => handleDelete(params.row)}
            >
              <DeleteOutline />
            </button>
          </Fragment>
        );
      },
    },
  ];

  return (
    <div className={styles.productList}>
      <DataGrid
        rows={rows}
        disableSelectionOnClick
        columns={columns}
        getRowId={(row) => row._id}
        pageSize={8}
        autoHeight
      />
    </div>
  );
};

export default ProductList;
