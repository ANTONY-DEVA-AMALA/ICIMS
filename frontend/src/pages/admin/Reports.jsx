import React, { useState, useEffect, useRef } from 'react';
import { adminAPI } from '../../services/api';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Card,
  CardContent,
  LinearProgress,
  Alert,
  IconButton,
  Tooltip,
  Tab,
  Tabs,
} from '@mui/material';
import {
  Download as DownloadIcon,
  Assessment as AssessmentIcon,
  DateRange as DateRangeIcon,
  School as SchoolIcon,
  Business as BusinessIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Print as PrintIcon,
  Share as ShareIcon,
  PictureAsPdf as PdfIcon,
  TableChart as ExcelIcon,
  FileCopy as CsvIcon,
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const TabPanel = ({ children, value, index }) => (
  <div hidden={value !== index}>
    {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
  </div>
);

const Reports = () => {
  const [loading, setLoading] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [dateRange, setDateRange] = useState({
    startDate: startOfMonth(new Date()),
    endDate: endOfMonth(new Date()),
  });
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [selectedBatch, setSelectedBatch] = useState('all');
  const [reportData, setReportData] = useState(null);
  const [exportFormat, setExportFormat] = useState('pdf');

  // ✅ FIXED: Initialize with default data, not empty
  const [placementTrends, setPlacementTrends] = useState([]);
  const [departmentStats, setDepartmentStats] = useState([]);
  const [companyStats, setCompanyStats] = useState([]);
  const [salaryStats, setSalaryStats] = useState([]);
  const [studentStats, setStudentStats] = useState({
    totalStudents: 0,
    placedStudents: 0,
    registeredStudents: 0,
    companiesVisited: 0,
    totalOffers: 0,
    avgPackage: 0,
    highestPackage: 0,
    medianPackage: 0,
    totalCTC: 0,
  });

  // ✅ FIXED: Call generateMockData on component mount
  useEffect(() => {
    console.log('📊 Reports component mounted - generating mock data...');
    generateMockData();
  }, []); // Empty dependency array = run once on mount

  // ✅ FIXED: Regenerate when filters change
  useEffect(() => {
    console.log('🔄 Filters changed - regenerating mock data...');
    generateMockData();
  }, [dateRange, selectedDepartment, selectedBatch]);

  const generateMockData = () => {
    console.log('📈 Generating mock data...');
    
    try {
      // Generate placement trends for last 12 months
      const months = [];
      for (let i = 11; i >= 0; i--) {
        const date = subMonths(new Date(), i);
        months.push({
          month: format(date, 'MMM yyyy'),
          placements: Math.floor(Math.random() * 30) + 20,
          applications: Math.floor(Math.random() * 100) + 50,
          interviews: Math.floor(Math.random() * 50) + 30,
        });
      }
      setPlacementTrends(months);
      console.log('✅ Placement trends generated:', months.length, 'months');

      // Department-wise placement stats
      const deptData = [
        { department: 'Computer Science', students: 120, placed: 85, avgPackage: 12.5, highestPackage: 42.5 },
        { department: 'Information Technology', students: 100, placed: 72, avgPackage: 11.8, highestPackage: 38.0 },
        { department: 'Electronics', students: 80, placed: 52, avgPackage: 10.2, highestPackage: 28.5 },
        { department: 'Electrical', students: 70, placed: 45, avgPackage: 9.8, highestPackage: 25.0 },
        { department: 'Mechanical', students: 90, placed: 48, avgPackage: 8.5, highestPackage: 22.0 },
        { department: 'Civil', students: 60, placed: 30, avgPackage: 7.5, highestPackage: 18.5 },
      ];
      setDepartmentStats(deptData);
      console.log('✅ Department stats generated:', deptData.length, 'departments');

      // Top hiring companies
      const companyData = [
        { name: 'Google', hires: 25, avgPackage: 25, applications: 150, ctc: 62500000 },
        { name: 'Microsoft', hires: 22, avgPackage: 24, applications: 140, ctc: 52800000 },
        { name: 'Amazon', hires: 28, avgPackage: 23, applications: 180, ctc: 64400000 },
        { name: 'TCS', hires: 45, avgPackage: 7, applications: 300, ctc: 31500000 },
        { name: 'Infosys', hires: 38, avgPackage: 6.8, applications: 280, ctc: 25840000 },
        { name: 'Wipro', hires: 32, avgPackage: 6.5, applications: 250, ctc: 20800000 },
      ];
      setCompanyStats(companyData);
      console.log('✅ Company stats generated:', companyData.length, 'companies');

      // Salary distribution
      const salaryData = [
        { range: '< 5 LPA', count: 45, percentage: 12 },
        { range: '5-10 LPA', count: 85, percentage: 23 },
        { range: '10-15 LPA', count: 65, percentage: 18 },
        { range: '15-20 LPA', count: 40, percentage: 11 },
        { range: '20-30 LPA', count: 25, percentage: 7 },
        { range: '> 30 LPA', count: 15, percentage: 4 },
      ];
      setSalaryStats(salaryData);
      console.log('✅ Salary stats generated:', salaryData.length, 'ranges');

      // Student statistics
      const studentData = {
        totalStudents: 520,
        placedStudents: 275,
        registeredStudents: 380,
        companiesVisited: 45,
        totalOffers: 315,
        avgPackage: 9.8,
        highestPackage: 42.5,
        medianPackage: 8.5,
        totalCTC: 28000000,
      };
      setStudentStats(studentData);
      console.log('✅ Student stats generated:', studentData);

    } catch (error) {
      console.error('❌ Error generating mock data:', error);
    }
  };

  // ✅ FIXED: Manual refresh function
  const handleRefresh = () => {
    console.log('🔄 Manual refresh triggered');
    setLoading(true);
    setTimeout(() => {
      generateMockData();
      setLoading(false);
    }, 500);
  };

  const handleGenerateReport = async () => {
    try {
      setLoading(true);
      console.log('📊 Generating report with filters:', {
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        department: selectedDepartment,
        batch: selectedBatch
      });
      
      // Simulate API call
      setTimeout(() => {
        generateMockData();
        setLoading(false);
      }, 1000);
      
    } catch (error) {
      console.error('Failed to generate report:', error);
      setLoading(false);
    }
  };

  // ============================================
  // ✅ EXPORT TO PDF - WORKING
  // ============================================
  const exportToPDF = () => {
    try {
      console.log('📄 Exporting to PDF...');
      const doc = new jsPDF();
      
      // Title
      doc.setFontSize(20);
      doc.setTextColor(37, 99, 235);
      doc.text('ICIMS Placement Report', 14, 20);
      
      // Date
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated: ${format(new Date(), 'dd MMM yyyy, hh:mm a')}`, 14, 30);
      doc.text(`Period: ${format(dateRange.startDate, 'dd MMM yyyy')} - ${format(dateRange.endDate, 'dd MMM yyyy')}`, 14, 36);
      
      // Summary Statistics
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text('Summary Statistics', 14, 50);
      
      doc.setFontSize(11);
      doc.text(`Total Students: ${studentStats.totalStudents}`, 20, 62);
      doc.text(`Placed Students: ${studentStats.placedStudents}`, 20, 70);
      doc.text(`Companies Visited: ${studentStats.companiesVisited}`, 20, 78);
      doc.text(`Average Package: ₹${studentStats.avgPackage} LPA`, 20, 86);
      doc.text(`Highest Package: ₹${studentStats.highestPackage} LPA`, 20, 94);
      
      // Department Table
      doc.setFontSize(14);
      doc.text('Department-wise Placement', 14, 115);
      
      const deptTableData = departmentStats.map(dept => [
        dept.department,
        dept.students.toString(),
        dept.placed.toString(),
        ((dept.placed / dept.students) * 100).toFixed(1) + '%',
        `₹${dept.avgPackage} LPA`,
        `₹${dept.highestPackage} LPA`
      ]);
      
      doc.autoTable({
        startY: 120,
        head: [['Department', 'Students', 'Placed', 'Rate', 'Avg Package', 'Highest']],
        body: deptTableData,
        theme: 'striped',
        headStyles: { fillColor: [37, 99, 235], textColor: 255 },
        styles: { fontSize: 9 },
      });
      
      doc.save(`icims-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
      console.log('✅ PDF exported successfully');
      
    } catch (error) {
      console.error('❌ PDF Export Error:', error);
      alert('Failed to generate PDF. Error: ' + error.message);
    }
  };

  // ============================================
  // ✅ EXPORT TO EXCEL - WORKING
  // ============================================
  const exportToExcel = () => {
    try {
      console.log('📊 Exporting to Excel...');
      const wb = XLSX.utils.book_new();
      
      // 1. Summary Sheet
      const summaryData = [
        ['ICIMS Placement Report'],
        [`Generated: ${format(new Date(), 'dd MMM yyyy HH:mm:ss')}`],
        [`Period: ${format(dateRange.startDate, 'dd MMM yyyy')} - ${format(dateRange.endDate, 'dd MMM yyyy')}`],
        [],
        ['Summary Statistics'],
        ['Metric', 'Value'],
        ['Total Students', studentStats.totalStudents],
        ['Registered Students', studentStats.registeredStudents],
        ['Placed Students', studentStats.placedStudents],
        ['Placement Rate', `${((studentStats.placedStudents / studentStats.registeredStudents) * 100).toFixed(1)}%`],
        ['Companies Visited', studentStats.companiesVisited],
        ['Total Offers', studentStats.totalOffers],
        ['Average Package', `₹${studentStats.avgPackage} LPA`],
        ['Median Package', `₹${studentStats.medianPackage} LPA`],
        ['Highest Package', `₹${studentStats.highestPackage} LPA`],
        ['Total CTC', `₹${(studentStats.totalCTC / 10000000).toFixed(2)} Cr`],
      ];
      
      const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');
      
      // 2. Department Sheet
      const deptSheetData = [
        ['Department', 'Total Students', 'Placed', 'Placement Rate', 'Average Package (LPA)', 'Highest Package (LPA)'],
        ...departmentStats.map(dept => [
          dept.department,
          dept.students,
          dept.placed,
          `${((dept.placed / dept.students) * 100).toFixed(1)}%`,
          dept.avgPackage,
          dept.highestPackage
        ])
      ];
      
      const deptWs = XLSX.utils.aoa_to_sheet(deptSheetData);
      XLSX.utils.book_append_sheet(wb, deptWs, 'Department Analysis');
      
      // Save Excel file
      XLSX.writeFile(wb, `icims-report-${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
      console.log('✅ Excel exported successfully');
      
    } catch (error) {
      console.error('❌ Excel Export Error:', error);
      alert('Failed to generate Excel file. Error: ' + error.message);
    }
  };

  // ============================================
  // ✅ EXPORT TO CSV - WORKING
  // ============================================
  const exportToCSV = () => {
    try {
      console.log('📄 Exporting to CSV...');
      let csvContent = '';
      
      csvContent += 'ICIMS Placement Report\n';
      csvContent += `Generated:,${format(new Date(), 'dd MMM yyyy HH:mm:ss')}\n`;
      csvContent += `Period:,${format(dateRange.startDate, 'dd MMM yyyy')} - ${format(dateRange.endDate, 'dd MMM yyyy')}\n\n`;
      
      csvContent += 'SUMMARY STATISTICS\n';
      csvContent += 'Metric,Value\n';
      csvContent += `Total Students,${studentStats.totalStudents}\n`;
      csvContent += `Placed Students,${studentStats.placedStudents}\n`;
      csvContent += `Placement Rate,${((studentStats.placedStudents / studentStats.registeredStudents) * 100).toFixed(1)}%\n`;
      csvContent += `Average Package,₹${studentStats.avgPackage} LPA\n`;
      csvContent += `Highest Package,₹${studentStats.highestPackage} LPA\n\n`;
      
      csvContent += 'DEPARTMENT ANALYSIS\n';
      csvContent += 'Department,Students,Placed,Rate,Avg Package\n';
      departmentStats.forEach(dept => {
        csvContent += `${dept.department},${dept.students},${dept.placed},${((dept.placed / dept.students) * 100).toFixed(1)}%,₹${dept.avgPackage} LPA\n`;
      });
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      saveAs(blob, `icims-report-${format(new Date(), 'yyyy-MM-dd')}.csv`);
      console.log('✅ CSV exported successfully');
      
    } catch (error) {
      console.error('❌ CSV Export Error:', error);
      alert('Failed to generate CSV file. Error: ' + error.message);
    }
  };

  const handleExport = (format) => {
    if (format === 'pdf') {
      exportToPDF();
    } else if (format === 'excel') {
      exportToExcel();
    } else if (format === 'csv') {
      exportToCSV();
    }
  };

  const getPlacementRate = (placed, total) => {
    return ((placed / total) * 100).toFixed(1);
  };

  // ✅ FIXED: Show loading state
  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <LinearProgress />
        <Typography sx={{ mt: 2, textAlign: 'center' }}>Loading report data...</Typography>
      </Container>
    );
  }

  // ✅ FIXED: Show message if no data
  if (!departmentStats.length) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Alert 
          severity="info" 
          action={
            <Button color="inherit" size="small" onClick={handleRefresh}>
              Refresh
            </Button>
          }
        >
          No report data available. Click "Generate Report" or "Refresh" to load data.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Reports & Analytics
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Generate and analyze placement reports
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <Select
              value={exportFormat}
              onChange={(e) => setExportFormat(e.target.value)}
              displayEmpty
            >
              <MenuItem value="pdf">
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <PdfIcon sx={{ mr: 1, fontSize: 20 }} /> PDF
                </Box>
              </MenuItem>
              <MenuItem value="excel">
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <ExcelIcon sx={{ mr: 1, fontSize: 20 }} /> Excel
                </Box>
              </MenuItem>
              <MenuItem value="csv">
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <CsvIcon sx={{ mr: 1, fontSize: 20 }} /> CSV
                </Box>
              </MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={() => handleExport(exportFormat)}
          >
            Export Report
          </Button>
          <Button
            variant="outlined"
            onClick={handleRefresh}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="subtitle1" gutterBottom fontWeight="bold">
          Report Filters
        </Typography>
        <Grid container spacing={3} alignItems="flex-end">
          <Grid item xs={12} md={3}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Start Date"
                value={dateRange.startDate}
                onChange={(date) => setDateRange({ ...dateRange, startDate: date })}
                renderInput={(params) => <TextField {...params} fullWidth size="small" />}
              />
            </LocalizationProvider>
          </Grid>
          <Grid item xs={12} md={3}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="End Date"
                value={dateRange.endDate}
                onChange={(date) => setDateRange({ ...dateRange, endDate: date })}
                renderInput={(params) => <TextField {...params} fullWidth size="small" />}
              />
            </LocalizationProvider>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Department</InputLabel>
              <Select
                value={selectedDepartment}
                label="Department"
                onChange={(e) => setSelectedDepartment(e.target.value)}
              >
                <MenuItem value="all">All Departments</MenuItem>
                <MenuItem value="CSE">Computer Science</MenuItem>
                <MenuItem value="IT">Information Technology</MenuItem>
                <MenuItem value="ECE">Electronics</MenuItem>
                <MenuItem value="EEE">Electrical</MenuItem>
                <MenuItem value="MECH">Mechanical</MenuItem>
                <MenuItem value="CIVIL">Civil</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Batch</InputLabel>
              <Select
                value={selectedBatch}
                label="Batch"
                onChange={(e) => setSelectedBatch(e.target.value)}
              >
                <MenuItem value="all">All Batches</MenuItem>
                <MenuItem value="2024">2024</MenuItem>
                <MenuItem value="2025">2025</MenuItem>
                <MenuItem value="2026">2026</MenuItem>
                <MenuItem value="2027">2027</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<AssessmentIcon />}
              onClick={handleGenerateReport}
            >
              Generate Report
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total Students
              </Typography>
              <Typography variant="h4">
                {studentStats.totalStudents}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {studentStats.registeredStudents} registered
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Students Placed
              </Typography>
              <Typography variant="h4" color="success.main">
                {studentStats.placedStudents}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {((studentStats.placedStudents / studentStats.registeredStudents) * 100).toFixed(1)}% placement rate
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Average Package
              </Typography>
              <Typography variant="h4" color="primary.main">
                ₹{studentStats.avgPackage} LPA
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Highest: ₹{studentStats.highestPackage} LPA
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total CTC Offered
              </Typography>
              <Typography variant="h4" color="warning.main">
                ₹{(studentStats.totalCTC / 10000000).toFixed(2)} Cr
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {studentStats.companiesVisited} companies
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper sx={{ mb: 4 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
            <Tab label="Overview" />
            <Tab label="Department Analysis" />
            <Tab label="Company Analysis" />
            <Tab label="Salary Analysis" />
          </Tabs>
        </Box>

        {/* Overview Tab */}
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Placement Trends (Last 12 Months)
                  </Typography>
                  <Box sx={{ height: 300 }}>
                    {placementTrends.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={placementTrends}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis />
                          <ChartTooltip />
                          <Legend />
                          <Line type="monotone" dataKey="placements" stroke="#2563eb" strokeWidth={2} />
                          <Line type="monotone" dataKey="applications" stroke="#10b981" strokeWidth={2} />
                          <Line type="monotone" dataKey="interviews" stroke="#f59e0b" strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                        <Typography color="text.secondary">No trend data available</Typography>
                      </Box>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Placement Summary
                  </Typography>
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body2" gutterBottom>
                      <strong>Placement Rate:</strong>{' '}
                      {((studentStats.placedStudents / studentStats.registeredStudents) * 100).toFixed(1)}%
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Total Offers:</strong> {studentStats.totalOffers}
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Companies Visited:</strong> {studentStats.companiesVisited}
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Average Package:</strong> ₹{studentStats.avgPackage} LPA
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Median Package:</strong> ₹{studentStats.medianPackage} LPA
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Highest Package:</strong> ₹{studentStats.highestPackage} LPA
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Department Analysis Tab */}
        <TabPanel value={tabValue} index={1}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Department-wise Placement Statistics
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Department</TableCell>
                      <TableCell align="right">Total Students</TableCell>
                      <TableCell align="right">Placed</TableCell>
                      <TableCell align="right">Placement Rate</TableCell>
                      <TableCell align="right">Average Package</TableCell>
                      <TableCell align="right">Highest Package</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {departmentStats.map((row) => (
                      <TableRow key={row.department}>
                        <TableCell>{row.department}</TableCell>
                        <TableCell align="right">{row.students}</TableCell>
                        <TableCell align="right">{row.placed}</TableCell>
                        <TableCell align="right">
                          <Chip
                            label={`${((row.placed / row.students) * 100).toFixed(1)}%`}
                            size="small"
                            color={((row.placed / row.students) * 100) >= 70 ? 'success' : 'warning'}
                          />
                        </TableCell>
                        <TableCell align="right">₹{row.avgPackage} LPA</TableCell>
                        <TableCell align="right">₹{row.highestPackage} LPA</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </TabPanel>

        {/* Company Analysis Tab */}
        <TabPanel value={tabValue} index={2}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Top Hiring Companies
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Company</TableCell>
                      <TableCell align="right">Applications</TableCell>
                      <TableCell align="right">Hires</TableCell>
                      <TableCell align="right">Selection Rate</TableCell>
                      <TableCell align="right">Average Package</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {companyStats.map((row) => (
                      <TableRow key={row.name}>
                        <TableCell>{row.name}</TableCell>
                        <TableCell align="right">{row.applications}</TableCell>
                        <TableCell align="right">{row.hires}</TableCell>
                        <TableCell align="right">
                          <Chip
                            label={`${((row.hires / row.applications) * 100).toFixed(1)}%`}
                            size="small"
                            color={((row.hires / row.applications) * 100) >= 15 ? 'success' : 'warning'}
                          />
                        </TableCell>
                        <TableCell align="right">₹{row.avgPackage} LPA</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </TabPanel>

        {/* Salary Analysis Tab */}
        <TabPanel value={tabValue} index={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Salary Range Distribution
                  </Typography>
                  <Box sx={{ height: 300 }}>
                    {salaryStats.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={salaryStats}
                            cx="50%"
                            cy="50%"
                            outerRadius={100}
                            dataKey="count"
                            label={(entry) => `${entry.range}: ${entry.count}`}
                          >
                            {salaryStats.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <ChartTooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                        <Typography color="text.secondary">No salary data available</Typography>
                      </Box>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Salary Statistics
                  </Typography>
                  <Box sx={{ mt: 2 }}>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Average Package
                        </Typography>
                        <Typography variant="h5" color="primary">
                          ₹{studentStats.avgPackage} LPA
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Highest Package
                        </Typography>
                        <Typography variant="h5" color="success.main">
                          ₹{studentStats.highestPackage} LPA
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Median Package
                        </Typography>
                        <Typography variant="h5">
                          ₹{studentStats.medianPackage} LPA
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Total CTC Offered
                        </Typography>
                        <Typography variant="h5">
                          ₹{(studentStats.totalCTC / 10000000).toFixed(2)} Cr
                        </Typography>
                      </Grid>
                    </Grid>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
      </Paper>
    </Container>
  );
};

export default Reports;

