import { act, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import { MotionRoot } from "../MotionPrimitives";
import AboutPage from "../AboutPage";

jest.mock("../../utils/settingsClient", () => ({
  fetchStoreSettings: jest.fn(() =>
    Promise.resolve({
      restaurantName: "Food Ninja",
      fssaiNumber: "10020011000123",
      gstinNumber: "07AAAAF1234A1Z5",
      storePhone: "+91 98765 43210",
      storeEmail: "support@foodninja.com",
      storeAddress: "Shop 12, Food Street, Sector 62, Delhi NCR",
      operatingHoursText: "6:00 AM – 8:00 PM",
    })
  ),
}));

describe("AboutPage Live Effects & Content Preservation", () => {
  const originalIO = global.IntersectionObserver;
  const originalRAF = window.requestAnimationFrame;
  const originalCancelRAF = window.cancelAnimationFrame;

  beforeEach(() => {
    sessionStorage.clear();
    window.scrollTo = jest.fn();
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            name: "Mohd Zaid",
            avatar_url: "https://avatars.githubusercontent.com/u/123456?v=4",
            html_url: "https://github.com/zaid154",
          }),
      })
    );
  });

  afterEach(() => {
    global.IntersectionObserver = originalIO;
    window.requestAnimationFrame = originalRAF;
    window.cancelAnimationFrame = originalCancelRAF;
  });

  test("preserves exact statistics, Kitchen Philosophy cards, Food Safety, and Founder sections", async () => {
    delete global.IntersectionObserver;

    render(
      <MotionRoot>
        <MemoryRouter initialEntries={["/about"]}>
          <AboutPage />
        </MemoryRouter>
      </MotionRoot>
    );

    expect(screen.getByText(/Crafted on Order, Delivered Fast\./i)).toBeInTheDocument();
    expect(screen.getByText("120+")).toBeInTheDocument();
    expect(screen.getByText("100%")).toBeInTheDocument();
    expect(screen.getByText("25–30m")).toBeInTheDocument();
    expect(screen.getByText("Delhi NCR")).toBeInTheDocument();

    expect(screen.getByRole("link", { name: /Browse Our Menu/i })).toHaveAttribute("href", "/menu");
    expect(screen.getByRole("link", { name: /Contact Kitchen Desk/i })).toHaveAttribute("href", "/contact");

    ["01", "02", "03", "04"].forEach((badge) => {
      expect(screen.getByText(badge)).toBeInTheDocument();
    });
    expect(screen.getByText("Fresh Farm Sourcing")).toBeInTheDocument();
    expect(screen.getByText("Direct Express Delivery")).toBeInTheDocument();

    expect(screen.getByText("Food Safety, Hygiene & Statutory Verification")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /View GitHub Profile/i })).toHaveAttribute(
      "href",
      "https://github.com/zaid154"
    );

    await waitFor(() => expect(global.fetch).toHaveBeenCalledWith("https://api.github.com/users/zaid154"));
  });

  test("animates statistics once via IntersectionObserver when entering viewport", async () => {
    let observerCallback;
    const disconnectSpy = jest.fn();
    const observeSpy = jest.fn();

    global.IntersectionObserver = jest.fn((cb) => {
      observerCallback = cb;
      return {
        observe: observeSpy,
        disconnect: disconnectSpy,
        unobserve: jest.fn(),
      };
    });

    let rafQueue = [];
    window.requestAnimationFrame = (cb) => {
      rafQueue.push(cb);
      return rafQueue.length;
    };
    window.cancelAnimationFrame = jest.fn();

    render(
      <MotionRoot>
        <MemoryRouter initialEntries={["/about"]}>
          <AboutPage />
        </MemoryRouter>
      </MotionRoot>
    );

    // Before intersection triggers, numeric stats start at 0 while text stat remains unchanged.
    expect(screen.getByText("0+")).toBeInTheDocument();
    expect(screen.getByText("0%")).toBeInTheDocument();
    expect(screen.getByText("0–0m")).toBeInTheDocument();
    expect(screen.getByText("Delhi NCR")).toBeInTheDocument();

    // Simulate all registered observers entering viewport cleanly.
    const callbacks = global.IntersectionObserver.mock.calls.map(([cb]) => cb);
    await act(async () => {
      callbacks.forEach((cb) => cb([{ isIntersecting: true }]));
    });

    // Each numeric observer disconnects immediately so count-up runs only once.
    expect(disconnectSpy).toHaveBeenCalledTimes(3);

    // Advance animation frames past 900ms duration.
    const futureTime = (typeof performance !== "undefined" ? performance.now() : Date.now()) + 1200;
    await act(async () => {
      const pending = [...rafQueue];
      rafQueue = [];
      pending.forEach((cb) => cb(futureTime));
    });

    expect(screen.getByText("120+")).toBeInTheDocument();
    expect(screen.getByText("100%")).toBeInTheDocument();
    expect(screen.getByText("25–30m")).toBeInTheDocument();
    expect(screen.getByText("Delhi NCR")).toBeInTheDocument();

    expect(typeof observerCallback).toBe("function");
    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
  });
});
