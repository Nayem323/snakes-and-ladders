import "./globals.css";

export const metadata = {
  title: "Snakes & Ladders — Multiplayer",
  description: "Local hotseat Snakes & Ladders for up to 8 players",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
