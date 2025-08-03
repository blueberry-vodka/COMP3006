import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Navbar from "./navbar";
import ApiHelper from "../../ApiHelper";

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  Link: ({ to, children, ...props }) => (
    <a href={to} data-testid={`link-to-${to}`} {...props}>
      {children}
    </a>
  ),
}));

jest.mock("../../ApiHelper", () => ({
  token: null,
  userInfo: { username: "testuser", role: 0 },
  logout: jest.fn(),
}));

describe("Nabar Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders Navbar with login link", () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );
    expect(screen.getByTestId("link-to-/")).toHaveTextContent("Trave booking system");
    expect(screen.getByTestId("link-to-/login")).toHaveTextContent("Login");

    expect(screen.queryByText("Admin")).not.toBeInTheDocument();
    expect(screen.queryByText(/welcome:/i)).not.toBeInTheDocument();
  });

  test("renders Navbar with logged-in user and admin link", () => {
    ApiHelper.token = "fake-token";
    ApiHelper.userInfo = { username: "testuser", role: 0 };

    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    expect(screen.getByText("testuser")).toBeInTheDocument();
    expect(screen.getByText("welcome:")).toBeInTheDocument();
    expect(screen.getByText("Logout")).toBeInTheDocument();
    expect(screen.getByText("Trave booking system")).toBeInTheDocument();
    expect(screen.queryByText("Admin")).not.toBeInTheDocument();
    expect(screen.queryByText("Login")).not.toBeInTheDocument();
  });

  test("calls logout function when logout is clicked", () => {
    ApiHelper.token = "fake-token";
    ApiHelper.userInfo = { username: "testuser", role: 0 };

    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("Logout"));
    expect(ApiHelper.logout).toHaveBeenCalledTimes(1);
  });

  test("navigates to correct routes for links", () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    const homeLink = screen.getByText("Trave booking system");
    expect(homeLink.closest("a")).toHaveAttribute("href", "/");

    ApiHelper.token = "fake-token";
    ApiHelper.userInfo = { username: "adminuser", role: 1 };
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    const adminLink = screen.getByText("Admin");
    expect(adminLink.closest("a")).toHaveAttribute("href", "/admin");
  });
});
