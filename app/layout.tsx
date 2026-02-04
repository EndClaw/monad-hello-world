import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HelloWorld | Monad Testnet",
  description: "Interact with the HelloWorld smart contract on Monad testnet",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="grid-bg">{children}</div>
      </body>
    </html>
  );
}
