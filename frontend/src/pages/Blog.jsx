import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  AppBar,
  Toolbar,
  Tabs,
  Tab,
  Container,
  CircularProgress,
  Alert,
  Avatar,
  Snackbar,
  CardActions,
} from '@mui/material';
import {
  CalendarToday,
  Person,
  Favorite,
  Add,
  Search,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const Blog = () => {
  const [blogPosts, setBlogPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [newBlog, setNewBlog] = useState({
    title: '',
    content: '',
    category: 'parenting',
    tags: [],
    image: '',
  });

  const { user } = useAuth();

  // Fetch blogs from backend
  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/blogs');
      if (!response.ok) {
        throw new Error('Failed to fetch blogs');
      }
      const data = await response.json();
      setBlogPosts(data);
    } catch (err) {
      setError('Failed to fetch blogs: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  // Create new blog post
  const handleCreateBlog = async () => {
    if (!newBlog.title.trim() || !newBlog.content.trim()) {
      setError('Title and content are required');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please login to create a blog');
        return;
      }

      const response = await fetch('/api/blogs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: newBlog.title.trim(),
          content: newBlog.content.trim(),
          category: newBlog.category,
          tags: newBlog.tags.filter(tag => tag.trim() !== ''),
          image: newBlog.image.trim(),
        })
      });

      const data = await response.json();

      if (response.ok) {
        setBlogPosts([data, ...blogPosts]);
        setOpenDialog(false);
        setNewBlog({
          title: '',
          content: '',
          category: 'parenting',
          tags: [],
          image: '',
        });
        setSuccess('Blog post created successfully!');
        setError('');
      } else {
        setError(data.message || 'Failed to create blog post');
      }
    } catch (err) {
      setError('Network error: ' + err.message);
    }
  };

  // Handle like functionality
  const handleLike = async (blogId) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please login to like posts');
        return;
      }

      const response = await fetch(`/api/blogs/${blogId}/like`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const updatedBlog = await response.json();
        setBlogPosts(blogPosts.map(post =>
          post._id === blogId ? updatedBlog : post
        ));
      } else {
        setError('Failed to like post');
      }
    } catch (err) {
      setError('Network error: ' + err.message);
    }
  };

  // Filter posts based on selections
  const filteredPosts = blogPosts.filter(post => {
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
    const matchesSearch = searchTerm === '' ||
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.content.toLowerCase().includes(searchTerm.toLowerCase());

    let matchesTab = true;
    if (activeTab === 1) matchesTab = post.featured;
    if (activeTab === 2) {
      // Popular - posts with most likes
      matchesTab = post.likes && post.likes.length > 2;
    }
    if (activeTab === 3) {
      // Recent - posts from last 7 days
      const postDate = new Date(post.createdAt);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      matchesTab = postDate > weekAgo;
    }

    return matchesCategory && matchesSearch && matchesTab;
  });

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'pregnancy', label: 'Pregnancy' },
    { value: 'parenting', label: 'Parenting Tips' },
    { value: 'health', label: 'Health & Wellness' },
    { value: 'nutrition', label: 'Nutrition' },
    { value: 'activities', label: 'Activities' },
  ];

  const tabLabels = ['All Articles', 'Featured', 'Popular', 'Recent'];

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Calculate read time
  const calculateReadTime = (content) => {
    const wordsPerMinute = 200;
    const words = content.split(/\s+/).length;
    return Math.ceil(words / wordsPerMinute) || 1;
  };

  // Handle tag input
  const handleTagsChange = (e) => {
    const tagString = e.target.value;
    const tagsArray = tagString.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
    setNewBlog({ ...newBlog, tags: tagsArray });
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ flex: 1, minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Header Section */}
      <Box sx={{ bgcolor: 'primary.main', color: 'white', py: 6 }}>
        <Container maxWidth="lg">
          <Typography
            variant="h3"
            component="h1"
            gutterBottom
            fontWeight="bold"
            textAlign="center"
          >
            Her Blog
          </Typography>
          <Typography
            variant="h6"
            textAlign="center"
            sx={{ opacity: 0.9, maxWidth: '600px', mx: 'auto' }}
          >
            Share your stories, read experiences from other mothers, and grow together
          </Typography>
        </Container>
      </Box>

      {/* Tabs Section */}
      <AppBar position="static" color="default" elevation={1}>
        <Toolbar sx={{ justifyContent: 'center' }}>
          <Tabs
            value={activeTab}
            onChange={(e, newValue) => setActiveTab(newValue)}
            textColor="inherit"
            sx={{
              '& .MuiTab-root': { color: 'white' },
              '& .Mui-selected': { color: 'white' },
            }}
            indicatorColor="primary"
          >
            {tabLabels.map((label, index) => (
              <Tab key={index} label={label} />
            ))}
          </Tabs>
        </Toolbar>
      </AppBar>

      {/* Main Content */}
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {/* Filters and Search */}
        <Box sx={{ mb: 4 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Search articles..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                variant="outlined"
                InputProps={{
                  startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={selectedCategory}
                  label="Category"
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  {categories.map(category => (
                    <MenuItem key={category.value} value={category.value}>
                      {category.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              {user ? (
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() => setOpenDialog(true)}
                  fullWidth
                >
                  New Post
                </Button>
              ) : (
                <Button
                  variant="outlined"
                  fullWidth
                  disabled
                >
                  Login to Post
                </Button>
              )}
            </Grid>
          </Grid>
        </Box>

        {/* Blog Posts Grid */}
        <Grid container spacing={3}>
          {filteredPosts.map((post) => (
            <Grid item xs={12} key={post._id}>
              <Card sx={{
                mb: 3,
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4
                }
              }}>
                {post.image && (
                  <CardContent sx={{ p: 0 }}>
                    <Box
                      component="img"
                      src={post.image}
                      alt={post.title}
                      sx={{
                        width: '100%',
                        height: 300,
                        objectFit: 'cover'
                      }}
                    />
                  </CardContent>
                )}
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Chip
                      label={post.category}
                      color="primary"
                      size="small"
                    />
                    {post.featured && (
                      <Chip
                        label="Featured"
                        color="secondary"
                        size="small"
                      />
                    )}
                  </Box>

                  <Typography variant="h4" gutterBottom sx={{ lineHeight: 1.3, mb: 3 }}>
                    {post.title}
                  </Typography>

                  {/* Full Content Display */}
                  <Box sx={{ mb: 3 }}>
                    <Typography
                      variant="body1"
                      sx={{
                        lineHeight: 1.8,
                        whiteSpace: 'pre-wrap',
                        fontSize: '1.1rem'
                      }}
                    >
                      {post.content}
                    </Typography>
                  </Box>

                  {/* Author and Date */}
                  <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Avatar sx={{ width: 32, height: 32 }}>
                          {post.author?.name?.charAt(0) || 'U'}
                        </Avatar>
                        <Typography variant="body1" fontWeight="500">
                          {post.author?.name || 'Unknown User'}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CalendarToday fontSize="small" color="action" />
                        <Typography variant="body2">
                          {formatDate(post.createdAt)}
                        </Typography>
                        <Typography variant="body2">•</Typography>
                        <Typography variant="body2">
                          {calculateReadTime(post.content)} min read
                        </Typography>
                      </Box>
                    </Box>

                    {/* Like Button Only */}
                    <IconButton
                      onClick={() => handleLike(post._id)}
                      color={post.likes?.includes(user?._id) ? 'error' : 'default'}
                      disabled={!user}
                      size="large"
                    >
                      <Favorite />
                      <Typography variant="body2" sx={{ ml: 1 }}>
                        {post.likes?.length || 0}
                      </Typography>
                    </IconButton>
                  </Box>

                  {/* Tags */}
                  {post.tags && post.tags.length > 0 && (
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      {post.tags.map((tag, index) => (
                        <Chip
                          key={index}
                          label={tag}
                          size="medium"
                          variant="outlined"
                        />
                      ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* No Results Message */}
        {filteredPosts.length === 0 && !loading && (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              {blogPosts.length === 0 ? 'No articles yet. Be the first to share your story!' : 'No articles found.'}
            </Typography>
            {blogPosts.length > 0 && (
              <Button
                variant="outlined"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchTerm('');
                  setActiveTab(0);
                }}
              >
                Clear Filters
              </Button>
            )}
            {blogPosts.length === 0 && user && (
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setOpenDialog(true)}
                sx={{ mt: 2 }}
              >
                Write First Article
              </Button>
            )}
          </Box>
        )}
      </Container>

      {/* Create Blog Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Share Your Story</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Article Title *"
            fullWidth
            variant="outlined"
            value={newBlog.title}
            onChange={(e) => setNewBlog({ ...newBlog, title: e.target.value })}
            sx={{ mb: 2 }}
            placeholder="What's your story about?"
            error={!newBlog.title.trim()}
            helperText={!newBlog.title.trim() ? "Title is required" : ""}
          />

          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Category *</InputLabel>
            <Select
              value={newBlog.category}
              label="Category *"
              onChange={(e) => setNewBlog({ ...newBlog, category: e.target.value })}
            >
              {categories.filter(c => c.value !== 'all').map(category => (
                <MenuItem key={category.value} value={category.value}>
                  {category.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            margin="dense"
            label="Tags"
            fullWidth
            variant="outlined"
            value={newBlog.tags.join(', ')}
            onChange={handleTagsChange}
            sx={{ mb: 2 }}
            placeholder="parenting, tips, motherhood"
            helperText="Separate tags with commas"
          />

          <TextField
            margin="dense"
            label="Image URL"
            fullWidth
            variant="outlined"
            value={newBlog.image}
            onChange={(e) => setNewBlog({ ...newBlog, image: e.target.value })}
            sx={{ mb: 2 }}
            placeholder="https://example.com/image.jpg"
            helperText="Optional cover image for your article"
          />

          <TextField
            margin="dense"
            label="Your Story *"
            fullWidth
            multiline
            rows={12}
            variant="outlined"
            value={newBlog.content}
            onChange={(e) => setNewBlog({ ...newBlog, content: e.target.value })}
            placeholder="Share your experiences, tips, and stories with other mothers..."
            error={!newBlog.content.trim()}
            helperText={!newBlog.content.trim() ? "Content is required" : "Write from your heart - your full story will be visible to readers"}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button
            onClick={handleCreateBlog}
            variant="contained"
            disabled={!newBlog.title.trim() || !newBlog.content.trim()}
          >
            Publish Story
          </Button>
        </DialogActions>
      </Dialog>

      {/* Success Snackbar */}
      <Snackbar
        open={!!success}
        autoHideDuration={6000}
        onClose={() => setSuccess('')}
        message={success}
      />
    </Box>
  );
};

export default Blog;