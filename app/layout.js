import "./globals.css";

export const metadata = {
  title: "Steam UZ — O'yin Platformasi",
  description: "Bepul o'yinlar platformasi — CS 1.6, Blur, Block Blast, Snake, Pong, Rasm Chizish",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1",
};

export default function RootLayout({ children }) {
  return (
    <html lang="uz">
      <body style={{ overflow: "hidden", width: "100vw", height: "100vh" }}>
        {children}
      </body>
    </html>
  );
}
