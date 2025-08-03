import React, { useEffect, useState } from "react";
import ApiHelper from "../ApiHelper";
import Table from "./components/table";
import InputSelect from "./components/InputSelect";
import { Link } from "react-router";

const HomePage = () => {
  const [line, setLine] = useState([]);
  const [detail, setDetail] = useState({});
  const [booking, setBooking] = useState({ from: "", to: "" });
  const [bookingList, setBookingList] = useState([]);
  const [isLogin, setIsLogin] = useState(false); // !!ApiHelper.token;
  const [isAdmin, setIsAdmin] = useState(false); // !!ApiHelper.token;

  useEffect(() => {
    initData();
    initDataUserBookig();

    ApiHelper.CE.on("logout", () => {
      judgeLogin();
    });
    judgeLogin();
  }, []);

  useEffect(() => {
    if (isLogin) {
      initDataUserBookig();
    }
  }, [isLogin]);

  const judgeLogin = () => {
    setIsLogin(!!ApiHelper.token);
    if (ApiHelper.token) {
      const { role } = ApiHelper.userInfo;
      setIsAdmin(role == 1 ? true : false);
    }
  };

  const initData = async () => {
    try {
      const line = await ApiHelper.get("/api/line");
      setLine(line);
      handleClickDetail(line[0]);
    } catch (ex) {
      console.log("error", ex);
    }
  };

  const initDataUserBookig = async () => {
    try {
      if (!isLogin) {
        return;
      }

      const list = await ApiHelper.get("/api/booking/line");

      setBookingList(list);
    } catch (ex) {
      console.log("error", ex);
    }
  };

  const handleClickDetail = async (e) => {
    try {
      const data = JSON.parse(JSON.stringify(e));
      if (data.stationList) {
        //
        setDetail(data);
        return;
      }
      const list = await ApiHelper.get(`/api/station/${e.id}`);
      data.stationList = list;

      setDetail(data);
    } catch (ex) {
      console.log("error", ex);
    }
  };

  const handleSaveBooking = async () => {
    try {
      //
      const data = JSON.parse(JSON.stringify(booking));
      if (!data.from) {
        ApiHelper.CE.alert("Please select from station");
        return;
      }
      if (!data.to) {
        ApiHelper.CE.alert("Please select to station");
        return;
      }

      await ApiHelper.post(`/api/booking/line/${detail.id}/station`, data);

      ApiHelper.CE.alert("Booking success");
      initDataUserBookig();
    } catch (ex) {
      console.log("error", ex);
    }
  };

  const handleBookingDelete = async (e) => {
    try {
      const confirm = window.confirm("Are you sure delete this booking?");
      if (!confirm) {
        return;
      }
      await ApiHelper.delete(`/api/booking/${e.id}`);
      ApiHelper.CE.alert("Delete success");
      initDataUserBookig();
    } catch (ex) {
      console.log("error", ex);
    }
  };

  return (
    <div>
      <div className="flex flex-row flex-wrap ">
        {line &&
          line.map((p, index) => {
            return (
              <div
                key={index}
                className={`card bg-white min-w-[300px] rounded-2xl shadow-xl p-5 m-[15px] hover:shadow-2xl cursor-pointer ${p.id == detail.id ? "border border-sky-400" : ""}`}
              >
                <div className="flex">
                  {p.name}

                  {isLogin && (
                    <Link to={`/chat?name=${p.name}&id=${p.id}`}>
                      <svg
                        aria-hidden="true"
                        width="24"
                        height="24"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                        className="ml-2 w-[28px] h-[28px] text-sky-800 dark:text-white"
                      >
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M3 5.983C3 4.888 3.895 4 5 4h14c1.105 0 2 .888 2 1.983v8.923a1.992 1.992 0 0 1-2 1.983h-6.6l-2.867 2.7c-.955.899-2.533.228-2.533-1.08v-1.62H5c-1.105 0-2-.888-2-1.983V5.983Zm5.706 3.809a1 1 0 1 0-1.412 1.417 1 1 0 1 0 1.412-1.417Zm2.585.002a1 1 0 1 1 .003 1.414 1 1 0 0 1-.003-1.414Zm5.415-.002a1 1 0 1 0-1.412 1.417 1 1 0 1 0 1.412-1.417Z"
                        />
                      </svg>
                    </Link>
                  )}
                </div>
                <div>From : {p.from}</div>
                <div>To : {p.from}</div>
                <div>Price: ${p.price}</div>
                <div>Limit: {p.limit}</div>
                <div className="text-right">{isLogin ? !isAdmin ? <a onClick={() => handleClickDetail(p)}>Booking</a> : "" : <Link to="/login">Login</Link>}</div>
              </div>
            );
          })}
      </div>
      {isLogin && !isAdmin && (
        <div className="p-10">
          <h2> Please select station :</h2>
          <div className="flex items-center">
            <div className="mr-2">From:</div>
            <InputSelect className="w-[200px]" list={detail.stationList} value={booking.from} onChange={(id) => setBooking({ ...booking, from: id })} ></InputSelect>
            <div className={"ml-10 mr-2"}> To </div>
            <InputSelect className="w-[200px]" list={detail.stationList} value={booking.to} onChange={(id) => setBooking({ ...booking, to: id })} ></InputSelect>

            <div className="ml-10 mr-2">
              <button onClick={() => handleSaveBooking()}> Save</button>
              <button className="ml-8" onClick={() => initDataUserBookig()}>
                Refresh
              </button>
            </div>
          </div>

          <h2> Line List :</h2>
          <Table
            data={bookingList}
            columns={[
              { name: "Line name", field: "line.name" },
              { name: "From", field: "from.name" },
              { name: "To", field: "to.name" },
              {
                name: "Action",
                render: (e) => {
                  return (
                    <div>
                      <a className="cursor-pointer  " onClick={() => handleBookingDelete(e)}>
                        Delete
                      </a>
                    </div>
                  );
                },
              },
            ]}
          />
        </div>
      )}
    </div>
  );
};

export default HomePage;
