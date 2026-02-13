import React, { useState, useEffect } from 'react';
import { adminAPI, opportunityAPI } from '../../services/api';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Avatar,
  Chip,
  Button,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Tooltip,
  TablePagination,
  LinearProgress,
  Divider,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Work as WorkIcon,
  Business as BusinessIcon,
  LocationOn,
  AttachMoney,
  CalendarToday,
  People as PeopleIcon,
  Visibility as VisibilityIcon,
  Block as BlockIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import { format, formatDistance } from 'date-fns';

const AllOpportunities = () => {
  const [loading, setLoading] = useState(true);
  const [opportunities, setOpportunities] = useState([]);
  const [filteredOpportunities, setFilteredOpportunities] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [companyFilter, setCompanyFilter] = useState('all');
  const [companies, setCompanies] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedOpportunity, setSelectedOpportunity] = useState(null);
  const [detailsDialog, setDetailsDialog] = useState(false);
  const [statusDialog, setStatusDialog] = useState({ open: false, opportunity: null });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    filterOpportunities();
  }, [opportunities, searchTerm, statusFilter, typeFilter, companyFilter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch all opportunities
      const oppResponse = await adminAPI.getAllOpportunities();
      console.log('✅ Opportunities fetched:', oppResponse.data.data);
      setOpportunities(oppResponse.data.data || []);
      setFilteredOpportunities(oppResponse.data.data || []);
      
      // Extract unique companies
      const uniqueCompanies = [...new Set(oppResponse.data.data?.map(opp => opp.company?.companyInfo?.name).filter(Boolean))];
      setCompanies(uniqueCompanies);
    } catch (error) {
      console.error('❌ Failed to fetch opportunities:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterOpportunities = () => {
    let filtered = [...opportunities];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (opp) =>
          opp.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          opp.company?.companyInfo?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          opp.location?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((opp) => opp.status === statusFilter);
    }

    // Apply type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter((opp) => opp.type === typeFilter);
    }

    // Apply company filter
    if (companyFilter !== 'all') {
      filtered = filtered.filter(
        (opp) => opp.company?.companyInfo?.name === companyFilter
      );
    }

    setFilteredOpportunities(filtered);
  };

  const handleStatusUpdate = async (opportunityId, newStatus) => {
    try {
      // Update local state
      setOpportunities(opportunities.map(opp =>
        opp._id === opportunityId ? { ...opp, status: newStatus } : opp
      ));
      setStatusDialog({ open: false, opportunity: null });
    } catch (error) {
      console.error('❌ Failed to update opportunity status:', error);
    }
  };

  const handleDeleteOpportunity = async (opportunityId) => {
    try {
      setOpportunities(opportunities.filter(opp => opp._id !== opportunityId));
      setDetailsDialog(false);
    } catch (error) {
      console.error('❌ Failed to delete opportunity:', error);
    }
  };

  // ✅ FIXED: Safe salary formatting function
  const formatSalary = (salary) => {
    if (!salary || !salary.min) return 'Not Disclosed';
    try {
      const min = salary.min.toLocaleString();
      const max = salary.max ? salary.max.toLocaleString() : '';
      return max ? `₹${min} - ₹${max} LPA` : `₹${min} LPA`;
    } catch (error) {
      return 'Not Disclosed';
    }
  };

  // ✅ FIXED: Safe date formatting
  const formatDeadline = (deadline) => {
    if (!deadline) return 'No deadline';
    try {
      return format(new Date(deadline), 'dd MMM yyyy');
    } catch (error) {
      return 'Invalid date';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'success';
      case 'Expired': return 'error';
      case 'Closed': return 'default';
      case 'Draft': return 'warning';
      default: return 'default';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'Full-time': return 'primary';
      case 'Internship': return 'secondary';
      case 'Part-time': return 'info';
      case 'Contract': return 'warning';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <LinearProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          All Opportunities
        </Typography>
        <Typography variant="body1" color="text.secondary">
          View and manage all job and internship postings across the platform
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'primary.main', color: 'white' }}>
            <Typography variant="h4">{opportunities?.length || 0}</Typography>
            <Typography variant="body2">Total Jobs</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'success.main', color: 'white' }}>
            <Typography variant="h4">
              {opportunities?.filter(o => o.status === 'Active').length || 0}
            </Typography>
            <Typography variant="body2">Active</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'warning.main', color: 'white' }}>
            <Typography variant="h4">
              {opportunities?.filter(o => o.type === 'Internship').length || 0}
            </Typography>
            <Typography variant="body2">Internships</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'info.main', color: 'white' }}>
            <Typography variant="h4">
              {opportunities?.reduce((sum, o) => sum + (o.applicationCount || 0), 0) || 0}
            </Typography>
            <Typography variant="body2">Total Applications</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by title, company, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                label="Status"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="all">All Status</MenuItem>
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Expired">Expired</MenuItem>
                <MenuItem value="Closed">Closed</MenuItem>
                <MenuItem value="Draft">Draft</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Job Type</InputLabel>
              <Select
                value={typeFilter}
                label="Job Type"
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <MenuItem value="all">All Types</MenuItem>
                <MenuItem value="Full-time">Full-time</MenuItem>
                <MenuItem value="Internship">Internship</MenuItem>
                <MenuItem value="Part-time">Part-time</MenuItem>
                <MenuItem value="Contract">Contract</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Company</InputLabel>
              <Select
                value={companyFilter}
                label="Company"
                onChange={(e) => setCompanyFilter(e.target.value)}
              >
                <MenuItem value="all">All Companies</MenuItem>
                {companies.map((company) => (
                  <MenuItem key={company} value={company}>
                    {company}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Typography variant="body2" color="text.secondary">
              {filteredOpportunities.length} opportunities found
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Opportunities Grid */}
      <Grid container spacing={3}>
        {filteredOpportunities
          .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
          .map((opportunity) => (
            <Grid item xs={12} key={opportunity._id}>
              <Card>
                <CardContent>
                  <Grid container spacing={2}>
                    {/* Company Logo and Title */}
                    <Grid item xs={12} md={3}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar
                          src={opportunity.company?.companyInfo?.logoUrl}
                          sx={{ width: 60, height: 60, mr: 2 }}
                        >
                          <BusinessIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="h6" gutterBottom>
                            {opportunity.title || 'Untitled Position'}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {opportunity.company?.companyInfo?.name || 'Unknown Company'}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>

                    {/* Job Details */}
                    <Grid item xs={12} md={4}>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        <Chip
                          label={opportunity.type || 'N/A'}
                          size="small"
                          color={getTypeColor(opportunity.type)}
                        />
                        <Chip
                          label={opportunity.workMode || 'N/A'}
                          size="small"
                          variant="outlined"
                        />
                        <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', mt: 1 }}>
                          <LocationOn sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                          <Typography variant="body2">{opportunity.location || 'Location N/A'}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <AttachMoney sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                          <Typography variant="body2">
                            {formatSalary(opportunity.salary)}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>

                    {/* Stats */}
                    <Grid item xs={12} md={3}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <PeopleIcon sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                          <Typography variant="body2">
                            {opportunity.applicationCount || 0} Applications
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <CalendarToday sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                          <Typography 
                            variant="body2"
                            color={opportunity.deadline && new Date(opportunity.deadline) < new Date() ? 'error' : 'text.primary'}
                          >
                            Deadline: {formatDeadline(opportunity.deadline)}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Chip
                            icon={opportunity.status === 'Active' ? <CheckCircleIcon /> : <CancelIcon />}
                            label={opportunity.status || 'Unknown'}
                            size="small"
                            color={getStatusColor(opportunity.status)}
                          />
                        </Box>
                      </Box>
                    </Grid>

                    {/* Actions */}
                    <Grid item xs={12} md={2}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<VisibilityIcon />}
                          onClick={() => {
                            setSelectedOpportunity(opportunity);
                            setDetailsDialog(true);
                          }}
                          fullWidth
                        >
                          View Details
                        </Button>
                        <Button
                          variant="outlined"
                          size="small"
                          color={opportunity.status === 'Active' ? 'warning' : 'success'}
                          startIcon={opportunity.status === 'Active' ? <BlockIcon /> : <CheckCircleIcon />}
                          onClick={() => setStatusDialog({ open: true, opportunity })}
                          fullWidth
                        >
                          {opportunity.status === 'Active' ? 'Close' : 'Activate'}
                        </Button>
                      </Box>
                    </Grid>
                  </Grid>

                  {/* Skills */}
                  {opportunity.skillsRequired && opportunity.skillsRequired.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="caption" color="text.secondary">
                        Required Skills:
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                        {opportunity.skillsRequired.slice(0, 5).map((skill, idx) => (
                          <Chip key={idx} label={skill} size="small" variant="outlined" />
                        ))}
                        {opportunity.skillsRequired.length > 5 && (
                          <Chip
                            label={`+${opportunity.skillsRequired.length - 5}`}
                            size="small"
                            variant="outlined"
                          />
                        )}
                      </Box>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}

        {filteredOpportunities.length === 0 && (
          <Grid item xs={12}>
            <Paper sx={{ p: 5, textAlign: 'center' }}>
              <WorkIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                No opportunities found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Try adjusting your search or filter criteria
              </Typography>
            </Paper>
          </Grid>
        )}
      </Grid>

      {/* Pagination */}
      {filteredOpportunities.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={filteredOpportunities.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(e, newPage) => setPage(newPage)}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
          />
        </Box>
      )}

      {/* Opportunity Details Dialog */}
      <Dialog
        open={detailsDialog}
        onClose={() => setDetailsDialog(false)}
        maxWidth="md"
        fullWidth
      >
        {selectedOpportunity && (
          <>
            <DialogTitle>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar
                  src={selectedOpportunity.company?.companyInfo?.logoUrl}
                  sx={{ mr: 2 }}
                >
                  <BusinessIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6">
                    {selectedOpportunity.title || 'Untitled Position'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selectedOpportunity.company?.companyInfo?.name || 'Unknown Company'}
                  </Typography>
                </Box>
              </Box>
            </DialogTitle>
            <DialogContent dividers>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Job Description
                  </Typography>
                  <Typography variant="body2" paragraph>
                    {selectedOpportunity.description || 'No description provided'}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Location
                  </Typography>
                  <Typography variant="body2">{selectedOpportunity.location || 'N/A'}</Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Work Mode
                  </Typography>
                  <Typography variant="body2">{selectedOpportunity.workMode || 'N/A'}</Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Type
                  </Typography>
                  <Chip
                    label={selectedOpportunity.type || 'N/A'}
                    size="small"
                    color={getTypeColor(selectedOpportunity.type)}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Status
                  </Typography>
                  <Chip
                    label={selectedOpportunity.status || 'N/A'}
                    size="small"
                    color={getStatusColor(selectedOpportunity.status)}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Salary
                  </Typography>
                  <Typography variant="body2">
                    {formatSalary(selectedOpportunity.salary)}
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Requirements
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selectedOpportunity.requirements?.map((req, idx) => (
                      <Chip key={idx} label={req} size="small" variant="outlined" />
                    ))}
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Required Skills
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selectedOpportunity.skillsRequired?.map((skill, idx) => (
                      <Chip key={idx} label={skill} size="small" color="primary" variant="outlined" />
                    ))}
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Posted On
                  </Typography>
                  <Typography variant="body2">
                    {selectedOpportunity.createdAt ? format(new Date(selectedOpportunity.createdAt), 'PPP') : 'N/A'}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Application Deadline
                  </Typography>
                  <Typography 
                    variant="body2"
                    color={selectedOpportunity.deadline && new Date(selectedOpportunity.deadline) < new Date() ? 'error' : 'text.primary'}
                  >
                    {formatDeadline(selectedOpportunity.deadline)}
                  </Typography>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setDetailsDialog(false)}>Close</Button>
              <Button
                color="error"
                startIcon={<DeleteIcon />}
                onClick={() => {
                  setDetailsDialog(false);
                  handleDeleteOpportunity(selectedOpportunity._id);
                }}
              >
                Delete
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Status Update Dialog */}
      <Dialog
        open={statusDialog.open}
        onClose={() => setStatusDialog({ open: false, opportunity: null })}
      >
        <DialogTitle>
          {statusDialog.opportunity?.status === 'Active' ? 'Close Opportunity' : 'Activate Opportunity'}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to {statusDialog.opportunity?.status === 'Active' ? 'close' : 'activate'} the opportunity "{statusDialog.opportunity?.title}"?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialog({ open: false, opportunity: null })}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color={statusDialog.opportunity?.status === 'Active' ? 'warning' : 'success'}
            onClick={() => handleStatusUpdate(
              statusDialog.opportunity?._id,
              statusDialog.opportunity?.status === 'Active' ? 'Closed' : 'Active'
            )}
          >
            {statusDialog.opportunity?.status === 'Active' ? 'Close' : 'Activate'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AllOpportunities;