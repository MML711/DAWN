import React, { useEffect, useState } from "react";
import styles from "./product.module.css";
import { Link, useParams } from "react-router-dom";
import Chart from "../../components/chart/Chart";
import { Publish } from "@material-ui/icons";
import { useDispatch } from "react-redux";
import { errorMessage, publicRequest, userRequest } from "../../requestMethods";
import { updateProduct } from "../../redux/apiCalls";
import { canUpload, uploadImage } from "../../uploadImage";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "s, m , l" -> ["s", "m", "l"]
const toList = (text) =>
  text.split(",").map((item) => item.trim()).filter(Boolean);

// The form edits text; lists are shown comma-separated.
const toForm = (product) => ({
  title: product.title,
  desc: product.desc,
  price: String(product.price),
  inStock: String(product.inStock),
  categories: (product.categories || []).join(", "),
  size: (product.size || []).join(", "),
  color: (product.color || []).join(", "),
  img: product.img,
});

const Product = () => {
  const { productId } = useParams();
  const dispatch = useDispatch();
  const [product, setProduct] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [form, setForm] = useState(null);
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState({});
  const [pStats, setPStats] = useState([]);
  const [filePreview, setFilePreview] = useState(null);

  useEffect(() => {
    setProduct(null);
    setLoadError(null);
    publicRequest
      .get(`/products/find/${productId}`)
      .then((res) => {
        setProduct(res.data);
        setForm(toForm(res.data));
      })
      .catch((err) => setLoadError(errorMessage(err)));
  }, [productId]);

  // A preview of the chosen file, freed when it changes or the page closes.
  useEffect(() => {
    if (!file) return setFilePreview(null);
    const url = URL.createObjectURL(file);
    setFilePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // This product's sales in each of the last 6 months, oldest first.
  useEffect(() => {
    let active = true;
    userRequest
      .get("orders/income", { params: { pid: productId, months: 6 } })
      .then((res) => {
        if (active) setPStats(res.data.map((item) => ({ name: MONTHS[item.month - 1], Sales: item.total })));
      })
      .catch(() => active && setPStats([]));
    return () => {
      active = false;
    };
  }, [productId]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setStatus({});
  };

  // Failed saves keep the form as typed, with the reason.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ saving: true });
    let img = form.img.trim();
    if (file) {
      try {
        img = await uploadImage(file);
      } catch (err) {
        return setStatus({ error: `The image could not be uploaded: ${err.message}` });
      }
    }
    const changes = {
      title: form.title.trim(),
      desc: form.desc.trim(),
      price: Number(form.price),
      inStock: form.inStock === "true",
      categories: toList(form.categories),
      size: toList(form.size),
      color: toList(form.color),
      img,
    };
    const failure = await updateProduct(dispatch, productId, changes);
    if (failure) return setStatus({ error: failure });
    setProduct((prev) => ({ ...prev, ...changes }));
    setForm((prev) => ({ ...prev, img }));
    setFile(null);
    setStatus({ saved: true });
  };

  if (loadError) {
    return (
      <div className={styles.product}>
        <p role="alert">{loadError}</p>
        <Link to="/products">Back to products</Link>
      </div>
    );
  }
  if (!product || !form) return <div className={styles.product}>Loading…</div>;

  const preview = filePreview || form.img;

  return (
    <div className={styles.product}>
      <div className={styles.productTitleContainer}>
        <h1 className={styles.productTitle}>Product</h1>
        <Link to="/newproduct">
          <button className={styles.productAddButton}>Create</button>
        </Link>
      </div>
      <div className={styles.productTop}>
        <div className={styles.productTopLeft}>
          <Chart data={pStats} dataKey="Sales" title="Sales, last 6 months ($)" aspect={5 / 2} />
        </div>
        <div className={styles.productTopRight}>
          <div className={styles.productInfoTop}>
            <img src={product.img} alt="" className={styles.productInfoImg} />
            <span className={styles.productName}>{product.title}</span>
          </div>
          <div className={styles.productInfoBottom}>
            <div className={styles.productInfoItem}>
              <span className={styles.productInfoKey}>ID</span>
              <span className={styles.productInfoValue}>{product._id}</span>
            </div>
            <div className={styles.productInfoItem}>
              <span className={styles.productInfoKey}>Price</span>
              <span className={styles.productInfoValue}>${Number(product.price).toFixed(2)}</span>
            </div>
            <div className={styles.productInfoItem}>
              <span className={styles.productInfoKey}>In stock</span>
              <span className={styles.productInfoValue}>
                {product.inStock ? "Yes" : "No"}
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.productBottom}>
        <form className={styles.productForm} onSubmit={handleSubmit}>
          <div className={styles.productFormLeft}>
            <label htmlFor="title">Product Name</label>
            <input id="title" name="title" type="text" value={form.title} onChange={handleChange} required />
            <label htmlFor="desc">Product Description</label>
            <input id="desc" name="desc" type="text" value={form.desc} onChange={handleChange} required />
            <label htmlFor="price">Price</label>
            <input id="price" name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} required />
            <label htmlFor="categories">Categories (comma-separated)</label>
            <input id="categories" name="categories" type="text" value={form.categories} onChange={handleChange} />
            <label htmlFor="size">Sizes (comma-separated)</label>
            <input id="size" name="size" type="text" value={form.size} onChange={handleChange} />
            <label htmlFor="color">Colors (comma-separated)</label>
            <input id="color" name="color" type="text" value={form.color} onChange={handleChange} />
            <label htmlFor="img">Image URL</label>
            <input id="img" name="img" type="url" value={form.img} onChange={handleChange} disabled={!!file} required={!file} />
            <label htmlFor="inStock">In Stock</label>
            <select id="inStock" name="inStock" value={form.inStock} onChange={handleChange}>
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </div>
          <div className={styles.productFormRight}>
            <div className={styles.productUpload}>
              <img src={preview} alt="" className={styles.productUploadImg} />
              {canUpload && (
                <>
                  <label htmlFor="file" title="Upload a new image">
                    <Publish />
                  </label>
                  <input
                    type="file"
                    id="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e) => setFile(e.target.files[0] || null)}
                  />
                </>
              )}
            </div>
            <button type="submit" className={styles.productButton} disabled={status.saving}>
              {status.saving ? "Saving…" : "Update"}
            </button>
            {status.saved && <p role="status">Saved.</p>}
            {status.error && <p role="alert" style={{ color: "#b00020" }}>{status.error}</p>}
          </div>
        </form>
      </div>
    </div>
  );
};

export default Product;
