import Comment from '../models/Comment.js';
import Blog from '../models/Blog.js';

export const createComment = async (req, res) => {
  try {
    const { text, author, email } = req.body;
    const blogId = req.params.blogId;

    if (!text || !author || !email) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Check if blog exists
    const blog = await Blog.findById(blogId);
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const comment = new Comment({
      text,
      author,
      email,
      blog: blogId,
      isApproved: false // Comments need approval by default
    });

    await comment.save();
    res.status(201).json({
      message: 'Comment posted successfully',
      comment
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getCommentsByBlog = async (req, res) => {
  try {
    const { blogId } = req.params;
    const { approved } = req.query;

    let filter = { blog: blogId };

    if (approved === 'true') {
      filter.isApproved = true;
    } else if (approved === 'false') {
      filter.isApproved = false;
    }

    const comments = await Comment.find(filter)
      .populate('blog', 'title')
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: 'Comments fetched successfully',
      count: comments.length,
      comments
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getAllComments = async (req, res) => {
  try {
    const { approved } = req.query;
    let filter = {};

    if (approved === 'true') {
      filter.isApproved = true;
    } else if (approved === 'false') {
      filter.isApproved = false;
    }

    const comments = await Comment.find(filter)
      .populate('blog', 'title')
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: 'All comments fetched successfully',
      count: comments.length,
      comments
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const approveComment = async (req, res) => {
  try {
    const comment = await Comment.findByIdAndUpdate(
      req.params.id,
      { isApproved: true, updatedAt: Date.now() },
      { new: true }
    ).populate('blog', 'title');

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    res.status(200).json({
      message: 'Comment approved successfully',
      comment
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const unapproveComment = async (req, res) => {
  try {
    const comment = await Comment.findByIdAndUpdate(
      req.params.id,
      { isApproved: false, updatedAt: Date.now() },
      { new: true }
    ).populate('blog', 'title');

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    res.status(200).json({
      message: 'Comment unapproved successfully',
      comment
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findByIdAndDelete(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    res.status(200).json({
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
