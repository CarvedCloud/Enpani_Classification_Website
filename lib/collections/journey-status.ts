import type { CollectionStatus } from "@/lib/domain/collection";

export const journeyBadge = {
  hidden: "UNPUBLISHED",
  "coming-soon": "COMING SOON",
  ongoing: "IN PROGRESS",
  new: "NEW",
  regular: "",
} satisfies Record<CollectionStatus, string>;

export const journeyMessages: Partial<Record<CollectionStatus, string>> = {
  "coming-soon":
    "A meaningful journey awaits you! We are carefully curating Enpani discourses for this collection. Do revisit us soon to begin exploring.",
  ongoing:
    "Begin exploring this journey today! More Enpani discourses are being thoughtfully added. Do revisit us to discover new additions.",
};
