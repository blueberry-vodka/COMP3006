import { useEffect, useState } from "react";
import ApiHelper from "../../ApiHelper";
import Table from "../components/table";
import { Link } from "react-router";

const StationPage = (props) => {
  const qs = ApiHelper.getQuery();
  const [line, setLine] = useState({});
  const [stationList, setStationList] = useState([]);

  const columns = [
    { name: "Name", field: "name", className: "p-2 w-[200px]" },
    { name: "Time", field: "time", className: "p-2 w-[160px]" },
    { name: "Desc", field: "desc" },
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
            <Link className="cursor-pointer mx-[15px]" to={`/admin/line/station/add/${qs.id}?id=${e.id}`}>
              Edit
            </Link>
            {/* <Link className="cursor-pointer" to={`/admin/line/station?id=${e.id}`}>
              Station
            </Link> */}
          </div>
        );
      },
    },
  ];

  useEffect(() => {
    if (!qs || !qs.id) {
      return;
    }
    initData();
  }, []);

  const initData = async () => {
    try {
      const lineDetail = await ApiHelper.get(`/api/line/${qs.id}`);
      const stationList = await ApiHelper.get(`/api/station/${qs.id}`);

      setLine(lineDetail);
      setStationList(stationList);
    } catch (ex) {
      console.log("error", ex);
    }
  };

  const handleDelete = async (e) => {
    const confirm = window.confirm("Are you sure to delete this station?");
    if (!confirm) {
      return;
    }
    try {
      //
      await ApiHelper.delete(`/api/station/${qs.id}/${e.id}`);
      ApiHelper.CE.alert("Delete success");
      initData();
    } catch (ex) {
      console.log("error", ex);
    }
  };


  return (
    <div>
      <div className="flex text-lg">
        <div className="">{line.name}</div>
        <div className=" ml-10">
          {line.from} To {line.to}
        </div>
      </div>

      <div className="flex">
        <div className="flex-1">
          <h3 className="pt-3">Station list</h3>
        </div>
        <div>
          <Link to={`/admin/line/station/add/${qs.id}`}>Add Station</Link>
        </div>
      </div>

      <Table columns={columns} data={stationList} />
    </div>
  );
};

export default StationPage;
