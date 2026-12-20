import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import { MotionRoot } from "../MotionPrimitives";
import { ToastProvider } from "../ToastContext";
import ContactPage from "../ContactPage";

jest.mock("../../utils/settingsClient", () => ({
  fetchStoreSettings: jest.fn(() =>
    Promise.resolve({
      restaurantName: "Food Ninja",
      fssaiNumber: "10020011000123",
      gstinNumber: "07AAAAF1234A1Z5",
      storeAddress: "Shop 12, Food Street, Sector 62, Delhi NCR",
      storePhone: "+91 98765 43210",
      storeEmail: "support@foodninja.com",
      operatingHoursText: "6:00 AM – 8:00 PM",
    })
  ),
}));

const renderContact = () =>
  render(
    <MotionRoot>
      <MemoryRouter initialEntries={["/contact"]}>
        <ToastProvider>
          <ContactPage />
        </ToastProvider>
      </MemoryRouter>
    </MotionRoot>
  );

describe("Contact / Help Center Component Tests", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    sessionStorage.clear();
    window.scrollTo = jest.fn();
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: jest.fn(() => Promise.resolve()) },
      configurable: true,
    });
    global.fetch = jest.fn((url) => {
      if (String(url).includes("api.github.com")) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              name: "Mohd Zaid",
              avatar_url: "https://github.com/zaid154.png",
              html_url: "https://github.com/zaid154",
            }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      });
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test("renders generic placeholders, consistent FoodNinja branding, and unified support email", async () => {
    renderContact();

    expect(screen.getByPlaceholderText("Enter your full name")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("you@example.com")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("+91 98XXX XXXXX")).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Write your message here/i)).toBeInTheDocument();
    expect(screen.queryByPlaceholderText(/Mohd Zaid/i)).not.toBeInTheDocument();

    expect(screen.getByText(/FoodNinja Customer Care/i)).toBeInTheDocument();
    expect(screen.getByText("FoodNinja Restaurant & Kitchen")).toBeInTheDocument();

    // Open FAQ #2 and #5 to confirm unified support@foodninja.com email instead of gmail
    fireEvent.click(screen.getByRole("button", { name: /missing, incorrect, or damaged/i }));
    expect(await screen.findByText(/email support@foodninja\.com/i)).toBeInTheDocument();
    expect(screen.queryByText(/foodninja@gmail\.com/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Statutory Grievance Redressal Officer/i }));
    expect(await screen.findByText(/Grievance Officer at support@foodninja\.com/i)).toBeInTheDocument();

    await waitFor(() => expect(global.fetch).toHaveBeenCalledWith("https://api.github.com/users/zaid154"));
  });

  test("validates form fields inline and submits ticket cleanly with confirmation", async () => {
    renderContact();

    const submitBtn = screen.getByRole("button", { name: /Send Message/i });
    fireEvent.click(submitBtn);

    expect(await screen.findByText("Please enter your full name.")).toBeInTheDocument();
    expect(screen.getByText("Email address is required.")).toBeInTheDocument();
    expect(screen.getByText("Please describe your issue or question.")).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText("Enter your full name"), {
      target: { value: "Aarav Sharma" },
    });
    const emailInput = screen.getByPlaceholderText("you@example.com");
    fireEvent.change(emailInput, { target: { value: "bad-email" } });
    fireEvent.blur(emailInput);
    expect(screen.getByText("Please enter a valid email address.")).toBeInTheDocument();

    fireEvent.change(emailInput, { target: { value: "aarav@example.com" } });
    fireEvent.change(screen.getByPlaceholderText(/Write your message here/i), {
      target: { value: "Checking delivery arrival status for my order." },
    });

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Send Message/i }));
    });

    expect(await screen.findByText("Support Ticket Logged!")).toBeInTheDocument();
    expect(screen.getByText("Ticket Submitted")).toBeInTheDocument();
  });

  test("supports click-to-copy with toast feedback for helpline phone and support email", async () => {
    renderContact();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Copy phone number/i }));
    });
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("+91 98765 43210");
    expect(screen.getByText("Helpline Number Copied")).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Copy support email/i }));
    });
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("support@foodninja.com");
    expect(screen.getByText("Support Email Copied")).toBeInTheDocument();

    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
  });
});
