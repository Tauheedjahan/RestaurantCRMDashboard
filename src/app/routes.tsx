import { createBrowserRouter } from "react-router";
import { AppShell } from "./pages/AppShell";
import { LoginPage, NotFound, OnboardingPage } from "./pages/AuthPages";
import { CustomersPage } from "./pages/CustomersPage";
import { InventoryPage } from "./pages/InventoryPage";
import { LoyaltyPage } from "./pages/LoyaltyPage";
import { MarketingPage } from "./pages/MarketingPage";
import { MenuPage } from "./pages/MenuPage";
import { OrdersPage } from "./pages/OrdersPage";
import { OverviewPage } from "./pages/OverviewPage";
import { ReportsPage } from "./pages/ReportsPage";
import { ReservationsPage } from "./pages/ReservationsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { StaffPage } from "./pages/StaffPage";
import { SupportPage } from "./pages/SupportPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: AppShell,
    children: [
      { index: true, Component: OverviewPage },
      { path: "customers", Component: CustomersPage },
      { path: "reservations", Component: ReservationsPage },
      { path: "orders", Component: OrdersPage },
      { path: "menu-management", Component: MenuPage },
      { path: "loyalty", Component: LoyaltyPage },
      { path: "marketing", Component: MarketingPage },
      { path: "staff", Component: StaffPage },
      { path: "inventory", Component: InventoryPage },
      { path: "reports", Component: ReportsPage },
      { path: "settings", Component: SettingsPage },
      { path: "support", Component: SupportPage },
    ],
  },
  { path: "/login", Component: LoginPage },
  { path: "/onboarding", Component: OnboardingPage },
  { path: "*", Component: NotFound },
]);
