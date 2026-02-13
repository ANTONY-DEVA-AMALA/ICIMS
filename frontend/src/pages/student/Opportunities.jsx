import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { studentAPI } from '../../services/api';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider,
  Button,
  Chip,
  Card,
  CardContent,
  CardActions,
  Avatar,
  Pagination,
  Skeleton,
  Alert,
  Divider,
  IconButton,
  Tooltip,
  Badge,
} from '@mui/material';
import {
  Search as SearchIcon,
  LocationOn,
  BusinessCenter,
  AttachMoney,
  CalendarToday,
  Work as WorkIcon,
  FilterList as FilterIcon,
  Clear as ClearIcon,
  BookmarkBorder,
  Bookmark,
} from '@mui/icons-material';
import { formatDistance } from 'date-fns';

const StudentOpportunities = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [opportunities, setOpportunities] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    pages: 1,
    limit: 10,
  });
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    location: '',
    workMode: '',
    minSalary: '',
    maxSalary: '',
    sort: '-createdAt',
  });
  const [showFilters, setShowFilters] = useState(false);
  const [savedOpportunities, setSavedOpportunities] = useState([]);

  useEffect(() => {
    fetchOpportunities();
  }, [pagination.page, filters]);

  const fetchOpportunities = async () => {
    try {
      setLoading(true);
      const response = await studentAPI.getOpportunities({
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      });
      setOpportunities(response.data.opportunities || []);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Failed to fetch opportunities:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPagination({ ...pagination, page: 1 });
    fetchOpportunities();
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
    setPagination({ ...pagination, page: 1 });
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      type: '',
      location: '',
      workMode: '',
      minSalary: '',
      maxSalary: '',
      sort: '-createdAt',
    });
    setPagination({ ...pagination, page: 1 });
  };

  const handleApply = async (opportunityId) => {
    try {
      await studentAPI.apply(opportunityId);
      // Update the applied status in the UI
      setOpportunities(opportunities.map(opp =>
        opp._id === opportunityId ? { ...opp, applied: true } : opp
      ));
    } catch (error) {
      console.error('Failed to apply:', error);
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

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Find Your Next Opportunity
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Discover jobs and internships that match your skills
        </Typography>
      </Box>

      {/* Search Bar */}
      <Paper
        component="form"
        onSubmit={handleSearch}
        sx={{
          p: 2,
          mb: 3,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
        }}
      >
        <TextField
          fullWidth
          placeholder="Search by job title, company, or skills..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          size="small"
        />
        <Button
          type="submit"
          variant="contained"
          disabled={loading}
        >
          Search
        </Button>
        <Tooltip title="Toggle Filters">
          <IconButton
            onClick={() => setShowFilters(!showFilters)}
            color={showFilters ? 'primary' : 'default'}
          >
            <Badge color="primary" variant="dot" invisible={!Object.values(filters).some(Boolean)}>
              <FilterIcon />
            </Badge>
          </IconButton>
        </Tooltip>
        {(filters.search || filters.type || filters.location || filters.workMode || filters.minSalary) && (
          <Tooltip title="Clear Filters">
            <IconButton onClick={clearFilters}>
              <ClearIcon />
            </IconButton>
          </Tooltip>
        )}
      </Paper>

      {/* Filters */}
      {showFilters && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Job Type</InputLabel>
                <Select
                  value={filters.type}
                  label="Job Type"
                  onChange={(e) => handleFilterChange('type', e.target.value)}
                >
                  <MenuItem value="">All Types</MenuItem>
                  <MenuItem value="Full-time">Full-time</MenuItem>
                  <MenuItem value="Internship">Internship</MenuItem>
                  <MenuItem value="Part-time">Part-time</MenuItem>
                  <MenuItem value="Contract">Contract</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Work Mode</InputLabel>
                <Select
                  value={filters.workMode}
                  label="Work Mode"
                  onChange={(e) => handleFilterChange('workMode', e.target.value)}
                >
                  <MenuItem value="">All Modes</MenuItem>
                  <MenuItem value="On-site">On-site</MenuItem>
                  <MenuItem value="Remote">Remote</MenuItem>
                  <MenuItem value="Hybrid">Hybrid</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size="small"
                label="Location"
                value={filters.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LocationOn />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Sort By</InputLabel>
                <Select
                  value={filters.sort}
                  label="Sort By"
                  onChange={(e) => handleFilterChange('sort', e.target.value)}
                >
                  <MenuItem value="-createdAt">Newest First</MenuItem>
                  <MenuItem value="createdAt">Oldest First</MenuItem>
                  <MenuItem value="salary.min">Salary: Low to High</MenuItem>
                  <MenuItem value="-salary.min">Salary: High to Low</MenuItem>
                  <MenuItem value="deadline">Deadline: Soonest</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Typography gutterBottom>Salary Range (per year)</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <TextField
                  size="small"
                  label="Min"
                  type="number"
                  value={filters.minSalary}
                  onChange={(e) => handleFilterChange('minSalary', e.target.value)}
                  sx={{ width: 120 }}
                />
                <Typography variant="body2">-</Typography>
                <TextField
                  size="small"
                  label="Max"
                  type="number"
                  value={filters.maxSalary}
                  onChange={(e) => handleFilterChange('maxSalary', e.target.value)}
                  sx={{ width: 120 }}
                />
              </Box>
            </Grid>
          </Grid>
        </Paper>
      )}

      {/* Opportunities Grid */}
      <Grid container spacing={3}>
        {loading ? (
          // Skeleton loaders
          Array.from(new Array(6)).map((_, index) => (
            <Grid item xs={12} key={index}>
              <Skeleton variant="rectangular" height={200} />
            </Grid>
          ))
        ) : opportunities.length > 0 ? (
          opportunities.map((opportunity) => (
            <Grid item xs={12} key={opportunity._id}>
              <Card
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  '&:hover': {
                    boxShadow: 6,
                  },
                }}
              >
                {/* Company Logo */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    p: 3,
                    bgcolor: 'action.hover',
                    minWidth: { sm: 150 },
                  }}
                >
                  <Avatar
                    src={opportunity.company?.companyInfo?.logoUrl}
                    sx={{ width: 80, height: 80 }}
                  >
                    <WorkIcon />
                  </Avatar>
                </Box>

                {/* Opportunity Details */}
                <Box sx={{ flex: 1, p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box>
                      <Typography variant="h6" component="h2" gutterBottom>
                        {opportunity.title}
                      </Typography>
                      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                        {opportunity.company?.companyInfo?.name}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Chip
                        label={opportunity.type}
                        size="small"
                        color={getTypeColor(opportunity.type)}
                      />
                      <Chip
                        label={opportunity.workMode}
                        size="small"
                        variant="outlined"
                      />
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, my: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <LocationOn sx={{ fontSize: 18, mr: 0.5, color: 'text.secondary' }} />
                      <Typography variant="body2">
                        {opportunity.location}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <BusinessCenter sx={{ fontSize: 18, mr: 0.5, color: 'text.secondary' }} />
                      <Typography variant="body2">
                        {opportunity.openings} {opportunity.openings === 1 ? 'Opening' : 'Openings'}
                      </Typography>
                    </Box>
                    {opportunity.salary?.isDisclosed && (
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <AttachMoney sx={{ fontSize: 18, mr: 0.5, color: 'text.secondary' }} />
                        <Typography variant="body2">
                          {opportunity.salary.min.toLocaleString()} - {opportunity.salary.max.toLocaleString()} {opportunity.salary.currency}
                        </Typography>
                      </Box>
                    )}
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <CalendarToday sx={{ fontSize: 18, mr: 0.5, color: 'text.secondary' }} />
                      <Typography variant="body2" color={new Date(opportunity.deadline) < new Date() ? 'error' : 'text.secondary'}>
                        {formatDistance(new Date(opportunity.deadline), new Date(), { addSuffix: true })}
                      </Typography>
                    </Box>
                  </Box>

                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {opportunity.description.length > 200
                      ? `${opportunity.description.substring(0, 200)}...`
                      : opportunity.description}
                  </Typography>

                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                    {opportunity.skillsRequired?.slice(0, 5).map((skill, idx) => (
                      <Chip key={idx} label={skill} size="small" variant="outlined" />
                    ))}
                    {opportunity.skillsRequired?.length > 5 && (
                      <Chip
                        label={`+${opportunity.skillsRequired.length - 5}`}
                        size="small"
                        variant="outlined"
                      />
                    )}
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Chip
                        label={`Min CGPA: ${opportunity.eligibility?.minCGPA}`}
                        size="small"
                        variant="outlined"
                        sx={{ mr: 1 }}
                      />
                      <Chip
                        label={`Max Backlogs: ${opportunity.eligibility?.maxBacklogs}`}
                        size="small"
                        variant="outlined"
                      />
                    </Box>
                    <Box>
                      {opportunity.applied ? (
                        <Button
                          variant="contained"
                          color="success"
                          disabled
                        >
                          Applied
                        </Button>
                      ) : (
                        <Button
                          variant="contained"
                          onClick={() => handleApply(opportunity._id)}
                          disabled={new Date(opportunity.deadline) < new Date()}
                        >
                          Apply Now
                        </Button>
                      )}
                      <Button
                        sx={{ ml: 1 }}
                        onClick={() => navigate(`/student/opportunities/${opportunity._id}`)}
                      >
                        View Details
                      </Button>
                    </Box>
                  </Box>
                </Box>
              </Card>
            </Grid>
          ))
        ) : (
          <Grid item xs={12}>
            <Paper sx={{ p: 5, textAlign: 'center' }}>
              <WorkIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                No opportunities found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Try adjusting your search filters or check back later
              </Typography>
            </Paper>
          </Grid>
        )}
      </Grid>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={pagination.pages}
            page={pagination.page}
            onChange={(e, page) => setPagination({ ...pagination, page })}
            color="primary"
          />
        </Box>
      )}
    </Container>
  );
};

export default StudentOpportunities;