import { useState, useEffect } from "react";
import { Link, Outlet } from "react-router";
import ApiHelper from "../../ApiHelper";
import { useLocation } from "react-router-dom";
import Input from "../components/Input";

const AddLinePage = (props) => {
  const query = ApiHelper.getQuery(location.href);
  console.log("query", query);
  const [detail, setDetail] = useState({ name: "", to: "", from: "", time: "" });
  useEffect(() => {
    if (!query || !query.id) {
      return;
    }
    initData();
  }, []);

  const initData = async () => {
    try {
      const detail = await ApiHelper.get(`/api/line/${query.id}`);
      console.log("detail ", detail);
      setDetail(detail);
    } catch (ex) {
      console.log("error", ex);
    }
  };

  const handleSave = async () => {
    try {
      if (query.id) {
        await ApiHelper.put(`/api/line/${query.id}`, detail);
      } else {
        await ApiHelper.post("/api/line", detail);
      }
      ApiHelper.CE.alert("Save success");
      ApiHelper.back();
    } catch (ex) {
      console.log("error", ex);
    }
  };
  return (
    <div className="mx-auto w-[300px]">
      <Input name="Name" value={detail.name} onChange={(e) => setDetail({ ...detail, name: e.target.value })} />
      <Input name="From" value={detail.from} onChange={(e) => setDetail({ ...detail, from: e.target.value })} />
      <Input name="To" value={detail.to} onChange={(e) => setDetail({ ...detail, to: e.target.value })} />
      <Input name="Time" type="time" value={detail.time} onChange={(e) => setDetail({ ...detail, time: e.target.value })} />
      <Input name="Price" type="number" value={detail.price} onChange={(e) => setDetail({ ...detail, price: e.target.value })} />
      <Input name="Limit" type="number" value={detail.limit} onChange={(e) => setDetail({ ...detail, limit: e.target.value })} />

      <button className="btn w-full mt-5" onClick={handleSave}>
        Save
      </button>
    </div>
  );
};

export default AddLinePage;
