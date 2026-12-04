
import "./globals.css";
import { OrderProvider } from "@/src/context/OrderContext";
import { MenuProvider } from "@/src/context/MenuContext";
export const metadata = {
  title: "Mannan Restaurant | Management System",
  description:
    "Restaurant management and point of sale system for Mannan Restaurant.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <MenuProvider>
          <OrderProvider>{children}</OrderProvider>
        </MenuProvider>
      </body>
    </html>
  );
}
