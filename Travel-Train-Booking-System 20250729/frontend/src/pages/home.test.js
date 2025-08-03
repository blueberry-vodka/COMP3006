import React from "react";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import HomePage from "./home";
import ApiHelper from "../ApiHelper";

jest.mock("../ApiHelper");
jest.mock("react-router", () => ({
  Link: ({ to, children, ...props }) => (
    <a href={to} role="link" data-testid={`link-to-${to}`} {...props}>
      {children}
    </a>
  ),
}));

describe("HomePage Component", () => {
  const mockLines = [
    { id: 1, name: "Line 1", from: "Station A", to: "Station B", price: 10, limit: 100 },
    { id: 2, name: "Line 2", from: "Station C", to: "Station D", price: 15, limit: 150 },
  ];

  const mockStations = [
    { id: 1, name: "Station A" },
    { id: 2, name: "Station B" },
  ];

  const mockBookings = [{ id: 1, line: { name: "Line 1" }, from: { name: "Station A" }, to: { name: "Station B" } }];

  beforeEach(() => {
    jest.clearAllMocks();

    ApiHelper.get.mockImplementation(async (url) => {
      if (url === "/api/line") return mockLines;
      if (url.includes("/api/station/")) return mockStations;
      if (url === "/api/booking/line") return mockBookings;
      return [];
    });

    ApiHelper.post.mockResolvedValue({});
    ApiHelper.delete.mockResolvedValue({});

    ApiHelper.CE = {
      on: jest.fn(),
      alert: jest.fn(),
    };
    ApiHelper.userInfo = {};
  });

  test("renders without crashing", async () => {
    await act(async () => {
      render(<HomePage />);
    });
    await waitFor(() => {
      expect(screen.getByText(/Line 1/i)).toBeInTheDocument();
    });
  });

  test("displays line cards correctly", async () => {
    render(<HomePage />);

    await waitFor(() => {
      expect(screen.getByText("Line 1")).toBeInTheDocument();
      expect(screen.getByText("From : Station A")).toBeInTheDocument();
      expect(screen.getByText("To : Station A")).toBeInTheDocument();
      expect(screen.getByText("Price: $10")).toBeInTheDocument();
      expect(screen.getByText("Limit: 100")).toBeInTheDocument();
    });
  });

  test("shows login link when not logged in", async () => {
    render(<HomePage />);

    await waitFor(() => {
      const loginLinks = screen.getAllByText("Login");
      expect(loginLinks.length).toBeGreaterThan(0);
    });
  });

  test("shows booking option when logged in as non-admin", async () => {
    ApiHelper.token = "mock-token";
    ApiHelper.userInfo = { role: 2 };

    await act(async () => {
      render(<HomePage />);
    });

    await waitFor(() => {
      const bookingLinks = screen.getAllByText("Booking");
      expect(bookingLinks.length).toBeGreaterThan(0);
    });
  });

  test("does not show booking option for admin users", async () => {
    ApiHelper.token = "mock-token";
    ApiHelper.userInfo = { role: 1 };

    render(<HomePage />);

    await waitFor(() => {
      const bookingLinks = screen.queryAllByText("Booking");
      expect(bookingLinks.length).toBe(0);
    });
  });

  test("handles click booking", async () => {
    ApiHelper.token = "mock-token";
    ApiHelper.userInfo = { role: 2 };

    await act(async () => {
      render(<HomePage />);
    });

    await waitFor(() => {
      const lineCard = screen.getAllByText("Booking"); //.closest('.card');
      fireEvent.click(lineCard[0]);
    });
  });

  test("shows error when trying to book without selecting stations", async () => {
    ApiHelper.token = "mock-token";
    ApiHelper.userInfo = { role: 0 };

    render(<HomePage />);

    await waitFor(() => {
      const saveButton = screen.getByText("Save");
      fireEvent.click(saveButton);

      expect(ApiHelper.CE.alert).toHaveBeenCalledWith("Please select from station");
    });
  });

  test("displays booking list for logged in users", async () => {
    ApiHelper.token = "mock-token";
    ApiHelper.userInfo = { role: 0 };

    render(<HomePage />);

    await waitFor(() => {
      expect(screen.getAllByText("Line 1")[1]).toBeInTheDocument();
      expect(screen.getAllByText("Station A")[1]).toBeInTheDocument();
      expect(screen.getAllByText("Station B")[1]).toBeInTheDocument();
      expect(screen.getByText("Delete")).toBeInTheDocument();
    });
  });

  test("handles booking deletion", async () => {
    ApiHelper.token = "mock-token";
    ApiHelper.userInfo = { role: 0 };

    window.confirm = jest.fn(() => true);

    render(<HomePage />);

    await waitFor(() => {
      const deleteButton = screen.getByText("Delete");
      fireEvent.click(deleteButton);

      expect(window.confirm).toHaveBeenCalledWith("Are you sure delete this booking?");
      expect(ApiHelper.delete).toHaveBeenCalledWith("/api/booking/1");
    });
  });

  test("shows chat icon for logged in users", async () => {
    ApiHelper.token = "mock-token";
    ApiHelper.userInfo = { role: 0 };

    render(<HomePage />);

    await waitFor(() => {
      const chatIcons = screen.getAllByRole("link");
      expect(chatIcons.length).toBe(mockLines.length);
      expect(chatIcons[0]).toHaveAttribute("href", "/chat?name=Line 1&id=1");
    });
  });
  /*
   */
});
