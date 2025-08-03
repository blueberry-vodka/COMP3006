import React from "react";
import ApiHelper from "../../ApiHelper";
import { Link } from "react-router-dom";

const Navbar = () => {
  const isLogin = !!ApiHelper.token;
  const userInfo = ApiHelper.userInfo;
 
  return (
    <div className="flex justify-between items-center bg-sky-100 p-4">
      <div className="cursor-pointer">
        <Link to="/">Trave booking system</Link>
        {isLogin && userInfo.role == 1 ? (
          <Link className="ml-5 color-black-700" to="/admin">
            Admin
          </Link>
        ) : (
          <span></span>
        )}
      </div>
      <div>
        {isLogin ? (
          <div className="flex">
            <div>
              welcome: <strong> {userInfo.username} </strong>
            </div>
            <div className="cursor-pointer ml-3" onClick={() => ApiHelper.logout()}>
              Logout
            </div>
          </div>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </div>
    </div>
  );
};

export default Navbar;

