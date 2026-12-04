import { fireEvent, render, screen } from "@testing-library/react";
import Header from "../Header";
import Footer from "../Footer";
import store from "../../utils/Store";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import "@testing-library/jest-dom";
import { normalizeBrandName } from "../../utils/brand";

test("Header component test", () => {
  render(
    <BrowserRouter>
      <Provider store={store}>
        <Header />
      </Provider>
    </BrowserRouter>
  );

  const signInBtn = screen.getByText(/Sign In|Login/i);
  expect(signInBtn).toBeInTheDocument();
});

test("Cart link test", () => {
  render(
    <BrowserRouter>
      <Provider store={store}>
        <Header />
      </Provider>
    </BrowserRouter>
  );

  const cartLink = screen.getByText(/Cart/i);
  expect(cartLink).toBeInTheDocument();
});

test("Header toggles sticky scroll shadow state on vertical scroll", () => {
  Object.defineProperty(window, "scrollY", { value: 0, writable: true, configurable: true });
  const { container } = render(
    <BrowserRouter>
      <Provider store={store}>
        <Header />
      </Provider>
    </BrowserRouter>
  );

  const header = container.querySelector("header");
  expect(header).toHaveAttribute("data-scrolled", "false");

  window.scrollY = 48;
  fireEvent.scroll(window);
  expect(header).toHaveAttribute("data-scrolled", "true");

  window.scrollY = 0;
  fireEvent.scroll(window);
  expect(header).toHaveAttribute("data-scrolled", "false");
});

test("Normalizes default Food Ninja store setting to consistent FoodNinja branding in Header and Footer", () => {
  expect(normalizeBrandName("Food Ninja")).toBe("FoodNinja");
  expect(normalizeBrandName("Custom Bistro")).toBe("Custom Bistro");

  render(
    <BrowserRouter>
      <Provider store={store}>
        <Footer />
      </Provider>
    </BrowserRouter>
  );

  expect(screen.getByText(/FoodNinja\. All rights reserved\./i)).toBeInTheDocument();
});
