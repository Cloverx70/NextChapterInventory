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

/** ✅ DEMO DEALS DATA (real deals: BOGO, bundles, conditional, cart rules) */
export const deals = Array.from({ length: 36 }, (_, i) => {
  const n = i + 1;
  const pad = String(n).padStart(3, "0");

  const types = ["BOGO", "Bundle", "Conditional", "Cart"];
  const type = types[i % types.length];

  const triggers = [
    "Wireless Mouse",
    "Mechanical Keyboard",
    "USB-C Hub",
    "27” 4K Monitor",
    "External SSD 1TB",
    "Bluetooth Headphones",
    "Gaming Chair",
    "Laptop Stand",
    "Wi-Fi Router AX3000",
    "Studio Microphone",
    "VR Headset",
    "Webcam 1080p",
  ];

  const rewards = [
    "Wireless Mouse",
    "USB-C Hub",
    "Laptop Stand",
    "Ethernet Cable 2m",
    "Wireless Charger",
    "Smart Plug",
    "Noise Cancelling Earbuds",
    "Microphone Arm Stand",
    "USB Flash Drive 128GB",
    "HDMI Cable 4K",
    "Power Bank 20k mAh",
    "Smart LED Desk Lamp",
  ];

  const triggerA = triggers[i % triggers.length];
  const triggerB = triggers[(i + 3) % triggers.length];
  const reward = rewards[i % rewards.length];

  const trigger =
    type === "Bundle"
      ? `${triggerA} + ${triggerB}`
      : type === "Cart"
        ? `Cart ≥ $${50 + (i % 6) * 50}`
        : `Buy ${triggerA}`;

  const benefit =
    type === "BOGO"
      ? `Get ${reward} Free`
      : type === "Bundle"
        ? `${10 + (i % 5) * 5}% off bundle`
        : type === "Conditional"
          ? `Get ${reward} ${25 + (i % 4) * 25}% off`
          : `$${10 + (i % 5) * 5} off cart`;

  const appliesTo =
    type === "Cart"
      ? "Entire Cart"
      : i % 3 === 0
        ? "Products"
        : i % 3 === 1
          ? "Category"
          : "Collection";

  const priority = 1 + (i % 10);

  const status = i % 7 === 0 ? "Paused" : "Active";

  const startDate = `Jan ${1 + (i % 20)}, 2026`;
  const endDate = `Feb ${1 + (i % 20)}, 2026`;
  const updatedAt =
    i % 4 === 0
      ? "Today"
      : i % 4 === 1
        ? "Yesterday"
        : `Jan ${5 + (i % 20)}, 2026`;

  return {
    id: `D-${pad}`,
    name:
      type === "BOGO"
        ? `BOGO on ${triggerA}`
        : type === "Bundle"
          ? `Bundle: ${triggerA} + ${triggerB}`
          : type === "Conditional"
            ? `Buy ${triggerA} Bonus`
            : `Cart Discount ${n}`,
    type,
    trigger,
    benefit,
    appliesTo,
    priority,
    status,
    startDate,
    endDate,
    updatedAt,
  };
});

export default function DealsPage() {
  return (
    <div className=" w-full h-full flex">
      <Card className="w-full bg-custom-primary-bg border-0">
        <CardHeader className=" flex justify-between ">
          <div className=" w-full flex flex-col gap-1">
            <CardTitle>Deals</CardTitle>
            <CardDescription>
              Automatic offers like BOGO, bundles, conditional discounts, and
              cart rules
            </CardDescription>
          </div>
          <div>
            <Button className=" bg-primary-text"> Add Deal </Button>
          </div>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className=" text-primary-text">
                <TableHead>ID</TableHead>
                <TableHead>Deal</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Trigger</TableHead>
                <TableHead>Benefit</TableHead>
                <TableHead>Applies To</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Start</TableHead>
                <TableHead>End</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {deals.map((deal) => (
                <TableRow key={deal.id}>
                  <TableCell className="font-medium">{deal.id}</TableCell>
                  <TableCell className="font-medium">{deal.name}</TableCell>
                  <TableCell>{deal.type}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {deal.trigger}
                  </TableCell>
                  <TableCell>{deal.benefit}</TableCell>
                  <TableCell>{deal.appliesTo}</TableCell>
                  <TableCell>{deal.priority}</TableCell>
                  <TableCell>{deal.status}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {deal.startDate}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {deal.endDate}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {deal.updatedAt}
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
