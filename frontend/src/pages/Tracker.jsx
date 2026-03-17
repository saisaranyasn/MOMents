import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Tabs,
  Tab,
  Paper,
  TextField,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Chip,
  Snackbar,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
} from '@mui/material';
import {
  Timeline,
  Restaurant,
  Bedtime,
  Add,
  Delete,
  ChildCare,
  Opacity,
  Scale,
  PregnantWoman,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Tracker = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [activities, setActivities] = useState([]);
  const [weightHistory, setWeightHistory] = useState([]);
  const [pregnancyHistory, setPregnancyHistory] = useState([]);
  const [stats, setStats] = useState({
    feeding: { total: 0, totalAmount: 0 },
    sleeping: { total: 0, totalDuration: 0 },
    diaper: { total: 0 },
    weight: { latestWeight: null, date: null },
    pregnancy: { latestWeek: null, date: null }
  });
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [newActivity, setNewActivity] = useState({
    type: 'feeding',
    amount: '',
    duration: '',
    notes: '',
    diaperType: 'wet',
    child: 'My Baby',
    weight: '',
    weightUnit: 'kg',
    height: '',
    week: '',
    bloodPressure: '',
    glucoseLevel: '',
    symptoms: '',
    trimester: 'first'
  });

  const { user } = useAuth();

  useEffect(() => {
    fetchActivities();
    fetchWeightHistory();
    fetchPregnancyHistory();
  }, []);

  // Fetch activities and calculate stats
  const fetchActivities = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/tracker');
      setActivities(response.data);
      calculateStats(response.data);
    } catch (error) {
      console.error('Error fetching activities:', error);
      showSnackbar('Error fetching activities', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Fetch weight history
  const fetchWeightHistory = async () => {
    try {
      const response = await axios.get('/api/tracker/weight-history');
      setWeightHistory(response.data);
    } catch (error) {
      console.error('Error fetching weight history:', error);
    }
  };

  // Fetch pregnancy history
  const fetchPregnancyHistory = async () => {
    try {
      const response = await axios.get('/api/tracker/pregnancy-history');
      setPregnancyHistory(response.data);
    } catch (error) {
      console.error('Error fetching pregnancy history:', error);
    }
  };

  // Calculate stats from activities
  const calculateStats = (activitiesList) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayActivities = activitiesList.filter(activity => {
      const activityDate = new Date(activity.date);
      return activityDate >= today;
    });

    let feedingTotal = 0;
    let feedingTotalAmount = 0;
    let sleepingTotal = 0;
    let sleepingTotalDuration = 0;
    let diaperTotal = 0;
    
    // Get latest weight
    const weightEntries = activitiesList.filter(a => a.type === 'weight');
    const latestWeightEntry = weightEntries.length > 0 
      ? weightEntries.reduce((latest, current) => 
          new Date(current.date) > new Date(latest.date) ? current : latest
        )
      : null;
    
    // Get latest pregnancy entry
    const pregnancyEntries = activitiesList.filter(a => a.type === 'pregnancy');
    const latestPregnancyEntry = pregnancyEntries.length > 0 
      ? pregnancyEntries.reduce((latest, current) => 
          new Date(current.date) > new Date(latest.date) ? current : latest
        )
      : null;

    todayActivities.forEach(activity => {
      if (activity.type === 'feeding') {
        feedingTotal++;
        feedingTotalAmount += activity.data.amount || 0;
      } else if (activity.type === 'sleeping') {
        sleepingTotal++;
        sleepingTotalDuration += activity.data.duration || 0;
      } else if (activity.type === 'diaper') {
        diaperTotal++;
      }
    });

    setStats({
      feeding: { total: feedingTotal, totalAmount: feedingTotalAmount },
      sleeping: { total: sleepingTotal, totalDuration: sleepingTotalDuration },
      diaper: { total: diaperTotal },
      weight: { 
        latestWeight: latestWeightEntry?.data?.weight || null, 
        date: latestWeightEntry?.date || null 
      },
      pregnancy: { 
        latestWeek: latestPregnancyEntry?.data?.week || null, 
        date: latestPregnancyEntry?.date || null 
      }
    });
  };

  const handleAddActivity = async () => {
    try {
      const activityData = {
        child: newActivity.child,
        type: newActivity.type,
        data: {}
      };

      // Add type-specific data
      if (newActivity.type === 'feeding') {
        activityData.data = {
          amount: parseInt(newActivity.amount) || 0,
          duration: parseInt(newActivity.duration) || 0,
          notes: newActivity.notes
        };
      } else if (newActivity.type === 'sleeping') {
        activityData.data = {
          duration: parseInt(newActivity.duration) || 0,
          notes: newActivity.notes
        };
      } else if (newActivity.type === 'diaper') {
        activityData.data = {
          type: newActivity.diaperType,
          notes: newActivity.notes
        };
      } else if (newActivity.type === 'milestone') {
        activityData.data = {
          milestone: newActivity.notes,
          notes: newActivity.notes
        };
      } else if (newActivity.type === 'weight') {
        activityData.data = {
          weight: parseFloat(newActivity.weight) || 0,
          weightUnit: newActivity.weightUnit,
          height: newActivity.height || '',
          notes: newActivity.notes,
          child: newActivity.child
        };
      } else if (newActivity.type === 'pregnancy') {
        activityData.data = {
          week: parseInt(newActivity.week) || 0,
          trimester: newActivity.trimester,
          bloodPressure: newActivity.bloodPressure || '',
          glucoseLevel: newActivity.glucoseLevel || '',
          symptoms: newActivity.symptoms || '',
          notes: newActivity.notes
        };
      }

      const response = await axios.post('/api/tracker', activityData);
      const updatedActivities = [response.data, ...activities];
      
      // Update activities list
      setActivities(updatedActivities);
      
      // Calculate stats immediately from updated activities
      calculateStats(updatedActivities);
      
      // Refresh history if weight or pregnancy entry
      if (newActivity.type === 'weight') {
        fetchWeightHistory();
      } else if (newActivity.type === 'pregnancy') {
        fetchPregnancyHistory();
      }
      
      // Reset form
      setNewActivity({
        type: 'feeding',
        amount: '',
        duration: '',
        notes: '',
        diaperType: 'wet',
        child: 'My Baby',
        weight: '',
        weightUnit: 'kg',
        height: '',
        week: '',
        bloodPressure: '',
        glucoseLevel: '',
        symptoms: '',
        trimester: 'first'
      });

      showSnackbar('Activity logged successfully!', 'success');
    } catch (error) {
      console.error('Error adding activity:', error);
      showSnackbar(error.response?.data?.message || 'Error logging activity', 'error');
    }
  };

  const handleDeleteActivity = async (activityId, type) => {
    try {
      await axios.delete(`/api/tracker/${activityId}`);
      const updatedActivities = activities.filter(activity => activity._id !== activityId);
      setActivities(updatedActivities);
      calculateStats(updatedActivities);
      
      // Refresh history if needed
      if (type === 'weight') {
        fetchWeightHistory();
      } else if (type === 'pregnancy') {
        fetchPregnancyHistory();
      }
      
      showSnackbar('Entry deleted successfully!', 'success');
    } catch (error) {
      console.error('Error deleting activity:', error);
      showSnackbar('Error deleting entry', 'error');
    }
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'feeding': return <Restaurant />;
      case 'sleeping': return <Bedtime />;
      case 'diaper': return <Opacity />;
      case 'milestone': return <ChildCare />;
      case 'weight': return <Scale />;
      case 'pregnancy': return <PregnantWoman />;
      default: return <Add />;
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString();
  };

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const getActivityDescription = (activity) => {
    switch (activity.type) {
      case 'feeding':
        return `${activity.data.amount}ml • ${activity.data.duration || 0} minutes`;
      case 'sleeping':
        return `${activity.data.duration} minutes`;
      case 'diaper':
        const diaperType = activity.data.type || 'diaper';
        return `${diaperType.charAt(0).toUpperCase() + diaperType.slice(1)} diaper`;
      case 'milestone':
        return activity.data.milestone || 'Milestone achieved';
      case 'weight':
        return `${activity.data.weight} ${activity.data.weightUnit}${activity.data.height ? ` • ${activity.data.height} cm` : ''}`;
      case 'pregnancy':
        return `Week ${activity.data.week} • ${activity.data.trimester.charAt(0).toUpperCase() + activity.data.trimester.slice(1)} Trimester`;
      default:
        return 'Activity';
    }
  };

  const filteredActivities = activities.filter(activity => {
    if (activeTab === 0) return true;
    if (activeTab === 1) return activity.type === 'feeding';
    if (activeTab === 2) return activity.type === 'sleeping';
    if (activeTab === 3) return activity.type === 'diaper';
    if (activeTab === 4) return activity.type === 'milestone';
    if (activeTab === 5) return activity.type === 'weight';
    if (activeTab === 6) return activity.type === 'pregnancy';
    return true;
  });

  return (
    <Box sx={{ p: 3, minHeight: '100vh' }}>
      <Typography variant="h4" gutterBottom color="primary" fontWeight="bold">
        Baby & Pregnancy Tracker
      </Typography>
      
      <Paper sx={{ mb: 3, borderRadius: 2 }}>
        <Tabs
          value={activeTab}
          onChange={(e, newValue) => setActiveTab(newValue)}
          centered
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab icon={<Timeline />} label="Overview" />
          <Tab icon={<Restaurant />} label="Feeding" />
          <Tab icon={<Bedtime />} label="Sleep" />
          <Tab icon={<Opacity />} label="Diapers" />
          <Tab icon={<ChildCare />} label="Milestones" />
          <Tab icon={<Scale />} label="Weight" />
          <Tab icon={<PregnantWoman />} label="Pregnancy" />
        </Tabs>
      </Paper>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {activeTab === 0 && (
        <Grid container spacing={3}>
          {/* Today's Summary - SIMPLIFIED like in the image */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
                  Today's Summary
                </Typography>
                
                <Grid container spacing={2}>
                  {/* Feedings */}
                  <Grid item xs={12} sm={6} md={2.4}>
                    <Box sx={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center',
                      justifyContent: 'center',
                      p: 3,
                      bgcolor: 'primary.light',
                      borderRadius: 2,
                      color: 'white',
                      height: '100%',
                      minHeight: 100
                    }}>
                      <Typography variant="h3" fontWeight="bold">
                        {stats.feeding.total}
                      </Typography>
                      <Typography variant="subtitle1" fontWeight="medium">
                        Feedings
                      </Typography>
                    </Box>
                  </Grid>
                  
                  {/* Sleep Sessions */}
                  <Grid item xs={12} sm={6} md={2.4}>
                    <Box sx={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center',
                      justifyContent: 'center',
                      p: 3,
                      bgcolor: 'secondary.light',
                      borderRadius: 2,
                      color: 'white',
                      height: '100%',
                      minHeight: 100
                    }}>
                      <Typography variant="h3" fontWeight="bold">
                        {stats.sleeping.total}
                      </Typography>
                      <Typography variant="subtitle1" fontWeight="medium">
                        Sleep Sessions
                      </Typography>
                    </Box>
                  </Grid>
                  
                  {/* Diaper Changes */}
                  <Grid item xs={12} sm={6} md={2.4}>
                    <Box sx={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center',
                      justifyContent: 'center',
                      p: 3,
                      bgcolor: 'success.light',
                      borderRadius: 2,
                      color: 'white',
                      height: '100%',
                      minHeight: 100
                    }}>
                      <Typography variant="h3" fontWeight="bold">
                        {stats.diaper.total}
                      </Typography>
                      <Typography variant="subtitle1" fontWeight="medium">
                        Diaper Changes
                      </Typography>
                    </Box>
                  </Grid>
                  
                  {/* Baby's Weight - SIMPLIFIED */}
                  <Grid item xs={12} sm={6} md={2.4}>
                    <Box sx={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center',
                      justifyContent: 'center',
                      p: 3,
                      bgcolor: 'warning.light',
                      borderRadius: 2,
                      color: 'white',
                      height: '100%',
                      minHeight: 100
                    }}>
                      <Typography variant="h3" fontWeight="bold">
                        {stats.weight.latestWeight ? `${stats.weight.latestWeight} kg` : '--'}
                      </Typography>
                      <Typography variant="subtitle1" fontWeight="medium">
                        Baby's Weight
                      </Typography>
                    </Box>
                  </Grid>
                  
                  {/* Pregnancy - SIMPLIFIED */}
                  <Grid item xs={12} sm={6} md={2.4}>
                    <Box sx={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center',
                      justifyContent: 'center',
                      p: 3,
                      bgcolor: 'info.light',
                      borderRadius: 2,
                      color: 'white',
                      height: '100%',
                      minHeight: 100
                    }}>
                      <Typography variant="h3" fontWeight="bold">
                        {stats.pregnancy.latestWeek ? `Week ${stats.pregnancy.latestWeek}` : '--'}
                      </Typography>
                      <Typography variant="subtitle1" fontWeight="medium">
                        Pregnancy
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
          
          {/* Quick Log */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
                  Quick Log
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <TextField
                    select
                    label="Activity Type"
                    value={newActivity.type}
                    onChange={(e) => setNewActivity({ ...newActivity, type: e.target.value })}
                    size="small"
                    fullWidth
                  >
                    <MenuItem value="feeding">Feeding</MenuItem>
                    <MenuItem value="sleeping">Sleeping</MenuItem>
                    <MenuItem value="diaper">Diaper Change</MenuItem>
                    <MenuItem value="milestone">Milestone</MenuItem>
                    <MenuItem value="weight">Baby Weight</MenuItem>
                    <MenuItem value="pregnancy">Pregnancy Health</MenuItem>
                  </TextField>
                  
                  {newActivity.type === 'feeding' && (
                    <>
                      <TextField
                        label="Amount (ml)"
                        type="number"
                        value={newActivity.amount}
                        onChange={(e) => setNewActivity({ ...newActivity, amount: e.target.value })}
                        required
                        size="small"
                        fullWidth
                      />
                      <TextField
                        label="Duration (minutes)"
                        type="number"
                        value={newActivity.duration}
                        onChange={(e) => setNewActivity({ ...newActivity, duration: e.target.value })}
                        size="small"
                        fullWidth
                      />
                    </>
                  )}
                  
                  {newActivity.type === 'sleeping' && (
                    <TextField
                      label="Duration (minutes)"
                      type="number"
                      value={newActivity.duration}
                      onChange={(e) => setNewActivity({ ...newActivity, duration: e.target.value })}
                      required
                      size="small"
                      fullWidth
                    />
                  )}

                  {newActivity.type === 'diaper' && (
                    <TextField
                      select
                      label="Diaper Type"
                      value={newActivity.diaperType}
                      onChange={(e) => setNewActivity({ ...newActivity, diaperType: e.target.value })}
                      size="small"
                      fullWidth
                    >
                      <MenuItem value="wet">Wet</MenuItem>
                      <MenuItem value="dirty">Dirty</MenuItem>
                      <MenuItem value="both">Both</MenuItem>
                    </TextField>
                  )}

                  {newActivity.type === 'milestone' && (
                    <TextField
                      label="Milestone Description"
                      value={newActivity.notes}
                      onChange={(e) => setNewActivity({ ...newActivity, notes: e.target.value })}
                      required
                      size="small"
                      fullWidth
                      placeholder="e.g., First smile, Rolled over, etc."
                    />
                  )}

                  {newActivity.type === 'weight' && (
                    <>
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <TextField
                            label="Weight"
                            type="number"
                            value={newActivity.weight}
                            onChange={(e) => setNewActivity({ ...newActivity, weight: e.target.value })}
                            required
                            size="small"
                            fullWidth
                            InputProps={{
                              endAdornment: (
                                <TextField
                                  select
                                  value={newActivity.weightUnit}
                                  onChange={(e) => setNewActivity({ ...newActivity, weightUnit: e.target.value })}
                                  variant="standard"
                                  sx={{ minWidth: 60 }}
                                >
                                  <MenuItem value="kg">kg</MenuItem>
                                  <MenuItem value="lbs">lbs</MenuItem>
                                  <MenuItem value="g">g</MenuItem>
                                </TextField>
                              )
                            }}
                          />
                        </Grid>
                        <Grid item xs={6}>
                          <TextField
                            label="Height (cm)"
                            type="number"
                            value={newActivity.height}
                            onChange={(e) => setNewActivity({ ...newActivity, height: e.target.value })}
                            size="small"
                            fullWidth
                            placeholder="Optional"
                          />
                        </Grid>
                      </Grid>
                      <TextField
                        label="Child's Name"
                        value={newActivity.child}
                        onChange={(e) => setNewActivity({ ...newActivity, child: e.target.value })}
                        size="small"
                        fullWidth
                        placeholder="Which child?"
                      />
                    </>
                  )}

                  {newActivity.type === 'pregnancy' && (
                    <>
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <TextField
                            label="Week"
                            type="number"
                            value={newActivity.week}
                            onChange={(e) => setNewActivity({ ...newActivity, week: e.target.value })}
                            required
                            size="small"
                            fullWidth
                            inputProps={{ min: 1, max: 42 }}
                          />
                        </Grid>
                        <Grid item xs={6}>
                          <TextField
                            select
                            label="Trimester"
                            value={newActivity.trimester}
                            onChange={(e) => setNewActivity({ ...newActivity, trimester: e.target.value })}
                            size="small"
                            fullWidth
                          >
                            <MenuItem value="first">First</MenuItem>
                            <MenuItem value="second">Second</MenuItem>
                            <MenuItem value="third">Third</MenuItem>
                          </TextField>
                        </Grid>
                      </Grid>
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <TextField
                            label="Blood Pressure"
                            value={newActivity.bloodPressure}
                            onChange={(e) => setNewActivity({ ...newActivity, bloodPressure: e.target.value })}
                            size="small"
                            fullWidth
                            placeholder="e.g., 120/80"
                          />
                        </Grid>
                        <Grid item xs={6}>
                          <TextField
                            label="Glucose Level"
                            value={newActivity.glucoseLevel}
                            onChange={(e) => setNewActivity({ ...newActivity, glucoseLevel: e.target.value })}
                            size="small"
                            fullWidth
                            placeholder="mg/dL"
                          />
                        </Grid>
                      </Grid>
                      <TextField
                        label="Symptoms"
                        multiline
                        rows={2}
                        value={newActivity.symptoms}
                        onChange={(e) => setNewActivity({ ...newActivity, symptoms: e.target.value })}
                        size="small"
                        fullWidth
                        placeholder="Any symptoms or notes..."
                      />
                    </>
                  )}
                  
                  {(newActivity.type !== 'milestone' && newActivity.type !== 'weight' && newActivity.type !== 'pregnancy') && (
                    <TextField
                      label="Notes"
                      multiline
                      rows={2}
                      value={newActivity.notes}
                      onChange={(e) => setNewActivity({ ...newActivity, notes: e.target.value })}
                      size="small"
                      fullWidth
                      placeholder="Any additional notes..."
                    />
                  )}
                  
                  <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={handleAddActivity}
                    disabled={
                      (newActivity.type === 'feeding' && !newActivity.amount) ||
                      (newActivity.type === 'sleeping' && !newActivity.duration) ||
                      (newActivity.type === 'milestone' && !newActivity.notes) ||
                      (newActivity.type === 'weight' && !newActivity.weight) ||
                      (newActivity.type === 'pregnancy' && !newActivity.week)
                    }
                    sx={{ mt: 1 }}
                    fullWidth
                  >
                    Log Activity
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Recent Activity */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
                  Recent Activity
                </Typography>
                {filteredActivities.length === 0 ? (
                  <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                    No activities logged yet. Start tracking!
                  </Typography>
                ) : (
                  <List sx={{ maxHeight: 400, overflow: 'auto' }}>
                    {filteredActivities.slice(0, 5).map((activity) => (
                      <ListItem key={activity._id} divider>
                        <ListItemIcon>
                          {getActivityIcon(activity.type)}
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Typography variant="body1" fontWeight="medium">
                                {getActivityDescription(activity)}
                              </Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Chip 
                                  label={formatTime(activity.date)} 
                                  size="small" 
                                  variant="outlined" 
                                />
                                <Chip 
                                  label={formatDate(activity.date)}
                                  size="small" 
                                  variant="outlined" 
                                />
                              </Box>
                            </Box>
                          }
                          secondary={
                            <Typography variant="body2" color="text.secondary">
                              {activity.data.notes || activity.data.symptoms || ''}
                            </Typography>
                          }
                        />
                        <IconButton 
                          edge="end" 
                          onClick={() => handleDeleteActivity(activity._id, activity.type)}
                          color="error"
                          size="small"
                        >
                          <Delete />
                        </IconButton>
                      </ListItem>
                    ))}
                  </List>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Weight Tab */}
      {activeTab === 5 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
                  Log Baby's Weight
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <TextField
                        label="Weight"
                        type="number"
                        value={newActivity.weight}
                        onChange={(e) => setNewActivity({ ...newActivity, weight: e.target.value, type: 'weight' })}
                        required
                        size="small"
                        fullWidth
                        InputProps={{
                          endAdornment: (
                            <TextField
                              select
                              value={newActivity.weightUnit}
                              onChange={(e) => setNewActivity({ ...newActivity, weightUnit: e.target.value })}
                              variant="standard"
                              sx={{ minWidth: 60 }}
                            >
                              <MenuItem value="kg">kg</MenuItem>
                              <MenuItem value="lbs">lbs</MenuItem>
                              <MenuItem value="g">g</MenuItem>
                            </TextField>
                          )
                        }}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        label="Height (cm)"
                        type="number"
                        value={newActivity.height}
                        onChange={(e) => setNewActivity({ ...newActivity, height: e.target.value })}
                        size="small"
                        fullWidth
                        placeholder="Optional"
                      />
                    </Grid>
                  </Grid>
                  <TextField
                    label="Child's Name"
                    value={newActivity.child}
                    onChange={(e) => setNewActivity({ ...newActivity, child: e.target.value })}
                    size="small"
                    fullWidth
                  />
                  <TextField
                    label="Notes"
                    multiline
                    rows={2}
                    value={newActivity.notes}
                    onChange={(e) => setNewActivity({ ...newActivity, notes: e.target.value })}
                    size="small"
                    fullWidth
                    placeholder="Any additional notes..."
                  />
                  <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={handleAddActivity}
                    disabled={!newActivity.weight}
                    sx={{ mt: 1 }}
                    fullWidth
                  >
                    Log Weight
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
                  Weight History
                </Typography>
                {weightHistory.length === 0 ? (
                  <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                    No weight records yet.
                  </Typography>
                ) : (
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Date</TableCell>
                          <TableCell>Weight</TableCell>
                          <TableCell>Height</TableCell>
                          <TableCell>Child</TableCell>
                          <TableCell>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {weightHistory.map((entry) => (
                          <TableRow key={entry._id}>
                            <TableCell>
                              <Typography variant="body2">
                                {formatDate(entry.date)}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {formatTime(entry.date)}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography fontWeight="medium">
                                {entry.data.weight} {entry.data.weightUnit}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              {entry.data.height ? `${entry.data.height} cm` : '--'}
                            </TableCell>
                            <TableCell>
                              {entry.data.child || entry.child}
                            </TableCell>
                            <TableCell>
                              <IconButton 
                                onClick={() => handleDeleteActivity(entry._id, 'weight')}
                                color="error"
                                size="small"
                              >
                                <Delete />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Pregnancy Tab */}
      {activeTab === 6 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
                  Log Pregnancy Health
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <TextField
                        label="Week"
                        type="number"
                        value={newActivity.week}
                        onChange={(e) => setNewActivity({ ...newActivity, week: e.target.value, type: 'pregnancy' })}
                        required
                        size="small"
                        fullWidth
                        inputProps={{ min: 1, max: 42 }}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        select
                        label="Trimester"
                        value={newActivity.trimester}
                        onChange={(e) => setNewActivity({ ...newActivity, trimester: e.target.value })}
                        size="small"
                        fullWidth
                      >
                        <MenuItem value="first">First</MenuItem>
                        <MenuItem value="second">Second</MenuItem>
                        <MenuItem value="third">Third</MenuItem>
                      </TextField>
                    </Grid>
                  </Grid>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <TextField
                        label="Blood Pressure"
                        value={newActivity.bloodPressure}
                        onChange={(e) => setNewActivity({ ...newActivity, bloodPressure: e.target.value })}
                        size="small"
                        fullWidth
                        placeholder="e.g., 120/80"
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        label="Glucose Level"
                        value={newActivity.glucoseLevel}
                        onChange={(e) => setNewActivity({ ...newActivity, glucoseLevel: e.target.value })}
                        size="small"
                        fullWidth
                        placeholder="mg/dL"
                      />
                    </Grid>
                  </Grid>
                  <TextField
                    label="Symptoms"
                    multiline
                    rows={2}
                    value={newActivity.symptoms}
                    onChange={(e) => setNewActivity({ ...newActivity, symptoms: e.target.value })}
                    size="small"
                    fullWidth
                    placeholder="Any symptoms or notes..."
                  />
                  <TextField
                    label="Additional Notes"
                    multiline
                    rows={2}
                    value={newActivity.notes}
                    onChange={(e) => setNewActivity({ ...newActivity, notes: e.target.value })}
                    size="small"
                    fullWidth
                    placeholder="Any additional notes..."
                  />
                  <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={handleAddActivity}
                    disabled={!newActivity.week}
                    sx={{ mt: 1 }}
                    fullWidth
                  >
                    Log Pregnancy Update
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
                  Pregnancy History
                </Typography>
                {pregnancyHistory.length === 0 ? (
                  <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                    No pregnancy records yet.
                  </Typography>
                ) : (
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Date</TableCell>
                          <TableCell>Week</TableCell>
                          <TableCell>Trimester</TableCell>
                          <TableCell>Health</TableCell>
                          <TableCell>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {pregnancyHistory.map((entry) => (
                          <TableRow key={entry._id}>
                            <TableCell>
                              <Typography variant="body2">
                                {formatDate(entry.date)}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {formatTime(entry.date)}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip 
                                label={`Week ${entry.data.week}`} 
                                size="small" 
                                color="primary" 
                              />
                            </TableCell>
                            <TableCell>
                              {entry.data.trimester.charAt(0).toUpperCase() + entry.data.trimester.slice(1)}
                            </TableCell>
                            <TableCell>
                              <Box>
                                {entry.data.bloodPressure && (
                                  <Typography variant="caption" display="block">
                                    BP: {entry.data.bloodPressure}
                                  </Typography>
                                )}
                                {entry.data.glucoseLevel && (
                                  <Typography variant="caption" display="block">
                                    Glucose: {entry.data.glucoseLevel}
                                  </Typography>
                                )}
                              </Box>
                            </TableCell>
                            <TableCell>
                              <IconButton 
                                onClick={() => handleDeleteActivity(entry._id, 'pregnancy')}
                                color="error"
                                size="small"
                              >
                                <Delete />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Individual Tabs (Feeding, Sleep, Diapers, Milestones) */}
      {activeTab > 0 && activeTab < 5 && (
        <Box>
          <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
            {activeTab === 1 && 'Feeding History'}
            {activeTab === 2 && 'Sleep History'}
            {activeTab === 3 && 'Diaper Changes'}
            {activeTab === 4 && 'Milestones'}
          </Typography>
          
          {filteredActivities.length === 0 ? (
            <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
              No {activeTab === 1 ? 'feeding' : activeTab === 2 ? 'sleep' : activeTab === 3 ? 'diaper' : 'milestone'} records yet.
            </Typography>
          ) : (
            <List>
              {filteredActivities.map((activity) => (
                <Card key={activity._id} sx={{ mb: 1 }}>
                  <ListItem>
                    <ListItemIcon>
                      {getActivityIcon(activity.type)}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography variant="body1" fontWeight="medium">
                          {getActivityDescription(activity)}
                        </Typography>
                      }
                      secondary={
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                          <Typography variant="body2" color="text.secondary">
                            {activity.data.notes}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                              {formatTime(activity.date)}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {formatDate(activity.date)}
                            </Typography>
                          </Box>
                        </Box>
                      }
                    />
                    <IconButton 
                      onClick={() => handleDeleteActivity(activity._id, activity.type)}
                      color="error"
                      size="small"
                    >
                      <Delete />
                    </IconButton>
                  </ListItem>
                </Card>
              ))}
            </List>
          )}
        </Box>
      )}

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

export default Tracker;