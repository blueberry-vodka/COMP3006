import React, { useState, useEffect } from "react";
import "./App.css";
import Navbar from "./pages/components/navbar";
import { Outlet, useNavigate } from "react-router-dom";
// import { useNavigate } from "react-router";
import ApiHelper from "./ApiHelper";

function App() {
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [messageI, setMessageI] = useState(undefined);

  ApiHelper.navigate = navigate;
  useEffect(() => {
    ApiHelper.CE.on("message", (data) => {
      messageI && clearTimeout(messageI);

      setMessage(data.message);

      const message_in = setTimeout(() => {
        setMessage("");
      }, 2500);
      setMessageI(message_in);
    });
  }, []);

  return (
    <div className="flex flex-col h-screen">
      <Navbar />
      {message && <div className="message-info fixed top-[65px] right-[10px] bg-sky-500 text-white px-5 py-2 br-10 rounded-sm min-w-[180px] max-w-[240px]">{message}</div>}
      <div className="flex-1 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
}

export default App;
