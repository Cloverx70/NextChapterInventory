import { FaArrowTrendDown, FaArrowTrendUp } from "react-icons/fa6";

import CountUp from "@/components/CountUp";
import React from "react";

interface DataDivProps {
  title: string;
  value: number;
  type: "financial" | "economical";
  percentage: number;
  percentagetype: "inc" | "dec";
}

const DataDiv = ({
  title,
  value,
  type,
  percentage,
  percentagetype,
}: DataDivProps) => {
  return (
    <div className="flex-1 p-5 rounded-2xl flex flex-col gap-5 bg-custom-primary-bg ">
      <p className=" text-sm">{title}</p>
      <div className=" flex flex-col gap-1">
        <div className=" flex">
          {type === "financial" && <p className="text-3xl font-bold">$</p>}
          <CountUp
            from={Math.round(value / 2)}
            to={value}
            separator=","
            direction="up"
            duration={0.2}
            className="count-up-text text-3xl font-bold"
          />
        </div>
        <div className=" flex items-center gap-2 text-sm">
          {percentagetype === "inc" ? (
            <FaArrowTrendUp
              color="rgb(22, 163, 74)
"
            />
          ) : (
            <FaArrowTrendDown
              color="rgb(220, 38, 38)
"
            />
          )}

          <p
            className={`${percentagetype === "inc" ? " text-green-500" : "text-red-500"} font-bold`}
          >
            {percentage}
          </p>
          <p> from last month</p>
        </div>
      </div>
    </div>
  );
};

export default DataDiv;
