import React, { useState } from "react";
import Input from "./components/Input";
import ApiHelper from "../ApiHelper";
import { Link } from "react-router";

const LoginPage = () => {
  const [userInfo, setUserInfo] = useState({ username: "", password: "" });
  const [errorInfo, setErrorInfo] = useState({ username: "", password: "" });
  const [msg, setMsg] = useState("");

  const checkError = () => {
    const tmp = { username: "", password: "" };
    let isOk = true;
    if (!userInfo.username) {
      tmp.username = "Please enter username";
      isOk = false;
    }
    if (!userInfo.password) {
      tmp.password = "Please enter password";
      isOk = false;
    }
    setErrorInfo(tmp);
    return isOk;
  };

  const handleSubmit = async () => {
    try {
      const { username, password } = userInfo;

      if (!checkError()) {
        return;
      }
      const info = await ApiHelper.post("/api/user/login", { username, password });
      // console.log("user info", info);
      ApiHelper.token = info.token;
      ApiHelper.userInfo = info;
      ApiHelper.toPage("/");
    } catch (ex) {
      //
      // console.log("error", ex);
      setMsg(ex.message || "Something went wrong");
    }
  };
  const handleCancel = () => {
    //
    ApiHelper.toPage("/");
  };
  // const btnDisabled = !userInfo.username || !userInfo.password || errorInfo.username || errorInfo.password;

  return (
    <div className="flex items-center justify-center h-[100%] ">
      <div className="w-[350px]">
        <Input name="Username" value={userInfo.username} error={errorInfo.username} onChange={(e) => setUserInfo({ ...userInfo, username: e.target.value })} />

        <Input
          className="mt-4"
          type="password"
          name="Password"
          error={errorInfo.password}
          value={userInfo.password}
          onChange={(e) => setUserInfo({ ...userInfo, password: e.target.value })}
        />

        <div>
          <div className="mt-1 text-right text-sm">
            <Link to="/register">Register</Link>
          </div>
          <div className="flex justify-between ">
            <button onClick={() => handleSubmit()} className="mt-4 bg-blue-500 text-black px-4 py-2 rounded-md">
              Login
            </button>
            <button className="mt-4 bg-blue-500 text-black px-4 py-2 rounded-md" onClick={() => handleCancel()}>
              Cancel
            </button>
          </div>

          <div className="mt-10">{msg}</div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
