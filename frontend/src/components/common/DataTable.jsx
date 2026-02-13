import React, { useState, useEffect } from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  TextField,
  InputAdornment,
  IconButton,
  Tooltip,
  Chip,
  Checkbox,
  Box,
  Typography,
  LinearProgress,
  Menu,
  MenuItem,
  Button,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Visibility as VisibilityIcon,
  MoreVert as MoreVertIcon,
} from '@mui/icons-material';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

const DataTable = ({
  columns = [],
  data = [],
  loading = false,
  pagination = true,
  serverSide = false,
  totalCount = 0,
  page = 0,
  rowsPerPage = 10,
  onPageChange,
  onRowsPerPageChange,
  onSort,
  onSearch,
  onFilter,
  onRefresh,
  onExport,
  selectable = false,
  actions = [],
  searchPlaceholder = 'Search...',
  showSearch = true,
  showFilters = true,
  showExport = true,
  showRefresh = true,
  defaultSort = { field: '', direction: 'asc' },
  emptyMessage = 'No data available',
  dense = false,
}) => {
  const [internalPage, setInternalPage] = useState(0);
  const [internalRowsPerPage, setInternalRowsPerPage] = useState(rowsPerPage);
  const [internalData, setInternalData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [orderBy, setOrderBy] = useState(defaultSort.field);
  const [order, setOrder] = useState(defaultSort.direction);
  const [selected, setSelected] = useState([]);
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);
  const [actionAnchorEl, setActionAnchorEl] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);

  useEffect(() => {
    if (!serverSide) {
      let filteredData = [...data];

      // Search
      if (searchTerm) {
        filteredData = filteredData.filter((row) =>
          Object.values(row).some(
            (val) =>
              val &&
              val.toString().toLowerCase().includes(searchTerm.toLowerCase())
          )
        );
      }

      // Sort
      if (orderBy) {
        filteredData.sort((a, b) => {
          const aVal = a[orderBy];
          const bVal = b[orderBy];
          
          if (typeof aVal === 'number' && typeof bVal === 'number') {
            return order === 'asc' ? aVal - bVal : bVal - aVal;
          }
          
          return order === 'asc'
            ? String(aVal).localeCompare(String(bVal))
            : String(bVal).localeCompare(String(aVal));
        });
      }

      setInternalData(filteredData);
    } else {
      setInternalData(data);
    }
  }, [data, searchTerm, orderBy, order, serverSide]);

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
    
    if (onSort && serverSide) {
      onSort(property, isAsc ? 'desc' : 'asc');
    }
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    if (onSearch && serverSide) {
      onSearch(value);
    }
  };

  const handleChangePage = (e, newPage) => {
    if (serverSide) {
      onPageChange(newPage);
    } else {
      setInternalPage(newPage);
    }
  };

  const handleChangeRowsPerPage = (e) => {
    const value = parseInt(e.target.value, 10);
    
    if (serverSide) {
      onRowsPerPageChange(value);
    } else {
      setInternalRowsPerPage(value);
      setInternalPage(0);
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const newSelecteds = internalData.map((row) => row.id || row._id);
      setSelected(newSelecteds);
    } else {
      setSelected([]);
    }
  };

  const handleSelectRow = (id) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      );
    }

    setSelected(newSelected);
  };

  const handleExport = (format = 'excel') => {
    if (onExport) {
      onExport(format);
      return;
    }

    const exportData = internalData.map((row) => {
      const exportRow = {};
      columns.forEach((col) => {
        if (col.export !== false) {
          exportRow[col.label] = col.exportFormatter
            ? col.exportFormatter(row[col.field])
            : row[col.field];
        }
      });
      return exportRow;
    });

    if (format === 'excel') {
      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Data');
      const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      const data = new Blob([excelBuffer], { type: 'application/octet-stream' });
      saveAs(data, `export-${new Date().getTime()}.xlsx`);
    } else if (format === 'csv') {
      const ws = XLSX.utils.json_to_sheet(exportData);
      const csv = XLSX.utils.sheet_to_csv(ws);
      const data = new Blob([csv], { type: 'text/csv' });
      saveAs(data, `export-${new Date().getTime()}.csv`);
    }
  };

  const paginatedData = serverSide
    ? internalData
    : internalData.slice(
        internalPage * internalRowsPerPage,
        internalPage * internalRowsPerPage + internalRowsPerPage
      );

  const displayCount = serverSide ? totalCount : internalData.length;

  return (
    <Paper sx={{ width: '100%' }}>
      {/* Toolbar */}
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
          {showSearch && (
            <TextField
              size="small"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={handleSearchChange}
              sx={{ minWidth: 250 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          )}
          
          {showFilters && (
            <>
              <Tooltip title="Filter">
                <IconButton onClick={(e) => setFilterAnchorEl(e.currentTarget)}>
                  <FilterIcon />
                </IconButton>
              </Tooltip>
              <Menu
                anchorEl={filterAnchorEl}
                open={Boolean(filterAnchorEl)}
                onClose={() => setFilterAnchorEl(null)}
              >
                {columns
                  .filter((col) => col.filterable)
                  .map((col) => (
                    <MenuItem key={col.field}>
                      <Checkbox /> {col.label}
                    </MenuItem>
                  ))}
              </Menu>
            </>
          )}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {showExport && (
            <Tooltip title="Export">
              <IconButton onClick={() => handleExport('excel')}>
                <DownloadIcon />
              </IconButton>
            </Tooltip>
          )}
          
          {showRefresh && (
            <Tooltip title="Refresh">
              <IconButton onClick={onRefresh}>
                <RefreshIcon />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>

      {/* Table */}
      <TableContainer>
        <Table size={dense ? 'small' : 'medium'}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'action.hover' }}>
              {selectable && (
                <TableCell padding="checkbox">
                  <Checkbox
                    indeterminate={selected.length > 0 && selected.length < internalData.length}
                    checked={internalData.length > 0 && selected.length === internalData.length}
                    onChange={handleSelectAll}
                  />
                </TableCell>
              )}
              
              {columns.map((column) => (
                <TableCell
                  key={column.field}
                  align={column.align || 'left'}
                  style={{ minWidth: column.minWidth, width: column.width }}
                  sortDirection={orderBy === column.field ? order : false}
                >
                  {column.sortable ? (
                    <TableSortLabel
                      active={orderBy === column.field}
                      direction={orderBy === column.field ? order : 'asc'}
                      onClick={() => handleRequestSort(column.field)}
                    >
                      {column.label}
                    </TableSortLabel>
                  ) : (
                    column.label
                  )}
                </TableCell>
              ))}
              
              {actions.length > 0 && (
                <TableCell align="right">Actions</TableCell>
              )}
            </TableRow>
          </TableHead>
          
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={columns.length + (selectable ? 1 : 0) + (actions.length ? 1 : 0)}>
                  <LinearProgress />
                </TableCell>
              </TableRow>
            ) : paginatedData.length > 0 ? (
              paginatedData.map((row, rowIndex) => {
                const rowId = row.id || row._id || rowIndex;
                const isSelected = selected.includes(rowId);
                
                return (
                  <TableRow
                    key={rowId}
                    hover
                    selected={isSelected}
                    sx={{ cursor: 'pointer' }}
                  >
                    {selectable && (
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={isSelected}
                          onChange={() => handleSelectRow(rowId)}
                        />
                      </TableCell>
                    )}
                    
                    {columns.map((column) => (
                      <TableCell key={`${rowId}-${column.field}`} align={column.align || 'left'}>
                        {column.formatter
                          ? column.formatter(row[column.field], row)
                          : row[column.field]}
                      </TableCell>
                    ))}
                    
                    {actions.length > 0 && (
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                          {actions.map((action) => (
                            <Tooltip key={action.label} title={action.label}>
                              <IconButton
                                size="small"
                                color={action.color || 'default'}
                                onClick={() => action.onClick(row)}
                              >
                                {action.icon}
                              </IconButton>
                            </Tooltip>
                          ))}
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              setSelectedRow(row);
                              setActionAnchorEl(e.currentTarget);
                            }}
                          >
                            <MoreVertIcon />
                          </IconButton>
                        </Box>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length + (selectable ? 1 : 0) + (actions.length ? 1 : 0)}
                  align="center"
                  sx={{ py: 5 }}
                >
                  <Typography variant="body2" color="text.secondary">
                    {emptyMessage}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      {pagination && (
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50, 100]}
          component="div"
          count={displayCount}
          rowsPerPage={serverSide ? rowsPerPage : internalRowsPerPage}
          page={serverSide ? page : internalPage}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      )}

      {/* Action Menu */}
      <Menu
        anchorEl={actionAnchorEl}
        open={Boolean(actionAnchorEl)}
        onClose={() => setActionAnchorEl(null)}
      >
        <MenuItem
          onClick={() => {
            if (selectedRow) {
              // View action
            }
            setActionAnchorEl(null);
          }}
        >
          <ListItemIcon>
            <VisibilityIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>View Details</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (selectedRow) {
              // Edit action
            }
            setActionAnchorEl(null);
          }}
        >
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (selectedRow) {
              // Delete action
            }
            setActionAnchorEl(null);
          }}
          sx={{ color: 'error.main' }}
        >
          <ListItemIcon>
            <DeleteIcon fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>
    </Paper>
  );
};

export default DataTable;