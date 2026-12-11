import { Router } from 'express';
import slugify from 'slugify';
import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import Post from '../models/Post.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const uploadsDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '../../uploads');
const imageTypes = {
  'image/jpeg': { extension: 'jpg', signature: (bytes) => bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff },
  'image/png': { extension: 'png', signature: (bytes) => bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  'image/webp': { extension: 'webp', signature: (bytes) => bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP' },
  'image/gif': { extension: 'gif', signature: (bytes) => bytes.length >= 6 && ['GIF87a', 'GIF89a'].includes(bytes.toString('ascii', 0, 6)) }
};
const postFields = 'title slug excerpt content category coverImage author comments createdAt updatedAt';
const readingTime = (text = '') => Math.max(1, Math.ceil(text.split(/\s+/).filter(Boolean).length / 220));
const cleanPost = (body) => ({
  title: String(body.title || '').trim(), excerpt: String(body.excerpt || '').trim(), content: String(body.content || '').trim(),
  category: String(body.category || '').trim(), coverImage: String(body.coverImage || '').trim()
});
function validatePost(post) {
  if (post.title.length < 5 || post.title.length > 120) return 'Title must be between 5 and 120 characters.';
  if (post.excerpt.length < 20 || post.excerpt.length > 240) return 'Excerpt must be between 20 and 240 characters.';
  if (post.content.length < 50 || post.content.length > 30000) return 'Article must be between 50 and 30,000 characters.';
  if (!post.category || post.category.length > 40) return 'Choose a category.';
  if (post.coverImage && !(/^https:\/\//i.test(post.coverImage) || /^\/uploads\/[a-f0-9-]+\.(?:jpg|png|webp|gif)$/i.test(post.coverImage))) return 'Choose an uploaded image or enter a secure https image URL.';
  return null;
}
async function uniqueSlug(title, excludeId) {
  const base = slugify(title, { lower: true, strict: true }) || 'story';
  let candidate = base;
  let suffix = 2;
  while (await Post.exists({ slug: candidate, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) candidate = `${base}-${suffix++}`;
  return candidate;
}

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(24, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
    const filter = {};
    if (req.query.category && req.query.category !== 'All stories') filter.category = String(req.query.category).slice(0, 40);
    const searchTerm = String(req.query.q || '').trim().slice(0, 100);
    if (searchTerm.length === 1) return res.json({ posts: [], page, pages: 0, total: 0 });
    if (searchTerm) {
      const escapedTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const searchPattern = `\\b${escapedTerm}`;
      filter.$or = ['title', 'excerpt', 'content'].map((field) => ({ [field]: { $regex: searchPattern, $options: 'i' } }));
    }
    const [posts, total] = await Promise.all([
      Post.find(filter).select(postFields).populate('author', 'name').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Post.countDocuments(filter)
    ]);
    res.json({ posts: posts.map((post) => ({ ...post, readingTime: readingTime(post.content), commentCount: post.comments?.length || 0 })), page, pages: Math.ceil(total / limit), total });
  } catch (error) { next(error); }
});

router.get('/by-id/:id', requireAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).select(postFields).populate('author', 'name').lean();
    if (!post) return res.status(404).json({ message: 'This story could not be found.' });
    res.json({ post });
  } catch (error) { next(error); }
});

router.get('/:slug', requireAuth, async (req, res, next) => {
  try {
    const post = await Post.findOne({ slug: req.params.slug }).select(postFields).populate('author', 'name').populate('comments.author', 'name').lean();
    if (!post) return res.status(404).json({ message: 'This story could not be found.' });
    res.json({ post: { ...post, readingTime: readingTime(post.content), commentCount: post.comments?.length || 0 } });
  } catch (error) { next(error); }
});

router.post('/upload', requireAuth, async (req, res, next) => {
  try {
    const { mimeType, data } = req.body || {};
    const imageType = imageTypes[mimeType];
    if (!imageType || typeof data !== 'string' || !/^[A-Za-z0-9+/]*={0,2}$/.test(data)) {
      return res.status(400).json({ message: 'Choose a valid JPEG, PNG, WebP, or GIF image.' });
    }
    const bytes = Buffer.from(data, 'base64');
    if (!bytes.length || bytes.length > 5 * 1024 * 1024) return res.status(413).json({ message: 'Images must be smaller than 5 MB.' });
    if (!imageType.signature(bytes)) return res.status(400).json({ message: 'The selected file does not match its image type.' });
    const filename = `${randomUUID()}.${imageType.extension}`;
    await writeFile(resolve(uploadsDirectory, filename), bytes, { flag: 'wx' });
    res.status(201).json({ url: `/uploads/${filename}` });
  } catch (error) { next(error); }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const fields = cleanPost(req.body);
    const validation = validatePost(fields);
    if (validation) return res.status(400).json({ message: validation });
    const post = await Post.create({ ...fields, slug: await uniqueSlug(fields.title), author: req.user._id });
    await post.populate('author', 'name');
    res.status(201).json({ post });
  } catch (error) { next(error); }
});

router.patch('/:id', requireAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'This story could not be found.' });
    if (!post.author.equals(req.user._id)) return res.status(403).json({ message: 'Only the author can edit this story.' });
    const fields = cleanPost({ ...post.toObject(), ...req.body });
    const validation = validatePost(fields);
    if (validation) return res.status(400).json({ message: validation });
    Object.assign(post, fields, { slug: await uniqueSlug(fields.title, post._id) });
    await post.save();
    await post.populate('author', 'name');
    res.json({ post });
  } catch (error) { next(error); }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'This story could not be found.' });
    if (!post.author.equals(req.user._id)) return res.status(403).json({ message: 'Only the author can delete this story.' });
    await post.deleteOne();
    res.json({ message: 'Story deleted.' });
  } catch (error) { next(error); }
});

router.post('/:id/comments', requireAuth, async (req, res, next) => {
  try {
    const body = String(req.body.body || '').trim();
    if (body.length < 2 || body.length > 1200) return res.status(400).json({ message: 'Comment must be between 2 and 1,200 characters.' });
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'This story could not be found.' });
    post.comments.push({ author: req.user._id, body });
    await post.save();
    const refreshedPost = await Post.findById(post._id).select('comments').populate('comments.author', 'name');
    const savedComment = refreshedPost.comments.at(-1);
    res.status(201).json({ comment: {
      _id: savedComment._id,
      body: savedComment.body,
      author: savedComment.author,
      createdAt: savedComment.createdAt
    } });
  } catch (error) { next(error); }
});

router.delete('/:id/comments/:commentId', requireAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'This story could not be found.' });
    const comment = post.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'This thought could not be found.' });
    const isCommentAuthor = comment.author.equals(req.user._id);
    const isPostAuthor = post.author.equals(req.user._id);
    if (!isCommentAuthor && !isPostAuthor) return res.status(403).json({ message: 'Only the comment author or story author can delete this thought.' });
    post.comments.pull(comment._id);
    await post.save();
    res.json({ message: 'Thought deleted.' });
  } catch (error) { next(error); }
});

export default router;
