import type { Metadata } from "next";
import Providers from "./providers";

export const metadata: Metadata = {
  title: "Help Study Abroad - Admin",
  description: "Admin dashboard for Help Study Abroad",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
