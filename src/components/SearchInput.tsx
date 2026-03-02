"use client";

import React, { SetStateAction, useEffect } from "react";

import { Input } from "./ui/input";
import { IoSearch } from "react-icons/io5";
import { useDebounce } from "@/lib/utils";

interface SearchInputProps {
  SearchQuery: string;
  setSearchQuery: React.Dispatch<SetStateAction<string>>;
  placeholder: string;
}

const SearchInput = ({
  SearchQuery,
  setSearchQuery,
  placeholder,
}: SearchInputProps) => {
  const debouncedQuery = useDebounce(SearchQuery, 300);

  useEffect(() => {
    console.log("Searching for:", debouncedQuery);
  }, [debouncedQuery]);

  return (
    <div className="w-full ">
      <div className="relative w-[20%] flex items-center">
        <Input
          type="text"
          className="w-full"
          placeholder={placeholder}
          value={SearchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <IoSearch size={25} className="absolute right-2" color="#3b2a1a" />
      </div>
    </div>
  );
};

export default SearchInput;
