import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes, Link } from "react-router-dom";
import appStore from "../../utils/Store";
import { clearCart } from "../../utils/cartSlice";
import { clearWishlist } from "../../utils/wishlistSlice";
import { MotionRoot } from "../MotionPrimitives";
import { ToastProvider } from "../ToastContext";
import UserContext from "../Usercontext";
import DishPage from "../DishPage";

const DISH_126 = {
  id: 126,
  name: "Smoky Honey BBQ Chicken Wings (6 Pcs)",
  category: "Street Food",
  cuisine: "American",
  dietary: "Non-Veg",
  isVeg: false,
  rating: 4.8,
  reviewCount: 370,
  caloriesPerServing: 490,
  deliveryTime: "25–35 mins",
  price: 240,
  halfPrice: 160,
  quarterPrice: 100,
  hasPortions: true,
  inStock: true,
  description:
    "Crispy fried jumbo chicken wings tossed in a sweet, smoky and tangy hickory wood barbecue sauce with wild blossom honey.",
  ingredients: [
    "Jumbo Chicken Wings",
    "Hickory BBQ Sauce",
    "Wild Blossom Honey",
    "Apple Cider Vinegar",
    "Smoked Paprika",
    "Celery Sticks & Ranch Dip",
  ],
};

const renderDishPage = (recipe = DISH_126, user = null) => {
  global.fetch = jest.fn((url) => {
    const u = String(url);
    if (u.includes("/reviews")) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ success: true, reviews: [] }),
      });
    }
    if (u.includes("/review-eligibility")) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            success: true,
            eligible: Boolean(user),
            reason: user ? "" : "not_logged_in",
          }),
      });
    }
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(recipe),
    });
  });

  return render(
    <MotionRoot>
      <Provider store={appStore}>
        <UserContext.Provider value={{ user, setUser: jest.fn() }}>
          <MemoryRouter initialEntries={[`/restaurant/${recipe.id}`]}>
            <ToastProvider>
              <Routes>
                <Route path="/restaurant/:id" element={<DishPage />} />
                <Route path="/menu" element={<div>Menu Page</div>} />
                <Route path="/login" element={<div>Login Page</div>} />
              </Routes>
            </ToastProvider>
          </MemoryRouter>
        </UserContext.Provider>
      </Provider>
    </MotionRoot>
  );
};

describe("DishPage (/restaurant/:id) Fixes & Motion Tests", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    window.scrollTo = jest.fn();
    appStore.dispatch(clearCart());
    appStore.dispatch(clearWishlist());
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test("renders rich highlights, nutrition/kitchen specs, category-aware CTA, and avoids dead guest review button", async () => {
    renderDishPage(DISH_126, null);

    expect(await screen.findByRole("heading", { name: DISH_126.name })).toBeInTheDocument();
    expect(screen.getByLabelText("Breadcrumb")).toBeInTheDocument();
    expect(screen.getByText("370 ratings")).toBeInTheDocument();
    expect(screen.getAllByText("490 kcal")).toHaveLength(2);

    expect(screen.getByText("Dish Highlights")).toBeInTheDocument();
    expect(screen.getByText("Nutrition & Kitchen Details")).toBeInTheDocument();

    // Context-aware banner instead of generic "Craving something healthy?" on chicken wings
    expect(screen.queryByText(/Craving something healthy\?/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Explore more Street Food & signature dishes/i)).toBeInTheDocument();

    // Logged-out users see Log In CTA, never the broken dead "Write the First Review" button
    await waitFor(() => expect(screen.getByRole("link", { name: /Log In to Review/i })).toBeInTheDocument());
    expect(screen.queryByRole("button", { name: /Write the First Review/i })).not.toBeInTheDocument();
  });

  test("switches portions, updates pricing & cart stepper, and parses multi-word string ingredients intact", async () => {
    const stringIngredientDish = {
      ...DISH_126,
      id: 127,
      ingredients: "Hickory BBQ Sauce, Basmati Rice, Fresh Mint",
    };

    renderDishPage(stringIngredientDish, null);

    expect(await screen.findByRole("heading", { name: DISH_126.name })).toBeInTheDocument();

    // Switch to Half Plate and add to Cart
    fireEvent.click(screen.getByRole("button", { name: /Half Plate/i }));
    expect(screen.getAllByText("₹160")).toHaveLength(2);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Add Half Plate to Cart/i }));
    });
    expect(screen.getByText("Added to Cart")).toBeInTheDocument();
    expect(screen.getByText(/1 Half Plate in cart/i)).toBeInTheDocument();

    // Switch to Ingredients tab and verify multi-word names are not split at capitals
    fireEvent.click(screen.getByRole("button", { name: "Ingredients" }));
    expect(await screen.findByText("Basmati Rice")).toBeInTheDocument();
    expect(screen.getByText("Fresh Mint")).toBeInTheDocument();
    expect(screen.getByText("3 items")).toBeInTheDocument();
  });

  test("enables 'Write the First Review' when eligible buyer visits", async () => {
    renderDishPage(DISH_126, { name: "Aarav", email: "aarav@example.com" });

    expect(await screen.findByRole("heading", { name: DISH_126.name })).toBeInTheDocument();
    const writeBtn = await screen.findByRole("button", { name: /Write the First Review/i });
    fireEvent.click(writeBtn);
    expect(await screen.findByText(/Write your review for Smoky Honey BBQ Chicken Wings/i)).toBeInTheDocument();
  });

  test("keeps fixed photo container across dishes and resets stale reviews when route id changes", async () => {
    const dish122 = { ...DISH_126, id: 122, name: "Chicken Shawarma Platter with Garlic Toum & Pita", reviewCount: 0 };
    const dish127 = { ...DISH_126, id: 127, name: "Crispy Loaded Cheese Fries", reviewCount: 320 };

    global.fetch = jest.fn((url) => {
      const u = String(url);
      if (u.includes("/recipes/122/reviews")) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              success: true,
              reviews: [{ _id: "r1", userName: "Zoya", rating: 5, comment: "Amazing shawarma!" }],
            }),
        });
      }
      if (u.includes("/recipes/127/reviews")) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ success: true, reviews: [] }),
        });
      }
      if (u.includes("/review-eligibility")) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ success: true, eligible: false, reason: "not_logged_in" }),
        });
      }
      if (u.includes("/recipes/127")) {
        return Promise.resolve({ ok: true, json: () => Promise.resolve(dish127) });
      }
      return Promise.resolve({ ok: true, json: () => Promise.resolve(dish122) });
    });

    render(
      <MotionRoot>
        <Provider store={appStore}>
          <UserContext.Provider value={{ user: null, setUser: jest.fn() }}>
            <MemoryRouter initialEntries={["/restaurant/122"]}>
              <ToastProvider>
                <Routes>
                  <Route
                    path="/restaurant/:id"
                    element={
                      <>
                        <Link to="/restaurant/127">Next Dish</Link>
                        <DishPage />
                      </>
                    }
                  />
                </Routes>
              </ToastProvider>
            </MemoryRouter>
          </UserContext.Provider>
        </Provider>
      </MotionRoot>
    );

    expect(await screen.findByText("Amazing shawarma!")).toBeInTheDocument();
    const imgFrame = screen.getByRole("img", { name: dish122.name }).parentElement;
    expect(imgFrame).toHaveClass("lg:h-[420px]");
    expect(imgFrame).not.toHaveClass("lg:flex-1");
    expect(imgFrame.parentElement.parentElement).toHaveClass("items-start");

    fireEvent.click(screen.getByRole("link", { name: "Next Dish" }));
    expect(await screen.findByRole("heading", { name: dish127.name })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText("Amazing shawarma!")).not.toBeInTheDocument());
    expect(screen.getByText("320 ratings")).toBeInTheDocument();
  });
});
