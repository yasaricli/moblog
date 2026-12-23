import { useState } from "react";

// Partials
import { openStay, reserve, STAYS, toggleFavorite } from "./demo";
import Scene from "./Scene";

// Utils
import { cx } from "@/utils/shortcuts";

// Styles
import Styles from "../styles.module.scss";

// the sample app: everything tapped here is logged to the Moblog next to it
const Phone = () => {
  const [stay, setStay] = useState(STAYS[0]);
  const [favorites, setFavorites] = useState([]);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const liked = favorites.includes(stay.id);

  const pick = (next) => {
    setStay(next);
    setFailed(false);
    openStay(next);
  };

  const like = () => {
    setFavorites(liked ? favorites.filter((id) => id !== stay.id) : [...favorites, stay.id]);
    toggleFavorite(stay, !liked);
  };

  const book = async () => {
    setBusy(true);
    await reserve(stay);
    setBusy(false);
    setFailed(true);
  };

  return (
    <div className={Styles.phone} role="group" aria-label="Sample app">
      <Scene name={stay.scene} className={Styles.scene} />
      <div className={Styles.statusBar} aria-hidden="true">
        <span>9:41</span>
        <span className={Styles.island} />
        <span className={Styles.battery} />
      </div>
      <button className={Styles.like} aria-label="Favorite" aria-pressed={liked} onClick={like}>
        <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" fill={liked ? "currentColor" : "none"}>
          <path d="M12 20.5C5 15.5 2.5 12 2.5 8.5A5 5 0 0 1 12 6.4 5 5 0 0 1 21.5 8.5C21.5 12 19 15.5 12 20.5Z" />
        </svg>
      </button>

      <div className={Styles.sheet}>
        <div className={Styles.stays}>
          {STAYS.map((item) => (
            <button key={item.id} className={Styles.stayThumb} aria-label={item.name} aria-pressed={item.id === stay.id} onClick={() => pick(item)}>
              <Scene name={item.scene} />
            </button>
          ))}
        </div>
        <div className={Styles.stayTitle}>
          <strong>{stay.name}</strong>
          <span>★ {stay.rating}</span>
        </div>
        <p className={cx(Styles.place, failed && Styles.failed)}>{failed ? "Couldn't book. Try again." : `${stay.place} · 2 guests`}</p>
        <div className={Styles.booking}>
          <span>
            <strong>${stay.price}</strong> night
          </span>
          <button disabled={busy} onClick={book}>
            {busy ? "Booking…" : "Reserve"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Phone;
