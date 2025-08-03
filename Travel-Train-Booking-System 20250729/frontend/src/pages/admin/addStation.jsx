import { useState, useEffect } from "react";
import { useParams } from "react-router";
import ApiHelper from "../../ApiHelper";
import Input from "../components/Input";

const AddLinePage = (props) => {
  const params = useParams();

  console.log("params", params.line_id);
  const query = ApiHelper.getQuery();
  console.log("query", query);
  const [detail, setDetail] = useState({ name: "", time: "", desc: "" });
  useEffect(() => {
    if (!query || !query.id) {
      return;
    }
    initData();
  }, []);

  const initData = async () => {
    try {
      const detail = await ApiHelper.get(`/api/station/${params.line_id}/${query.id}`);
      console.log("detail ", detail);
      setDetail(detail);
    } catch (ex) {
      console.log("error", ex);
    }
  };

  const handleSave = async () => {
    try {
      if (query.id) {
        await ApiHelper.put(`/api/station/${params.line_id}/${query.id}`, detail);
      } else {
        await ApiHelper.post(`/api/station/${params.line_id}`, detail);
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
      <Input name="Desc" value={detail.desc} onChange={(e) => setDetail({ ...detail, desc: e.target.value })} />
      <Input name="Time" type="time" value={detail.time} onChange={(e) => setDetail({ ...detail, time: e.target.value })} />

      <button className="btn w-full mt-5" onClick={handleSave}>
        Save
      </button>
    </div>
  );
};

export default AddLinePage;
