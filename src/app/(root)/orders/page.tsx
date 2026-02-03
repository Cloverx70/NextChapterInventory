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

/** ✅ DEMO ORDERS DATA (40+ rows) */
export const orders = Array.from({ length: 42 }, (_, i) => {
  const n = i + 1;
  const pad = String(n).padStart(4, "0");

  const customers = [
    "Kamal Tabaja",
    "Sara Haddad",
    "Ali Nasser",
    "Maya Khalil",
    "Omar Saad",
    "Rita Younes",
    "Jad Mouawad",
    "Nour Salem",
    "Hadi Mansour",
    "Lina Farah",
    "Fadi Karam",
    "Aya Daher",
  ];

  const paymentMethods = ["Card", "Cash", "Wish Money", "Bank Transfer"];
  const shippingMethods = ["Standard", "Express", "Pickup"];
  const statuses = [
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];

  const customerName = customers[i % customers.length];
  const paymentMethod = paymentMethods[i % paymentMethods.length];
  const shippingMethod = shippingMethods[i % shippingMethods.length];
  const status = statuses[i % statuses.length];

  const itemsCount = 1 + (i % 6);
  const total = 15 + (i % 12) * 7.5 + itemsCount * 9.25;

  const updatedAt =
    i % 5 === 0
      ? "Today"
      : i % 5 === 1
        ? "Yesterday"
        : `Jan ${5 + (i % 20)}, 2026`;

  const createdAt = `Jan ${1 + (i % 25)}, 2026`;

  return {
    id: `ORD-${pad}`,
    customerName,
    itemsCount,
    total,
    status,
    paymentMethod,
    shippingMethod,
    createdAt,
    updatedAt,
  };
});

export default function OrdersPage() {
  return (
    <section className="flex-1 p-5 flex flex-col gap-5">
      <div className="flex flex-col gap-10">
        <p className="text-3xl">Orders</p>
      </div>
      <div className=" w-full h-full flex">
        <Card className="w-full bg-custom-primary-bg border-0">
          <CardHeader className=" flex justify-between ">
            <div className=" w-full flex flex-col gap-1">
              <CardTitle>Orders</CardTitle>
              <CardDescription>
                Track purchases, payments, shipping, and order statuses
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button className=" bg-primary-text"> Export </Button>
              <Button className=" bg-primary-text"> Create Order </Button>
            </div>
          </CardHeader>

          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className=" text-primary-text">
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Shipping</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">{order.id}</TableCell>
                    <TableCell className="font-medium">
                      {order.customerName}
                    </TableCell>
                    <TableCell>{order.itemsCount}</TableCell>
                    <TableCell>${order.total.toFixed(2)}</TableCell>
                    <TableCell>{order.status}</TableCell>
                    <TableCell>{order.paymentMethod}</TableCell>
                    <TableCell>{order.shippingMethod}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {order.createdAt}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {order.updatedAt}
                    </TableCell>

                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8"
                          >
                            <MoreHorizontalIcon />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>View</DropdownMenuItem>
                          <DropdownMenuItem>Edit</DropdownMenuItem>
                          <DropdownMenuItem>Duplicate</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem variant="destructive">
                            Cancel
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
    </section>
  );
}
