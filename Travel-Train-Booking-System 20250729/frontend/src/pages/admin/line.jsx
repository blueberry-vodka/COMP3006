import React, { useState, useEffect } from "react";
import ApiHelper from "../../ApiHelper";
import Table from "../components/table";
import { Link } from "react-router";

const LinePage = () => {
  const [lineList, setLineList] = useState([]);
  useEffect(() => {
    initData();
  }, []);

  const initData = async () => {
    try {
      const list = await ApiHelper.get("/api/line");
      setLineList(list);
    } catch (ex) {
      console.log("error", ex);
    }
  };

  const handleDelete = async (e) => {
    const confirm = window.confirm("Are you sure to delete this line?");
    if (!confirm) {
      return;
    }
    try {
      await ApiHelper.delete(`/api/line/${e.id}`);
      ApiHelper.CE.alert("Delete success");
      initData();
    } catch (ex) {
      console.log("error", ex);
    }
  };
  const columns = [
    { name: "Name", field: "name" },
    { name: "Time", field: "time" },
    { name: "From", field: "from" },
    { name: "To", field: "to" },
    { name: "Limit", field: "limit" },
    {
      name: "Action",
      field: "action",
      className: "w-[200px]",
      render: (e) => {
        return (
          <div className="text-sm">
            <a className="cursor-pointer" onClick={() => handleDelete(e)}>
              Delete
            </a>
            <Link className="cursor-pointer mx-[15px]" to={`/admin/line/add?id=${e.id}`}>
              Edit
            </Link>
            <Link className="cursor-pointer" to={`/admin/line/station?id=${e.id}`}>
              Station
            </Link>
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <div className="flex mb-2">
        <div className="flex-1"></div>
        <div className=" ">
          <Link to="/admin/line/add">Add Line</Link>
        </div>
      </div>
      <Table columns={columns} data={lineList} bodyClassName="max-h-[300px] overflow-y-auto" />
    </div>
  );
};

export default LinePage;
