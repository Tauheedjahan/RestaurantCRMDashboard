import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export const DEMO_CREDENTIALS = {
  email: "admin@redish.in",
  password: "password123",
  name: "Arjun Kapoor",
};

export type CategoryType = "VIP" | "Regular" | "New" | "Inactive";

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  orders: number;
  spent: number;
  lastVisit: string;
  daysAgo: number;
  category: CategoryType;
  initials: string;
  color: string;
  since: string;
  favoriteDish: string;
  notes: string;
}

export type OrderStatus =
  | "Confirmed"
  | "Preparing"
  | "Ready"
  | "On the way"
  | "Completed"
  | "Cancelled";

export type OrderChannel = "Dine-in" | "Delivery" | "Takeaway";

export interface Order {
  id: string;
  customer: string;
  type: OrderChannel;
  items: string;
  time: string;
  total: number;
  status: OrderStatus;
  initials: string;
  color: string;
  tableOrAddress: string;
  notes?: string;
}

export type ReservationStatus =
  | "Confirmed"
  | "Pending"
  | "Seated"
  | "Completed"
  | "Cancelled";

export interface Reservation {
  id: string;
  guestName: string;
  phone: string;
  guests: number;
  weekOffset: number;
  dayIndex: number; // 0 = Mon .. 6 = Sun
  hourIndex: number; // 0 = 11 AM .. 5 = 4 PM
  time: string;
  period: "AM" | "PM";
  table: string;
  status: ReservationStatus;
  notes?: string;
}

export interface FloorTable {
  id: string;
  seats: number;
  zone: "Main Hall" | "Patio" | "Private";
  status: "Available" | "Occupied" | "Reserved";
  guestName?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: "Starters" | "Mains" | "Biryani" | "Desserts";
  price: number;
  badge: string;
  photoVariant: number;
  available: boolean;
  soldThisWeek: number;
  veg: boolean;
}

export interface LoyaltyReward {
  id: string;
  title: string;
  description: string;
  points: number;
  type: "Discount" | "Free Item" | "Experience";
  redemptions: number;
  status: "Active" | "Paused";
}

export interface Campaign {
  id: string;
  name: string;
  channel: "WhatsApp" | "SMS" | "Email";
  audience: string;
  delivered: number;
  conversion: string;
  revenue: number;
  status: "Active" | "Scheduled" | "Paused" | "Completed";
  message: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  department: "Management" | "Kitchen" | "Front of House" | "Delivery";
  shift: string;
  phone: string;
  attendance: string;
  status: "On Shift" | "Off Duty" | "On Leave";
  initials: string;
  color: string;
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: "Produce" | "Dairy" | "Spices" | "Poultry" | "Dry Goods";
  stock: number;
  unit: string;
  parLevel: number;
  supplier: string;
  costPerUnit: number;
  status: "In Stock" | "Low Stock" | "Out of Stock" | "Ordered";
  lastUpdated: string;
}

export interface IntegrationItem {
  id: string;
  name: string;
  category: string;
  description: string;
  connected: boolean;
  lastSync: string;
}

export interface VenueLocation {
  id: string;
  name: string;
  shortCode: string;
  area: string;
  address: string;
  tables: number;
  manager: string;
  active: boolean;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: "POS & Billing" | "Reservations" | "Menu Sync" | "Account";
  priority: "Low" | "Medium" | "High";
  status: "Open" | "In Progress" | "Resolved";
  updated: string;
  messages: { sender: "You" | "ReDish Support"; text: string; time: string }[];
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  route: string;
  unread: boolean;
}

export interface RestaurantProfile {
  name: string;
  type: string;
  cuisine: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  pin: string;
  gstin: string;
  openTime: string;
  closeTime: string;
  autoConfirmReservations: boolean;
  loyaltyPointsPer100: number;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: "success" | "info" | "error";
}

export function formatINR(amount: number): string {
  return "₹" + amount.toLocaleString("en-IN");
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

export function downloadCSV(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (val: string | number) => {
    const s = String(val ?? "");
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join(
    "\n"
  );
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const initialCustomers: Customer[] = [];

const initialOrders: Order[] = [];

const initialReservations: Reservation[] = [];

const initialTables: FloorTable[] = Array.from({ length: 24 }, (_, idx) => {
  const num = idx + 1;
  const id = `T-${String(num).padStart(2, "0")}`;
  const seats = num % 6 === 0 ? 8 : num % 4 === 0 ? 6 : num % 2 === 0 ? 4 : 2;
  const zone: FloorTable["zone"] =
    num <= 12 ? "Main Hall" : num <= 18 ? "Patio" : "Private";
  return { id, seats, zone, status: "Available" };
});

const initialMenu: MenuItem[] = [];

const initialRewards: LoyaltyReward[] = [];

const initialCampaigns: Campaign[] = [];

const initialStaff: StaffMember[] = [];

const initialInventory: InventoryItem[] = [];

const initialIntegrations: IntegrationItem[] = [
  {
    id: "int1",
    name: "Petpooja POS",
    category: "POS & Kitchen",
    description: "Real-time KOT sync and menu inventory updates.",
    connected: false,
    lastSync: "Not connected",
  },
  {
    id: "int2",
    name: "Zomato Partner",
    category: "Delivery Aggregator",
    description: "Pull online orders & reviews into ReDish.",
    connected: false,
    lastSync: "Not connected",
  },
  {
    id: "int3",
    name: "Swiggy Partner",
    category: "Delivery Aggregator",
    description: "Sync live delivery tracking and payout reports.",
    connected: false,
    lastSync: "Not connected",
  },
  {
    id: "int4",
    name: "Razorpay",
    category: "Payments",
    description: "UPI, cards, and reservation advance deposits.",
    connected: false,
    lastSync: "Not connected",
  },
  {
    id: "int5",
    name: "WhatsApp Business",
    category: "Marketing",
    description: "Automated reservation confirmations & offers.",
    connected: false,
    lastSync: "Not connected",
  },
  {
    id: "int6",
    name: "Reserve with Google",
    category: "Bookings",
    description: "Direct table bookings from Google Search & Maps.",
    connected: false,
    lastSync: "Not connected",
  },
];

const initialLocations: VenueLocation[] = [
  {
    id: "loc1",
    name: "Saffron Plate",
    shortCode: "SP",
    area: "Indiranagar, Bengaluru",
    address: "100 Feet Road, HAL 2nd Stage, Bengaluru 560038",
    tables: 24,
    manager: "Arjun Kapoor",
    active: true,
  },
];

const initialTickets: SupportTicket[] = [];

const initialNotifications: NotificationItem[] = [];

const initialProfile: RestaurantProfile = {
  name: "Saffron Plate",
  type: "Casual dining",
  cuisine: "Modern North Indian & Mughlai",
  phone: "+91 80 4123 8899",
  email: "hello@saffronplate.in",
  address: "100 Feet Road, HAL 2nd Stage",
  city: "Bengaluru",
  pin: "560038",
  gstin: "29AABCS1429B1ZS",
  openTime: "11:00",
  closeTime: "23:30",
  autoConfirmReservations: true,
  loyaltyPointsPer100: 10,
};

export interface AppStateContextValue {
  // Authentication & Cloud Sync
  authUser: AuthUser | null;
  authLoading: boolean;
  supabaseReady: boolean;
  localSignedIn: boolean;
  signInLocal: (email?: string, name?: string) => void;
  signInWithEmail: (email: string, password: string) => Promise<{ error?: string }>;
  signUpWithEmail: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ error?: string; needsConfirmation?: boolean }>;
  signInWithGoogle: () => Promise<{ error?: string }>;
  sendPasswordReset: (email: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;

  // Global UI state
  activeLocationId: string;
  setActiveLocationId: (id: string) => void;
  dateRange: string;
  setDateRange: (range: string) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  growthModalOpen: boolean;
  setGrowthModalOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage["type"]) => void;
  dismissToast: (id: string) => void;

  // Notifications
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Data collections
  customers: Customer[];
  addCustomer: (c: Omit<Customer, "id" | "initials" | "color" | "since" | "lastVisit" | "daysAgo">) => void;
  updateCustomer: (id: string, patch: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  bulkUpdateCustomerCategory: (ids: string[], category: CategoryType) => void;

  orders: Order[];
  createOrder: (o: Omit<Order, "id" | "time" | "initials" | "color">) => void;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  deleteOrder: (id: string) => void;

  reservations: Reservation[];
  addReservation: (r: Omit<Reservation, "id">) => void;
  updateReservationStatus: (id: string, status: ReservationStatus) => void;
  deleteReservation: (id: string) => void;

  tables: FloorTable[];
  updateTableStatus: (id: string, status: FloorTable["status"], guestName?: string) => void;

  menuItems: MenuItem[];
  addMenuItem: (m: Omit<MenuItem, "id" | "soldThisWeek" | "photoVariant">) => void;
  updateMenuItem: (id: string, patch: Partial<MenuItem>) => void;
  toggleMenuAvailability: (id: string) => void;
  deleteMenuItem: (id: string) => void;

  rewards: LoyaltyReward[];
  addReward: (r: Omit<LoyaltyReward, "id" | "redemptions">) => void;
  toggleRewardStatus: (id: string) => void;
  recordRewardRedemption: (id: string) => void;
  deleteReward: (id: string) => void;

  campaigns: Campaign[];
  addCampaign: (c: Omit<Campaign, "id" | "delivered" | "conversion" | "revenue">) => void;
  toggleCampaignStatus: (id: string) => void;
  deleteCampaign: (id: string) => void;

  staff: StaffMember[];
  addStaff: (s: Omit<StaffMember, "id" | "initials" | "color" | "attendance">) => void;
  updateStaffStatus: (id: string, status: StaffMember["status"]) => void;
  deleteStaff: (id: string) => void;

  inventory: InventoryItem[];
  addInventoryItem: (item: Omit<InventoryItem, "id" | "sku" | "lastUpdated">) => void;
  restockInventoryItem: (id: string, addQty: number) => void;
  orderInventoryItem: (id: string) => void;
  deleteInventoryItem: (id: string) => void;

  profile: RestaurantProfile;
  updateProfile: (patch: Partial<RestaurantProfile>) => void;
  integrations: IntegrationItem[];
  toggleIntegration: (id: string) => void;
  locations: VenueLocation[];
  toggleLocationActive: (id: string) => void;
  addLocation: (loc: Omit<VenueLocation, "id" | "shortCode" | "active">) => void;

  tickets: SupportTicket[];
  createTicket: (t: Pick<SupportTicket, "subject" | "category" | "priority">, message: string) => void;
  replyTicket: (id: string, text: string) => void;
  resolveTicket: (id: string) => void;
  deleteTicket: (id: string) => void;

  resetDemoData: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

const COLORS = ["peach", "blue", "green", "purple", "gold"];
const STORAGE_KEY = "redish_crm_state_v2";

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const loadSaved = () => {
    try {
      localStorage.removeItem("redish_crm_state_v1");
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };
  const saved = loadSaved();

  const [authUser, setAuthUser] = useState<AuthUser | null>(() => {
    if (isSupabaseConfigured) return null;
    try {
      if (sessionStorage.getItem("redish_local_signed_in") !== "1") return null;
      const savedUser = sessionStorage.getItem("redish_local_user");
      if (savedUser) return JSON.parse(savedUser) as AuthUser;
      return {
        id: "local",
        email: DEMO_CREDENTIALS.email,
        name: DEMO_CREDENTIALS.name,
      };
    } catch {
      return null;
    }
  });
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [localSignedIn, setLocalSignedIn] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem("redish_local_signed_in") === "1";
    } catch {
      return false;
    }
  });
  const hydratedUserIdRef = useRef<string | null>(null);
  const cloudSyncTimerRef = useRef<number | null>(null);

  const [activeLocationId, setActiveLocationId] = useState<string>(
    saved?.activeLocationId ?? "loc1"
  );
  const [dateRange, setDateRange] = useState<string>(saved?.dateRange ?? "14 May – 20 May");
  const [searchOpen, setSearchOpen] = useState(false);
  const [growthModalOpen, setGrowthModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [notifications, setNotifications] = useState<NotificationItem[]>(
    saved?.notifications ?? initialNotifications
  );
  const [customers, setCustomers] = useState<Customer[]>(saved?.customers ?? initialCustomers);
  const [orders, setOrders] = useState<Order[]>(saved?.orders ?? initialOrders);
  const [reservations, setReservations] = useState<Reservation[]>(
    saved?.reservations ?? initialReservations
  );
  const [tables, setTables] = useState<FloorTable[]>(saved?.tables ?? initialTables);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(saved?.menuItems ?? initialMenu);
  const [rewards, setRewards] = useState<LoyaltyReward[]>(saved?.rewards ?? initialRewards);
  const [campaigns, setCampaigns] = useState<Campaign[]>(saved?.campaigns ?? initialCampaigns);
  const [staff, setStaff] = useState<StaffMember[]>(saved?.staff ?? initialStaff);
  const [inventory, setInventory] = useState<InventoryItem[]>(
    saved?.inventory ?? initialInventory
  );
  const [profile, setProfile] = useState<RestaurantProfile>(saved?.profile ?? initialProfile);
  const [integrations, setIntegrations] = useState<IntegrationItem[]>(
    saved?.integrations ?? initialIntegrations
  );
  const [locations, setLocations] = useState<VenueLocation[]>(
    saved?.locations ?? initialLocations
  );
  const [tickets, setTickets] = useState<SupportTicket[]>(saved?.tickets ?? initialTickets);

  const buildSnapshot = () => ({
    activeLocationId,
    dateRange,
    notifications,
    customers,
    orders,
    reservations,
    tables,
    menuItems,
    rewards,
    campaigns,
    staff,
    inventory,
    profile,
    integrations,
    locations,
    tickets,
  });

  const applySnapshot = (data: Record<string, unknown> | null) => {
    setActiveLocationId((data?.activeLocationId as string) ?? "loc1");
    setDateRange((data?.dateRange as string) ?? "14 May – 20 May");
    setNotifications((data?.notifications as NotificationItem[]) ?? initialNotifications);
    setCustomers((data?.customers as Customer[]) ?? initialCustomers);
    setOrders((data?.orders as Order[]) ?? initialOrders);
    setReservations((data?.reservations as Reservation[]) ?? initialReservations);
    setTables((data?.tables as FloorTable[]) ?? initialTables);
    setMenuItems((data?.menuItems as MenuItem[]) ?? initialMenu);
    setRewards((data?.rewards as LoyaltyReward[]) ?? initialRewards);
    setCampaigns((data?.campaigns as Campaign[]) ?? initialCampaigns);
    setStaff((data?.staff as StaffMember[]) ?? initialStaff);
    setInventory((data?.inventory as InventoryItem[]) ?? initialInventory);
    setProfile((data?.profile as RestaurantProfile) ?? initialProfile);
    setIntegrations((data?.integrations as IntegrationItem[]) ?? initialIntegrations);
    setLocations((data?.locations as VenueLocation[]) ?? initialLocations);
    setTickets((data?.tickets as SupportTicket[]) ?? initialTickets);
  };

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    const client = supabase;
    let mounted = true;

    const toAuthUser = (u: { id: string; email?: string; user_metadata?: Record<string, unknown> }): AuthUser => ({
      id: u.id,
      email: u.email ?? "",
      name:
        (u.user_metadata?.full_name as string | undefined) ||
        (u.email ? u.email.split("@")[0] : "Owner"),
    });

    const loadCloudWorkspace = async (user: AuthUser) => {
      try {
        const { data, error } = await client
          .from("crm_workspaces")
          .select("data")
          .eq("user_id", user.id)
          .maybeSingle();

        if (!mounted) return;
        if (!error && data?.data && Object.keys(data.data as object).length > 0) {
          applySnapshot(data.data as Record<string, unknown>);
        } else if (!error && !data) {
          // Initialize empty cloud workspace for first-time user
          await client.from("crm_workspaces").upsert({
            user_id: user.id,
            data: buildSnapshot(),
            updated_at: new Date().toISOString(),
          });
        }
      } catch {
        // Fallback silently to localStorage if table not created yet
      } finally {
        if (mounted) hydratedUserIdRef.current = user.id;
      }
    };

    client.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      if (data.session?.user) {
        const user = toAuthUser(data.session.user);
        setAuthUser(user);
        loadCloudWorkspace(user).finally(() => {
          if (mounted) setAuthLoading(false);
        });
      } else {
        setAuthUser(null);
        setAuthLoading(false);
      }
    });

    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        const user = toAuthUser(session.user);
        setAuthUser(user);
        if (hydratedUserIdRef.current !== user.id) {
          loadCloudWorkspace(user);
        }
      } else {
        hydratedUserIdRef.current = null;
        setAuthUser(null);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const snapshot = buildSnapshot();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // ignore storage quota errors
    }

    if (supabase && authUser && hydratedUserIdRef.current === authUser.id) {
      if (cloudSyncTimerRef.current) window.clearTimeout(cloudSyncTimerRef.current);
      const client = supabase;
      const userId = authUser.id;
      cloudSyncTimerRef.current = window.setTimeout(() => {
        client
          .from("crm_workspaces")
          .upsert({
            user_id: userId,
            data: snapshot,
            updated_at: new Date().toISOString(),
          })
          .then(() => undefined);
      }, 500);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    authUser,
    activeLocationId,
    dateRange,
    notifications,
    customers,
    orders,
    reservations,
    tables,
    menuItems,
    rewards,
    campaigns,
    staff,
    inventory,
    profile,
    integrations,
    locations,
    tickets,
  ]);

  const showToast = (message: string, type: ToastMessage["type"] = "success") => {
    const id = String(Date.now() + Math.random());
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast("All notifications marked as read", "info");
  };

  const addCustomer: AppStateContextValue["addCustomer"] = (c) => {
    const newCustomer: Customer = {
      ...c,
      id: `c-${Date.now()}`,
      initials: getInitials(c.name) || "GU",
      color: COLORS[customers.length % COLORS.length],
      since: "2025",
      lastVisit: "20 May 2025",
      daysAgo: 0,
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    showToast(`${c.name} added to customers`);
  };

  const updateCustomer: AppStateContextValue["updateCustomer"] = (id, patch) => {
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    showToast("Customer profile updated");
  };

  const deleteCustomer = (id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    showToast("Customer removed", "info");
  };

  const bulkUpdateCustomerCategory = (ids: string[], category: CategoryType) => {
    const setIds = new Set(ids);
    setCustomers((prev) => prev.map((c) => (setIds.has(c.id) ? { ...c, category } : c)));
    showToast(`Updated ${ids.length} customer(s) to ${category}`);
  };

  const createOrder: AppStateContextValue["createOrder"] = (o) => {
    const nextNum = 2842 + orders.length;
    const now = new Date();
    const time = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    const newOrder: Order = {
      ...o,
      id: `#RF-${nextNum}`,
      time,
      initials: getInitials(o.customer) || "GU",
      color: COLORS[orders.length % COLORS.length],
    };
    setOrders((prev) => [newOrder, ...prev]);
    showToast(`Order ${newOrder.id} created`);
  };

  const updateOrderStatus = (id: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    showToast(`Order ${id} marked as ${status}`);
  };

  const deleteOrder = (id: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== id));
    showToast(`Order ${id} deleted`, "info");
  };

  const addReservation: AppStateContextValue["addReservation"] = (r) => {
    const newRes: Reservation = { ...r, id: `r-${Date.now()}` };
    setReservations((prev) => [newRes, ...prev]);
    if (r.weekOffset === 0 && r.dayIndex === 1 && r.status !== "Cancelled") {
      setTables((prev) =>
        prev.map((t) =>
          t.id === r.table ? { ...t, status: "Reserved", guestName: r.guestName } : t
        )
      );
    }
    showToast(`Reservation booked for ${r.guestName}`);
  };

  const updateReservationStatus = (id: string, status: ReservationStatus) => {
    const target = reservations.find((r) => r.id === id);
    setReservations((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    if (target) {
      setTables((prev) =>
        prev.map((t) => {
          if (t.id !== target.table) return t;
          if (status === "Seated") return { ...t, status: "Occupied", guestName: target.guestName };
          if (status === "Completed" || status === "Cancelled")
            return { ...t, status: "Available", guestName: undefined };
          if (status === "Confirmed") return { ...t, status: "Reserved", guestName: target.guestName };
          return t;
        })
      );
    }
    showToast(`Reservation marked ${status}`);
  };

  const deleteReservation = (id: string) => {
    const target = reservations.find((r) => r.id === id);
    setReservations((prev) => prev.filter((r) => r.id !== id));
    if (target) {
      setTables((prev) =>
        prev.map((t) => (t.id === target.table ? { ...t, status: "Available", guestName: undefined } : t))
      );
    }
    showToast("Reservation deleted", "info");
  };

  const updateTableStatus = (id: string, status: FloorTable["status"], guestName?: string) => {
    setTables((prev) => prev.map((t) => (t.id === id ? { ...t, status, guestName } : t)));
    showToast(`Table ${id} is now ${status}`);
  };

  const addMenuItem: AppStateContextValue["addMenuItem"] = (m) => {
    const newItem: MenuItem = {
      ...m,
      id: `m-${Date.now()}`,
      soldThisWeek: 0,
      photoVariant: (menuItems.length % 4) + 1,
    };
    setMenuItems((prev) => [newItem, ...prev]);
    showToast(`${m.name} added to menu`);
  };

  const updateMenuItem: AppStateContextValue["updateMenuItem"] = (id, patch) => {
    setMenuItems((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    showToast("Menu item updated");
  };

  const toggleMenuAvailability = (id: string) => {
    setMenuItems((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const next = !m.available;
        showToast(`${m.name} is now ${next ? "available" : "unavailable"}`, "info");
        return { ...m, available: next };
      })
    );
  };

  const deleteMenuItem = (id: string) => {
    setMenuItems((prev) => prev.filter((m) => m.id !== id));
    showToast("Menu item deleted", "info");
  };

  const addReward: AppStateContextValue["addReward"] = (r) => {
    setRewards((prev) => [{ ...r, id: `lr-${Date.now()}`, redemptions: 0 }, ...prev]);
    showToast(`Reward "${r.title}" created`);
  };

  const toggleRewardStatus = (id: string) => {
    setRewards((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: r.status === "Active" ? "Paused" : "Active" } : r
      )
    );
    showToast("Reward status updated");
  };

  const recordRewardRedemption = (id: string) => {
    setRewards((prev) =>
      prev.map((r) => (r.id === id ? { ...r, redemptions: r.redemptions + 1 } : r))
    );
    showToast("Reward redemption logged");
  };

  const deleteReward = (id: string) => {
    setRewards((prev) => prev.filter((r) => r.id !== id));
    showToast("Reward deleted", "info");
  };

  const addCampaign: AppStateContextValue["addCampaign"] = (c) => {
    const newCamp: Campaign = {
      ...c,
      id: `cp-${Date.now()}`,
      delivered: c.status === "Active" ? 420 : 0,
      conversion: c.status === "Active" ? "8.5%" : "—",
      revenue: c.status === "Active" ? 18500 : 0,
    };
    setCampaigns((prev) => [newCamp, ...prev]);
    showToast(`Campaign "${c.name}" ${c.status === "Active" ? "launched" : "scheduled"}`);
  };

  const toggleCampaignStatus = (id: string) => {
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, status: c.status === "Active" ? "Paused" : "Active" } : c
      )
    );
    showToast("Campaign status updated");
  };

  const deleteCampaign = (id: string) => {
    setCampaigns((prev) => prev.filter((c) => c.id !== id));
    showToast("Campaign removed", "info");
  };

  const addStaff: AppStateContextValue["addStaff"] = (s) => {
    setStaff((prev) => [
      {
        ...s,
        id: `s-${Date.now()}`,
        initials: getInitials(s.name) || "ST",
        color: COLORS[staff.length % COLORS.length],
        attendance: "100%",
      },
      ...prev,
    ]);
    showToast(`${s.name} added to team`);
  };

  const updateStaffStatus = (id: string, status: StaffMember["status"]) => {
    setStaff((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    showToast(`Staff status changed to ${status}`);
  };

  const deleteStaff = (id: string) => {
    setStaff((prev) => prev.filter((s) => s.id !== id));
    showToast("Team member removed", "info");
  };

  const addInventoryItem: AppStateContextValue["addInventoryItem"] = (item) => {
    const sku = `ING-${140 + inventory.length}`;
    setInventory((prev) => [
      { ...item, id: `inv-${Date.now()}`, sku, lastUpdated: "Just now" },
      ...prev,
    ]);
    showToast(`${item.name} added to inventory`);
  };

  const restockInventoryItem = (id: string, addQty: number) => {
    setInventory((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStock = item.stock + addQty;
        const nextStatus: InventoryItem["status"] =
          nextStock <= 0
            ? "Out of Stock"
            : nextStock < item.parLevel
              ? "Low Stock"
              : "In Stock";
        return { ...item, stock: nextStock, status: nextStatus, lastUpdated: "Just now" };
      })
    );
    showToast(`Stock updated (+${addQty})`);
  };

  const orderInventoryItem = (id: string) => {
    setInventory((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "Ordered", lastUpdated: "PO sent just now" } : item
      )
    );
    showToast("Purchase order sent to supplier");
  };

  const deleteInventoryItem = (id: string) => {
    setInventory((prev) => prev.filter((item) => item.id !== id));
    showToast("Inventory item deleted", "info");
  };

  const updateProfile = (patch: Partial<RestaurantProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
    if (patch.name) {
      setLocations((prev) => prev.map((l, idx) => (idx === 0 ? { ...l, name: patch.name! } : l)));
    }
    showToast("Settings saved");
  };

  const toggleIntegration = (id: string) => {
    setIntegrations((prev) =>
      prev.map((intg) => {
        if (intg.id !== id) return intg;
        const next = !intg.connected;
        showToast(`${intg.name} ${next ? "connected" : "disconnected"}`, next ? "success" : "info");
        return { ...intg, connected: next, lastSync: next ? "Just now" : "Not connected" };
      })
    );
  };

  const toggleLocationActive = (id: string) => {
    setLocations((prev) => prev.map((l) => (l.id === id ? { ...l, active: !l.active } : l)));
    showToast("Location status updated");
  };

  const addLocation: AppStateContextValue["addLocation"] = (loc) => {
    setLocations((prev) => [
      ...prev,
      {
        ...loc,
        id: `loc-${Date.now()}`,
        shortCode: getInitials(loc.area) || "SP",
        active: true,
      },
    ]);
    showToast(`${loc.area} location added`);
  };

  const createTicket: AppStateContextValue["createTicket"] = (t, message) => {
    const newTicket: SupportTicket = {
      ...t,
      id: `#TK-${410 + tickets.length}`,
      status: "Open",
      updated: "Just now",
      messages: [{ sender: "You", text: message, time: "Just now" }],
    };
    setTickets((prev) => [newTicket, ...prev]);
    showToast(`Support ticket ${newTicket.id} submitted`);
  };

  const replyTicket = (id: string, text: string) => {
    setTickets((prev) =>
      prev.map((tk) =>
        tk.id === id
          ? {
              ...tk,
              updated: "Just now",
              status: tk.status === "Resolved" ? "Open" : tk.status,
              messages: [...tk.messages, { sender: "You", text, time: "Just now" }],
            }
          : tk
      )
    );
    showToast("Reply sent to support");
  };

  const resolveTicket = (id: string) => {
    setTickets((prev) => prev.map((tk) => (tk.id === id ? { ...tk, status: "Resolved" } : tk)));
    showToast(`Ticket ${id} marked resolved`);
  };

  const deleteTicket = (id: string) => {
    setTickets((prev) => prev.filter((tk) => tk.id !== id));
    showToast(`Ticket ${id} deleted`, "info");
  };

  const signInWithEmail = async (email: string, password: string) => {
    if (!supabase) {
      return {
        error: "Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.",
      };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    showToast(`Signed in as ${email}`);
    return {};
  };

  const signUpWithEmail = async (name: string, email: string, password: string) => {
    if (!supabase) {
      return {
        error: "Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.",
      };
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name.trim() || email.split("@")[0] },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });
    if (error) return { error: error.message };
    if (!data.session) {
      return { needsConfirmation: true };
    }
    showToast("Account created and signed in!");
    return {};
  };

  const signInWithGoogle = async () => {
    if (!supabase) {
      return {
        error: "Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.",
      };
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) return { error: error.message };
    return {};
  };

  const sendPasswordReset = async (email: string) => {
    if (!supabase) {
      return {
        error: "Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.",
      };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    if (error) return { error: error.message };
    return {};
  };

  const signInLocal = (email?: string, name?: string) => {
    const resolvedEmail = email?.trim() || DEMO_CREDENTIALS.email;
    const resolvedName =
      name?.trim() ||
      (resolvedEmail.includes("@") ? resolvedEmail.split("@")[0] : DEMO_CREDENTIALS.name);
    const localUser: AuthUser = { id: "local", email: resolvedEmail, name: resolvedName };
    try {
      sessionStorage.setItem("redish_local_signed_in", "1");
      sessionStorage.setItem("redish_local_user", JSON.stringify(localUser));
    } catch {
      // ignore
    }
    setLocalSignedIn(true);
    setAuthUser(localUser);
    showToast(`Signed in as ${resolvedEmail}`);
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    try {
      sessionStorage.removeItem("redish_local_signed_in");
      sessionStorage.removeItem("redish_local_user");
    } catch {
      // ignore
    }
    setLocalSignedIn(false);
    hydratedUserIdRef.current = null;
    setAuthUser(null);
    localStorage.removeItem(STORAGE_KEY);
    applySnapshot(null);
    showToast("Signed out", "info");
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    applySnapshot(null);
    showToast("All entries cleared for fresh data", "info");
  };

  return (
    <AppStateContext.Provider
      value={{
        authUser,
        authLoading,
        supabaseReady: isSupabaseConfigured,
        localSignedIn,
        signInLocal,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        sendPasswordReset,
        signOut,
        activeLocationId,
        setActiveLocationId,
        dateRange,
        setDateRange,
        searchOpen,
        setSearchOpen,
        growthModalOpen,
        setGrowthModalOpen,
        toasts,
        showToast,
        dismissToast,
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
        customers,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        bulkUpdateCustomerCategory,
        orders,
        createOrder,
        updateOrderStatus,
        deleteOrder,
        reservations,
        addReservation,
        updateReservationStatus,
        deleteReservation,
        tables,
        updateTableStatus,
        menuItems,
        addMenuItem,
        updateMenuItem,
        toggleMenuAvailability,
        deleteMenuItem,
        rewards,
        addReward,
        toggleRewardStatus,
        recordRewardRedemption,
        deleteReward,
        campaigns,
        addCampaign,
        toggleCampaignStatus,
        deleteCampaign,
        staff,
        addStaff,
        updateStaffStatus,
        deleteStaff,
        inventory,
        addInventoryItem,
        restockInventoryItem,
        orderInventoryItem,
        deleteInventoryItem,
        profile,
        updateProfile,
        integrations,
        toggleIntegration,
        locations,
        toggleLocationActive,
        addLocation,
        tickets,
        createTicket,
        replyTicket,
        resolveTicket,
        deleteTicket,
        resetDemoData,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error("useAppState must be used within AppStateProvider");
  }
  return ctx;
}
