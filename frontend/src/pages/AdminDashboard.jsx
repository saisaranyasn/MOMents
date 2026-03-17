import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Container,
  Grid,
  Card,
  CardContent,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
  CircularProgress,
  useTheme,
  useMediaQuery,
  Tab,
  Tabs,
  AppBar,
  Toolbar,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  Pagination,
} from '@mui/material';
import {
  People,
  PostAdd,
  LibraryBooks,
  Group,
  TrendingUp,
  Delete,
  Visibility,
  Refresh,
  Dashboard,
  Security,
  Email,
  CalendarToday,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [activeTab, setActiveTab] = useState(0);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPosts: 0,
    totalBlogs: 0,
    totalGroups: 0,
    newUsers: 0,
    activeUsers: 0
  });
  const [users, setUsers] = useState([]);
  const [activities, setActivities] = useState({ recentPosts: [], recentUsers: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userDialogOpen, setUserDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [actionLoading, setActionLoading] = useState(false);

  // Check if user is admin
  useEffect(() => {
    if (user && user.role !== 'admin') {
      navigate('/');
    }
  }, [user, navigate]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const [statsRes, usersRes, activitiesRes] = await Promise.all([
        axios.get('/api/admin/stats', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`/api/admin/users?page=${currentPage}&limit=8`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('/api/admin/activities', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setStats(statsRes.data);
      setUsers(usersRes.data.users);
      setTotalPages(usersRes.data.totalPages);
      setActivities(activitiesRes.data);
      setError('');
    } catch (err) {
      console.error('Error fetching admin data:', err);
      if (err.response?.status === 403) {
        setError('Access denied. Admin privileges required.');
      } else if (err.response?.status === 401) {
        setError('Please log in again.');
        navigate('/login');
      } else {
        setError('Failed to load dashboard data. Please check if the server is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchDashboardData();
    }
  }, [user, currentPage]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleViewUser = async (userId) => {
    try {
      setActionLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/admin/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelectedUser(response.data);
      setUserDialogOpen(true);
      setError('');
    } catch (err) {
      console.error('Error fetching user:', err);
      setError('Failed to load user details');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateRole = async (userId, newRole) => {
    try {
      setActionLoading(true);
      const token = localStorage.getItem('token');
      await axios.put(`/api/admin/users/${userId}/role`, 
        { role: newRole },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setUsers(users.map(user => 
        user._id === userId ? { ...user, role: newRole } : user
      ));
      
      if (selectedUser && selectedUser._id === userId) {
        setSelectedUser({ ...selectedUser, role: newRole });
      }
      
      setError('');
    } catch (err) {
      console.error('Error updating role:', err);
      setError('Failed to update user role');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        setActionLoading(true);
        const token = localStorage.getItem('token');
        await axios.delete(`/api/admin/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        setUsers(users.filter(user => user._id !== userId));
        if (selectedUser && selectedUser._id === userId) {
          setUserDialogOpen(false);
        }
        setError('');
      } catch (err) {
        console.error('Error deleting user:', err);
        setError('Failed to delete user');
      } finally {
        setActionLoading(false);
      }
    }
  };

  const handlePageChange = (event, value) => {
    setCurrentPage(value);
  };

  const StatCard = ({ icon, title, value, subtitle, color }) => (
    <Card 
      sx={{ 
        height: '100%',
        background: `linear-gradient(135deg, ${color}15, ${color}25)`,
        border: `1px solid ${color}30`,
        transition: 'all 0.3s ease',
      }}
    >
      <CardContent sx={{ 
        p: { xs: 2, sm: 3 }, 
        textAlign: 'center',
      }}>
        <Box sx={{ 
          display: 'inline-flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          width: { xs: 50, sm: 60 },
          height: { xs: 50, sm: 60 },
          borderRadius: '50%',
          bgcolor: `${color}15`,
          mb: 2
        }}>
          {React.cloneElement(icon, { 
            sx: { 
              fontSize: { xs: 24, sm: 30 }, 
              color: color 
            } 
          })}
        </Box>
        <Typography 
          variant={isMobile ? "h5" : "h4"} 
          component="div" 
          fontWeight="bold" 
          gutterBottom
        >
          {value.toLocaleString()}
        </Typography>
        <Typography 
          variant={isMobile ? "subtitle1" : "h6"} 
          component="div" 
          gutterBottom
        >
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '60vh',
        flexDirection: 'column',
        gap: 2
      }}>
        <CircularProgress size={60} />
        <Typography variant="h6" color="text.secondary">
          Loading Admin Dashboard...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f8f9fa', pb: 4 }}>
      {/* Header */}
      <AppBar position="static" elevation={0} sx={{ backgroundColor: 'white', color: 'text.primary' }}>
        <Toolbar sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexGrow: 1 }}>
            <Security sx={{ fontSize: { xs: 28, sm: 32 }, color: 'primary.main' }} />
            <Box>
              <Typography variant="h5" component="h1" fontWeight="bold">
                Admin Dashboard
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                Manage your MOMents community
              </Typography>
            </Box>
          </Box>
          <Button
            startIcon={<Refresh />}
            onClick={fetchDashboardData}
            variant="outlined"
            size={isMobile ? "small" : "medium"}
            disabled={actionLoading}
          >
            Refresh
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 3, px: { xs: 1, sm: 2, md: 3 } }}>
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {/* Stats Overview */}
        <Grid container spacing={2} sx={{ mb: 4 }}>
          <Grid item xs={6} sm={4} md={2.4}>
            <StatCard
              icon={<People />}
              title="Total Users"
              value={stats.totalUsers}
              subtitle="Registered members"
              color={theme.palette.primary.main}
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2.4}>
            <StatCard
              icon={<PostAdd />}
              title="Posts"
              value={stats.totalPosts}
              subtitle="Community posts"
              color={theme.palette.secondary.main}
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2.4}>
            <StatCard
              icon={<LibraryBooks />}
              title="Blogs"
              value={stats.totalBlogs}
              subtitle="Published articles"
              color={theme.palette.success.main}
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2.4}>
            <StatCard
              icon={<Group />}
              title="Groups"
              value={stats.totalGroups}
              subtitle="Support groups"
              color={theme.palette.warning.main}
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2.4}>
            <StatCard
              icon={<TrendingUp />}
              title="New Users"
              value={stats.newUsers}
              subtitle="Last 7 days"
              color={theme.palette.info.main}
            />
          </Grid>
        </Grid>

        {/* Tabs Section */}
        <Paper elevation={2} sx={{ borderRadius: 2, overflow: 'hidden', mb: 3 }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            sx={{
              borderBottom: 1,
              borderColor: 'divider',
              backgroundColor: 'background.paper',
            }}
            variant={isMobile ? "scrollable" : "standard"}
            scrollButtons={isMobile ? "auto" : false}
          >
            <Tab icon={<Dashboard />} iconPosition="start" label="Overview" />
            <Tab icon={<People />} iconPosition="start" label="Users" />
            <Tab icon={<TrendingUp />} iconPosition="start" label="Activity" />
          </Tabs>

          <Box sx={{ p: { xs: 2, sm: 3 } }}>
            {/* Overview Tab */}
            {activeTab === 0 && (
              <Grid container spacing={3}>
                <Grid item xs={12} lg={6}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Platform Insights
                      </Typography>
                      <List dense>
                        <ListItem>
                          <ListItemText 
                            primary="User Growth Rate" 
                            secondary={`${stats.newUsers} new users this week`} 
                          />
                          <Chip 
                            label={`+${stats.totalUsers > 0 ? Math.round((stats.newUsers / stats.totalUsers) * 100) : 0}%`} 
                            color="success" 
                            size="small" 
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText 
                            primary="Active User Rate" 
                            secondary={`${stats.activeUsers} active users (30 days)`} 
                          />
                          <Chip 
                            label={`${stats.totalUsers > 0 ? Math.round((stats.activeUsers / stats.totalUsers) * 100) : 0}%`} 
                            color="primary" 
                            size="small" 
                          />
                        </ListItem>
                      </List>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} lg={6}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Quick Actions
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Button 
                          variant="outlined" 
                          startIcon={<People />}
                          onClick={() => setActiveTab(1)}
                          size="large"
                        >
                          Manage Users
                        </Button>
                        <Button 
                          variant="outlined" 
                          startIcon={<TrendingUp />}
                          onClick={() => setActiveTab(2)}
                          size="large"
                        >
                          View Activity
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            )}

            {/* User Management Tab */}
            {activeTab === 1 && (
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      User Management
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {users.length} users • Page {currentPage} of {totalPages}
                    </Typography>
                  </Box>
                </Box>

                {users.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
                    <People sx={{ fontSize: 60, mb: 2, opacity: 0.5 }} />
                    <Typography variant="h6" gutterBottom>
                      No Users Found
                    </Typography>
                  </Box>
                ) : (
                  <>
                    <TableContainer component={Paper} elevation={1}>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>User</TableCell>
                            <TableCell>Email</TableCell>
                            <TableCell>Role</TableCell>
                            <TableCell>Joined</TableCell>
                            <TableCell>Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {users.map((userItem) => (
                            <TableRow key={userItem._id} hover>
                              <TableCell>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                  <Avatar>
                                    {userItem.name?.charAt(0).toUpperCase()}
                                  </Avatar>
                                  <Box>
                                    <Typography variant="subtitle2" fontWeight="bold">
                                      {userItem.name}
                                    </Typography>
                                  </Box>
                                </Box>
                              </TableCell>
                              <TableCell>{userItem.email}</TableCell>
                              <TableCell>
                                <Chip 
                                  label={userItem.role} 
                                  color={userItem.role === 'admin' ? 'secondary' : 'default'}
                                  size="small"
                                />
                              </TableCell>
                              <TableCell>
                                {new Date(userItem.createdAt).toLocaleDateString()}
                              </TableCell>
                              <TableCell>
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                  <IconButton 
                                    size="small" 
                                    color="primary"
                                    onClick={() => handleViewUser(userItem._id)}
                                    disabled={actionLoading}
                                  >
                                    <Visibility />
                                  </IconButton>
                                  <IconButton 
                                    size="small" 
                                    color="secondary"
                                    onClick={() => handleUpdateRole(
                                      userItem._id, 
                                      userItem.role === 'admin' ? 'user' : 'admin'
                                    )}
                                    disabled={actionLoading || userItem._id === user?._id}
                                  >
                                    <Security />
                                  </IconButton>
                                  <IconButton 
                                    size="small" 
                                    color="error"
                                    onClick={() => handleDeleteUser(userItem._id)}
                                    disabled={actionLoading || userItem._id === user?._id}
                                  >
                                    <Delete />
                                  </IconButton>
                                </Box>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>

                    {totalPages > 1 && (
                      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                        <Pagination 
                          count={totalPages} 
                          page={currentPage} 
                          onChange={handlePageChange}
                          color="primary"
                        />
                      </Box>
                    )}
                  </>
                )}
              </Box>
            )}

            {/* Activity Tab */}
            {activeTab === 2 && (
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Recent Users ({activities.recentUsers.length})
                      </Typography>
                      {activities.recentUsers.length === 0 ? (
                        <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                          No recent users
                        </Typography>
                      ) : (
                        <List>
                          {activities.recentUsers.slice(0, 5).map((userItem) => (
                            <ListItem key={userItem._id}>
                              <ListItemAvatar>
                                <Avatar>
                                  {userItem.name?.charAt(0).toUpperCase()}
                                </Avatar>
                              </ListItemAvatar>
                              <ListItemText
                                primary={userItem.name}
                                secondary={
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                                    <Email fontSize="small" />
                                    <Typography variant="body2">
                                      {userItem.email}
                                    </Typography>
                                  </Box>
                                }
                              />
                            </ListItem>
                          ))}
                        </List>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Recent Posts ({activities.recentPosts.length})
                      </Typography>
                      {activities.recentPosts.length === 0 ? (
                        <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                          No recent posts
                        </Typography>
                      ) : (
                        <List>
                          {activities.recentPosts.slice(0, 5).map((post) => (
                            <ListItem key={post._id}>
                              <ListItemAvatar>
                                <Avatar>
                                  {post.author?.name?.charAt(0).toUpperCase()}
                                </Avatar>
                              </ListItemAvatar>
                              <ListItemText
                                primary={post.title || 'Untitled Post'}
                                secondary={
                                  <Box sx={{ mt: 0.5 }}>
                                    <Typography variant="body2">
                                      By {post.author?.name}
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                                      <CalendarToday fontSize="small" />
                                      <Typography variant="caption">
                                        {new Date(post.createdAt).toLocaleDateString()}
                                      </Typography>
                                    </Box>
                                  </Box>
                                }
                              />
                            </ListItem>
                          ))}
                        </List>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            )}
          </Box>
        </Paper>
      </Container>

      {/* User Detail Dialog */}
      <Dialog open={userDialogOpen} onClose={() => setUserDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          User Details
        </DialogTitle>
        <DialogContent>
          {selectedUser && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Role"
                  value={selectedUser.role}
                  select
                  onChange={(e) => handleUpdateRole(selectedUser._id, e.target.value)}
                  disabled={actionLoading}
                  size="small"
                >
                  <MenuItem value="user">User</MenuItem>
                  <MenuItem value="admin">Admin</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Joined Date"
                  value={new Date(selectedUser.createdAt).toLocaleDateString()}
                  InputProps={{ readOnly: true }}
                  size="small"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Email"
                  value={selectedUser.email}
                  InputProps={{ readOnly: true }}
                  size="small"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Bio"
                  value={selectedUser.profile?.bio || 'No bio provided'}
                  multiline
                  rows={3}
                  InputProps={{ readOnly: true }}
                  size="small"
                />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUserDialogOpen(false)} disabled={actionLoading}>
            Close
          </Button>
          {selectedUser && selectedUser._id !== user?._id && (
            <Button 
              color="error"
              onClick={() => handleDeleteUser(selectedUser._id)}
              disabled={actionLoading}
              startIcon={<Delete />}
            >
              Delete User
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminDashboard;