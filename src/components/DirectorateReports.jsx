import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Grid,
  Typography,
  Alert,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Paper,
  Avatar,
  Divider,
  Stack,
  LinearProgress,
  Checkbox,
  List,
  ListItem,
  ListItemText,
  Menu
} from '@mui/material';
import {
  PictureAsPdf,
  Image,
  Business,
  Timeline,
  Description,
  Assignment,
  ListAlt,
  Add,
  Remove,
  MoreVert
} from '@mui/icons-material';
import { kpiAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import companyLogo from '../assets/LOGOECG.png';

// Color scheme
const primaryColor = '#090446';
const secondaryColor = '#4a3aff';
const accentColor = '#6a5acd';
const lightText = '#ffffff';

const DirectorateReports = () => {
  const { auth } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [directorates, setDirectorates] = useState([]);
  const [selectedDirectorates, setSelectedDirectorates] = useState([]);
  const [availableMonths, setAvailableMonths] = useState([]);
  const [selectedMonths, setSelectedMonths] = useState([]);
  const [availableYears, setAvailableYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [reportData, setReportData] = useState({});
  const [generating, setGenerating] = useState(false);
  const [openPreview, setOpenPreview] = useState(false);
  const [initiatives, setInitiatives] = useState([]);
  const [selectedInitiatives, setSelectedInitiatives] = useState([]);
  const [showInitiativeSelection, setShowInitiativeSelection] = useState(false);
  const [exportMenuAnchor, setExportMenuAnchor] = useState(null);
  const reportRef = useRef(null);

  // Fetch all directorates
  useEffect(() => {
    const fetchDirectorates = async () => {
      try {
        setLoading(true);
        const response = await kpiAPI.getDirectorates();
        setDirectorates(response.data);
        
        const currentYear = new Date().getFullYear();
        const years = Array.from({ length: 5 }, (_, i) => currentYear - i);
        setAvailableYears(years);
        setSelectedYear(currentYear);
      } catch (err) {
        setError(err.message || 'Failed to load directorates');
      } finally {
        setLoading(false);
      }
    };
    
    fetchDirectorates();
  }, []);

  useEffect(() => {
    const months = Array.from({ length: 12 }, (_, i) => i + 1);
    setAvailableMonths(months);
    setSelectedMonths([new Date().getMonth() + 1]);
  }, [selectedYear]);

  // Fetch initiatives when a single directorate is selected
  useEffect(() => {
    if (selectedDirectorates.length === 1) {
      const fetchInitiatives = async () => {
        try {
          const response = await kpiAPI.getInitiatives({ directorate_id: selectedDirectorates[0] });
          setInitiatives(response.data);
          setShowInitiativeSelection(true);
        } catch (err) {
          setError(err.message || 'Failed to load initiatives');
        }
      };
      fetchInitiatives();
    } else {
      setInitiatives([]);
      setSelectedInitiatives([]);
      setShowInitiativeSelection(false);
    }
  }, [selectedDirectorates]);

  const toggleDirectorate = (directorateId) => {
    setSelectedDirectorates(prev => 
      prev.includes(directorateId) 
        ? prev.filter(id => id !== directorateId) 
        : [...prev, directorateId]
    );
  };

  const toggleInitiative = (initiativeId) => {
    setSelectedInitiatives(prev => 
      prev.includes(initiativeId) 
        ? prev.filter(id => id !== initiativeId) 
        : [...prev, initiativeId]
    );
  };

  const toggleMonth = (month) => {
    setSelectedMonths(prev => 
      prev.includes(month) 
        ? prev.filter(m => m !== month) 
        : [...prev, month]
    );
  };

  const selectAllMonths = () => {
    setSelectedMonths(availableMonths);
  };

  const clearAllMonths = () => {
    setSelectedMonths([]);
  };

  const selectAllInitiatives = () => {
    setSelectedInitiatives(initiatives.map(i => i.id));
  };

  const clearAllInitiatives = () => {
    setSelectedInitiatives([]);
  };

  const getMonthName = (month) => {
    return new Date(2000, month - 1, 1).toLocaleString('default', { month: 'long' });
  };

  const getStatusInfo = (status) => {
    const statusMap = {
      'green': { color: '#4caf50', text: 'Completed', bgColor: '#e8f5e9' },
      'yellow': { color: '#ff9800', text: 'On Track', bgColor: '#fffde7' },
      'pink': { color: '#e91e63', text: 'Needs Attention', bgColor: '#fce4ec' },
      'red': { color: '#f44336', text: 'At Risk', bgColor: '#ffebee' },
      'grey': { color: '#9e9e9e', text: 'On Hold', bgColor: '#f5f5f5' }
    };
    return statusMap[status] || { color: '#9e9e9e', text: status, bgColor: '#f5f5f5' };
  };

 const generateReport = async () => {
  if (selectedDirectorates.length === 0 || selectedMonths.length === 0) {
    setError('Please select at least one directorate and one month');
    return;
  }

  if (selectedDirectorates.length === 1 && selectedInitiatives.length === 0) {
    setError('Please select at least one initiative');
    return;
  }

  try {
    setGenerating(true);
    const data = {};
    
    for (const directorateId of selectedDirectorates) {
      const directorate = directorates.find(d => d.id === directorateId);
      if (!directorate) continue;  // Skip if directorate not found
      
      data[directorateId] = {
        id: directorateId,
        name: directorate.name,
        directorate: directorate,  // Store the full directorate object
        months: {}
      };
      
      for (const month of selectedMonths) {
        const response = await kpiAPI.getDirectorateReports({
          directorate_id: directorateId,
          month: month,
          year: selectedYear
        });
        
        // Ensure initiatives exists in the response
        const reportData = response.data || {};
        reportData.initiatives = reportData.initiatives || [];
        
        if (selectedDirectorates.length === 1 && selectedInitiatives.length > 0) {
          reportData.initiatives = reportData.initiatives.filter(initiative => 
            selectedInitiatives.includes(initiative.id)
          );
        }
        
        data[directorateId].months[month] = reportData;
      }
    }
    
    setReportData(data);
    setOpenPreview(true);
  } catch (err) {
    setError(err.response?.data?.error || 'Failed to generate report');
  } finally {
    setGenerating(false);
  }
};

const exportAsPDF = async () => {
  if (!reportRef.current) return;
  
  try {
    setGenerating(true);
    const elements = reportRef.current.querySelectorAll('.report-page');
    const pdf = new jsPDF('p', 'mm', 'a4');
    
    // Get directorate name from reportData
    const firstDirectorateId = Object.keys(reportData)[0];
    const directorateData = reportData[firstDirectorateId];
    const directorateName = directorateData?.name || 'Directorate';
    const firstMonth = Object.keys(directorateData.months)[0];
    const monthName = firstMonth ? getMonthName(parseInt(firstMonth)).substring(0, 3) : '';
    const fileName = `${directorateName.replace(/\s+/g, '_')}_${monthName}_${selectedYear}.pdf`;
    
    for (let i = 0; i < elements.length; i++) {
      const element = elements[i];
      const canvas = await html2canvas(element, {
        scale: 2,
        logging: false,
        useCORS: true,
        allowTaint: true
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pageWidth = pdf.internal.pageSize.getWidth() - 20;
      const pageHeight = pdf.internal.pageSize.getHeight() - 20;
      
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      let heightLeft = imgHeight;
      let position = 10;
      const imgWidthPosition = 10;
      
      while (heightLeft >= 0) {
        pdf.addImage(
          imgData, 
          'PNG', 
          imgWidthPosition, 
          position, 
          imgWidth, 
          Math.min(imgHeight, pageHeight - position)
        );
        
        heightLeft -= pageHeight;
        position -= pageHeight;
        
        if (heightLeft > 0) {
          pdf.addPage();
        }
      }
    }
    
    pdf.save(fileName);
  } catch (err) {
    setError('Failed to generate PDF');
    console.error(err);
  } finally {
    setGenerating(false);
  }
};

const exportAsPNG = async () => {
  if (!reportRef.current) return;
  
  try {
    setGenerating(true);
    const elements = reportRef.current.querySelectorAll('.report-page');
    
    // Get directorate name from reportData
    const firstDirectorateId = Object.keys(reportData)[0];
    const directorateData = reportData[firstDirectorateId];
    const directorateName = directorateData?.name || 'Directorate';
    const firstMonth = Object.keys(directorateData.months)[0];
    const monthName = firstMonth ? getMonthName(parseInt(firstMonth)).substring(0, 3) : '';
    const baseName = `${directorateName.replace(/\s+/g, '_')}_${monthName}_${selectedYear}`;
    
    for (let i = 0; i < elements.length; i++) {
      const element = elements[i];
      const canvas = await html2canvas(element, {
        scale: 2,
        logging: false,
        useCORS: true,
        allowTaint: true
      });
      
      canvas.toBlob((blob) => {
        saveAs(blob, `${baseName}_page_${i+1}.png`);
      }, 'image/png');
    }
  } catch (err) {
    setError('Failed to generate PNG');
    console.error(err);
  } finally {
    setGenerating(false);
  }
};

const exportAsExcel = () => {
  try {
    setGenerating(true);
    const wb = XLSX.utils.book_new();
    
    Object.entries(reportData).forEach(([directorateId, directorateData]) => {
      const directorateName = directorateData.name || 'Directorate';
      const directorateShortName = directorateName.substring(0, 10).replace(/\s+/g, '');
      
      Object.entries(directorateData.months).forEach(([month, monthData]) => {
        const monthName = getMonthName(parseInt(month)).substring(0, 3);
        
        if (monthData.initiatives && Array.isArray(monthData.initiatives)) {
          monthData.initiatives.forEach((initiative, idx) => {
            // Create a base name for sheets
            const baseName = `${directorateShortName}-${monthName}-${selectedYear}`;
            const initiativeShortName = initiative.title.substring(0, 15).replace(/\s+/g, '');
            
            // Create worksheet for KPIs
            const kpiData = [
              ['KPI', 'Target', 'Current', 'Previous'],
              ...(initiative.linked_kpis || []).map(kpi => [
                kpi.name,
                kpi.current_target || '-',
                kpi.current_actual || '-',
                kpi.previous_actual || '-'
              ])
            ];
            
            const kpiWs = XLSX.utils.aoa_to_sheet(kpiData);
            XLSX.utils.book_append_sheet(
              wb, 
              kpiWs, 
              `${initiativeShortName}-KPIs`.substring(0, 31)
            );
            
            // Create worksheet for Activities
            const activityData = [
              ['Activity', 'Status', 'Challenges', 'Way Forward'],
              ...(initiative.activities || []).map(activity => [
                activity.name,
                getStatusInfo(activity.status).text,
                activity.challenges || 'N/A',
                activity.way_forward || 'N/A'
              ])
            ];
            
            const activityWs = XLSX.utils.aoa_to_sheet(activityData);
            XLSX.utils.book_append_sheet(
              wb, 
              activityWs, 
              `${initiativeShortName}-Acts`.substring(0, 31)
            );
          });
        }
      });
    });
    
    // Generate filename with directorate name, month, and year
    const firstDirectorateId = Object.keys(reportData)[0];
    const directorateData = reportData[firstDirectorateId];
    const directorateName = directorateData?.name || 'Directorate';
    const firstMonth = Object.keys(directorateData.months)[0];
    const monthName = firstMonth ? getMonthName(parseInt(firstMonth)).substring(0, 3) : '';
    const fileName = `${directorateName.replace(/\s+/g, '_')}_${monthName}_${selectedYear}.xlsx`;
    
    XLSX.writeFile(wb, fileName);
  } catch (err) {
    setError('Failed to generate Excel file');
    console.error(err);
  } finally {
    setGenerating(false);
  }
};

const exportAsWord = () => {
  try {
    setGenerating(true);
    let htmlContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" 
            xmlns:w="urn:schemas-microsoft-com:office:word" 
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="UTF-8">
        <title>Directorate Reports</title>
        <style>
          table { border-collapse: collapse; width: 100%; }
          th, td { border: 1px solid #ddd; padding: 8px; }
          th { background-color: #0d47a1; color: white; }
          .status-box { width: 54px; height: 24px; border-radius: 10%; }
        </style>
      </head>
      <body>
    `;
    
    Object.entries(reportData).forEach(([directorateId, directorateData]) => {
      const directorateName = directorateData.name || 'Directorate';
      
      Object.entries(directorateData.months).forEach(([month, data]) => {
        data.initiatives.forEach((initiative, idx) => {
          htmlContent += `
            <h1>${initiative.title}</h1>
            <h2>${directorateName} Directorate</h2>
            <h3>${getMonthName(parseInt(month))} ${selectedYear} Report</h3>
            
            <h4>Key Performance Indicators</h4>
            <table>
              <tr>
                <th>KPI</th>
                <th>Target</th>
                <th>Current</th>
                <th>Previous</th>
              </tr>
          `;
          
          initiative.linked_kpis.forEach(kpi => {
            htmlContent += `
              <tr>
                <td>${kpi.name}</td>
                <td>${kpi.current_target || '-'}</td>
                <td>${kpi.current_actual || '-'}</td>
                <td>${kpi.previous_actual || '-'}</td>
              </tr>
            `;
          });
          
          htmlContent += `
            </table>
            <h4>Activity Status</h4>
            <table>
              <tr>
                <th>Activity</th>
                <th>Status</th>
                <th>Challenges</th>
                <th>Way Forward</th>
              </tr>
          `;
          
          initiative.activities.forEach(activity => {
            const statusInfo = getStatusInfo(activity.status);
            htmlContent += `
              <tr>
                <td>${activity.name}</td>
                <td>
                  <div class="status-box" style="background-color: ${statusInfo.color}"></div>
                  ${statusInfo.text}
                </td>
                <td>${activity.challenges || 'N/A'}</td>
                <td>${activity.way_forward || 'N/A'}</td>
              </tr>
            `;
          });
          
          htmlContent += `</table><br/><br/>`;
        });
      });
    });
    
    htmlContent += `</body></html>`;
    
    const blob = new Blob(['\ufeff', htmlContent], {
      type: 'application/msword'
    });
    
    // Generate filename with directorate name, month, and year
    const firstDirectorateId = Object.keys(reportData)[0];
    const directorateData = reportData[firstDirectorateId];
    const directorateName = directorateData?.name || 'Directorate';
    const firstMonth = Object.keys(directorateData.months)[0];
    const monthName = firstMonth ? getMonthName(parseInt(firstMonth)).substring(0, 3) : '';
    const fileName = `${directorateName.replace(/\s+/g, '_')}_${monthName}_${selectedYear}.doc`;
    
    saveAs(blob, fileName);
  } catch (err) {
    setError('Failed to generate Word document');
    console.error(err);
  } finally {
    setGenerating(false);
  }
};

  const handleExportMenuOpen = (event) => {
    setExportMenuAnchor(event.currentTarget);
  };

  const handleExportMenuClose = () => {
    setExportMenuAnchor(null);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress sx={{ color: primaryColor }} />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ mt: 12 }}>
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Card sx={{ mb: 4, boxShadow: 3 }}>
        <CardContent>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: primaryColor }}>
            Directorate Reports
          </Typography>
          
          <Grid container spacing={3} sx={{ mt: 2 }}>
            {/* Directorates Selection */}
            <Grid item xs={12} md={4}>
              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 'bold' }}>
                Select Directorates ({selectedDirectorates.length} selected)
              </Typography>
              <Paper variant="outlined" sx={{ maxHeight: 300, overflow: 'auto' }}>
                <List dense>
                  {directorates.map(directorate => (
                    <ListItem key={directorate.id}>
                      <Checkbox
                        checked={selectedDirectorates.includes(directorate.id)}
                        onChange={() => toggleDirectorate(directorate.id)}
                        sx={{
                          color: secondaryColor,
                          '&.Mui-checked': { color: secondaryColor },
                        }}
                      />
                      <ListItemText primary={directorate.name} />
                    </ListItem>
                  ))}
                </List>
              </Paper>
            </Grid>
            
            {/* Initiatives Selection (shown only when one directorate is selected) */}
            {showInitiativeSelection && (
              <Grid item xs={12} md={4}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                    Select Initiatives ({selectedInitiatives.length} selected)
                  </Typography>
                  <Box>
                    <Button size="small" onClick={selectAllInitiatives} sx={{ mr: 1 }}>
                      All
                    </Button>
                    <Button size="small" onClick={clearAllInitiatives}>
                      None
                    </Button>
                  </Box>
                </Box>
                <Paper variant="outlined" sx={{ maxHeight: 300, overflow: 'auto' }}>
                  <List dense>
                    {initiatives.map(initiative => (
                      <ListItem key={initiative.id}>
                        <Checkbox
                          checked={selectedInitiatives.includes(initiative.id)}
                          onChange={() => toggleInitiative(initiative.id)}
                          sx={{
                            color: secondaryColor,
                            '&.Mui-checked': { color: secondaryColor },
                          }}
                        />
                        <ListItemText primary={initiative.title} />
                      </ListItem>
                    ))}
                  </List>
                </Paper>
              </Grid>
            )}
            
            {/* Year and Month Selection */}
            <Grid item xs={12} md={4}>
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Year</InputLabel>
                <Select
                  value={selectedYear}
                  label="Year"
                  onChange={(e) => setSelectedYear(e.target.value)}
                >
                  {availableYears.map(year => (
                    <MenuItem key={year} value={year}>{year}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              
              <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 'bold' }}>
                Select Months ({selectedMonths.length} selected)
              </Typography>
              
              <Box display="flex" gap={1} mb={1}>
                <Button 
                  size="small" 
                  startIcon={<Add />} 
                  onClick={selectAllMonths}
                  variant="outlined"
                >
                  All
                </Button>
                <Button 
                  size="small" 
                  startIcon={<Remove />} 
                  onClick={clearAllMonths}
                  variant="outlined"
                >
                  None
                </Button>
              </Box>
              
              <Grid container spacing={1}>
                {availableMonths.map(month => (
                  <Grid item xs={4} sm={3} key={month}>
                    <Button
                      fullWidth
                      variant={selectedMonths.includes(month) ? 'contained' : 'outlined'}
                      onClick={() => toggleMonth(month)}
                      sx={{ 
                        textTransform: 'none',
                        color: selectedMonths.includes(month) ? lightText : 'inherit',
                        backgroundColor: selectedMonths.includes(month) ? secondaryColor : 'transparent',
                      }}
                    >
                      {getMonthName(month).substring(0, 3)}
                    </Button>
                  </Grid>
                ))}
              </Grid>
            </Grid>
          </Grid>
          
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
            <Button
              variant="contained"
              onClick={generateReport}
              disabled={generating || 
                selectedDirectorates.length === 0 || 
                selectedMonths.length === 0 ||
                (selectedDirectorates.length === 1 && selectedInitiatives.length === 0)
              }
              startIcon={generating ? <CircularProgress size={20} color="inherit" /> : <Description />}
              sx={{
                backgroundColor: secondaryColor,
                '&:hover': { backgroundColor: accentColor },
                '&.Mui-disabled': { backgroundColor: 'rgba(9, 4, 70, 0.1)' }
              }}
            >
              {generating ? 'Generating...' : 'Generate Report'}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Report Preview Dialog */}
      <Dialog
        open={openPreview}
        onClose={() => setOpenPreview(false)}
        maxWidth="xl"
        fullWidth
        scroll="paper"
      >
        <DialogTitle sx={{ backgroundColor: '#f5f5f5', borderBottom: '1px solid #e0e0e0' }}>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              Report Preview
            </Typography>
            <Box>
              <Button 
                startIcon={<MoreVert />} 
                onClick={handleExportMenuOpen}
                variant="contained"
                size="small"
                sx={{ 
                  backgroundColor: secondaryColor,
                  '&:hover': { backgroundColor: accentColor },
                  mr: 1
                }}
              >
                Export
              </Button>
              <Menu
                anchorEl={exportMenuAnchor}
                open={Boolean(exportMenuAnchor)}
                onClose={handleExportMenuClose}
              >
                <MenuItem onClick={() => { exportAsPDF(); handleExportMenuClose(); }}>
                  <PictureAsPdf sx={{ mr: 1 }} /> PDF
                </MenuItem>
                <MenuItem onClick={() => { exportAsPNG(); handleExportMenuClose(); }}>
                  <Image sx={{ mr: 1 }} /> PNG
                </MenuItem>
                <MenuItem onClick={() => { exportAsWord(); handleExportMenuClose(); }}>
                  <Description sx={{ mr: 1 }} /> Word
                </MenuItem>
                <MenuItem onClick={() => { exportAsExcel(); handleExportMenuClose(); }}>
                  <ListAlt sx={{ mr: 1 }} /> Excel
                </MenuItem>
              </Menu>
            </Box>
          </Box>
        </DialogTitle>
        
        <DialogContent dividers sx={{ backgroundColor: '#f9f9f9' }}>
          <Box ref={reportRef} sx={{ p: 2 }}>
            {Object.entries(reportData).map(([directorateId, monthsData]) => {
            const directorate = directorates.find(d => d.id === directorateId);
            const directorateName = monthsData.name;
            return Object.entries(monthsData.months).map(([month, data]) => (
                (data.initiatives || []).map((initiative, idx) => (
                <Paper 
                    key={`${directorateId}-${month}-${idx}`}
                    className="report-page"
                    sx={{ 
                    p: 4, 
                    mb: 4, 
                    borderRadius: 2, 
                    backgroundColor: 'white',
                    breakInside: 'avoid',
                    pageBreakAfter: 'always'
                    }}
      >
                    {/* Header */}
                    <Box sx={{ 
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      mb: 4,
                      pb: 2,
                      borderBottom: '2px solid #1a237e'
                    }}>
                      <Box>
                        <Typography variant="h4" sx={{ color: '#1a237e', fontWeight: 'bold', mb: 0.5 }}>
                          {initiative.title}
                        </Typography>
                        <Typography variant="h5" sx={{ color: '#0d47a1', fontWeight: 'medium' }}>
                          {directorateName} Directorate
                        </Typography>
                        <Typography variant="subtitle1" sx={{ color: '#555' }}>
                          {getMonthName(parseInt(month))} {selectedYear} Report
                        </Typography>
                      </Box>
                      <Avatar 
                        src={companyLogo} 
                        variant="square"
                        sx={{ width: 120, height: 'auto', backgroundColor: 'transparent' }}
                      />
                    </Box>
                    
                    {/* KPIs Table */}
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                      Key Performance Indicators
                    </Typography>
                    <TableContainer sx={{ mb: 3 }}>
                      <Table>
                        <TableHead sx={{ backgroundColor: '#0d47a1' }}>
                          <TableRow>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>KPI</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="right">Target</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="right">Current</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="right">Previous</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {initiative.linked_kpis.map((kpi, kIdx) => (
                            <TableRow key={kIdx}>
                              <TableCell sx={{ fontWeight: 'medium' }}>{kpi.name}</TableCell>
                              <TableCell align="right">{kpi.current_target || '-'}</TableCell>
                              <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                                {kpi.current_actual || '-'}
                              </TableCell>
                              <TableCell align="right">{kpi.previous_actual || '-'}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                    
                    {/* Activities Table */}
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                      Activity Status
                    </Typography>
                    <TableContainer>
                      <Table>
                        <TableHead sx={{ backgroundColor: '#0d47a1' }}>
                          <TableRow>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Activity</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Status</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Challenges</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Way Forward</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {initiative.activities.map((activity, aIdx) => {
                            const statusInfo = getStatusInfo(activity.status);
                            return (
                              <TableRow key={aIdx}>
                                <TableCell sx={{ fontWeight: 'medium' }}>{activity.name}</TableCell>
                                <TableCell>
                                  <Box 
                                    sx={{ 
                                      width: 54,
                                      height: 24,
                                      borderRadius: '10%',
                                      backgroundColor: statusInfo.color,
                                      margin: '0 auto',
                                      ml: 0
                                    }}
                                  />
                                </TableCell>
                                <TableCell>{activity.challenges || 'N/A'}</TableCell>
                                <TableCell>{activity.way_forward || 'N/A'}</TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </TableContainer>
                    
                    {/* Legend */}
                    <Box sx={{ 
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 2,
                      mt: 4,
                      pt: 3,
                      borderTop: '1px solid #e0e0e0'
                    }}>
                      {['red', 'pink', 'yellow', 'green', 'grey'].map(status => {
                        const info = getStatusInfo(status);
                        return (
                          <Box key={status} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ 
                              width: 44,
                              height: 14,
                              borderRadius: '10%',
                              backgroundColor: info.color
                            }} />
                            <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                              {info.text}
                            </Typography>
                          </Box>
                        );
                      })}
                    </Box>
                  </Paper>
                ))
              ));
            })}
          </Box>
        </DialogContent>
        
        <DialogActions sx={{ backgroundColor: '#f5f5f5', borderTop: '1px solid #e0e0e0' }}>
          <Button onClick={() => setOpenPreview(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default DirectorateReports;