import "./globals.css";

export const metadata = {
  title: "Noia Land",
  description: "FireRed-like agent world UI",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
