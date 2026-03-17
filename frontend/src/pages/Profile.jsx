import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Avatar,
  Tabs,
  Tab,
  Chip,
  List,
  ListItem,
  ListItemText,
  Snackbar,
  Alert,
  MenuItem,
  CircularProgress,
  Divider,
  useTheme,
  useMediaQuery,
  Container,
  Paper,
} from '@mui/material';
import {
  Edit,
  Save,
  Cancel,
  ChildCare,
  LocationOn,
  Cake,
  Female,
  Person,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [newInterest, setNewInterest] = useState('');
  const [saving, setSaving] = useState(false);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'lg'));

  const [profileData, setProfileData] = useState({
    name: '',
    bio: '',
    location: '',
    children: [],
    interests: [],
  });

  // Initialize profile data when user loads
  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        bio: user.profile?.bio || '',
        location: user.profile?.location || '',
        children: user.profile?.children || [],
        interests: user.profile?.interests || [],
      });
    }
  }, [user]);

  const handleSave = async () => {
    try {
      setSaving(true);
      
      if (!profileData.name.trim()) {
        showSnackbar('Name is required', 'error');
        return;
      }

      const dataToSend = {
        name: profileData.name.trim(),
        bio: profileData.bio || '',
        location: profileData.location || '',
        children: profileData.children.map(child => ({
          name: child.name || '',
          birthDate: child.birthDate || null,
          gender: child.gender || ''
        })),
        interests: profileData.interests.filter(interest => interest.trim() !== '')
      };

      const token = localStorage.getItem('token');
      if (!token) {
        showSnackbar('Authentication required. Please log in again.', 'error');
        return;
      }

      const config = {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      };

      let response;
      try {
        response = await axios.put('/api/users/profile', dataToSend, config);
      } catch (putError) {
        response = await axios.post('/api/users/profile', dataToSend, config);
      }
      
      if (response.data && response.data.success) {
        if (updateProfile) {
          await updateProfile(response.data.user);
        }
        setIsEditing(false);
        showSnackbar('Profile updated successfully!', 'success');
      } else {
        showSnackbar(response.data?.message || 'Profile update failed', 'error');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      
      let errorMessage = 'Error updating profile';
      if (error.code === 'NETWORK_ERROR' || error.code === 'ECONNREFUSED') {
        errorMessage = 'Cannot connect to server. Please check if the server is running.';
      } else if (error.response) {
        errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
      } else if (error.request) {
        errorMessage = 'No response from server. Please check your connection.';
      } else {
        errorMessage = error.message || 'Unknown error occurred';
      }
      
      showSnackbar(errorMessage, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (user) {
      setProfileData({
        name: user.name || '',
        bio: user.profile?.bio || '',
        location: user.profile?.location || '',
        children: user.profile?.children || [],
        interests: user.profile?.interests || [],
      });
    }
    setNewInterest('');
    setIsEditing(false);
  };

  const addChild = () => {
    setProfileData({
      ...profileData,
      children: [...profileData.children, { 
        name: '', 
        birthDate: '', 
        gender: '' 
      }]
    });
  };

  const updateChild = (index, field, value) => {
    const updatedChildren = [...profileData.children];
    updatedChildren[index] = {
      ...updatedChildren[index],
      [field]: value
    };
    setProfileData({ ...profileData, children: updatedChildren });
  };

  const removeChild = (index) => {
    const updatedChildren = profileData.children.filter((_, i) => i !== index);
    setProfileData({ ...profileData, children: updatedChildren });
  };

  const handleAddInterest = () => {
    const trimmedInterest = newInterest.trim();
    if (trimmedInterest && !profileData.interests.includes(trimmedInterest)) {
      setProfileData({
        ...profileData,
        interests: [...profileData.interests, trimmedInterest]
      });
      setNewInterest('');
    }
  };

  const handleInterestKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddInterest();
    }
  };

  const removeInterest = (interestToRemove) => {
    setProfileData({
      ...profileData,
      interests: profileData.interests.filter(interest => interest !== interestToRemove)
    });
  };

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No birth date';
    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? 'Invalid date' : date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  if (!user) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '50vh',
        p: 3 
      }}>
        <Box sx={{ textAlign: 'center' }}>
          <CircularProgress size={60} />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Loading your profile...
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ 
      py: { xs: 2, sm: 3 },
      px: { xs: 1, sm: 2 },
      minHeight: '100vh'
    }}>
      {/* Header */}
      <Box sx={{ 
        mb: { xs: 2, sm: 3 },
        textAlign: { xs: 'center', sm: 'left' }
      }}>
        <Typography 
          variant="h4" 
          gutterBottom 
          color="primary" 
          fontWeight="bold"
          sx={{ 
            fontSize: { 
              xs: '1.5rem', 
              sm: '1.75rem', 
              md: '2.125rem' 
            } 
          }}
        >
          My Profile
        </Typography>
        <Typography 
          variant="body1" 
          color="text.secondary"
          sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}
        >
          Manage your personal information and preferences
        </Typography>
      </Box>

      <Grid container spacing={2}>
        {/* Profile Sidebar */}
        <Grid item xs={12} md={4} lg={3}>
          <Box sx={{ 
            position: { xs: 'static', md: 'sticky' },
            top: { md: 100 },
            mb: { xs: 2, md: 0 }
          }}>
            {/* Profile Card */}
            <Paper 
              elevation={3}
              sx={{ 
                mb: 2,
                borderRadius: 2,
                overflow: 'hidden'
              }}
            >
              <CardContent sx={{ 
                p: { xs: 2, sm: 3 },
                textAlign: 'center'
              }}>
                <Avatar
                  sx={{
                    width: { xs: 80, sm: 100, md: 120 },
                    height: { xs: 80, sm: 100, md: 120 },
                    mx: 'auto',
                    mb: 2,
                    bgcolor: 'primary.main',
                    fontSize: { xs: '1.5rem', sm: '2rem' },
                    fontWeight: 'bold'
                  }}
                >
                  {profileData.name.charAt(0).toUpperCase()}
                </Avatar>
                
                {isEditing ? (
                  <TextField
                    fullWidth
                    label="Name *"
                    value={profileData.name}
                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                    sx={{ mb: 2 }}
                    required
                    error={!profileData.name.trim()}
                    helperText={!profileData.name.trim() ? 'Name is required' : ''}
                    size="small"
                  />
                ) : (
                  <Typography 
                    variant="h6" 
                    gutterBottom 
                    sx={{ 
                      wordBreak: 'break-word',
                      fontSize: { xs: '1.1rem', sm: '1.25rem' }
                    }}
                  >
                    {profileData.name}
                  </Typography>
                )}

                <Box sx={{ 
                  display: 'flex', 
                  gap: 1, 
                  justifyContent: 'center', 
                  mb: 2, 
                  flexWrap: 'wrap' 
                }}>
                  <Chip 
                    icon={<Person fontSize="small" />} 
                    label="Member" 
                    color="primary" 
                    size={isMobile ? "small" : "medium"}
                  />
                  <Chip 
                    label={user.role || 'User'} 
                    variant="outlined" 
                    size={isMobile ? "small" : "medium"}
                  />
                </Box>

                <Divider sx={{ my: 2 }} />

                {/* Action Buttons */}
                <Box sx={{ 
                  display: 'flex', 
                  gap: 1, 
                  flexDirection: { xs: 'row', sm: 'column' },
                  flexWrap: { xs: 'wrap', sm: 'nowrap' }
                }}>
                  {isEditing ? (
                    <>
                      <Button
                        variant="contained"
                        startIcon={saving ? <CircularProgress size={16} /> : <Save />}
                        onClick={handleSave}
                        disabled={!profileData.name.trim() || saving}
                        fullWidth
                        size={isMobile ? "small" : "medium"}
                        sx={{ mb: 1 }}
                      >
                        {saving ? 'Saving...' : 'Save'}
                      </Button>
                      <Button
                        variant="outlined"
                        startIcon={<Cancel />}
                        onClick={handleCancel}
                        disabled={saving}
                        fullWidth
                        size={isMobile ? "small" : "medium"}
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="contained"
                      startIcon={<Edit />}
                      onClick={() => setIsEditing(true)}
                      fullWidth
                      size={isMobile ? "small" : "medium"}
                    >
                      Edit Profile
                    </Button>
                  )}
                </Box>
              </CardContent>
            </Paper>

            {/* Stats Card */}
            <Paper elevation={2} sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                <Typography 
                  variant="h6" 
                  gutterBottom 
                  color="primary"
                  sx={{ fontSize: { xs: '1rem', sm: '1.1rem' } }}
                >
                  Profile Summary
                </Typography>
                <List dense sx={{ '& .MuiListItem-root': { px: 0 } }}>
                  <ListItem>
                    <ListItemText 
                      primary="Member Since" 
                      secondary={user.joinedAt ? new Date(user.joinedAt).toLocaleDateString() : 'N/A'} 
                      primaryTypographyProps={{ fontSize: '0.9rem' }}
                      secondaryTypographyProps={{ fontSize: '0.85rem' }}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText 
                      primary="Children" 
                      secondary={profileData.children.length || 'None'} 
                      primaryTypographyProps={{ fontSize: '0.9rem' }}
                      secondaryTypographyProps={{ fontSize: '0.85rem' }}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText 
                      primary="Interests" 
                      secondary={profileData.interests.length || 'None'} 
                      primaryTypographyProps={{ fontSize: '0.9rem' }}
                      secondaryTypographyProps={{ fontSize: '0.85rem' }}
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Paper>
          </Box>
        </Grid>

        {/* Main Content Area */}
        <Grid item xs={12} md={8} lg={9}>
          <Paper 
            elevation={3}
            sx={{ 
              borderRadius: 2,
              minHeight: { xs: 'auto', md: '500px' }
            }}
          >
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
              {/* Tabs */}
              <Tabs
                value={activeTab}
                onChange={(e, newValue) => setActiveTab(newValue)}
                sx={{ 
                  mb: 3,
                  '& .MuiTab-root': {
                    fontSize: { xs: '0.8rem', sm: '0.9rem' },
                    minWidth: { xs: 'auto', sm: 100 },
                    px: { xs: 1, sm: 2 }
                  }
                }}
                variant={isMobile ? "scrollable" : "standard"}
                scrollButtons={isMobile ? "auto" : false}
                allowScrollButtonsMobile
              >
                <Tab label="About Me" />
                <Tab label={`Children (${profileData.children.length})`} />
                <Tab label={`Interests (${profileData.interests.length})`} />
              </Tabs>

              {/* Tab Content */}
              <Box sx={{ mt: 2 }}>
                {/* About Me Tab */}
                {activeTab === 0 && (
                  <Box>
                    <Typography 
                      variant="h6" 
                      gutterBottom 
                      color="primary"
                      sx={{ fontSize: { xs: '1.1rem', sm: '1.25rem' } }}
                    >
                      About Me
                    </Typography>
                    
                    {isEditing ? (
                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        label="Bio"
                        value={profileData.bio}
                        onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                        sx={{ mb: 3 }}
                        placeholder="Tell us about yourself..."
                        helperText={`${profileData.bio.length}/500 characters`}
                        size={isMobile ? "small" : "medium"}
                      />
                    ) : (
                      <Typography 
                        variant="body1" 
                        sx={{ 
                          lineHeight: 1.6,
                          color: profileData.bio ? 'text.primary' : 'text.secondary',
                          mb: 3,
                          fontSize: { xs: '0.9rem', sm: '1rem' }
                        }}
                      >
                        {profileData.bio || 'No bio added yet. Share something about yourself!'}
                      </Typography>
                    )}

                    <Box sx={{ 
                      display: 'flex', 
                      alignItems: 'flex-start', 
                      gap: 2 
                    }}>
                      <LocationOn color="primary" sx={{ mt: 0.5 }} />
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography 
                          variant="subtitle2" 
                          color="text.secondary" 
                          gutterBottom
                          sx={{ fontSize: { xs: '0.8rem', sm: '0.9rem' } }}
                        >
                          Location
                        </Typography>
                        {isEditing ? (
                          <TextField
                            fullWidth
                            label="Your Location"
                            value={profileData.location}
                            onChange={(e) => setProfileData({ ...profileData, location: e.target.value })}
                            size={isMobile ? "small" : "medium"}
                            placeholder="City, State, Country"
                          />
                        ) : (
                          <Typography 
                            variant="body1"
                            sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}
                          >
                            {profileData.location || 'No location set'}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </Box>
                )}

                {/* Children Tab */}
                {activeTab === 1 && (
                  <Box>
                    <Box sx={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: { xs: 'flex-start', sm: 'center' },
                      mb: 3,
                      flexDirection: { xs: 'column', sm: 'row' },
                      gap: { xs: 2, sm: 0 }
                    }}>
                      <Box>
                        <Typography 
                          variant="h6" 
                          gutterBottom 
                          color="primary"
                          sx={{ fontSize: { xs: '1.1rem', sm: '1.25rem' } }}
                        >
                          My Children
                        </Typography>
                        <Typography 
                          variant="body2" 
                          color="text.secondary"
                          sx={{ fontSize: { xs: '0.8rem', sm: '0.9rem' } }}
                        >
                          {profileData.children.length} children added
                        </Typography>
                      </Box>
                      {isEditing && (
                        <Button 
                          variant="contained" 
                          onClick={addChild} 
                          startIcon={<ChildCare />}
                          size={isMobile ? "small" : "medium"}
                        >
                          Add Child
                        </Button>
                      )}
                    </Box>
                    
                    {profileData.children.length === 0 ? (
                      <Box sx={{ 
                        textAlign: 'center', 
                        py: 6,
                        px: 2
                      }}>
                        <ChildCare sx={{ 
                          fontSize: { xs: 60, sm: 80 }, 
                          color: 'text.secondary', 
                          mb: 2, 
                          opacity: 0.5 
                        }} />
                        <Typography 
                          variant="h6" 
                          color="text.secondary" 
                          gutterBottom
                          sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
                        >
                          No children added yet
                        </Typography>
                        {isEditing && (
                          <Typography 
                            variant="body2" 
                            color="text.secondary"
                            sx={{ fontSize: { xs: '0.8rem', sm: '0.9rem' } }}
                          >
                            Click "Add Child" to get started
                          </Typography>
                        )}
                      </Box>
                    ) : (
                      <Box sx={{ 
                        maxHeight: { xs: 'none', md: '60vh' }, 
                        overflow: 'auto',
                        pr: { xs: 0, md: 1 }
                      }}>
                        {profileData.children.map((child, index) => (
                          <Paper 
                            key={index} 
                            elevation={1}
                            sx={{ 
                              mb: 2, 
                              p: 2, 
                              border: '1px solid', 
                              borderColor: 'divider',
                              backgroundColor: isEditing ? 'action.hover' : 'background.paper'
                            }}
                          >
                            <Box sx={{ 
                              display: 'flex', 
                              alignItems: 'flex-start', 
                              gap: 2,
                              flexDirection: { xs: 'column', sm: 'row' }
                            }}>
                              <Box sx={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: 1,
                                width: { xs: '100%', sm: 'auto' }
                              }}>
                                <ChildCare color="primary" />
                                <Box sx={{ flexGrow: 1 }}>
                                  {isEditing ? (
                                    <TextField
                                      label="Child's Name"
                                      value={child.name}
                                      onChange={(e) => updateChild(index, 'name', e.target.value)}
                                      size="small"
                                      sx={{ mb: { xs: 2, sm: 0 } }}
                                      fullWidth
                                      placeholder="Enter child's name"
                                    />
                                  ) : (
                                    <Typography 
                                      variant="subtitle1" 
                                      fontWeight="bold"
                                      sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}
                                    >
                                      {child.name || 'Unnamed Child'}
                                    </Typography>
                                  )}
                                </Box>
                              </Box>

                              <Box sx={{ 
                                flexGrow: 1,
                                width: { xs: '100%', sm: 'auto' }
                              }}>
                                {isEditing ? (
                                  <Box sx={{ 
                                    display: 'flex', 
                                    gap: 1, 
                                    flexDirection: { xs: 'column', sm: 'row' }
                                  }}>
                                    <TextField
                                      label="Birth Date"
                                      type="date"
                                      value={child.birthDate}
                                      onChange={(e) => updateChild(index, 'birthDate', e.target.value)}
                                      size="small"
                                      InputLabelProps={{ shrink: true }}
                                      sx={{ flex: 1 }}
                                    />
                                    <TextField
                                      select
                                      label="Gender"
                                      value={child.gender}
                                      onChange={(e) => updateChild(index, 'gender', e.target.value)}
                                      size="small"
                                      sx={{ minWidth: { xs: '100%', sm: 120 } }}
                                    >
                                      <MenuItem value="">Select</MenuItem>
                                      <MenuItem value="Female">Female</MenuItem>
                                      <MenuItem value="Male">Male</MenuItem>
                                      <MenuItem value="Other">Other</MenuItem>
                                    </TextField>
                                  </Box>
                                ) : (
                                  <Box sx={{ 
                                    display: 'flex', 
                                    gap: { xs: 1, sm: 3 }, 
                                    alignItems: 'center', 
                                    flexWrap: 'wrap'
                                  }}>
                                    {child.birthDate && (
                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Cake fontSize="small" color="action" />
                                        <Typography 
                                          variant="body2"
                                          sx={{ fontSize: { xs: '0.8rem', sm: '0.9rem' } }}
                                        >
                                          {formatDate(child.birthDate)}
                                        </Typography>
                                      </Box>
                                    )}
                                    {child.gender && (
                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Female fontSize="small" color="action" />
                                        <Typography 
                                          variant="body2"
                                          sx={{ fontSize: { xs: '0.8rem', sm: '0.9rem' } }}
                                        >
                                          {child.gender}
                                        </Typography>
                                      </Box>
                                    )}
                                  </Box>
                                )}
                              </Box>

                              {isEditing && (
                                <Button 
                                  color="error" 
                                  onClick={() => removeChild(index)}
                                  size="small"
                                  variant="outlined"
                                  sx={{ 
                                    minWidth: 'auto',
                                    alignSelf: { xs: 'flex-end', sm: 'center' }
                                  }}
                                >
                                  Remove
                                </Button>
                              )}
                            </Box>
                          </Paper>
                        ))}
                      </Box>
                    )}
                  </Box>
                )}

                {/* Interests Tab */}
                {activeTab === 2 && (
                  <Box>
                    <Typography 
                      variant="h6" 
                      gutterBottom 
                      color="primary"
                      sx={{ fontSize: { xs: '1.1rem', sm: '1.25rem' } }}
                    >
                      My Interests
                    </Typography>
                    <Typography 
                      variant="body2" 
                      color="text.secondary" 
                      sx={{ 
                        mb: 3,
                        fontSize: { xs: '0.8rem', sm: '0.9rem' }
                      }}
                    >
                      Add topics you're interested in to connect with like-minded mothers
                    </Typography>
                    
                    {isEditing && (
                      <Box sx={{ 
                        display: 'flex', 
                        gap: 1, 
                        alignItems: 'flex-start', 
                        mb: 3, 
                        flexDirection: { xs: 'column', sm: 'row' }
                      }}>
                        <TextField
                          label="Add New Interest"
                          value={newInterest}
                          onChange={(e) => setNewInterest(e.target.value)}
                          onKeyPress={handleInterestKeyPress}
                          size="small"
                          sx={{ 
                            minWidth: { xs: '100%', sm: '200px' },
                            flex: 1
                          }}
                          placeholder="e.g., Parenting, Cooking, Fitness..."
                          helperText="Press Enter or click Add to include"
                        />
                        <Button 
                          variant="contained" 
                          onClick={handleAddInterest}
                          disabled={!newInterest.trim()}
                          sx={{ 
                            mt: { xs: 1, sm: 0.5 },
                            width: { xs: '100%', sm: 'auto' }
                          }}
                        >
                          Add
                        </Button>
                      </Box>
                    )}
                    
                    <Box sx={{ 
                      display: 'flex', 
                      flexWrap: 'wrap', 
                      gap: 1,
                      minHeight: '40px'
                    }}>
                      {profileData.interests.length > 0 ? (
                        profileData.interests.map((interest, index) => (
                          <Chip 
                            key={index} 
                            label={interest} 
                            variant="outlined" 
                            onDelete={isEditing ? () => removeInterest(interest) : undefined}
                            color="primary"
                            size={isMobile ? "small" : "medium"}
                            sx={{ 
                              fontSize: { xs: '0.7rem', sm: '0.8rem' },
                              maxWidth: { xs: '100%', sm: 'none' }
                            }}
                          />
                        ))
                      ) : (
                        <Typography 
                          color="text.secondary" 
                          sx={{ 
                            fontStyle: 'italic',
                            textAlign: 'center',
                            width: '100%',
                            py: 4,
                            fontSize: { xs: '0.9rem', sm: '1rem' }
                          }}
                        >
                          {isEditing ? 'Add some interests to get started!' : 'No interests added yet.'}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Paper>
        </Grid>
      </Grid>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ 
          vertical: 'bottom', 
          horizontal: 'center' 
        }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity} 
          sx={{ 
            width: '100%',
            fontSize: { xs: '0.8rem', sm: '0.9rem' }
          }}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Profile;