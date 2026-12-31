import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure } from "./_core/trpc";
import { getPublishedArticles, getPublishedArticleCatalog } from "./publicArticles";

import { recommendedReading } from "../shared/seoContent";

export const publicArticlesRouter = router({
  reading: publicProcedure.input(z.object({ page: z.enum(["tipul-zugi", "gishur", "yiutz-mishpati", "faq"]) }))
    .query(async ({ input }) => recommendedReading(await getPublishedArticleCatalog(), input.page).map(({ slug, title, excerpt }) => ({ slug, title, excerpt }))),
  list: publicProcedure.query(() => getPublishedArticles()),
  get: publicProcedure.input(z.object({ slug: z.string().min(1).max(255) }))
    .query(async ({ input }) => {
      const [article] = await getPublishedArticles(input.slug);
      if (!article) throw new TRPCError({ code: "NOT_FOUND", message: "Article not found" });
      return article;
    }),
});
