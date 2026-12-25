"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { apiFetch } from "@/lib/api-client";
import { useToast } from "@/components/ui/toast";
import { ListingForm, type ListingFormValues } from "@/components/listings/listing-form";
import { Card, CardContent } from "@/components/ui/card";

export default function CreateListingPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [categories, setCategories] = React.useState<{ _id: string; name: string }[]>([]);

  React.useEffect(() => {
    apiFetch<{ _id: string; name: string }[]>("/categories")
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => undefined);
  }, []);

  async function handleCreate(values: ListingFormValues) {
    await apiFetch("/listings", {
      method: "POST",
      body: JSON.stringify(values),
    });
    toast({
      title: "Listing submitted for review",
      description: "It goes public once an admin approves it.",
      variant: "success",
    });
    router.push("/dashboard/seller/listings");
  }

  return (
    <Card className="max-w-2xl gap-0 py-0">
      <CardContent className="p-5 sm:p-6">
        <p className="mb-4 text-sm text-muted-foreground">
          Your listing will be saved as <strong>pending</strong> and reviewed
          by an admin before it appears publicly.
        </p>
        <ListingForm categories={categories} submitLabel="Submit for review" onSubmit={handleCreate} />
      </CardContent>
    </Card>
  );
}
