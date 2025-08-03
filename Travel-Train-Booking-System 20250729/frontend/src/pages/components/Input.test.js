import React, { useState } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Input from "./Input";

const TestWrapper = (props) => {
  const [value, setValue] = useState(props.value);
  return <Input {...props} value={value} onChange={(e) => setValue(e.target.value)} />;
};

describe("Input Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const props = {
    name: "",
    className: "",
    error: "",
    placeholder: "",
    value: "",
    onChange: jest.fn(),
  };

  test("renders Input with default props", () => {
    props.className = "test-class";
    props.name = "test-name";
    props.placeholder = "test-placeholder";
    props.value = "test-value";

    render(
      <MemoryRouter>
        <Input {...props} />
      </MemoryRouter>
    );
    expect(screen.getByText("test-name")).toBeInTheDocument();
    const input = screen.getByPlaceholderText("test-placeholder");
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveAttribute("maxlength", "30");
    expect(input).toHaveClass("w-full border border-gray-300 rounded-md p-2");
  });

  test("renders Input with error info", () => {
    props.error = "test error";
    props.name = "test-name";
    props.placeholder = "";

    render(
      <MemoryRouter>
        <Input {...props} />
      </MemoryRouter>
    );
    expect(screen.getByText("test error")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Please enter your test-name")).toBeInTheDocument();
    expect(screen.getByText("test error")).toHaveClass("pt-1 text-red-600 text-sm");
  });

  test("calls onChange when input value changes", () => {
    props.name = "test-name";
    props.error = "";
    props.placeholder = "";
    props.value = "";

    const { getByRole } = render(<TestWrapper {...props} />);
    const input = getByRole("textbox");

    fireEvent.change(input, { target: { value: "new value" } });

    expect(input.value).toBe("new value");
  });
});
