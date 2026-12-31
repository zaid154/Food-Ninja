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
import ProtectedRoute from "./Component/ProtectedRoute";
import AdminLayout from "./Component/AdminLayout";
import AdminOverviewPage from "./Component/admin/OverviewPage";
import AdminOrdersPage from "./Component/admin/OrdersPage";
import AdminDishesPage from "./Component/admin/DishesPage";
import AdminDishFormPage from "./Component/admin/DishFormPage";
import AdminInquiriesPage from "./Component/admin/InquiriesPage";
import AdminCategoriesPage from "./Component/admin/CategoriesPage";
import AdminCustomersPage from "./Component/admin/CustomersPage";
import AdminSettingsPage from "./Component/admin/SettingsPage";

import { createBrowserRouter, Outlet, RouterProvider, useLocation } from "react-router-dom";
import { Provider } from "react-redux";
import appStore from "./utils/Store";
import { AppDialogProvider } from "./Component/AppDialog";
import { getAuthToken, getStoredUser, fetchCurrentSessionUser, clearAuthSession } from "./utils/authClient";
import { MotionRoot } from "./Component/MotionPrimitives";
import { ToastProvider } from "./Component/ToastContext";
import CartAccountSync from "./Component/CartAccountSync";

const App = () => {
  const [user, setUser] = useState(() => getStoredUser());
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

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
          <CartAccountSync user={user} />
          <div className="flex min-h-screen flex-col bg-white text-slate-900">
            {!isAdminRoute && <Header />}
            <main className="flex-1">
              <Outlet />
            </main>
            {!isAdminRoute && <Footer />}
          </div>
        </ToastProvider>
      </UseContext.Provider>
    </Provider>
  );
};

const appRouter = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <RouteErrorPage />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/menu", element: <MenuPage /> },
      { path: "/restaurant/:id", element: <DishPage /> },
      { path: "/about", element: <AboutPage /> },
      { path: "/contact", element: <ContactPage /> },
      { path: "/terms", element: <TermsPage /> },
      { path: "/privacy", element: <PrivacyPage /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
      { path: "/wishlist", element: <WishlistPage /> },
      { path: "/cart", element: <CartPage /> },
      { path: "/checkout", element: <ProtectedRoute><CheckoutPage /></ProtectedRoute> },
      { path: "/orders", element: <ProtectedRoute><OrdersPage /></ProtectedRoute> },
      { path: "/order-confirmation/:id", element: <ProtectedRoute><OrderConfirmationPage /></ProtectedRoute> },
      { path: "/orders/:id", element: <ProtectedRoute><OrderDetailsPage /></ProtectedRoute> },
      {
        path: "/admin",
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminOverviewPage /> },
          { path: "orders", element: <AdminOrdersPage /> },
          { path: "foods", element: <AdminDishesPage /> },
          { path: "foods/new", element: <AdminDishFormPage /> },
          { path: "foods/edit/:id", element: <AdminDishFormPage /> },
          { path: "categories", element: <AdminCategoriesPage /> },
          { path: "customers", element: <AdminCustomersPage /> },
          { path: "settings", element: <AdminSettingsPage /> },
          { path: "inquiries", element: <AdminInquiriesPage /> }
        ]
      }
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
