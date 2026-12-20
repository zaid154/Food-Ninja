import { useState, useEffect } from "react";
import ReactDOM from "react-dom/client";
import "./App.css";

import Header from "./Component/Header";
import HomePage from "./Component/HomePage";
import MenuPage from "./Component/MenuPage";
import CartPage from "./Component/CartPage";
import Footer from "./Component/Footer";
import AboutPage from "./Component/AboutPage";
import ContactPage from "./Component/ContactPage";
import TermsPage from "./Component/TermsPage";
import PrivacyPage from "./Component/PrivacyPage";
import RouteErrorPage from "./Component/RouteErrorPage";
import DishPage from "./Component/DishPage";
import UseContext from "./Component/Usercontext";
import LoginPage from "./Component/LoginPage";
import RegisterPage from "./Component/RegisterPage";
import WishlistPage from "./Component/WishlistPage";
import CheckoutPage from "./Component/CheckoutPage";
import OrderConfirmationPage from "./Component/OrderConfirmationPage";
import OrdersPage from "./Component/OrdersPage";
import OrderDetailsPage from "./Component/OrderDetailsPage";
import OrderResolutionPage from "./Component/OrderResolutionPage";
import ProtectedRoute from "./Component/ProtectedRoute";
import AdminLayout from "./Component/AdminLayout";
import AdminOverviewPage from "./Component/admin/AdminOverviewPage";
import AdminOrdersPage from "./Component/admin/AdminOrdersPage";
import AdminDishesPage from "./Component/admin/AdminDishesPage";
import AdminDishFormPage from "./Component/admin/AdminDishFormPage";
import AdminInquiriesPage from "./Component/admin/AdminInquiriesPage";
import AdminCategoriesPage from "./Component/admin/AdminCategoriesPage";
import AdminCustomersPage from "./Component/admin/AdminCustomersPage";
import AdminSettingsPage from "./Component/admin/AdminSettingsPage";

import { createBrowserRouter, Navigate, Outlet, RouterProvider, useLocation, useParams } from "react-router-dom";
import { Provider } from "react-redux";
import appStore from "./utils/Store";
import { AppDialogProvider } from "./Component/AppDialog";
import { getAuthToken, getStoredUser, fetchCurrentSessionUser, clearAuthSession } from "./utils/authClient";
import CartAccountSync from "./Component/CartAccountSync";
import { MotionRoot, IntroStateProvider } from "./Component/MotionPrimitives";
import { ToastProvider } from "./Component/ToastContext";
import IntroPreloader from "./Component/IntroPreloader";

const INTRO_SESSION_KEY = "foodninja:intro_seen:v1";

const shouldShowInitialIntro = (pathname) => {
  if (typeof window === "undefined") return false;
  if (pathname.startsWith("/admin")) return false;
  if (pathname === "/") return true;
  try {
    return !sessionStorage.getItem(INTRO_SESSION_KEY);
  } catch {
    return false;
  }
};

const App = () => {
  const [user, setUser] = useState(() => getStoredUser());
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");
  const [showIntro, setShowIntro] = useState(() => shouldShowInitialIntro(location.pathname));

  useEffect(() => {
    if (isAdminRoute && showIntro) {
      setShowIntro(false);
    }
  }, [isAdminRoute, showIntro]);

  const handleIntroComplete = () => {
    setShowIntro(false);
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {}
  };

  useEffect(() => {
    if (!getAuthToken() && !getStoredUser()) return;
    let active = true;
    fetchCurrentSessionUser()
      .then((me) => {
        if (!active) return;
        if (me) {
          localStorage.setItem("loggedUser", JSON.stringify(me));
          setUser(me);
        } else {
          clearAuthSession();
          setUser(null);
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <Provider store={appStore}>
      <UseContext.Provider value={{ user, setUser }}>
        <ToastProvider>
          <IntroStateProvider introVisible={showIntro}>
            <IntroPreloader
              isVisible={showIntro && !isAdminRoute}
              isAppReady
              onComplete={handleIntroComplete}
            />
            <div className="flex min-h-screen flex-col bg-white text-slate-900">
              <CartAccountSync />
              {!isAdminRoute && <Header />}
              <main className="flex-1">
                <Outlet />
              </main>
              {!isAdminRoute && <Footer />}
            </div>
          </IntroStateProvider>
        </ToastProvider>
      </UseContext.Provider>
    </Provider>
  );
};

const IdRedirect = ({ prefix, suffix = "" }) => {
  const { id } = useParams();
  return <Navigate to={`${prefix}/${id}${suffix}`} replace />;
};

const appRouter = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <RouteErrorPage />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/menu", element: <MenuPage /> },
      { path: "/about", element: <AboutPage /> },
      { path: "/contact", element: <ContactPage /> },
      { path: "/help", element: <Navigate to="/contact" replace /> },
      { path: "/terms", element: <TermsPage /> },
      { path: "/privacy", element: <PrivacyPage /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
      { path: "/signup", element: <Navigate to="/register" replace /> },
      { path: "/wishlist", element: <WishlistPage /> },
      { path: "/cart", element: <CartPage /> },
      {
        path: "/checkout",
        element: (
          <ProtectedRoute>
            <CheckoutPage />
          </ProtectedRoute>
        )
      },
      { path: "/orders", element: <ProtectedRoute><OrdersPage /></ProtectedRoute> },
      { path: "/order-confirmation/:id", element: <ProtectedRoute><OrderConfirmationPage /></ProtectedRoute> },
      { path: "/orders/:id", element: <ProtectedRoute><OrderDetailsPage /></ProtectedRoute> },
      { path: "/orders/:id/resolution", element: <ProtectedRoute><OrderResolutionPage /></ProtectedRoute> },
      { path: "/order/:id", element: <IdRedirect prefix="/orders" /> },
      { path: "/order/:id/resolution", element: <IdRedirect prefix="/orders" suffix="/resolution" /> },
      { path: "/order-resolution/:id", element: <IdRedirect prefix="/orders" suffix="/resolution" /> },
      {
        path: "/admin",
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminOverviewPage /> },
          { path: "overview", element: <Navigate to="/admin" replace /> },
          { path: "orders", element: <AdminOrdersPage /> },
          { path: "foods", element: <AdminDishesPage /> },
          { path: "foods/new", element: <AdminDishFormPage /> },
          { path: "foods/add", element: <Navigate to="/admin/foods/new" replace /> },
          { path: "foods/edit/:id", element: <AdminDishFormPage /> },
          { path: "dishes", element: <Navigate to="/admin/foods" replace /> },
          { path: "dishes/new", element: <Navigate to="/admin/foods/new" replace /> },
          { path: "dishes/edit/:id", element: <IdRedirect prefix="/admin/foods/edit" /> },
          { path: "categories", element: <AdminCategoriesPage /> },
          { path: "customers", element: <AdminCustomersPage /> },
          { path: "settings", element: <AdminSettingsPage /> },
          { path: "inquiries", element: <AdminInquiriesPage /> }
        ]
      },
      { path: "/restaurant/:id", element: <DishPage /> },
      { path: "/food/:id", element: <IdRedirect prefix="/restaurant" /> },
      { path: "/dish/:id", element: <IdRedirect prefix="/restaurant" /> }
    ]
  }
]);

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <MotionRoot>
    <AppDialogProvider>
      <RouterProvider router={appRouter} />
    </AppDialogProvider>
  </MotionRoot>
);
