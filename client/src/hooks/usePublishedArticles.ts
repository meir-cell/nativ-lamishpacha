import { trpc } from "@/lib/trpc";

export type PublicArticle = {
  slug: string; title: string; excerpt: string; content: string; img: string;
  audioSrc: string; category: string; date: string; readTime: string; href: string;
};

export function usePublishedArticles() {
  const query = trpc.publicArticles.list.useQuery(undefined, {
    staleTime: 0, refetchOnMount: "always", refetchOnWindowFocus: true,
  });
  return { articles: query.isError ? [] : query.data ?? [], isLoading: query.isLoading,
    isError: query.isError, refetch: query.refetch };
}
