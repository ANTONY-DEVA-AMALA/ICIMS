import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { companyAPI } from '../../services/api';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Chip,
  IconButton,
  Tooltip,
  TextField,
  InputAdornment,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  LinearProgress,
  Alert,
  Avatar,
  Grid,
  Card,
  CardContent,
  Divider,
  Badge,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  People as PeopleIcon,
  FilterList as FilterIcon,
  Sort as SortIcon,
  BusinessCenter,
  LocationOn,
  CalendarToday,
  AttachMoney,
  TrendingUp,
  Schedule,
  CheckCircle,
  Cancel,
} from '@mui/icons-material';
import { format, formatDistance } from 'date-fns';

const ManageOpportunities = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [opportunities, setOpportunities] = useState([]);
  const [filteredOpportunities, setFilteredOpportunities] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [anchorEl, setAnchorEl] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null, title: '' });

  useEffect(() => {
    fetchOpportunities();
  }, []);

  useEffect(() => {
    filterOpportunities();
  }, [opportunities, searchTerm, statusFilter, typeFilter]);

  const fetchOpportunities = async () => {
    try {
      setLoading(true);
      const response = await companyAPI.getOpportunities();
      setOpportunities(response.data.data);
      setFilteredOpportunities(response.data.data);
    } catch (error) {
      console.error('Failed to fetch opportunities:', error);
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
          opp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          opp.location.toLowerCase().includes(searchTerm.toLowerCase())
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

    // Apply sorting
    filtered.sort((a, b) => {
      const isAsc = order === 'asc';
      switch (orderBy) {
        case 'title':
          return isAsc
            ? a.title.localeCompare(b.title)
            : b.title.localeCompare(a.title);
        case 'type':
          return isAsc
            ? a.type.localeCompare(b.type)
            : b.type.localeCompare(a.type);
        case 'status':
          return isAsc
            ? a.status.localeCompare(b.status)
            : b.status.localeCompare(a.status);
        case 'applicationCount':
          return isAsc
            ? a.applicationCount - b.applicationCount
            : b.applicationCount - a.applicationCount;
        case 'deadline':
          return isAsc
            ? new Date(a.deadline) - new Date(b.deadline)
            : new Date(b.deadline) - new Date(a.deadline);
        case 'createdAt':
        default:
          return isAsc
            ? new Date(a.createdAt) - new Date(b.createdAt)
            : new Date(b.createdAt) - new Date(a.createdAt);
      }
    });

    setFilteredOpportunities(filtered);
  };

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleDeleteClick = (id, title) => {
    setDeleteDialog({ open: true, id, title });
  };

  const handleDeleteConfirm = async () => {
    try {
      await companyAPI.deleteOpportunity(deleteDialog.id);
      setOpportunities(opportunities.filter((opp) => opp._id !== deleteDialog.id));
      setDeleteDialog({ open: false, id: null, title: '' });
    } catch (error) {
      console.error('Failed to delete opportunity:', error);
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

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Active': return <CheckCircle />;
      case 'Expired': return <Cancel />;
      case 'Closed': return <Cancel />;
      case 'Draft': return <Schedule />;
      default: return <BusinessCenter />;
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

  const stats = {
    total: opportunities.length,
    active: opportunities.filter(o => o.status === 'Active').length,
    expired: opportunities.filter(o => o.status === 'Expired').length,
    totalApplications: opportunities.reduce((sum, o) => sum + (o.applicationCount || 0), 0),
    totalShortlisted: opportunities.reduce((sum, o) => sum + (o.shortlistedCount || 0), 0),
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <LinearProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Manage Opportunities
          </Typography>
          <Typography variant="body1" color="text.secondary">
            View, edit, and manage all your job and internship postings
          </Typography>
        </Box>
        <Button
          variant="contained"
          size="large"
          startIcon={<AddIcon />}
          onClick={() => navigate('/company/post-opportunity')}
        >
          Post New Opportunity
        </Button>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={2.4}>
          <Paper
            sx={{
              p: 2,
              textAlign: 'center',
              bgcolor: 'primary.main',
              color: 'white',
            }}
          >
            <Typography variant="h4">{stats.total}</Typography>
            <Typography variant="body2">Total Jobs</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Paper
            sx={{
              p: 2,
              textAlign: 'center',
              bgcolor: 'success.main',
              color: 'white',
            }}
          >
            <Typography variant="h4">{stats.active}</Typography>
            <Typography variant="body2">Active</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Paper
            sx={{
              p: 2,
              textAlign: 'center',
              bgcolor: 'error.main',
              color: 'white',
            }}
          >
            <Typography variant="h4">{stats.expired}</Typography>
            <Typography variant="body2">Expired</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Paper
            sx={{
              p: 2,
              textAlign: 'center',
              bgcolor: 'info.main',
              color: 'white',
            }}
          >
            <Typography variant="h4">{stats.totalApplications}</Typography>
            <Typography variant="body2">Applications</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Paper
            sx={{
              p: 2,
              textAlign: 'center',
              bgcolor: 'warning.main',
              color: 'white',
            }}
          >
            <Typography variant="h4">{stats.totalShortlisted}</Typography>
            <Typography variant="body2">Shortlisted</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Filters and Search */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by title or location..."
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
          <Grid item xs={12} md={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Expired">Expired</MenuItem>
              <MenuItem value="Closed">Closed</MenuItem>
              <MenuItem value="Draft">Draft</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Job Type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <MenuItem value="all">All Types</MenuItem>
              <MenuItem value="Full-time">Full-time</MenuItem>
              <MenuItem value="Internship">Internship</MenuItem>
              <MenuItem value="Part-time">Part-time</MenuItem>
              <MenuItem value="Contract">Contract</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} md={2}>
            <Typography variant="body2" color="text.secondary">
              {filteredOpportunities.length} opportunities found
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Opportunities Table */}
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'action.hover' }}>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'title'}
                    direction={orderBy === 'title' ? order : 'asc'}
                    onClick={() => handleRequestSort('title')}
                  >
                    Job Title
                  </TableSortLabel>
                </TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Location</TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'deadline'}
                    direction={orderBy === 'deadline' ? order : 'asc'}
                    onClick={() => handleRequestSort('deadline')}
                  >
                    Deadline
                  </TableSortLabel>
                </TableCell>
                <TableCell align="center">
                  <TableSortLabel
                    active={orderBy === 'applicationCount'}
                    direction={orderBy === 'applicationCount' ? order : 'asc'}
                    onClick={() => handleRequestSort('applicationCount')}
                  >
                    Applications
                  </TableSortLabel>
                </TableCell>
                <TableCell align="center">Shortlisted</TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'status'}
                    direction={orderBy === 'status' ? order : 'asc'}
                    onClick={() => handleRequestSort('status')}
                  >
                    Status
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'createdAt'}
                    direction={orderBy === 'createdAt' ? order : 'asc'}
                    onClick={() => handleRequestSort('createdAt')}
                  >
                    Posted
                  </TableSortLabel>
                </TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredOpportunities
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((opportunity) => (
                  <TableRow key={opportunity._id} hover>
                    <TableCell>
                      <Box>
                        <Typography variant="subtitle2" fontWeight="bold">
                          {opportunity.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {opportunity.workMode}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={opportunity.type}
                        size="small"
                        color={getTypeColor(opportunity.type)}
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <LocationOn sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                        <Typography variant="body2">{opportunity.location}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <CalendarToday sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                        <Typography 
                          variant="body2"
                          color={new Date(opportunity.deadline) < new Date() ? 'error' : 'text.primary'}
                        >
                          {format(new Date(opportunity.deadline), 'MMM dd, yyyy')}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Badge
                        badgeContent={opportunity.applicationCount || 0}
                        color="primary"
                        showZero
                      >
                        <PeopleIcon color="action" />
                      </Badge>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={opportunity.shortlistedCount || 0}
                        size="small"
                        color="success"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={getStatusIcon(opportunity.status)}
                        label={opportunity.status}
                        size="small"
                        color={getStatusColor(opportunity.status)}
                      />
                    </TableCell>
                    <TableCell>
                      <Tooltip title={format(new Date(opportunity.createdAt), 'PPP')}>
                        <Typography variant="caption">
                          {formatDistance(new Date(opportunity.createdAt), new Date(), { addSuffix: true })}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="View Applications">
                        <IconButton
                          size="small"
                          onClick={() => navigate(`/company/opportunities/${opportunity._id}/applications`)}
                          color="info"
                        >
                          <PeopleIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit">
                        <IconButton
                          size="small"
                          onClick={() => navigate(`/company/edit-opportunity/${opportunity._id}`)}
                          color="primary"
                        >
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteClick(opportunity._id, opportunity.title)}
                          color="error"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              {filteredOpportunities.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 5 }}>
                    <BusinessCenter sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" gutterBottom>
                      No opportunities found
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      Get started by posting your first job or internship opportunity
                    </Typography>
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={() => navigate('/company/post-opportunity')}
                    >
                      Post Opportunity
                    </Button>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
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
      </Paper>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, id: null, title: '' })}
      >
        <DialogTitle>Delete Opportunity</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete "{deleteDialog.title}"? This action cannot be undone
            and all associated applications will also be deleted.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, id: null, title: '' })}>
            Cancel
          </Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ManageOpportunities;