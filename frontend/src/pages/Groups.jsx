import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  AvatarGroup,
  Avatar,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Snackbar,
  Alert,
  CircularProgress,
  AppBar,
  Toolbar,
  IconButton,
  Drawer,
  Fab,
  Tabs,
  Tab,
  Container
} from '@mui/material';
import {
  LocationOn,
  Add,
  Group,
  Public,
  School,
  Favorite,
  Send,
  Close,
  Chat,
  ExitToApp,
  AdminPanelSettings,
  Search
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Groups = () => {
  const [groups, setGroups] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [chatDrawerOpen, setChatDrawerOpen] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const messagesEndRef = useRef(null);

  const [newGroup, setNewGroup] = useState({
    name: '',
    description: '',
    location: '',
    category: 'support',
    image: '',
  });

  const { user } = useAuth();

  // Fetch groups from backend
  useEffect(() => {
    fetchGroups();
  }, []);

  // Scroll to bottom of messages
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchGroups = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/groups');
      setGroups(response.data);
    } catch (error) {
      showSnackbar('Error fetching groups', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchGroupMessages = async (groupId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/groups/${groupId}/messages`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setMessages(response.data);
    } catch (error) {
      showSnackbar('Error fetching messages', 'error');
    }
  };

  const handleJoinGroup = async (groupId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`/api/groups/${groupId}/join`, {}, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      setGroups(prevGroups => 
        prevGroups.map(group => 
          group._id === groupId ? response.data : group
        )
      );
      showSnackbar('Successfully joined group!', 'success');
    } catch (error) {
      showSnackbar(error.response?.data?.message || 'Error joining group', 'error');
    }
  };

  const handleLeaveGroup = async (groupId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`/api/groups/${groupId}/leave`, {}, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      setGroups(prevGroups => 
        prevGroups.map(group => 
          group._id === groupId ? response.data : group
        )
      );
      
      if (selectedGroup && selectedGroup._id === groupId) {
        setChatDrawerOpen(false);
        setSelectedGroup(null);
      }
      
      showSnackbar('Successfully left group!', 'success');
    } catch (error) {
      showSnackbar(error.response?.data?.message || 'Error leaving group', 'error');
    }
  };

  const handleCreateGroup = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('/api/groups', newGroup, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      setGroups(prevGroups => [response.data, ...prevGroups]);
      setOpenDialog(false);
      setNewGroup({
        name: '',
        description: '',
        location: '',
        category: 'support',
        image: '',
      });
      showSnackbar('Group created successfully!', 'success');
    } catch (error) {
      showSnackbar('Error creating group', 'error');
    }
  };

  const handleOpenChat = async (group) => {
    setSelectedGroup(group);
    setChatDrawerOpen(true);
    await fetchGroupMessages(group._id);
  };

  const handleCloseChat = () => {
    setChatDrawerOpen(false);
    setSelectedGroup(null);
    setMessages([]);
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedGroup) return;

    try {
      setSendingMessage(true);
      const token = localStorage.getItem('token');
      
      const response = await axios.post(`/api/groups/${selectedGroup._id}/messages`, {
        content: newMessage.trim()
      }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      setMessages(prev => [...prev, response.data]);
      setNewMessage('');
      
      setGroups(prevGroups => 
        prevGroups.map(group => 
          group._id === selectedGroup._id 
            ? { ...group, lastActivity: new Date() }
            : group
        )
      );
      
    } catch (error) {
      showSnackbar('Error sending message', 'error');
    } finally {
      setSendingMessage(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const isUserMember = (group) => {
    if (!user) return false;
    
    if (!group.members || !Array.isArray(group.members)) {
      return false;
    }

    const userId = user.id || user._id;
    
    if (!userId) return false;

    return group.members.some(member => {
      let memberId;
      
      if (typeof member === 'string') {
        memberId = member;
      } else if (member && typeof member === 'object') {
        memberId = member._id || member.id;
      } else {
        return false;
      }
      
      return String(memberId) === String(userId);
    });
  };

  const isUserAdmin = (group) => {
    if (!user || !group.admin) return false;
    
    const userId = user.id || user._id;
    
    if (typeof group.admin === 'string') {
      return group.admin === userId;
    } else if (group.admin && typeof group.admin === 'object') {
      const adminId = group.admin._id || group.admin.id;
      return adminId === userId;
    }
    return false;
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'support': return <Favorite />;
      case 'playgroup': return <Group />;
      case 'educational': return <School />;
      case 'social': return <Public />;
      default: return <Group />;
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'support': return 'primary';
      case 'playgroup': return 'secondary';
      case 'educational': return 'success';
      case 'social': return 'warning';
      default: return 'default';
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const filteredGroups = groups.filter(group => {
    const matchesCategory = selectedCategory === 'all' || group.category === selectedCategory;
    const matchesSearch = searchTerm === '' || 
      group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (group.description && group.description.toLowerCase().includes(searchTerm.toLowerCase()));
    
    let matchesTab = true;
    if (activeTab === 1) {
      matchesTab = isUserMember(group);
    } else if (activeTab === 2) {
      matchesTab = group.members && group.members.length > 2;
    }

    return matchesCategory && matchesSearch && matchesTab;
  });

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'support', label: 'Support Groups' },
    { value: 'playgroup', label: 'Playgroups' },
    { value: 'educational', label: 'Educational' },
    { value: 'social', label: 'Social' },
  ];

  const tabLabels = ['All Groups', 'My Groups', 'Popular'];

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Header */}
      <Box sx={{ bgcolor: 'primary.main', color: 'white', py: 4 }}>
        <Container maxWidth="lg">
          <Typography variant="h3" component="h1" gutterBottom fontWeight="bold" textAlign="center">
            Her Group
          </Typography>
          <Typography variant="h6" textAlign="center" sx={{ opacity: 0.9 }}>
            Connect, Share, and Grow with Mothers in Your Community
          </Typography>
        </Container>
      </Box>

      {/* Tabs */}
      <AppBar position="static" color="default" elevation={1}>
        <Toolbar sx={{ justifyContent: 'center' }}>
          <Tabs
            value={activeTab}
            onChange={(e, newValue) => setActiveTab(newValue)}
            textColor="primary"
            indicatorColor="primary"
          >
            {tabLabels.map((label, index) => (
              <Tab key={index} label={label} />
            ))}
          </Tabs>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Filters and Search */}
        <Box sx={{ mb: 4 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Search groups..."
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
                  sx={{ height: '56px' }}
                >
                  Create Group
                </Button>
              ) : (
                <Button
                  variant="outlined"
                  fullWidth
                  disabled
                  sx={{ height: '56px' }}
                >
                  Login to Create
                </Button>
              )}
            </Grid>
          </Grid>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress size={60} />
          </Box>
        ) : (
          <>
            {/* Groups Grid */}
            <Grid container spacing={3}>
              {filteredGroups.map((group) => {
                const userIsMember = isUserMember(group);
                const userIsAdmin = isUserAdmin(group);
                
                return (
                  <Grid item xs={12} sm={6} lg={4} key={group._id}>
                    <Card sx={{ 
                      height: '100%', 
                      display: 'flex', 
                      flexDirection: 'column',
                      transition: 'all 0.3s ease',
                      border: userIsMember ? '2px solid #4CAF50' : 'none',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: 4
                      }
                    }}>
                      {group.image && (
                        <Box
                          component="img"
                          src={group.image}
                          alt={group.name}
                          sx={{
                            width: '100%',
                            height: 160,
                            objectFit: 'cover'
                          }}
                        />
                      )}
                      <CardContent sx={{ flexGrow: 1, p: 3 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                          <Chip
                            icon={getCategoryIcon(group.category)}
                            label={categories.find(c => c.value === group.category)?.label}
                            color={getCategoryColor(group.category)}
                            size="small"
                          />
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {userIsAdmin && (
                              <AdminPanelSettings fontSize="small" color="primary" />
                            )}
                            <Chip
                              label={`${group.members?.length || 0} members`}
                              variant="outlined"
                              size="small"
                            />
                            {userIsMember && (
                              <Chip
                                label="Member"
                                color="success"
                                size="small"
                              />
                            )}
                          </Box>
                        </Box>

                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                          {group.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" paragraph sx={{ lineHeight: 1.6 }}>
                          {group.description}
                        </Typography>
                        
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                          <LocationOn fontSize="small" color="action" />
                          <Typography variant="body2">{group.location}</Typography>
                        </Box>
                        
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                          <AvatarGroup max={4} sx={{ justifyContent: 'flex-start' }}>
                            {group.members?.slice(0, 4).map((member, index) => (
                              <Avatar 
                                key={index} 
                                sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}
                                src={member.avatar}
                              >
                                {member.name?.charAt(0) || 'U'}
                              </Avatar>
                            ))}
                          </AvatarGroup>
                          
                          <Typography variant="caption" color="text.secondary">
                            {formatDate(group.lastActivity || group.createdAt)}
                          </Typography>
                        </Box>
                      </CardContent>
                      <CardActions sx={{ p: 2, pt: 0, gap: 1 }}>
                        {userIsMember ? (
                          <>
                            <Button 
                              variant="contained"
                              startIcon={<Chat />}
                              onClick={() => handleOpenChat(group)}
                              sx={{ flex: 1 }}
                            >
                              Chat
                            </Button>
                            <Button 
                              variant="outlined" 
                              color="error"
                              onClick={() => handleLeaveGroup(group._id)}
                              sx={{ minWidth: 'auto', px: 2 }}
                            >
                              <ExitToApp />
                            </Button>
                          </>
                        ) : (
                          <Button 
                            variant="contained" 
                            fullWidth
                            onClick={() => handleJoinGroup(group._id)}
                            startIcon={<Group />}
                          >
                            Join Group
                          </Button>
                        )}
                      </CardActions>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>

            {/* No Results */}
            {filteredGroups.length === 0 && !loading && (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Typography variant="h5" color="text.secondary" gutterBottom>
                  No groups found
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                  {activeTab === 1 ? "You haven't joined any groups yet." : "No groups match your search criteria."}
                </Typography>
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
              </Box>
            )}
          </>
        )}

        {/* Create Group Dialog */}
        <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>
            Create New Group
          </DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Group Name *"
              fullWidth
              variant="outlined"
              value={newGroup.name}
              onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
              sx={{ mb: 2 }}
            />
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Category *</InputLabel>
              <Select
                value={newGroup.category}
                label="Category *"
                onChange={(e) => setNewGroup({ ...newGroup, category: e.target.value })}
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
              label="Location *"
              fullWidth
              variant="outlined"
              value={newGroup.location}
              onChange={(e) => setNewGroup({ ...newGroup, location: e.target.value })}
              sx={{ mb: 2 }}
            />
            <TextField
              margin="dense"
              label="Group Image URL"
              fullWidth
              variant="outlined"
              value={newGroup.image}
              onChange={(e) => setNewGroup({ ...newGroup, image: e.target.value })}
              sx={{ mb: 2 }}
              helperText="Optional: Add a cover image for your group"
            />
            <TextField
              margin="dense"
              label="Description *"
              fullWidth
              multiline
              rows={3}
              variant="outlined"
              value={newGroup.description}
              onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
              helperText="Describe your group's purpose and activities"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button 
              onClick={handleCreateGroup} 
              variant="contained"
              disabled={!newGroup.name || !newGroup.description || !newGroup.location}
            >
              Create Group
            </Button>
          </DialogActions>
        </Dialog>

        {/* Chat Drawer */}
        <Drawer
          anchor="right"
          open={chatDrawerOpen}
          onClose={handleCloseChat}
          PaperProps={{
            sx: { width: { xs: '100%', sm: 400 }, display: 'flex', flexDirection: 'column' }
          }}
        >
          {selectedGroup && (
            <>
              {/* Chat Header */}
              <AppBar position="static" color="primary">
                <Toolbar>
                  <IconButton
                    edge="start"
                    color="inherit"
                    onClick={handleCloseChat}
                    sx={{ mr: 2 }}
                  >
                    <Close />
                  </IconButton>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6" noWrap>
                      {selectedGroup.name}
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.8 }}>
                      {selectedGroup.members?.length || 0} members
                    </Typography>
                  </Box>
                  <IconButton
                    color="inherit"
                    onClick={() => handleLeaveGroup(selectedGroup._id)}
                  >
                    <ExitToApp />
                  </IconButton>
                </Toolbar>
              </AppBar>

              {/* Messages Area */}
              <Box sx={{ flex: 1, overflow: 'auto', p: 2, bgcolor: 'grey.50' }}>
                {messages.length === 0 ? (
                  <Box sx={{ textAlign: 'center', mt: 4 }}>
                    <Typography color="text.secondary">
                      No messages yet. Start the conversation!
                    </Typography>
                  </Box>
                ) : (
                  messages.map((message, index) => (
                    <Box
                      key={message._id || index}
                      sx={{
                        display: 'flex',
                        justifyContent: message.sender?._id === user?.id ? 'flex-end' : 'flex-start',
                        mb: 2
                      }}
                    >
                      <Box
                        sx={{
                          maxWidth: '70%',
                          bgcolor: message.sender?._id === user?.id ? 'primary.main' : 'white',
                          color: message.sender?._id === user?.id ? 'white' : 'text.primary',
                          borderRadius: 2,
                          p: 2,
                          boxShadow: 1
                        }}
                      >
                        {message.sender?._id !== user?.id && (
                          <Typography variant="caption" sx={{ opacity: 0.8, display: 'block', mb: 0.5 }}>
                            {message.sender?.name || 'Unknown User'}
                          </Typography>
                        )}
                        <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                          {message.content}
                        </Typography>
                        <Typography 
                          variant="caption" 
                          sx={{ 
                            opacity: 0.7, 
                            display: 'block', 
                            mt: 0.5,
                            textAlign: 'right'
                          }}
                        >
                          {formatTime(message.timestamp)}
                        </Typography>
                      </Box>
                    </Box>
                  ))
                )}
                <div ref={messagesEndRef} />
              </Box>

              {/* Message Input */}
              <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider', bgcolor: 'white' }}>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <TextField
                    fullWidth
                    variant="outlined"
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={sendingMessage}
                    size="small"
                  />
                  <IconButton 
                    color="primary" 
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim() || sendingMessage}
                  >
                    <Send />
                  </IconButton>
                </Box>
              </Box>
            </>
          )}
        </Drawer>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={handleCloseSnackbar}
        >
          <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>

      {/* Floating Action Button for Mobile */}
      <Fab
        color="primary"
        aria-label="create group"
        sx={{
          position: 'fixed',
          bottom: 16,
          right: 16,
          display: { xs: 'flex', md: 'none' }
        }}
        onClick={() => setOpenDialog(true)}
      >
        <Add />
      </Fab>
    </Box>
  );
};

export default Groups;