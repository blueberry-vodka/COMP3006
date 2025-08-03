import { useState, useEffect } from "react";
import { Link, Outlet } from "react-router";
import ApiHelper from "../../ApiHelper";
import { useLocation } from "react-router-dom";

const AdminPage = () => {
  const location = useLocation();
  const [showBack, setShowBack] = useState(false);
  useEffect(() => {
    if (location.pathname == "/admin") {
      setShowBack(false);
    } else {
      setShowBack(true);
    }
  }, [location.pathname]);
  return (
    <div className="flex flex-row h-[100%]">
      <div className="w-[180px] p-3 border-r border-gray-200">
        <Link to="/admin">Line</Link>
      </div>
      <div className="flex-1 p-3">
        {showBack && (
          <div className="flex mb-[10px]">
            <div className="flex-1"></div>
            <div className="cursor-pointer" onClick={() => ApiHelper.back()}>
              Back
            </div>
          </div>
        )}
        <Outlet />
      </div>
    </div>
  );
};

export default AdminPage;
