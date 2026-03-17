import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Grid,
  Chip,
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Snackbar,
  Alert,
  Container,
} from '@mui/material';
import {
  Add,
  ThumbUp,
  Bookmark,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const ForumComponent = () => {
  const [posts, setPosts] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [newPost, setNewPost] = useState({
    title: '',
    content: '',
    category: 'general',
    tags: [],
    isAnonymous: false,
  });
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const { user } = useAuth();

  // Fetch posts from backend
  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/posts');
      setPosts(response.data);
    } catch (error) {
      console.error('Error fetching posts:', error);
      showSnackbar('Error fetching posts', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async () => {
    try {
      const response = await axios.post('/api/posts', newPost);
      setPosts([response.data, ...posts]);
      setOpenDialog(false);
      setNewPost({
        title: '',
        content: '',
        category: 'general',
        tags: [],
        isAnonymous: false,
      });
      showSnackbar('Post created successfully!', 'success');
    } catch (error) {
      console.error('Error creating post:', error);
      showSnackbar('Error creating post', 'error');
    }
  };

  const handleLike = async (postId) => {
    try {
      const response = await axios.post(`/api/posts/${postId}/like`);
      // Update the post in the local state
      setPosts(posts.map(post => 
        post._id === postId ? response.data : post
      ));
    } catch (error) {
      console.error('Error liking post:', error);
      showSnackbar('Error liking post', 'error');
    }
  };

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <Box>
      {/* Updated Header Section matching blog style */}
      <Box sx={{ bgcolor: 'primary.main', color: 'white', py: 6 }}>
        <Container maxWidth="lg">
          <Typography 
            variant="h3" 
            component="h1" 
            gutterBottom 
            fontWeight="bold"
            textAlign="center"
          >
            Her Post
          </Typography>
          <Typography 
            variant="h6" 
            textAlign="center" 
            sx={{ opacity: 0.9, maxWidth: '600px', mx: 'auto', mb: 3 }}
          >
            Share your stories, ask questions, and connect with other mothers
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setOpenDialog(true)}
              sx={{ 
                bgcolor: 'white',
                color: 'primary.main',
                '&:hover': {
                  bgcolor: 'grey.100',
                },
                borderRadius: '20px',
                px: 3,
                py: 1,
                textTransform: 'none',
                fontWeight: 'bold'
              }}
            >
              New Post
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Posts Section */}
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {loading ? (
          <Typography align="center">Loading posts...</Typography>
        ) : (
          <Grid container spacing={3}>
            {posts.map((post) => (
              <Grid item xs={12} key={post._id}>
                <Card sx={{ borderRadius: 2, boxShadow: 2 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                        {post.author?.name?.charAt(0) || 'U'}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle1">
                          {post.isAnonymous ? 'Anonymous' : post.author?.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </Typography>
                      </Box>
                      <Chip
                        label={post.category}
                        color="primary"
                        size="small"
                        sx={{ ml: 'auto' }}
                      />
                    </Box>

                    <Typography variant="h6" gutterBottom>
                      {post.title}
                    </Typography>
                    <Typography variant="body1" paragraph>
                      {post.content}
                    </Typography>

                    {post.tags && post.tags.length > 0 && (
                      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                        {post.tags.map((tag, index) => (
                          <Chip key={index} label={tag} size="small" variant="outlined" />
                        ))}
                      </Box>
                    )}

                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                      <IconButton onClick={() => handleLike(post._id)}>
                        <ThumbUp 
                          color={post.likes?.includes(user?.id) ? 'primary' : 'inherit'} 
                        />
                        <Typography sx={{ ml: 0.5 }}>
                          {post.likes?.length || 0}
                        </Typography>
                      </IconButton>
                      <IconButton sx={{ ml: 'auto' }}>
                        <Bookmark />
                      </IconButton>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Create New Post</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Title"
            fullWidth
            variant="outlined"
            value={newPost.title}
            onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
            sx={{ mb: 2 }}
          />
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Category</InputLabel>
            <Select
              value={newPost.category}
              label="Category"
              onChange={(e) => setNewPost({ ...newPost, category: e.target.value })}
            >
              <MenuItem value="pregnancy">Pregnancy</MenuItem>
              <MenuItem value="newborn">Newborn</MenuItem>
              <MenuItem value="toddler">Toddler</MenuItem>
              <MenuItem value="childcare">Childcare</MenuItem>
              <MenuItem value="general">General</MenuItem>
            </Select>
          </FormControl>
          <TextField
            margin="dense"
            label="Content"
            fullWidth
            multiline
            rows={4}
            variant="outlined"
            value={newPost.content}
            onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleCreatePost} variant="contained">
            Post
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};
export default ForumComponent;