import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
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
});
