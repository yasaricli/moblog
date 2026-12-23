// Styles
import "@/styles/main.scss";

export const metadata = { title: "Moblog" };

const RootLayout = ({ children }) => (
  <html lang="en">
    <body>{children}</body>
  </html>
);

export default RootLayout;
