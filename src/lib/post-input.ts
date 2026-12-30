import { z } from "zod";

import { CATEGORIES, LIMITS, OSHI_POINTS, POST_ERRORS } from "@/lib/constants";
import { removeSpaces } from "@/lib/hitokoto";
import { normalizeForSearch } from "@/lib/search-text";
import { YOUTUBE_VIDEO_ID } from "@/lib/youtube-url";

// ブラウザから届いた値の検査。画面側の制限は通さずに送れるので、サーバーで必ずこれを通す

// ひとことは必須。改行と空白を取り除いてから数える。空（空白だけも）と、上限を超えた文は、切って通さずに断る
const comment = z
  .string()
  .transform(removeSpaces)
  .pipe(z.string().min(1, POST_ERRORS.commentRequired).max(LIMITS.oshiCommentMaxLength));

const postFieldsSchema = z.object({
  category: z.enum(CATEGORIES.map((category) => category.id)),
  oshiPoints: z
    .array(z.enum(OSHI_POINTS.map((point) => point.id)))
    .min(1)
    .max(OSHI_POINTS.length)
    .transform((points) => [...new Set(points)]),
  comment,
  // 投稿者が付けるセンシティブの印
  sensitive: z.boolean(),
});
export type PostFields = z.output<typeof postFieldsSchema>;

export const videoIdSchema = z.string().regex(YOUTUBE_VIDEO_ID);
export const songIdSchema = z.string().min(1).max(LIMITS.idMaxLength);
export const keywordSchema = z
  .string()
  .trim()
  .max(LIMITS.searchKeywordMaxLength)
  .refine((keyword) => normalizeForSearch(keyword) !== "");

export const createPostSchema = postFieldsSchema.extend({
  videoId: videoIdSchema,
  // 再生を始める秒。指定が無ければ送られてこない
  startSeconds: z.number().int().min(1).max(LIMITS.maxStartSeconds).optional(),
});
export const updatePostSchema = postFieldsSchema.extend({ songId: songIdSchema });
export type CreatePostInput = z.input<typeof createPostSchema>;
export type UpdatePostInput = z.input<typeof updatePostSchema>;

// 断るときに画面へ出す文。ひとことが空のときだけ、その文にする
export const refusalMessage = (error: z.ZodError) =>
  error.issues.some((issue) => issue.message === POST_ERRORS.commentRequired) ? POST_ERRORS.commentRequired : POST_ERRORS.invalid;
