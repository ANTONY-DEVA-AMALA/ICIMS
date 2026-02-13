import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import {
  Container,
  Paper,
  Typography,
  Box,
  TextField,
  InputAdornment,
  Button,
  Chip,
  IconButton,
  Tooltip,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText, // ✅ FIXED: Added this import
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
  Avatar,
  Grid,
  Card,
  CardContent,
  Divider,
  FormControl,
  InputLabel,
  Select,
  Alert,
  Tab,
  Tabs,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Block as BlockIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  School as SchoolIcon,
  Business as BusinessIcon,
  AdminPanelSettings as AdminIcon,
  Verified as VerifiedIcon,
  Pending as PendingIcon,
  Visibility as VisibilityIcon,
  People as PeopleIcon,
} from '@mui/icons-material';
import { format, formatDistance } from 'date-fns';

const TabPanel = ({ children, value, index }) => (
  <div hidden={value !== index}>
    {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
  </div>
);

const ManageUsers = () => {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [tabValue, setTabValue] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userDetailDialog, setUserDetailDialog] = useState(false);
  const [statusDialog, setStatusDialog] = useState({ open: false, user: null });

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [users, searchTerm, roleFilter, statusFilter, tabValue]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getUsers();
      setUsers(response.data.data || []);
      setFilteredUsers(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = [...users];

    // Filter by tab (role)
    if (tabValue === 1) {
      filtered = filtered.filter(user => user.role === 'student');
    } else if (tabValue === 2) {
      filtered = filtered.filter(user => user.role === 'company');
    } else if (tabValue === 3) {
      filtered = filtered.filter(user => user.role === 'admin');
    }

    // Apply role filter
    if (roleFilter !== 'all') {
      filtered = filtered.filter(user => user.role === roleFilter);
    }

    // Apply status filter
    if (statusFilter === 'active') {
      filtered = filtered.filter(user => user.isActive);
    } else if (statusFilter === 'inactive') {
      filtered = filtered.filter(user => !user.isActive);
    } else if (statusFilter === 'verified') {
      filtered = filtered.filter(user => user.isVerified);
    } else if (statusFilter === 'unverified') {
      filtered = filtered.filter(user => !user.isVerified);
    }

    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.profile?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      const isAsc = order === 'asc';
      switch (orderBy) {
        case 'email':
          return isAsc 
            ? (a.email || '').localeCompare(b.email || '') 
            : (b.email || '').localeCompare(a.email || '');
        case 'role':
          return isAsc 
            ? (a.role || '').localeCompare(b.role || '') 
            : (b.role || '').localeCompare(a.role || '');
        case 'createdAt':
          return isAsc 
            ? new Date(a.createdAt || 0) - new Date(b.createdAt || 0)
            : new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        case 'lastLogin':
          if (!a.lastLogin) return isAsc ? -1 : 1;
          if (!b.lastLogin) return isAsc ? 1 : -1;
          return isAsc 
            ? new Date(a.lastLogin) - new Date(b.lastLogin)
            : new Date(b.lastLogin) - new Date(a.lastLogin);
        default:
          return 0;
      }
    });

    setFilteredUsers(filtered);
  };

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleStatusToggle = async (userId, currentStatus) => {
    try {
      await adminAPI.updateUserStatus(userId, !currentStatus);
      setUsers(users.map(user => 
        user._id === userId 
          ? { ...user, isActive: !currentStatus }
          : user
      ));
      setStatusDialog({ open: false, user: null });
    } catch (error) {
      console.error('Failed to update user status:', error);
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      await adminAPI.deleteUser(userId);
      setUsers(users.filter(user => user._id !== userId));
      setUserDetailDialog(false);
    } catch (error) {
      console.error('Failed to delete user:', error);
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'student': return <SchoolIcon />;
      case 'company': return <BusinessIcon />;
      case 'admin': return <AdminPanelSettingsIcon />;
      default: return <PeopleIcon />;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'student': return 'info';
      case 'company': return 'secondary';
      case 'admin': return 'error';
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

  const stats = {
    total: users.length,
    students: users.filter(u => u.role === 'student').length,
    companies: users.filter(u => u.role === 'company').length,
    admins: users.filter(u => u.role === 'admin').length,
    active: users.filter(u => u.isActive).length,
    inactive: users.filter(u => !u.isActive).length,
    verified: users.filter(u => u.isVerified).length,
    unverified: users.filter(u => u.role === 'company' && !u.isVerified).length,
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          User Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage all users across the platform
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={2.4}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'primary.main', color: 'white' }}>
            <Typography variant="h4">{stats.total}</Typography>
            <Typography variant="body2">Total Users</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'info.main', color: 'white' }}>
            <Typography variant="h4">{stats.students}</Typography>
            <Typography variant="body2">Students</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'secondary.main', color: 'white' }}>
            <Typography variant="h4">{stats.companies}</Typography>
            <Typography variant="body2">Companies</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'success.main', color: 'white' }}>
            <Typography variant="h4">{stats.active}</Typography>
            <Typography variant="body2">Active</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'warning.main', color: 'white' }}>
            <Typography variant="h4">{stats.unverified}</Typography>
            <Typography variant="body2">Pending Verification</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Tabs and Filters */}
      <Paper sx={{ mb: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
            <Tab label={`All (${stats.total})`} />
            <Tab label={`Students (${stats.students})`} />
            <Tab label={`Companies (${stats.companies})`} />
            <Tab label={`Admins (${stats.admins})`} />
          </Tabs>
        </Box>

        <Box sx={{ p: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={5}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search by email or name..."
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
              <FormControl fullWidth size="small">
                <InputLabel>Role</InputLabel>
                <Select
                  value={roleFilter}
                  label="Role"
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  <MenuItem value="all">All Roles</MenuItem>
                  <MenuItem value="student">Student</MenuItem>
                  <MenuItem value="company">Company</MenuItem>
                  <MenuItem value="admin">Admin</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={statusFilter}
                  label="Status"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                  <MenuItem value="verified">Verified</MenuItem>
                  <MenuItem value="unverified">Unverified</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={1}>
              <Typography variant="body2" color="text.secondary">
                {filteredUsers.length} users
              </Typography>
            </Grid>
          </Grid>
        </Box>
      </Paper>

      {/* Users Table */}
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'action.hover' }}>
                <TableCell>User</TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'email'}
                    direction={orderBy === 'email' ? order : 'asc'}
                    onClick={() => handleRequestSort('email')}
                  >
                    Email
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'role'}
                    direction={orderBy === 'role' ? order : 'asc'}
                    onClick={() => handleRequestSort('role')}
                  >
                    Role
                  </TableSortLabel>
                </TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Verification</TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'createdAt'}
                    direction={orderBy === 'createdAt' ? order : 'asc'}
                    onClick={() => handleRequestSort('createdAt')}
                  >
                    Joined
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'lastLogin'}
                    direction={orderBy === 'lastLogin' ? order : 'asc'}
                    onClick={() => handleRequestSort('lastLogin')}
                  >
                    Last Login
                  </TableSortLabel>
                </TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredUsers
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((user) => (
                  <TableRow key={user._id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar sx={{ mr: 2, bgcolor: `${getRoleColor(user.role)}.main` }}>
                          {getRoleIcon(user.role)}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2">
                            {user.profile?.name || user.email?.split('@')[0] || 'N/A'}
                          </Typography>
                          {user.role === 'company' && user.profile?.companyInfo?.name && (
                            <Typography variant="caption" color="text.secondary">
                              {user.profile.companyInfo.name}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>{user.email || 'N/A'}</TableCell>
                    <TableCell>
                      <Chip
                        icon={getRoleIcon(user.role)}
                        label={user.role || 'N/A'}
                        size="small"
                        color={getRoleColor(user.role)}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={user.isActive ? <CheckCircleIcon /> : <CancelIcon />}
                        label={user.isActive ? 'Active' : 'Inactive'}
                        size="small"
                        color={user.isActive ? 'success' : 'error'}
                      />
                    </TableCell>
                    <TableCell>
                      {user.role === 'company' ? (
                        <Chip
                          icon={user.isVerified ? <VerifiedIcon /> : <PendingIcon />}
                          label={user.isVerified ? 'Verified' : 'Pending'}
                          size="small"
                          color={user.isVerified ? 'success' : 'warning'}
                        />
                      ) : (
                        <Typography variant="caption" color="text.secondary">
                          N/A
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      {user.createdAt ? (
                        <Tooltip title={format(new Date(user.createdAt), 'PPP')}>
                          <Typography variant="caption">
                            {formatDistance(new Date(user.createdAt), new Date(), { addSuffix: true })}
                          </Typography>
                        </Tooltip>
                      ) : (
                        <Typography variant="caption" color="text.secondary">
                          N/A
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      {user.lastLogin ? (
                        <Tooltip title={format(new Date(user.lastLogin), 'PPP p')}>
                          <Typography variant="caption">
                            {formatDistance(new Date(user.lastLogin), new Date(), { addSuffix: true })}
                          </Typography>
                        </Tooltip>
                      ) : (
                        <Typography variant="caption" color="text.secondary">
                          Never
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="View Details">
                        <IconButton
                          size="small"
                          onClick={() => {
                            setSelectedUser(user);
                            setUserDetailDialog(true);
                          }}
                        >
                          <VisibilityIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={user.isActive ? 'Deactivate' : 'Activate'}>
                        <IconButton
                          size="small"
                          color={user.isActive ? 'error' : 'success'}
                          onClick={() => setStatusDialog({ open: true, user })}
                        >
                          {user.isActive ? <BlockIcon /> : <CheckCircleIcon />}
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteUser(user._id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              {filteredUsers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 5 }}>
                    <PeopleIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" gutterBottom>
                      No users found
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Try adjusting your search or filter criteria
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={filteredUsers.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </Paper>

      {/* User Detail Dialog */}
      <Dialog
        open={userDetailDialog}
        onClose={() => setUserDetailDialog(false)}
        maxWidth="md"
        fullWidth
      >
        {selectedUser && (
          <>
            <DialogTitle>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ mr: 2, bgcolor: `${getRoleColor(selectedUser.role)}.main` }}>
                  {getRoleIcon(selectedUser.role)}
                </Avatar>
                <Box>
                  <Typography variant="h6">
                    {selectedUser.profile?.name || selectedUser.email || 'N/A'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selectedUser.email}
                  </Typography>
                </Box>
              </Box>
            </DialogTitle>
            <DialogContent dividers>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Account Information
                  </Typography>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2">
                      <strong>Role:</strong> {selectedUser.role}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Status:</strong>{' '}
                      <Chip
                        size="small"
                        label={selectedUser.isActive ? 'Active' : 'Inactive'}
                        color={selectedUser.isActive ? 'success' : 'error'}
                      />
                    </Typography>
                    {selectedUser.role === 'company' && (
                      <Typography variant="body2">
                        <strong>Verification:</strong>{' '}
                        <Chip
                          size="small"
                          label={selectedUser.isVerified ? 'Verified' : 'Pending'}
                          color={selectedUser.isVerified ? 'success' : 'warning'}
                        />
                      </Typography>
                    )}
                    <Typography variant="body2">
                      <strong>Joined:</strong> {selectedUser.createdAt ? format(new Date(selectedUser.createdAt), 'PPP') : 'N/A'}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Last Login:</strong>{' '}
                      {selectedUser.lastLogin 
                        ? format(new Date(selectedUser.lastLogin), 'PPP p')
                        : 'Never'
                      }
                    </Typography>
                  </Box>
                </Grid>
                
                {selectedUser.role === 'student' && selectedUser.profile && (
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Academic Information
                    </Typography>
                    <Typography variant="body2">
                      <strong>Roll Number:</strong> {selectedUser.profile.academicInfo?.rollNo || 'N/A'}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Department:</strong> {selectedUser.profile.academicInfo?.department || 'N/A'}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Batch:</strong> {selectedUser.profile.academicInfo?.batch || 'N/A'}
                    </Typography>
                    <Typography variant="body2">
                      <strong>CGPA:</strong> {selectedUser.profile.academicInfo?.cgpa || 'N/A'}
                    </Typography>
                  </Grid>
                )}

                {selectedUser.role === 'company' && selectedUser.profile && (
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Company Information
                    </Typography>
                    <Typography variant="body2">
                      <strong>Company Name:</strong> {selectedUser.profile.companyInfo?.name || 'N/A'}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Industry:</strong> {selectedUser.profile.companyInfo?.industry || 'N/A'}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Size:</strong> {selectedUser.profile.companyInfo?.size || 'N/A'}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Contact:</strong> {selectedUser.profile.contactPerson?.name || 'N/A'}
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setUserDetailDialog(false)}>Close</Button>
              <Button
                color={selectedUser.isActive ? 'error' : 'success'}
                onClick={() => {
                  setUserDetailDialog(false);
                  setStatusDialog({ open: true, user: selectedUser });
                }}
              >
                {selectedUser.isActive ? 'Deactivate Account' : 'Activate Account'}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Status Toggle Dialog */}
      <Dialog
        open={statusDialog.open}
        onClose={() => setStatusDialog({ open: false, user: null })}
      >
        <DialogTitle>
          {statusDialog.user?.isActive ? 'Deactivate User' : 'Activate User'}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to {statusDialog.user?.isActive ? 'deactivate' : 'activate'} the account for{' '}
            <strong>{statusDialog.user?.email}</strong>?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialog({ open: false, user: null })}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color={statusDialog.user?.isActive ? 'error' : 'success'}
            onClick={() => handleStatusToggle(statusDialog.user?._id, statusDialog.user?.isActive)}
          >
            {statusDialog.user?.isActive ? 'Deactivate' : 'Activate'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ManageUsers;