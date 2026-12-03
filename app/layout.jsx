import "./globals.css";

export const metadata = { title: "myFinances — Em construção" };

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
