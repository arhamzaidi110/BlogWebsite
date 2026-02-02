import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';

export const getDashboardStats = async (req, res) => {
  try {
    const totalBlogs = await Blog.countDocuments();
    const publishedBlogs = await Blog.countDocuments({ isPublished: true });
    const draftBlogs = await Blog.countDocuments({ isPublished: false });
    const totalComments = await Comment.countDocuments();
    const approvedComments = await Comment.countDocuments({ isApproved: true });
    const unapprovedComments = await Comment.countDocuments({ isApproved: false });

    const recentBlogs = await Blog.find()
      .populate('author', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      message: 'Dashboard stats fetched successfully',
      stats: {
        blogs: totalBlogs,
        publishedBlogs,
        draftBlogs,
        comments: totalComments,
        approvedComments,
        unapprovedComments
      },
      recentBlogs
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getDrafts = async (req, res) => {
  try {
    const drafts = await Blog.find({ isPublished: false })
      .populate('author', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: 'Drafts fetched successfully',
      count: drafts.length,
      drafts
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getPublishedBlogs = async (req, res) => {
  try {
    const publishedBlogs = await Blog.find({ isPublished: true })
      .populate('author', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: 'Published blogs fetched successfully',
      count: publishedBlogs.length,
      publishedBlogs
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
