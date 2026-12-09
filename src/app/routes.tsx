import { createBrowserRouter } from "react-router";
import {
  AppShell,
  CustomersPage,
  LoginPage,
  ManagementPage,
  NotFound,
  OnboardingPage,
  OverviewPage,
  ReservationsPage,
} from "./screens";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: AppShell,
    children: [
      { index: true, Component: OverviewPage },
      { path: "customers", Component: CustomersPage },
      { path: "reservations", Component: ReservationsPage },
      { path: ":section", Component: ManagementPage },
    ],
  },
  { path: "/login", Component: LoginPage },
  { path: "/onboarding", Component: OnboardingPage },
  { path: "*", Component: NotFound },
]);
