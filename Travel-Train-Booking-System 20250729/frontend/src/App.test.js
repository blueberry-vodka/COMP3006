import React from "react";
import { render, screen, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";
import ApiHelper from "./ApiHelper";

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  Link: ({ to, children, ...props }) => (
    <a href={to} data-testid={`link-to-${to}`} {...props}>
      {children}
    </a>
  ),
  useNavigate: jest.fn(),
  Outlet: () => <div data-testid="outlet">Outlet</div>,
}));

jest.mock("./ApiHelper", () => ({
  CE: {
    on: jest.fn(),
  },
  navigate: null,
  token: null,
  userInfo: { username: "testuser", role: 0 },
  logout: jest.fn(),
}));

describe("App Component", () => {
  let mockNavigate;

  beforeEach(() => {
    jest.useFakeTimers();
    mockNavigate = jest.fn();
    require("react-router-dom").useNavigate.mockReturnValue(mockNavigate);
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test("renders Navbar and Outlet components", () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByTestId("link-to-/")).toHaveTextContent("Trave booking system");
    expect(screen.getByTestId("link-to-/login")).toHaveTextContent("Login");
  });

  test("sets ApiHelper.navigate to useNavigate", () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );

    expect(ApiHelper.navigate).toBe(mockNavigate);
  });

  test("displays message when ApiHelper.CE emits message event", () => {
    const mockOn = ApiHelper.CE.on;
    let messageCallback;

    mockOn.mockImplementation((event, callback) => {
      if (event === "message") {
        messageCallback = callback;
      }
    });

    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );

    act(() => {
      messageCallback({ message: "Test message" });
    });

    expect(screen.getByText("Test message")).toBeInTheDocument();
    expect(screen.getByText("Test message")).toHaveClass("message-info");
  });

  test("hides message after 2.5 seconds", () => {
    const mockOn = ApiHelper.CE.on;
    let messageCallback;

    mockOn.mockImplementation((event, callback) => {
      if (event === "message") {
        messageCallback = callback;
      }
    });

    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );

    act(() => {
      messageCallback({ message: "Test message" });
    });

    expect(screen.getByText("Test message")).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(2500);
    });

    expect(screen.queryByText("Test message")).not.toBeInTheDocument();
  });

  test("clears previous timeout when new message is received", () => {
    const mockOn = ApiHelper.CE.on;
    let messageCallback;

    mockOn.mockImplementation((event, callback) => {
      if (event === "message") {
        messageCallback = callback;
      }
    });

    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );

    act(() => {
      messageCallback({ message: "First message" });
    });

    expect(screen.getByText("First message")).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(1000);
    });

    act(() => {
      messageCallback({ message: "Second message" });
    });

    expect(screen.getByText("Second message")).toBeInTheDocument();
    expect(screen.queryByText("First message")).not.toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(2500);
    });

    expect(screen.queryByText("Second message")).not.toBeInTheDocument();
  });
});
