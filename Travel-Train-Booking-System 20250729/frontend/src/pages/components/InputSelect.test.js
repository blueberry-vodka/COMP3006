import React from "react";
import { render, fireEvent } from "@testing-library/react";
import InputSelect from "./InputSelect";

describe("InputSelect Component", () => {
  const mockList = [
    { id: "1", name: "Option 1" },
    { id: "2", name: "Option 2" },
    { value: "3", label: "Option 3" },
  ];

  test("should render with default props", () => {
    const { getByText, getByRole } = render(<InputSelect name="test-select" list={mockList} />);

    expect(getByText("test-select")).toBeInTheDocument();
    expect(getByRole("combobox")).toHaveValue("");
    expect(getByRole("option", { name: "Please select" })).toBeInTheDocument();
  });

  test("should display the correct placeholder", () => {
    const { getByRole } = render(<InputSelect name="test-select" placeholder="Custom placeholder" list={mockList} />);

    expect(getByRole("combobox")).toHaveAttribute("placeholder", "Custom placeholder");
  });

  test("should render all options correctly", () => {
    const { getAllByRole } = render(<InputSelect name="test-select" list={mockList} />);

    const options = getAllByRole("option");
    expect(options).toHaveLength(mockList.length + 1);
    expect(options[1]).toHaveValue("1");
    expect(options[1]).toHaveTextContent("Option 1");
    expect(options[3]).toHaveValue("3");
    expect(options[3]).toHaveTextContent("Option 3");
  });

  test("should call onChange with selected value", () => {
    const mockOnChange = jest.fn();
    const { getByRole } = render(<InputSelect name="test-select" list={mockList} onChange={mockOnChange} />);

    fireEvent.change(getByRole("combobox"), { target: { value: "2" } });
    expect(mockOnChange).toHaveBeenCalledWith("2");
  });

  test("should display error message when provided", () => {
    const { getByText } = render(<InputSelect name="test-select" list={mockList} error="This is an error" />);

    expect(getByText("This is an error")).toBeInTheDocument();
    expect(getByText("This is an error")).toHaveClass("text-red-600");
  });

  test("should apply custom className", () => {
    const { container } = render(<InputSelect name="test-select" list={mockList} className="custom-class" />);

    expect(container.firstChild).toHaveClass("custom-class");
  });

  test("should maintain the controlled component behavior", () => {
    const { getByRole, rerender } = render(<InputSelect name="test-select" list={mockList} value="1" />);

    expect(getByRole("combobox")).toHaveValue("1");

    rerender(<InputSelect name="test-select" list={mockList} value="2" />);
    expect(getByRole("combobox")).toHaveValue("2");
  });
});
