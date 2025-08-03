import React from "react";
const Input = (props) => {
  const { className, error, type = "text", placeholder, name, value, onChange, maxLength = 30 } = props;

  return (
    <div className={className}>
      <div className="justify-center">
        <div className="pt-1">{name}</div>
        <div className="flex-1">
          <input
            name={name}
            size="small"
            type={type}
            value={value}
            onChange={onChange}
            maxLength={maxLength}
            className="w-full border border-gray-300 rounded-md p-2"
            placeholder={placeholder || `Please enter your ${name}`}
          />
          {error && (
            <div className="pt-1 text-red-600 text-sm" data-testid={`${name}-error`}>
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Input;
