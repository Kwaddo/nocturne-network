import { FC } from "react";

const Footer: FC = () => {
  return (
    <div className="w-full h-16 bg-[#00527A] flex items-center justify-center px-6">
      <p className="text-[#BFBFBF] text-sm">
        © {new Date().getFullYear()} Nocturne. All rights reserved.
      </p>
    </div>
  );
};

export default Footer;
