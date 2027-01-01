"use client";

import { Input } from "@/components/ui/input";
import { SearchIcon } from "lucide-react";

interface SearchInputProps {
  SearchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  placeholder?: string;
}

export default function SearchInput({
  SearchQuery,
  setSearchQuery,
  placeholder = "Search...",
}: SearchInputProps) {
  return (
    <div className="relative w-full min-w-0">
      <SearchIcon
        className="
          pointer-events-none
          absolute
          left-3
          top-1/2
          size-4
          -translate-y-1/2
          text-secondary-text
        "
      />

      <Input
        type="search"
        value={SearchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder={placeholder}
        className="
          block
          w-full
          min-w-0
          pl-9
        "
      />
    </div>
  );
}
