import React from "react";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import LoginPage from "./login";
import ApiHelper from "../ApiHelper";
import { MemoryRouter } from "react-router-dom";

jest.mock("../ApiHelper");

describe("LoginPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("render login from", () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    expect(screen.getByText(/username/i)).toBeInTheDocument();
    expect(screen.getByText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /cancel/i })).toBeInTheDocument();
    expect(screen.getByText(/register/i)).toBeInTheDocument();
  });

  test("Form validation - empty fields", async () => {
    let component;
    await act(async () => {
      component = render(
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      );
    });

    const username = screen.getByPlaceholderText(/Please enter your Username/i);
    const pwd = screen.getByPlaceholderText(/Please enter your password/i);

    fireEvent.change(username, { target: { value: "" } });
    fireEvent.change(pwd, { target: { value: "" } });

    const loginButton = screen.getByRole("button", { name: /login/i });

    fireEvent.click(loginButton);

    const errorDivs = component.container.querySelectorAll('[data-testid$="-error"]');
    expect(errorDivs[0].textContent).toBe("Please enter username");
    expect(errorDivs[1].textContent).toBe("Please enter password");
  });

  test("login successful", async () => {
    ApiHelper.post.mockResolvedValueOnce({ token: "mock-token", username: "testuser" });

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText(/Please enter your Username/i), { target: { value: "testuser" } });
    fireEvent.change(screen.getByPlaceholderText(/Please enter your password/i), { target: { value: "password" } });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    expect(ApiHelper.post).toHaveBeenCalledWith("/api/user/login", {
      username: "testuser",
      password: "password",
    });
 
    await screen.findByRole("button", { name: /login/i });  
    expect(ApiHelper.token).toBe("mock-token");
    expect(ApiHelper.userInfo).toEqual({ token: "mock-token", username: "testuser" });
    expect(ApiHelper.toPage).toHaveBeenCalledWith("/");
  });

  test("login failed, error message is displayed", async () => {
    const errorMessage = "Invalid credentials";
    ApiHelper.post.mockRejectedValueOnce(new Error(errorMessage));

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText(/Please enter your Username/i), { target: { value: "testuser" } });
    fireEvent.change(screen.getByPlaceholderText(/Please enter your Password/i), { target: { value: "wrongpass" } });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    expect(await screen.findByText(errorMessage)).toBeInTheDocument();
  });

  test("click cancel button, navigate to home page", () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));
    expect(ApiHelper.toPage).toHaveBeenCalledWith("/");
  });

  test("click register link, navigate to register page", () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    const registerLink = screen.getByText(/register/i);
    expect(registerLink).toHaveAttribute("href", "/register");
  });
});
