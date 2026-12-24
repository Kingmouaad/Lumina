import { Search as SearchIcon } from "lucide-react";
import { Form, useSubmit, useSearchParams } from "react-router";

export default function Input() {
  const submit = useSubmit();
  const [searchParams] = useSearchParams();

  return (
    <Form action="/Search" method="get" className="flex items-center gap-2 bg-[#f8f5f0] p-2 rounded-md flex-1 min-w-0 order-3 md:order-none md:max-w-xs">
      <SearchIcon size={15} className="text-gray-500" />
      <input
        type="text"
        name="q"
        defaultValue={searchParams.get("q") ?? ""}
        placeholder="Search..."
        className="border-0 bg-transparent focus:outline-none focus:ring-0 rounded-md w-full text-sm"
        onChange={(e) => {
          submit(
            { q: e.currentTarget.value },
            { method: "get", action: "/Search", replace: true }
          );
        }}
      />
    </Form>
  );
}
