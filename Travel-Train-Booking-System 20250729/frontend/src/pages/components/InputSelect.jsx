import React from "react";
const InputSelect = (props) => {
  const { className, error, placeholder, name, value = "", onChange, list = [] } = props;
  const handleChange = (e) => {
    if (typeof onChange == "function") {
      onChange(e.target.value);
    }
  };

  return (
    <div className={className}>
      <div>{name}</div>
      <div className="w-min-200">
        <select
          value={value}
          onChange={(e) => handleChange(e)}
          placeholder={placeholder || `Please enter your ${name}`}
          className="w-full border rounded-md border-gray-300 select p-2 w-p-100"
        >
          <option value="">Please select </option>
          {list &&
            list.map((p, index) => {
              return (
                <option key={index} value={p.value || p.id || p.key}>
                  {p.name || p.label || p.title}
                </option>
              );
            })}
        </select>
      </div>
      <div className="pt-1 text-red-600 text-sm">{error}</div>
    </div>
  );
};

export default InputSelect;
