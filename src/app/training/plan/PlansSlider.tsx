"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const plans = [
  { name: "muscle", img: "/images/muscle.png" },
  { name: "stamina", img: "/images/stamina.png" },
  { name: "strength", img: "/images/strength.png" },
];

const PlansSlider = () => {
  const pathname = usePathname();
  const splitPath = pathname.split("/");
  const plan = splitPath[splitPath.length - 1];
  const currentImg = plans.find((p) => p.name == plan)?.img;

  return (
    <div>
      <img src={currentImg} alt={plan} />
      <div className="flex gap-5 mt-5 h-5">
        {[1, 2, 3].map((_, index) => {
          return (
            <Link key={index} href={plans[index].name}>
              {" "}
              <div
                className={
                  "rounded-full h-3 w-3 bg-gray-500 " +
                  (plans[index].name === plan ? "!bg-blue-600 px-3" : "")
                }
              ></div>{" "}
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default PlansSlider;
