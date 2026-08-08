# Data Schema

```ts
type Audio = {
  id: string;
  sourceRow?: number;
  title: string;
  translatedTitle?: string;
  slug: string;
  mainCategory?: string;
  subcategory?: string;
  mainGroup?: string;
  subGroup?: string;
  question?: string;
  tags?: string[];
  comments?: string;
  volunteerName?: string;
  checkedBy?: string;
  collectionName?: string;
  collectionPart?: string;
  collectionOrder?: number;
  speaker?: string;
  language?: string;
  durationSeconds?: number;
  description?: string;
  audioUrl: string;
  thumbnailUrl?: string;
  publishedAt?: string;
  createdAt?: string;
  featured?: boolean;
  isNew?: boolean;
  scripture?: string;
  occasion?: string;
  sortOrder?: number;
};
```

```ts
type Collection = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  coverImageUrl?: string;
  sortOrder?: number;
  parts: CollectionPart[];
};

type CollectionPart = {
  id: string;
  collectionId: string;
  name: string;
  description?: string;
  sortOrder: number;
  audioIds: string[];
};
```

Do not silently normalize source classifications.
