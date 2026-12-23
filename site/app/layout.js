import { Hanken_Grotesk } from "next/font/google";

// Styles
import "@/styles/main.scss";
import "./site.scss";

const font = Hanken_Grotesk({ subsets: ["latin"], variable: "--site-font" });

const SITE = "https://yasaricli.github.io/moblog/";
const TITLE = "Moblog: React Native logs and network, always in view";
const DESCRIPTION =
  "A small macOS window that shows the console and network of the React Native app you're running. Nothing to install in your app.";

// icon and the share image come from the files next to this one (Next's file conventions)
export const metadata = {
  // the origin only: Next already puts the /moblog base path in front of the image urls
  metadataBase: new URL("https://yasaricli.github.io"),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: SITE },
  openGraph: { type: "website", url: SITE, siteName: "Moblog", title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export const viewport = { themeColor: "#6cb6ff" };

const RootLayout = ({ children }) => (
  <html lang="en" className={font.variable}>
    <body>{children}</body>
  </html>
);

export default RootLayout;
