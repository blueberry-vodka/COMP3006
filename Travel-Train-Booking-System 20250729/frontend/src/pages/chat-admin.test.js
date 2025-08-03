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

  describe("Admin View", () => {
    beforeEach(() => {
      ApiHelper.getQuery.mockReturnValue({ id: "1" });
      ApiHelper.userInfo.role = mockAdminInfo.role;
      ApiHelper.userInfo.username = mockAdminInfo.username;

      render(<Chat />);
    });

    test("renders line info and user list for admin", async () => {
      ApiHelper.userInfo.role = mockAdminInfo.role;
      ApiHelper.userInfo.username = mockAdminInfo.username;

      await waitFor(
        () => {
          expect(screen.getByText("Test Line")).toBeInTheDocument();
          expect(screen.getByText("user1")).toBeInTheDocument();
          expect(screen.getByText("user2")).toBeInTheDocument();
        },
        { timeout: 1000 * 3 }
      );
    });

    test("allows selecting a user to chat", async () => {
      await waitFor(() => {
        const user1 = screen.getByText("user1");
        fireEvent.click(user1);
      });

      expect(ApiHelper.chat.send).toHaveBeenCalledWith({
        cmd: "getReplyMessage",
        data: { user_id: 1, line_id: "1" },
      });

      await waitFor(() => {
        expect(screen.getByText("Hello")).toBeInTheDocument();
        expect(screen.getByText("Hi")).toBeInTheDocument();
      });
    });

    test("enables message input when user is selected", async () => {
      ApiHelper.userInfo.role = mockAdminInfo.role;
      ApiHelper.userInfo.username = mockAdminInfo.username;

      await waitFor(() => {
        const user1 = screen.getByText("user1");
        fireEvent.click(user1);
      });

      const input = screen.getByPlaceholderText("Reply user1");
      expect(input).not.toBeDisabled();
    });

    test("disables message input when no user is selected", async () => {
      ApiHelper.userInfo.role = mockAdminInfo.role;
      ApiHelper.userInfo.username = mockAdminInfo.username;

      await waitFor(
        () => {
          const input = screen.getByPlaceholderText("Please select user");
          expect(input).toBeDisabled();
        },
        { timeout: 1000 * 3 }
      );
    });

    test("sends message with user info when admin replies", async () => {
      await waitFor(() => {
        const user1 = screen.getByText("user1");
        fireEvent.click(user1);
      });

      const input = screen.getByPlaceholderText("Reply user1");
      fireEvent.change(input, { target: { value: "Admin reply" } });
      fireEvent.click(screen.getByText("Send"));

      expect(ApiHelper.chat.send).toHaveBeenCalledWith({
        cmd: "reply",
        data: { message: "Admin reply", line_id: "1", reply_user_id: 1 },
      });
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
