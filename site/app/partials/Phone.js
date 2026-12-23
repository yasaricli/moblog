import { useState } from "react";

// Partials
import { addToCart, checkout, PRODUCTS } from "./demo";

// Styles
import Styles from "../styles.module.scss";

const Phone = () => {
  const [cart, setCart] = useState([]);

  const add = (product) => {
    setCart([...cart, product.id]);
    addToCart(product);
  };

  return (
    <div className={Styles.phone} role="group" aria-label="Sample app">
      <span className={Styles.island} />
      <p className={Styles.appTitle}>Camp shop</p>
      <ul className={Styles.products}>
        {PRODUCTS.map((product) => (
          <li key={product.id}>
            <span className={Styles.thumb} style={{ background: product.color }} />
            <span className={Styles.product}>
              {product.name}
              <small>${product.price}</small>
            </span>
            <button aria-label={`Add ${product.name}`} onClick={() => add(product)}>
              Add
            </button>
          </li>
        ))}
      </ul>
      <button className={Styles.checkout} disabled={!cart.length} onClick={() => checkout(cart)}>
        {cart.length ? `Check out (${cart.length})` : "Cart is empty"}
      </button>
    </div>
  );
};

export default Phone;
