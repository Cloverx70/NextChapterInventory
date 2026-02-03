"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Button } from "@/components/ui/button";
import { MoreHorizontalIcon } from "lucide-react";

/** ✅ Demo data (35+ rows) */
export const categories = Array.from({ length: 35 }, (_, i) => {
  const n = i + 1;
  const pad = String(n).padStart(3, "0");
  const names = [
    "Accessories",
    "Audio",
    "Keyboards",
    "Monitors",
    "Networking",
    "Smart Home",
    "Storage",
    "Cables",
    "Gaming",
    "Lighting",
    "Furniture",
    "Photography",
    "Adapters",
    "Laptops",
    "Phones",
    "Wearables",
  ];
  const name = names[i % names.length];

  const productsCount = 5 + ((i * 3) % 140);
  const isActive = i % 8 !== 0;
  const status = isActive ? "Active" : "Hidden";
  const updatedAt =
    i % 5 === 0
      ? "Today"
      : i % 5 === 1
        ? "Yesterday"
        : `Jan ${10 + (i % 12)}, 2026`;

  return {
    id: `C-${pad}`,
    name: `${name} ${n}`,
    slug: `${name.toLowerCase().replace(/\s+/g, "-")}-${n}`,
    productsCount,
    status,
    featured: i % 6 === 0 ? "Yes" : "No",
    createdAt: `Jan ${1 + (i % 28)}, 2026`,
    updatedAt,
  };
});

export default function CategoriesPage() {
  return (
    <div className=" w-full h-full flex">
      <Card className="w-full bg-custom-primary-bg border-0">
        <CardHeader className=" flex justify-between ">
          <div className=" w-full flex flex-col gap-1">
            <CardTitle>Categories</CardTitle>
            <CardDescription>
              Organize your products by category and manage visibility
            </CardDescription>
          </div>
          <div>
            <Button className=" bg-primary-text"> Add Category </Button>
          </div>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className=" text-primary-text">
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Products</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Featured</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {categories.map((cat) => (
                <TableRow key={cat.id}>
                  <TableCell className="font-medium">{cat.id}</TableCell>
                  <TableCell className="font-medium">{cat.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {cat.slug}
                  </TableCell>
                  <TableCell>{cat.productsCount}</TableCell>
                  <TableCell>{cat.status}</TableCell>
                  <TableCell>{cat.featured}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {cat.createdAt}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {cat.updatedAt}
                  </TableCell>

                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="size-8">
                          <MoreHorizontalIcon />
                          <span className="sr-only">Open menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>Edit</DropdownMenuItem>
                        <DropdownMenuItem>Duplicate</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive">
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
