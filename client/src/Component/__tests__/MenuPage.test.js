import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import appStore from "../../utils/Store";
import { clearCart } from "../../utils/cartSlice";
import { clearWishlist } from "../../utils/wishlistSlice";
import { MotionRoot } from "../MotionPrimitives";
import { ToastProvider } from "../ToastContext";
import MenuPage, { clearMenuCache } from "../MenuPage";

const CATEGORY_THEMES = {
  Biryani: "bg-[#f4faee]",
  Pizza: "bg-[#fff3eb]",
  Burgers: "bg-[#fff8e7]",
  Chinese: "bg-[#fef2f2]",
  Indian: "bg-[#fef9c3]",
  Rolls: "bg-[#f0fdf4]",
  Momos: "bg-[#fdf2f8]",
  Desserts: "bg-[#faf5ff]",
  Beverages: "bg-[#eff6ff]",
  Snacks: "#fef3c7",
  Healthy: "bg-emerald-50",
};

const ALL_11_CATEGORIES = Object.entries(CATEGORY_THEMES).map(([name, bg]) => ({
  name,
  isActive: true,
  bg,
  img: "https://example.com/cat.jpg",
}));

const makeDishes = (count, offset = 0, labelPrefix = "Dish") =>
  Array.from({ length: count }, (_, idx) => ({
    id: offset + idx + 1,
    name: `${labelPrefix} ${offset + idx + 1}`,
    image: "https://example.com/dish.jpg",
    price: 150 + idx * 10,
    rating: 4.7,
    isVeg: idx % 2 === 0,
    description: "Prepared fresh with authentic spices.",
    inStock: true,
    hasPortions: false,
  }));

describe("MenuPage (128 Dishes, 11 Categories, Sorting & Pagination)", () => {
  beforeEach(() => {
    clearMenuCache();
    appStore.dispatch(clearCart());
    appStore.dispatch(clearWishlist());
  });

  test("renders all 11 categories + All chip, 12 dishes per page, and supports category filtering", async () => {
    global.fetch = jest.fn((url) => {
      if (url.includes("/categories")) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ categories: ALL_11_CATEGORIES }),
        });
      }
      if (url.includes("category=Biryani")) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              recipes: makeDishes(2, 500, "Hyderabadi Biryani"),
              pagination: { currentPage: 1, limit: 12, totalItems: 2, totalPages: 1 },
            }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            recipes: makeDishes(12, 0, "Menu Dish"),
            pagination: { currentPage: 1, limit: 12, totalItems: 128, totalPages: 11 },
          }),
      });
    });

    render(
      <MotionRoot>
        <Provider store={appStore}>
          <MemoryRouter initialEntries={["/menu"]}>
            <ToastProvider>
              <MenuPage />
            </ToastProvider>
          </MemoryRouter>
        </Provider>
      </MotionRoot>
    );

    expect(await screen.findByText("128 Dishes")).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Biryani" })).toBeInTheDocument();
    const allBtn = screen.getByRole("button", { name: "All" });
    expect(allBtn).toHaveAttribute("aria-pressed", "true");
    expect(allBtn).toHaveClass("bg-emerald-50/70");
    ALL_11_CATEGORIES.forEach((cat) => {
      const catBtn = screen.getByRole("button", { name: cat.name });
      expect(catBtn).toBeInTheDocument();
      expect(catBtn).not.toHaveClass("bg-gray-50/80");
      if (cat.bg.startsWith("#")) {
        expect(catBtn).toHaveStyle({ backgroundColor: cat.bg });
      } else {
        expect(catBtn).toHaveClass(cat.bg);
        const arbitraryMatch = cat.bg.match(/^bg-\[([^\]]+)\]$/);
        if (arbitraryMatch) {
          expect(catBtn).toHaveStyle({ backgroundColor: arbitraryMatch[1] });
        }
      }
    });
    expect(screen.getByText("Menu Dish 1")).toBeInTheDocument();
    expect(screen.getByText("Menu Dish 12")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Biryani" }));
    expect(await screen.findByText("Hyderabadi Biryani 501")).toBeInTheDocument();
    expect(screen.getByText("2 Dishes")).toBeInTheDocument();
    const activeBiryani = screen.getByRole("button", { name: "Biryani" });
    expect(activeBiryani).toHaveAttribute("aria-pressed", "true");
    expect(activeBiryani).toHaveClass("border-emerald-600", "ring-2", "ring-emerald-500/35", "bg-[#f4faee]");
    expect(activeBiryani).toHaveStyle({ backgroundColor: "#f4faee" });

    fireEvent.click(screen.getByRole("button", { name: "All" }));
    expect(await screen.findByText("Menu Dish 1")).toBeInTheDocument();
  });

  test("supports sorting dropdown and 12-per-page pagination transitions", async () => {
    global.fetch = jest.fn((url) => {
      if (url.includes("/categories")) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ categories: ALL_11_CATEGORIES }),
        });
      }
      if (url.includes("sort=price_asc")) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              recipes: makeDishes(12, 100, "Budget Dish"),
              pagination: { currentPage: 1, limit: 12, totalItems: 128, totalPages: 11 },
            }),
        });
      }
      if (url.includes("page=2")) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              recipes: makeDishes(12, 12, "PageTwo Dish"),
              pagination: { currentPage: 2, limit: 12, totalItems: 128, totalPages: 11 },
            }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            recipes: makeDishes(12, 0, "PageOne Dish"),
            pagination: { currentPage: 1, limit: 12, totalItems: 128, totalPages: 11 },
          }),
      });
    });

    render(
      <MotionRoot>
        <Provider store={appStore}>
          <MemoryRouter initialEntries={["/menu"]}>
            <ToastProvider>
              <MenuPage />
            </ToastProvider>
          </MemoryRouter>
        </Provider>
      </MotionRoot>
    );

    expect(await screen.findByText("PageOne Dish 1")).toBeInTheDocument();

    // Pagination page 2
    fireEvent.click(screen.getByRole("button", { name: "2" }));
    expect(await screen.findByText("PageTwo Dish 13")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "2" })).toHaveAttribute("aria-current", "page");

    // Sort dropdown open and select Price: Low to High
    fireEvent.click(screen.getByTitle("Sort dishes"));
    fireEvent.click(screen.getByRole("button", { name: /Price: Low to High/i }));
    expect(await screen.findByText("Budget Dish 101")).toBeInTheDocument();

    // Add to Cart toast from MenuPage
    const addButtons = screen.getAllByRole("button", { name: /Add to Cart/i });
    fireEvent.click(addButtons[0]);
    await waitFor(() => expect(screen.getByText("Added to Cart")).toBeInTheDocument());
    expect(appStore.getState().cart.item).toHaveLength(1);
  });

  test("supports Pure Veg / Non-Veg dietary filters and debounced instant search", async () => {
    global.fetch = jest.fn((url) => {
      if (url.includes("/categories")) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ categories: ALL_11_CATEGORIES }),
        });
      }
      if (url.includes("dietary=veg") && url.includes("search=paneer")) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              recipes: makeDishes(1, 900, "Pure Veg Paneer"),
              pagination: { currentPage: 1, limit: 12, totalItems: 1, totalPages: 1 },
            }),
        });
      }
      if (url.includes("dietary=veg")) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              recipes: makeDishes(4, 700, "Veg Dish"),
              pagination: { currentPage: 1, limit: 12, totalItems: 4, totalPages: 1 },
            }),
        });
      }
      if (url.includes("search=paneer")) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              recipes: makeDishes(2, 800, "Paneer Dish"),
              pagination: { currentPage: 1, limit: 12, totalItems: 2, totalPages: 1 },
            }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            recipes: makeDishes(12, 0, "All Dish"),
            pagination: { currentPage: 1, limit: 12, totalItems: 128, totalPages: 11 },
          }),
      });
    });

    render(
      <MotionRoot>
        <Provider store={appStore}>
          <MemoryRouter initialEntries={["/menu"]}>
            <ToastProvider>
              <MenuPage />
            </ToastProvider>
          </MemoryRouter>
        </Provider>
      </MotionRoot>
    );

    expect(await screen.findByText("All Dish 1")).toBeInTheDocument();

    const pureVegBtn = screen.getByRole("button", { name: "Pure Veg" });
    fireEvent.click(pureVegBtn);
    expect(await screen.findByText("Veg Dish 701")).toBeInTheDocument();
    expect(pureVegBtn).toHaveAttribute("aria-pressed", "true");

    const searchInput = screen.getByRole("searchbox", { name: "Search dishes" });
    fireEvent.change(searchInput, { target: { value: "paneer" } });
    expect(await screen.findByText("Pure Veg Paneer 901")).toBeInTheDocument();
    expect(screen.getByText("1 Dishes")).toBeInTheDocument();

    fireEvent.click(pureVegBtn);
    expect(await screen.findByText("Paneer Dish 801")).toBeInTheDocument();
    expect(pureVegBtn).toHaveAttribute("aria-pressed", "false");
  });
});
