"use client";

// Components
import Logo from "@/components/Logo";
import MoblogApp from "@app/page";

// Partials
import Phone from "./partials/Phone";

// Styles
import Styles from "./styles.module.scss";

const REPO = "https://github.com/yasaricli/moblog";
// always the newest release: the file name has no version in it
const DOWNLOAD = `${REPO}/releases/latest/download/Moblog-arm64.dmg`;
const DOCS = `${REPO}/tree/develop/docs`;

const FEATURES = ["Nothing to add to your app", "Follows the app in front", "Keeps logs through reloads", "Copies a request in one click"];

// the whole page is one screen: the demo takes the height that's left
const HomePage = () => (
  <main className={Styles.page}>
    <header className={Styles.nav}>
      <span className={Styles.brand}>
        <Logo size={30} />
        Moblog
      </span>
      <nav>
        <a href={DOWNLOAD}>Download</a>
        <a href={DOCS}>Docs</a>
        <a href={REPO}>GitHub</a>
      </nav>
    </header>

    <section className={Styles.hero}>
      <h1>Your React Native logs, always in view</h1>
      <div>
        <p>A small macOS window for the console and network of the app you&apos;re running. Tap the sample app to try it.</p>
        <a className={Styles.cta} href={DOWNLOAD}>
          Download for Mac
        </a>
        <small className={Styles.requires}>Needs a Mac with Apple silicon</small>
      </div>
    </section>

    <section className={Styles.stage} aria-label="Live demo">
      <Phone />
      <div className={Styles.window}>
        <span className={Styles.lights} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <MoblogApp />
      </div>
    </section>

    <ul className={Styles.features}>
      {FEATURES.map((feature) => (
        <li key={feature}>{feature}</li>
      ))}
    </ul>
  </main>
);

export default HomePage;
