import React from "react";

interface DataFramePillProps {
  label: string;
  className?: string;
}

const DataFramePill = ({ label, className }: DataFramePillProps) => {
  return (
    <div
      className={`${className} w-28 px-4 py-1.5 text-sm font-normal font rounded-2xl bg-custom-primary-bg flex items-center justify-center hover:bg-muted-foreground active:bg-muted-foreground/90 hover:text-custom-primary-bg transition-all duration-100 ease-linear cursor-pointer`}
    >
      {label}
    </div>
  );
};

export default DataFramePill;
