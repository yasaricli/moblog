"use client";

// Components
import Logo from "@/components/Logo";
import MoblogApp from "@app/page";

// Partials
import Phone from "./partials/Phone";

// Styles
import Styles from "./styles.module.scss";

const REPO = "https://github.com/yasaricli/moblog";
const DOCS = `${REPO}/tree/develop/docs`;

const FEATURES = [
  ["Nothing to add to your app", "Moblog finds Metro by itself and connects as a debugger. No package, no code, no rebuild."],
  ["Follows the app in front", "Running two apps? Moblog shows the one in the foreground, or the one you pick."],
  ["Logs from before you opened it", "Earlier logs are replayed when Moblog connects. Reloads and restarts leave a marker, and the old logs stay."],
  ["Objects and bodies you can open", "Expand logged objects, and read the headers, payload and response of every request."],
];

const COPIED = `POST --> https://api.example.com/cart

PAYLOAD:

{
  "productId": 1,
  "quantity": 1
}`;

const INSTALL = `git clone ${REPO}.git
cd moblog
npm install
npm run dist`;

const HomePage = () => (
  <>
    <header className={Styles.nav}>
      <a className={Styles.brand} href="#top">
        <Logo size={30} />
        Moblog
      </a>
      <nav>
        <a href="#install">Install</a>
        <a href={DOCS}>Docs</a>
        <a href={REPO}>GitHub</a>
      </nav>
    </header>

    <main id="top">
      <section className={Styles.hero}>
        <h1>Your React Native logs, always in view</h1>
        <div>
          <p>
            A small macOS window for the console and network of the app you&apos;re running. Open it once and leave it at the
            side of your screen.
          </p>
          <p className={Styles.hint}>Tap the sample app below and watch its logs arrive.</p>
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

      <section className={Styles.features}>
        {FEATURES.map(([title, text]) => (
          <div key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
        ))}
      </section>

      <section className={Styles.copy}>
        <div>
          <h2>Hand a request to someone else</h2>
          <p>
            Copy request puts the method, URL and payload on your clipboard, ready to paste in a chat or a ticket. Headers
            are left out, so an auth token in them doesn&apos;t come along.
          </p>
        </div>
        <pre>{COPIED}</pre>
      </section>

      <section id="install" className={Styles.install}>
        <div>
          <h2>Build it from source</h2>
          <p>You need macOS and Node.js 20.9 or newer. The app lands in the dist folder; drag it to Applications.</p>
          <p>Network needs a React Native version that reports it to debuggers. Tested with 0.86 on the iOS simulator.</p>
          <a className={Styles.cta} href={REPO}>
            View on GitHub
          </a>
        </div>
        <pre>{INSTALL}</pre>
      </section>
    </main>

    <footer className={Styles.footer}>
      <span>Moblog is open source under the MIT license.</span>
      <a href={`${REPO}/issues`}>Report a problem</a>
    </footer>
  </>
);

export default HomePage;
