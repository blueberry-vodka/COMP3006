import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import RegisterPage from "./register";
import ApiHelper from "../ApiHelper";
import { MemoryRouter } from "react-router-dom";

jest.mock("../ApiHelper");
jest.mock("react-router", () => ({
  ...jest.requireActual("react-router"),
  Link: ({ to, children }) => <a href={to}>{children}</a>,
}));

describe("RegisterPage", () => {
  beforeEach(() => {
    ApiHelper.post.mockReset();
    ApiHelper.CE = { alert: jest.fn() };
    ApiHelper.toPage = jest.fn();
  });

  test("renders all form fields", () => {
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    );

    expect(screen.getByPlaceholderText(/Please enter your Username/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Please enter your password/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Please enter your confirm password/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Please enter your email/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Please enter your address/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Please enter your phone/i)).toBeInTheDocument();

    expect(screen.getByRole("button", { name: /Register/i })).toBeInTheDocument();
    expect(screen.getByText(/login/i)).toBeInTheDocument();
  });

  test("shows validation errors when fields are empty", async () => {
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: /Register/i }));

    expect(await screen.findByText(/Please enter username/i)).toBeInTheDocument();
    expect(await screen.findByText(/Please enter password/i)).toBeInTheDocument();
    expect(await screen.findByText(/Please enter confirm password/i)).toBeInTheDocument();
    expect(await screen.findByText(/Please enter email/i)).toBeInTheDocument();
  });

  test("shows error when passwords do not match", async () => {
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText(/Please enter your password/i), { target: { value: "password1" } });
    fireEvent.change(screen.getByPlaceholderText(/Please enter your confirm password/i), { target: { value: "password2" } });
    fireEvent.click(screen.getByRole("button", { name: /Register/i }));

    expect(await screen.findByText(/The two password inputs are inconsistent/i)).toBeInTheDocument();
  });

  test("shows error for invalid email format", async () => {
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    );

    const email = screen.getByPlaceholderText(/Please enter your Email/i);

    fireEvent.change(email, { target: { value: "invalid-email" } });
    fireEvent.click(screen.getByRole("button", { name: /Register/i }));

    expect(await screen.findByText(/Please enter valid email/i)).toBeInTheDocument();
  });

  test("submits form when validation passes", async () => {
    ApiHelper.post.mockResolvedValueOnce({});

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    );
 
    fireEvent.change(screen.getByPlaceholderText(/Please enter your Username/i), { target: { value: "testuser" } });
    fireEvent.change(screen.getByPlaceholderText(/Please enter your Password/i), { target: { value: "password" } });
    fireEvent.change(screen.getByPlaceholderText(/Please enter your Confirm Password/i), { target: { value: "password" } });
    fireEvent.change(screen.getByPlaceholderText(/Please enter your Email/i), { target: { value: "test@example.com" } });
    fireEvent.change(screen.getByPlaceholderText(/Please enter your Address/i), { target: { value: "123 Street" } });
    fireEvent.change(screen.getByPlaceholderText(/Please enter your Phone/i), { target: { value: "1234567890" } });

    fireEvent.click(screen.getByRole("button", { name: /Register/i }));
 
    await Promise.resolve();

    expect(ApiHelper.post).toHaveBeenCalledWith("/api/user/register", {
      username: "testuser",
      password: "password",
      confirmPwd: "password",
      address: "123 Street",
      phone: "1234567890",
      email: "test@example.com",
    });
    expect(ApiHelper.CE.alert).toHaveBeenCalledWith("Register successfully");
    expect(ApiHelper.toPage).toHaveBeenCalledWith("/login");
  });

  test("shows error message when registration fails", async () => {
    const errorMessage = "Registration failed";
    ApiHelper.post.mockRejectedValueOnce(new Error(errorMessage));

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText(/Please enter your Username/i), { target: { value: "testuser" } });
    fireEvent.change(screen.getByPlaceholderText(/Please enter your Password/i), { target: { value: "password" } });
    fireEvent.change(screen.getByPlaceholderText(/Please enter your Confirm Password/i), { target: { value: "password" } });
    fireEvent.change(screen.getByPlaceholderText(/Please enter your Email/i), { target: { value: "test@example.com" } });

    fireEvent.click(screen.getByRole("button", { name: /Register/i }));

    expect(await screen.findByText(errorMessage)).toBeInTheDocument();
  });
});
