import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import CartPage from "../CartPage";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import appStore from "../../utils/Store";
import { addCart, clearCart } from "../../utils/cartSlice";

describe("Cart Component Tests", () => {
  beforeEach(() => {
    appStore.dispatch(clearCart());
  });

  test("renders empty cart state when no items exist", () => {
    render(
      <Provider store={appStore}>
        <MemoryRouter>
          <CartPage />
        </MemoryRouter>
      </Provider>
    );

    const emptyMsg = screen.getByText(/Your Cart is Empty/i);
    expect(emptyMsg).toBeInTheDocument();
  });

  test("renders added dish in cart when item is in Redux store", () => {
    appStore.dispatch(
      addCart({
        id: 1,
        name: "Classic Margherita Pizza",
        price: 299,
        quantity: 1,
        image: "https://example.com/pizza.jpg"
      })
    );

    render(
      <Provider store={appStore}>
        <MemoryRouter>
          <CartPage />
        </MemoryRouter>
      </Provider>
    );

    const dishName = screen.getByText(/Classic Margherita Pizza/i);
    expect(dishName).toBeInTheDocument();
    expect(screen.getAllByText(/1 Dish · 1 Item/i).length).toBeGreaterThan(0);
    expect(screen.getByText("Total Dishes")).toBeInTheDocument();
    expect(screen.getByText("Total Items")).toBeInTheDocument();
    expect(screen.getByText("Items Subtotal")).toBeInTheDocument();
  });

  test("shows unique dishes separately from total item quantities", () => {
    appStore.dispatch(addCart({ id: 1, name: "Pizza", price: 200, image: "https://example.com/1.jpg" }));
    appStore.dispatch(addCart({ id: 1, name: "Pizza", price: 200, image: "https://example.com/1.jpg" }));
    appStore.dispatch(addCart({ id: 2, name: "Fries", price: 160, image: "https://example.com/2.jpg" }));

    render(
      <Provider store={appStore}>
        <MemoryRouter>
          <CartPage />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText("2 Dishes")).toBeInTheDocument();
    expect(screen.getAllByText("2 Dishes · 3 Items").length).toBeGreaterThan(0);
  });
});
