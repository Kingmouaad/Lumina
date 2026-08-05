import { Search } from "lucide-react";
export default function Input() {
  return (
    <div className="flex items-center gap-2 bg-[#f8f5f0] p-2 ">
      <Search size={15} />
      <input
        type="text"
        placeholder="Search..."
        className=" border-0 focus:border-0 rounded-md p-2 "
      />
    </div>
  );
}
