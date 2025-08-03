import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import "./index.css";
import App from "./App.jsx";
import HomePage from "./pages/home.jsx";
import LoginPage from "./pages/login.jsx";  
import ChatPage from "./pages/chat.jsx";  
import RegisterPage from "./pages/register.jsx";
import AdminPage from "./pages/admin/index.jsx";
import AdminLinePage from "./pages/admin/line.jsx";
import AdminAddLinePage from "./pages/admin/addLine.jsx";
import AdminLineStation from "./pages/admin/lineStation.jsx";
import AdminAddStation from "./pages/admin/addStation.jsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "/home", element: <HomePage /> },
      { path: "/login", element: <LoginPage /> },  
      { path: "/register", element: <RegisterPage /> },
      { path: "/chat", element: <ChatPage /> },
      {
        path: "/admin",
        element: <AdminPage />,
        children: [
          { index: true, element: <AdminLinePage /> },
          { path: "/admin/line/add", element: <AdminAddLinePage /> },
          { path: "/admin/line/station", element: <AdminLineStation /> },
          { path: "/admin/line/station/add/:line_id", element: <AdminAddStation /> },
        ],
      },
    ],
  },
]);

createRoot(document.getElementById("root")).render(
  // <StrictMode>
  <RouterProvider router={router} />
  // </StrictMode>
);
