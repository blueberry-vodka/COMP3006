import React, { useState } from "react";
import Input from "./components/Input";
import ApiHelper from "../ApiHelper";
import { Link } from "react-router";

const RegisterPage = () => {
  const [userInfo, setUserInfo] = useState({ username: "", password: "", confirmPwd: "", address: "", phone: "", email: "" });
  const [errorInfo, setErrorInfo] = useState({ username: "", password: "" });
  const [msg, setMsg] = useState("");

  const checkError = () => {
    const tmp = { username: "", password: "", confirmPwd: "", email: "" };
    let isOk = true;
    if (!userInfo.username) {
      tmp.username = "Please enter username";
      isOk = false;
    }
    if (!userInfo.password) {
      tmp.password = "Please enter password";
      isOk = false;
    }
    if (!userInfo.confirmPwd) {
      tmp.confirmPwd = "Please enter confirm password";
      isOk = false;
    }
    if (userInfo.password !== userInfo.confirmPwd) {
      tmp.confirmPwd = "The two password inputs are inconsistent";
      isOk = false;
    }
    if (!userInfo.email) {
      tmp.email = "Please enter email";
      isOk = false;
    }
    if (userInfo.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userInfo.email)) {
      tmp.email = "Please enter valid email";
      isOk = false;
    }

    setErrorInfo(tmp);
    return isOk;
  };

  const handleSubmit = async () => {
    try {
      const { username, password, confirmPwd, address, phone, email } = userInfo;

      if (!checkError()) {
        return;
      }
      const info = await ApiHelper.post("/api/user/register", { username, password, confirmPwd, address, phone, email });

      ApiHelper.CE.alert("Register successfully");
      ApiHelper.toPage("/login");
    } catch (ex) {
      //
      console.log("error", ex.message || ex);
      setMsg(ex.message || "Something went wrong");
    }
  };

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

        <Input
          className="mt-4"
          type="password"
          name="Confirm Password"
          error={errorInfo.confirmPwd}
          value={userInfo.confirmPwd}
          onChange={(e) => setUserInfo({ ...userInfo, confirmPwd: e.target.value })}
        />
        <Input className="mt-4" name="Email" error={errorInfo.email} value={userInfo.email} onChange={(e) => setUserInfo({ ...userInfo, email: e.target.value })} />
        <Input className="mt-4" name="Address" value={userInfo.address} onChange={(e) => setUserInfo({ ...userInfo, address: e.target.value })} />
        <Input className="mt-4" name="Phone" value={userInfo.phone} onChange={(e) => setUserInfo({ ...userInfo, phone: e.target.value })} />

        <div>
          <div className="flex justify-between items-center ">
            <button onClick={() => handleSubmit()} className="mt-4 bg-blue-500 text-black px-4 py-2 rounded-md">
              Register
            </button>
            <Link to="/login">login</Link>
          </div>

          <div className="mt-10">{msg}</div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
