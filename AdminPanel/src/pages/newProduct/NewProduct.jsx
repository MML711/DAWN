import React, { useState } from "react";
import styles from "./newProduct.module.css";
import { useDispatch } from "react-redux";
import { addProduct } from "../../redux/apiCalls";
import { useNavigate } from "react-router-dom";
import { canUpload, uploadImage } from "../../uploadImage";

// "s, m , l" -> ["s", "m", "l"]
const toList = (text) =>
  text.split(",").map((item) => item.trim()).filter(Boolean);

const NewProduct = () => {
  const [inputs, setInputs] = useState({
    title: "",
    desc: "",
    price: "",
    categories: "",
    size: "",
    color: "",
    img: "",
    inStock: "true",
  });
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setInputs((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError(null);
  };

  // Moves on to the list only once the product is saved; otherwise the
  // form stays as typed, with the reason.
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file && !inputs.img.trim()) {
      return setError(canUpload ? "Choose an image file or give an image URL." : "Give an image URL.");
    }
    setSaving(true);
    let img = inputs.img.trim();
    if (file) {
      try {
        img = await uploadImage(file);
      } catch (err) {
        setSaving(false);
        return setError(`The image could not be uploaded: ${err.message}`);
      }
    }
    const failure = await addProduct(dispatch, {
      title: inputs.title.trim(),
      desc: inputs.desc.trim(),
      price: Number(inputs.price),
      categories: toList(inputs.categories),
      size: toList(inputs.size),
      color: toList(inputs.color),
      inStock: inputs.inStock === "true",
      img,
    });
    setSaving(false);
    if (failure) return setError(failure);
    navigate("/products");
  };

  return (
    <div className={styles.newProduct}>
      <h1 className={styles.addProductTitle}>New Product</h1>
      <form className={styles.addProductForm} onSubmit={handleSubmit}>
        {canUpload && (
          <div className={styles.addProductItem}>
            <label htmlFor="file">Image file</label>
            <input
              type="file"
              id="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files[0] || null)}
            />
          </div>
        )}
        <div className={styles.addProductItem}>
          <label htmlFor="img">{canUpload ? "Or image URL" : "Image URL"}</label>
          <input id="img" name="img" type="url" placeholder="https://…" value={inputs.img} onChange={handleChange} disabled={!!file} />
        </div>
        <div className={styles.addProductItem}>
          <label htmlFor="title">Title</label>
          <input id="title" name="title" type="text" placeholder="Linen shirt" value={inputs.title} onChange={handleChange} required />
        </div>
        <div className={styles.addProductItem}>
          <label htmlFor="desc">Description</label>
          <input id="desc" name="desc" type="text" placeholder="Description..." value={inputs.desc} onChange={handleChange} required />
        </div>
        <div className={styles.addProductItem}>
          <label htmlFor="price">Price</label>
          <input id="price" name="price" type="number" min="0" step="0.01" placeholder="40" value={inputs.price} onChange={handleChange} required />
        </div>
        <div className={styles.addProductItem}>
          <label htmlFor="categories">Categories (comma-separated)</label>
          <input id="categories" name="categories" type="text" placeholder="women, coat" value={inputs.categories} onChange={handleChange} />
        </div>
        <div className={styles.addProductItem}>
          <label htmlFor="size">Sizes (comma-separated)</label>
          <input id="size" name="size" type="text" placeholder="S, M, L" value={inputs.size} onChange={handleChange} />
        </div>
        <div className={styles.addProductItem}>
          <label htmlFor="color">Colors (comma-separated)</label>
          <input id="color" name="color" type="text" placeholder="black, white" value={inputs.color} onChange={handleChange} />
        </div>
        <div className={styles.addProductItem}>
          <label htmlFor="inStock">Stock</label>
          <select id="inStock" name="inStock" value={inputs.inStock} onChange={handleChange}>
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </div>
        {error && <p role="alert" style={{ color: "#b00020" }}>{error}</p>}
        <button type="submit" className={styles.addProductButton} disabled={saving}>
          {saving ? "Creating…" : "Create"}
        </button>
      </form>
    </div>
  );
};

export default NewProduct;
