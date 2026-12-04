import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import appStore from "../../utils/Store";
import { clearCart } from "../../utils/cartSlice";
import { clearWishlist } from "../../utils/wishlistSlice";
import { MotionRoot } from "../MotionPrimitives";
import { ToastProvider } from "../ToastContext";
import IntroPreloader from "../IntroPreloader";
import DishCard from "../DishCard";
import HomePage from "../HomePage";

describe("FoodNinja Motion & Preloader Experience", () => {
  beforeEach(() => {
    appStore.dispatch(clearCart());
    appStore.dispatch(clearWishlist());
  });

  test("IntroPreloader displays multi-cuisine dishes and supports skip action", () => {
    const onComplete = jest.fn();
    render(
      <MotionRoot>
        <IntroPreloader isVisible isAppReady onComplete={onComplete} />
      </MotionRoot>
    );

    expect(screen.getByRole("dialog", { name: /FoodNinja loading screen/i })).toBeInTheDocument();
    expect(screen.getByAltText("FoodNinja")).toBeInTheDocument();
    expect(screen.getByAltText("Biryani")).toBeInTheDocument();
    expect(screen.getByAltText("Pizza")).toBeInTheDocument();
    expect(screen.getByAltText("Burgers")).toBeInTheDocument();
    expect(screen.getByAltText("Chicken Wings")).toBeInTheDocument();
    expect(screen.queryByAltText(/Donut/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Skip/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  test("DishCard triggers cart and wishlist toast feedback while preserving state", () => {
    const sampleDish = {
      id: 101,
      name: "Hyderabadi Dum Biryani",
      image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=80",
      price: 260,
      rating: 4.8,
      isVeg: false,
      description: "Aromatic dum biryani layered with basmati rice.",
      inStock: true,
      hasPortions: false,
    };

    render(
      <MotionRoot>
        <Provider store={appStore}>
          <MemoryRouter>
            <ToastProvider>
              <DishCard data={sampleDish} />
            </ToastProvider>
          </MemoryRouter>
        </Provider>
      </MotionRoot>
    );

    fireEvent.click(screen.getByRole("button", { name: /Add to Cart/i }));
    expect(screen.getByText("Added to Cart")).toBeInTheDocument();
    expect(appStore.getState().cart.item).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: /Wishlist/i }));
    expect(screen.getByText("Saved to Favorites")).toBeInTheDocument();
    expect(appStore.getState().wishlist.item).toHaveLength(1);
  });

  test("HomePage renders existing hero, categories, and promotional sections safely in JSDOM", async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ recipes: [], categories: [] }),
      })
    );

    render(
      <MotionRoot>
        <Provider store={appStore}>
          <MemoryRouter>
            <ToastProvider>
              <HomePage />
            </ToastProvider>
          </MemoryRouter>
        </Provider>
      </MotionRoot>
    );

    expect(screen.getByText(/Good Food/i)).toBeInTheDocument();
    expect(screen.getByText(/Browse by Category/i)).toBeInTheDocument();
    expect(screen.getByText(/Popular Dishes/i)).toBeInTheDocument();
    expect(screen.getByText(/Better Food/i)).toBeInTheDocument();

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
  });

  test("Browse by Category renders 6 balanced white cards with dish counts and routes to filtered menu on click", async () => {
    const sampleCategories = [
      { _id: "1", name: "Biryani", img: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300", dishCount: 7 },
      { _id: "2", name: "Pizza", img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300", dishCount: 2 },
      { _id: "3", name: "Burgers", img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300", dishCount: 8 },
      { _id: "4", name: "Chinese", img: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=300", dishCount: 11 },
      { _id: "5", name: "Indian", img: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=300", dishCount: 54 },
      { _id: "6", name: "Rolls", img: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=300", dishCount: 6 },
    ];

    global.fetch = jest.fn((url) => {
      if (String(url).includes("/categories")) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ success: true, categories: sampleCategories }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ success: true, recipes: [] }),
      });
    });

    const MenuRouteSpy = () => {
      const loc = useLocation();
      return <div data-testid="menu-route-spy">{loc.pathname}{loc.search}</div>;
    };

    render(
      <MotionRoot>
        <Provider store={appStore}>
          <MemoryRouter initialEntries={["/"]}>
            <ToastProvider>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/menu" element={<MenuRouteSpy />} />
              </Routes>
            </ToastProvider>
          </MemoryRouter>
        </Provider>
      </MotionRoot>
    );

    expect(await screen.findByText("7 Dishes")).toBeInTheDocument();
    expect(screen.getByText("54 Dishes")).toBeInTheDocument();
    expect(screen.getByText("6 Dishes")).toBeInTheDocument();
    expect(screen.getAllByText("Explore")).toHaveLength(6);

    const biryaniBtn = screen.getByRole("button", { name: /Biryani/i });
    expect(biryaniBtn).toHaveClass("bg-white");
    fireEvent.click(biryaniBtn);
    expect(await screen.findByTestId("menu-route-spy")).toHaveTextContent("/menu?category=Biryani");
  });

  test("DishCard opens Quick-Customize modal for Choose Size and updates stepper + bottom summary", async () => {
    const multiPortionDish = {
      id: 126,
      name: "Smoky Honey BBQ Chicken Wings (6 Pcs)",
      category: "Street Food",
      image: "https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=800",
      price: 240,
      halfPrice: 160,
      quarterPrice: 100,
      rating: 4.8,
      isVeg: false,
      description: "Crispy fried jumbo chicken wings glazed with smoky honey BBQ sauce.",
      inStock: true,
      hasPortions: true,
    };

    render(
      <MotionRoot>
        <Provider store={appStore}>
          <MemoryRouter>
            <ToastProvider>
              <DishCard data={multiPortionDish} />
            </ToastProvider>
          </MemoryRouter>
        </Provider>
      </MotionRoot>
    );

    expect(screen.getByText("From ₹100")).toBeInTheDocument();
    const chooseBtn = screen.getByRole("button", { name: /Choose portion size/i });
    fireEvent.click(chooseBtn);

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText("Select Portions")).toBeInTheDocument();
    expect(screen.getByText("Quarter Plate")).toBeInTheDocument();
    expect(screen.getByText("Half Plate")).toBeInTheDocument();
    expect(screen.getByText("Full Plate")).toBeInTheDocument();

    // Add Quarter Plate (₹100) then Half Plate (₹160)
    const addBtns = screen.getAllByRole("button", { name: /Add/i });
    fireEvent.click(addBtns[0]);
    expect(await screen.findByRole("button", { name: /Add one more Quarter Plate/i })).toBeInTheDocument();
    expect(screen.getByText(/1 item selected/i)).toBeInTheDocument();
    expect(screen.getAllByText("₹100").length).toBeGreaterThanOrEqual(2);

    const remainingAddBtns = screen.getAllByRole("button", { name: /Add$/i });
    fireEvent.click(remainingAddBtns[0]);
    expect(screen.getByText(/2 items selected/i)).toBeInTheDocument();
    expect(screen.getByText("₹260")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /View Cart/i })).toHaveAttribute("href", "/cart");

    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByText("Customized")).toBeInTheDocument();
  });
});
