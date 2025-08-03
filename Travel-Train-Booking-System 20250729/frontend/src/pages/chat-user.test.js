import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Chat from "./Chat";
import * as ApiHelper from "../ApiHelper";

jest.mock("../ApiHelper", () => ({
  getQuery: jest.fn(),
  userInfo: {},
  chat: {
    send: jest.fn().mockResolvedValue(true),
    onMessage: null,
  },
}));

describe("Chat Component", () => {
  const mockUserInfo = { id: 1, username: "testuser", role: 0 };
  const mockAdminInfo = { id: 2, username: "admin", role: 1 };
  const mockLineInfo = { id: 1, name: "Test Line", from: "Start", to: "End" };
  const mockUsers = [
    { id: 1, username: "user1" },
    { id: 2, username: "user2" },
  ];
  const mockLineList = [
    { id: 1, name: "Line 1", from: "A", to: "B" },
    { id: 2, name: "Line 2", from: "C", to: "D" },
  ];
  const mockMessages = [
    { id: 1, message: "Hello", user_id: 1, user_info: { username: "user1" } },
    { id: 2, message: "Hi", user_id: 2, user_info: { username: "admin" } },
  ];

  beforeEach(() => {
    ApiHelper.getQuery.mockReturnValue({ id: "1" });
    ApiHelper.chat.send.mockImplementation(({ cmd }) => {
      setTimeout(() => {
        if (ApiHelper.chat.onMessage) {
          switch (cmd) {
            case "getLineInfo":
              ApiHelper.chat.onMessage({ cmd, data: mockLineInfo });
              break;
            case "getUserList":
              ApiHelper.chat.onMessage({ cmd, data: mockUsers });
              break;
            case "getLineList":
              ApiHelper.chat.onMessage({ cmd, data: mockLineList });
              break;
            case "getLineMessage":
            case "getReplyMessage":
              ApiHelper.chat.onMessage({ cmd, data: mockMessages });
              break;
          }
        }
      }, 0);
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("Regular User View", () => {
    beforeEach(() => {
      ApiHelper.userInfo = mockUserInfo;
      render(<Chat />);
    });

    test("renders line list for regular users", async () => {
      await waitFor(() => {
        expect(screen.getByText("Line 1")).toBeInTheDocument();
        expect(screen.getByText("A - B")).toBeInTheDocument();
        expect(screen.getByText("Line 2")).toBeInTheDocument();
        expect(screen.getByText("C - D")).toBeInTheDocument();
      });
    });

    test("allows selecting a line to chat", async () => {
      await waitFor(() => {
        const line1 = screen.getByText("Line 1");
        fireEvent.click(line1);
      });

      expect(ApiHelper.chat.send).toHaveBeenCalledWith({
        cmd: "getLineMessage",
        data: { line_id: 1 },
      });

      await waitFor(() => {
        expect(screen.getByText("Hello")).toBeInTheDocument();
        expect(screen.getByText("Hi")).toBeInTheDocument();
      });
    });

    test("enables message input when line is selected", async () => {
      await waitFor(() => {
        const line1 = screen.getByText("Line 1");
        fireEvent.click(line1);
      });

      const input = screen.getByPlaceholderText("Reply Line 1");
      expect(input).not.toBeDisabled();
    });

    test("sends message when enter is pressed", async () => {
      await waitFor(() => {
        const line1 = screen.getByText("Line 1");
        fireEvent.click(line1);
      });

      const input = screen.getByPlaceholderText("Reply Line 1");
      fireEvent.change(input, { target: { value: "Test message" } });
      fireEvent.keyDown(input, { key: "Enter" });

      expect(ApiHelper.chat.send).toHaveBeenCalledWith({
        cmd: "reply",
        data: { message: "Test message", line_id: 1 },
      });
      expect(input).toHaveValue("");
    });

    test("sends message when send button is clicked", async () => {
      await waitFor(() => {
        const line1 = screen.getByText("Line 1");
        fireEvent.click(line1);
      });

      const input = screen.getByPlaceholderText("Reply Line 1");
      fireEvent.change(input, { target: { value: "Test message" } });
      fireEvent.click(screen.getByText("Send"));

      expect(ApiHelper.chat.send).toHaveBeenCalledWith({
        cmd: "reply",
        data: { message: "Test message", line_id: 1 },
      });
      expect(input).toHaveValue("");
    });
  });

  test("scrolls to bottom when messages update", async () => {
    ApiHelper.userInfo.role = mockUserInfo.role;
    ApiHelper.userInfo.username = mockUserInfo.username;
    const { container } = render(<Chat />);

    await waitFor(() => {
      const line1 = screen.getByText("Line 1");
      fireEvent.click(line1);
    });

    const messageList = container.querySelector("#message-list");
    messageList.scrollTop = 0;

    await waitFor(() => {
      expect(messageList.scrollTop).toBeGreaterThan(0);
    });
  });

  test("initializes chat data on mount", async () => {
    ApiHelper.userInfo = mockUserInfo;
    render(<Chat />);

    expect(await ApiHelper.chat.send).toHaveBeenCalledWith({
      cmd: "getLineInfo",
      data: { line_id: "1" },
    });

    expect(await ApiHelper.chat.send).toHaveBeenCalledWith({
      cmd: "getLineList",
      data: { user_id: undefined },
    });
  });
});
