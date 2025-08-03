import React from "react";
const Table = (props) => {
  const { columns, data } = props;
  const getValue = (row, field) => {
    const fields = field.split(".");
    if (fields.length == 1) {
      return row[field];
    }
    let tmp = { ...row };

    fields.forEach((fieldName) => {
      try {
        if (tmp) {
          if (tmp[fieldName] && typeof tmp[fieldName] == "object") {
            tmp = tmp[fieldName];
          } else {
            tmp = tmp[fieldName] || "";
          }
        }
      } catch (ex) {
        console.log("error", ex);
      }
    });

    return tmp;
  };
  return (
    <div className="table w-full border border-gray-300 rounded-sm">
      <div className="theader flex align-center bg-yellow-50 font-medium items-center">
        {columns &&
          columns.map((p, index) => {
            return (
              <div key={index} className={p.className || "px-3 py-2 flex-1"}>
                {p.name}
              </div>
            );
          })}
      </div>
      <div className={"tbody " + props.bodyClassName}>
        {data && data.length > 0 ? (
          data.map((row, index) => {
            return (
              <div role="row" key={index} className={`flex align-center items-center ${index > 0 ? "border-t border-gray-300" : ""}`}>
                {columns.map((p, cIndex) => {
                  return (
                    <div key={cIndex} className={p.className || "px-3 py-2 flex-1"}>
                      {typeof p.render == "function" ? p.render(row) : <span> {getValue(row, p.field) || "--"}</span>}
                    </div>
                  );
                })}
              </div>
            );
          })
        ) : (
          <div className="text-center text-lg py-10 my-10">Not Data</div>
        )}
      </div>
    </div>
  );
};

export default Table;
