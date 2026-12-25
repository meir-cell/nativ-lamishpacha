import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure } from "./_core/trpc";
import { getPublishedArticles } from "./publicArticles";

export const publicArticlesRouter = router({
  list: publicProcedure.query(() => getPublishedArticles()),
  get: publicProcedure.input(z.object({ slug: z.string().min(1).max(255) }))
    .query(async ({ input }) => {
      const [article] = await getPublishedArticles(input.slug);
      if (!article) throw new TRPCError({ code: "NOT_FOUND", message: "Article not found" });
      return article;
    }),
});
