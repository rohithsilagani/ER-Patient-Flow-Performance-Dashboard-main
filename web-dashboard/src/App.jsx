import React, { useState, useEffect, useMemo } from 'react';
import Papa from 'papaparse';
import { 
  Users, 
  Clock, 
  Activity, 
  Smile, 
  FileText,
  Search, 
  RefreshCw, 
  ChevronLeft, 
  ChevronRight,
  TrendingUp,
  UserCheck,
  Calendar,
  AlertCircle
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

// Helper to parse DD-MM-YYYY HH:mm dates
const parseDate = (str) => {
  if (!str) return null;
  const parts = str.trim().split(' ');
  const datePart = parts[0];
  const timePart = parts[1];
  
  if (!datePart) return null;
  const [day, month, year] = datePart.split('-').map(Number);
  
  if (!timePart) {
    return new Date(year, month - 1, day);
  }
  
  const [hours, minutes] = timePart.split(':').map(Number);
  return new Date(year, month - 1, day, hours, minutes);
};

// Helper to format Date back to YYYY-MM-DD for HTML input
const formatDateToISO = (date) => {
  if (!date) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export default function App() {
  const [rawData, setRawData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters State
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [genderFilter, setGenderFilter] = useState('All');
  const [ageFilter, setAgeFilter] = useState('All');
  const [raceFilter, setRaceFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [admissionFilter, setAdmissionFilter] = useState('All');
  const [slaFilter, setSlaFilter] = useState('All');
  const [dayFilter, setDayFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Sorting & Pagination State for Details Table
  const [sortField, setSortField] = useState('id');
  const [sortDirection, setSortDirection] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Load CSV Data
  useEffect(() => {
    Papa.parse('/Hospital ER_Data_excel.csv', {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const cleaned = results.data.map((row, idx) => {
            const waitTime = parseInt(row['Patient Waittime']) || 0;
            const age = parseInt(row['Patient Age']) || 0;
            
            // Clean satisfaction rating (some might be empty)
            const satisfactionScoreStr = row['Patient Satisfaction Score'] || row['Patient rating'];
            const satisfaction = satisfactionScoreStr && satisfactionScoreStr !== 'Not Rated'
              ? parseInt(satisfactionScoreStr) 
              : null;

            const dateStr = row['Patient Admission Date'];
            const parsedDate = parseDate(dateStr);

            return {
              id: row['Patient Id'] || `ER-${idx + 1}`,
              date: parsedDate,
              dateStr: dateStr || '',
              day: row['Admission  day'] || 'Unknown',
              time: row['Admission time'] || '',
              firstName: row['Patient First Inital'] || '',
              lastName: row['Patient Last Name'] || '',
              name: row['Patient name'] || `${row['Patient First Inital'] || ''} ${row['Patient Last Name'] || ''}`.trim() || 'Anonymous',
              gender: row['Patient Gender'] || 'Unknown',
              age: age,
              race: row['Patient Race'] || 'Declined to Identify',
              department: row['Department Referral'] || 'None',
              admitted: row['Patient Admission Flag'] === 'TRUE' || row['Admission status'] === 'Admitted',
              admissionStatus: row['Admission status'] || 'Not Admitted',
              satisfaction: satisfaction,
              waitTime: waitTime,
              slaSuccess: row['Target (Treating in < 30 min)'] === 'Success' || waitTime <= 30,
            };
          });

          setRawData(cleaned);
          
          // Set initial date range filters
          if (cleaned.length > 0) {
            const validDates = cleaned.filter(d => d.date).map(d => d.date.getTime());
            if (validDates.length > 0) {
              const minTime = Math.min(...validDates);
              const maxTime = Math.max(...validDates);
              setStartDate(formatDateToISO(new Date(minTime)));
              setEndDate(formatDateToISO(new Date(maxTime)));
            }
          }
          setLoading(false);
        } catch (err) {
          setError('Failed to process data. Please verify file integrity.');
          setLoading(false);
        }
      },
      error: (err) => {
        setError(`Failed to fetch data: ${err.message}`);
        setLoading(false);
      }
    });
  }, []);

  // Age Groups helper
  const getAgeGroup = (age) => {
    if (age < 18) return 'Children (<18)';
    if (age <= 35) return 'Young Adults (18-35)';
    if (age <= 50) return 'Middle Aged (36-50)';
    if (age <= 65) return 'Seniors (51-65)';
    return 'Elderly (66+)';
  };

  // Reset Filters
  const resetFilters = () => {
    if (rawData.length > 0) {
      const validDates = rawData.filter(d => d.date).map(d => d.date.getTime());
      if (validDates.length > 0) {
        setStartDate(formatDateToISO(new Date(Math.min(...validDates))));
        setEndDate(formatDateToISO(new Date(Math.max(...validDates))));
      }
    }
    setGenderFilter('All');
    setAgeFilter('All');
    setRaceFilter('All');
    setDeptFilter('All');
    setAdmissionFilter('All');
    setSlaFilter('All');
    setDayFilter('All');
    setSearchTerm('');
    setCurrentPage(1);
  };

  // Extract unique filter lists for dropdowns
  const filterOptions = useMemo(() => {
    const list = {
      genders: ['All', 'M', 'F'],
      races: ['All'],
      departments: ['All'],
      admissionStatuses: ['All', 'Admitted', 'Not Admitted'],
      days: ['All', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      ageGroups: ['All', 'Children (<18)', 'Young Adults (18-35)', 'Middle Aged (36-50)', 'Seniors (51-65)', 'Elderly (66+)']
    };

    rawData.forEach(item => {
      if (item.race && !list.races.includes(item.race)) {
        list.races.push(item.race);
      }
      if (item.department && !list.departments.includes(item.department)) {
        list.departments.push(item.department);
      }
    });

    return list;
  }, [rawData]);

  // Filter Data
  const filteredData = useMemo(() => {
    return rawData.filter(item => {
      // Date filter
      if (item.date) {
        const itemTime = item.date.getTime();
        if (startDate) {
          const start = new Date(startDate + 'T00:00:00').getTime();
          if (itemTime < start) return false;
        }
        if (endDate) {
          const end = new Date(endDate + 'T23:59:59').getTime();
          if (itemTime > end) return false;
        }
      }

      // Dropdowns
      if (genderFilter !== 'All' && item.gender !== genderFilter) return false;
      if (ageFilter !== 'All' && getAgeGroup(item.age) !== ageFilter) return false;
      if (raceFilter !== 'All' && item.race !== raceFilter) return false;
      if (deptFilter !== 'All' && item.department !== deptFilter) return false;
      if (admissionFilter !== 'All' && item.admissionStatus !== admissionFilter) return false;
      if (dayFilter !== 'All' && item.day !== dayFilter) return false;
      if (slaFilter !== 'All') {
        const wantsSlaSuccess = slaFilter === 'Success';
        if (item.slaSuccess !== wantsSlaSuccess) return false;
      }

      // Search term
      if (searchTerm) {
        const lowerSearch = searchTerm.toLowerCase();
        const matchesId = item.id.toLowerCase().includes(lowerSearch);
        const matchesName = item.name.toLowerCase().includes(lowerSearch);
        if (!matchesId && !matchesName) return false;
      }

      return true;
    });
  }, [rawData, startDate, endDate, genderFilter, ageFilter, raceFilter, deptFilter, admissionFilter, slaFilter, dayFilter, searchTerm]);

  // Reset page when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [startDate, endDate, genderFilter, ageFilter, raceFilter, deptFilter, admissionFilter, slaFilter, dayFilter, searchTerm]);

  // Calculated Metrics
  const metrics = useMemo(() => {
    const total = filteredData.length;
    if (total === 0) {
      return { total: 0, avgWait: 0, slaRate: 0, admissionRate: 0, avgSatisfaction: 0 };
    }

    let totalWait = 0;
    let slaCount = 0;
    let admittedCount = 0;
    let totalSatisfaction = 0;
    let satisfactionCount = 0;

    filteredData.forEach(item => {
      totalWait += item.waitTime;
      if (item.slaSuccess) slaCount++;
      if (item.admitted) admittedCount++;
      if (item.satisfaction !== null) {
        totalSatisfaction += item.satisfaction;
        satisfactionCount++;
      }
    });

    return {
      total,
      avgWait: (totalWait / total).toFixed(2),
      slaRate: ((slaCount / total) * 100).toFixed(1),
      admissionRate: ((admittedCount / total) * 100).toFixed(1),
      avgSatisfaction: satisfactionCount > 0 ? (totalSatisfaction / satisfactionCount).toFixed(2) : 'N/A'
    };
  }, [filteredData]);

  // Chart Data: Volume by Day of Week
  const weeklyFlowData = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const counts = days.reduce((acc, d) => ({ ...acc, [d]: 0 }), {});
    
    filteredData.forEach(item => {
      if (counts[item.day] !== undefined) {
        counts[item.day]++;
      }
    });

    return {
      labels: days.map(d => `${d}${dayFilter === d ? ' (Filtered)' : ''}`),
      datasets: [
        {
          label: 'Patient Count',
          data: days.map(d => counts[d]),
          backgroundColor: days.map(d => dayFilter === d ? '#06b6d4' : 'rgba(99, 102, 241, 0.6)'),
          borderColor: days.map(d => dayFilter === d ? '#22d3ee' : '#6366f1'),
          borderWidth: 1.5,
          borderRadius: 6,
          hoverBackgroundColor: '#06b6d4',
        }
      ]
    };
  }, [filteredData, dayFilter]);

  // Chart Data: Volume by Hour of Day
  const hourlyFlowData = useMemo(() => {
    const hours = Array.from({ length: 24 }, (_, i) => i);
    const counts = Array(24).fill(0);

    filteredData.forEach(item => {
      if (item.time) {
        // e.g. "8:47 AM" or "10:34 PM"
        const parts = item.time.split(' ');
        const timePart = parts[0];
        const ampm = parts[1];
        if (timePart && ampm) {
          const [hStr] = timePart.split(':');
          let hr = parseInt(hStr);
          if (ampm === 'PM' && hr !== 12) hr += 12;
          if (ampm === 'AM' && hr === 12) hr = 0;
          if (hr >= 0 && hr < 24) counts[hr]++;
        }
      }
    });

    const formatHour = (h) => {
      if (h === 0) return '12 AM';
      if (h === 12) return '12 PM';
      return h > 12 ? `${h - 12} PM` : `${h} AM`;
    };

    return {
      labels: hours.map(formatHour),
      datasets: [
        {
          label: 'Patient Count',
          data: counts,
          borderColor: '#a855f7',
          backgroundColor: 'rgba(168, 85, 247, 0.15)',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#c084fc',
          pointBorderColor: '#fff',
          pointHoverRadius: 6,
        }
      ]
    };
  }, [filteredData]);

  // Chart Data: Wait Time by Department Referral
  const deptWaitData = useMemo(() => {
    const depts = {};
    filteredData.forEach(item => {
      if (item.department) {
        if (!depts[item.department]) {
          depts[item.department] = { totalWait: 0, count: 0 };
        }
        depts[item.department].totalWait += item.waitTime;
        depts[item.department].count++;
      }
    });

    const labels = Object.keys(depts).filter(d => d !== 'None');
    const averages = labels.map(l => (depts[l].totalWait / depts[l].count).toFixed(1));

    return {
      labels,
      datasets: [
        {
          label: 'Avg Wait Time (mins)',
          data: averages,
          backgroundColor: 'rgba(6, 182, 212, 0.6)',
          borderColor: '#06b6d4',
          borderWidth: 1.5,
          borderRadius: 4,
          hoverBackgroundColor: '#6366f1',
        }
      ]
    };
  }, [filteredData]);

  // Chart Data: Demographics Distribution (Age Groups)
  const ageGroupData = useMemo(() => {
    const groups = ['Children (<18)', 'Young Adults (18-35)', 'Middle Aged (36-50)', 'Seniors (51-65)', 'Elderly (66+)'];
    const counts = groups.reduce((acc, g) => ({ ...acc, [g]: 0 }), {});
    
    filteredData.forEach(item => {
      const g = getAgeGroup(item.age);
      if (counts[g] !== undefined) counts[g]++;
    });

    return {
      labels: groups,
      datasets: [
        {
          data: groups.map(g => counts[g]),
          backgroundColor: [
            'rgba(99, 102, 241, 0.7)',
            'rgba(6, 182, 212, 0.7)',
            'rgba(168, 85, 247, 0.7)',
            'rgba(245, 158, 11, 0.7)',
            'rgba(16, 185, 129, 0.7)',
          ],
          borderWidth: 1,
          borderColor: 'rgba(255, 255, 255, 0.1)',
        }
      ]
    };
  }, [filteredData]);

  // Chart Data: Race distribution
  const raceChartData = useMemo(() => {
    const counts = {};
    filteredData.forEach(item => {
      counts[item.race] = (counts[item.race] || 0) + 1;
    });

    const sortedRaces = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5); // top 5 races

    return {
      labels: sortedRaces.map(r => r[0]),
      datasets: [
        {
          data: sortedRaces.map(r => r[1]),
          backgroundColor: [
            'rgba(168, 85, 247, 0.7)',
            'rgba(6, 182, 212, 0.7)',
            'rgba(99, 102, 241, 0.7)',
            'rgba(16, 185, 129, 0.7)',
            'rgba(245, 158, 11, 0.7)',
          ],
          borderWidth: 1,
          borderColor: 'rgba(255, 255, 255, 0.1)',
        }
      ]
    };
  }, [filteredData]);

  // Chart Data: Admission Distribution
  const admissionChartData = useMemo(() => {
    let admitted = 0;
    let notAdmitted = 0;

    filteredData.forEach(item => {
      if (item.admitted) admitted++;
      else notAdmitted++;
    });

    return {
      labels: ['Admitted', 'Not Admitted'],
      datasets: [
        {
          data: [admitted, notAdmitted],
          backgroundColor: ['rgba(99, 102, 241, 0.85)', 'rgba(255, 255, 255, 0.1)'],
          borderColor: ['#6366f1', 'rgba(255, 255, 255, 0.2)'],
          borderWidth: 1,
        }
      ]
    };
  }, [filteredData]);

  // Sort & Paginate Table Data
  const sortedTableData = useMemo(() => {
    const dataCopy = [...filteredData];
    dataCopy.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      
      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    return dataCopy;
  }, [filteredData, sortField, sortDirection]);

  const paginatedTableData = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return sortedTableData.slice(startIndex, startIndex + rowsPerPage);
  }, [sortedTableData, currentPage, rowsPerPage]);

  const totalPages = Math.ceil(filteredData.length / rowsPerPage);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Click handler for Weekly Flow chart cross-filtering
  const handleWeeklyChartClick = (event, elements) => {
    if (elements.length > 0) {
      const idx = elements[0].index;
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const clickedDay = days[idx];
      setDayFilter(prev => prev === clickedDay ? 'All' : clickedDay);
    }
  };

  // Click handler for Department wait chart cross-filtering
  const handleDeptChartClick = (event, elements) => {
    if (elements.length > 0) {
      const idx = elements[0].index;
      const clickedDept = deptWaitData.labels[idx];
      setDeptFilter(prev => prev === clickedDept ? 'All' : clickedDept);
    }
  };

  if (loading) {
    return (
      <div className="loader-container">
        <div className="loader-spinner"></div>
        <div className="loader-text">Loading ER Analytics Platform...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="loader-container" style={{ color: '#ef4444' }}>
        <AlertCircle size={48} />
        <div className="loader-text" style={{ color: '#ef4444' }}>{error}</div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <header className="app-header">
        <div className="app-title-section">
          <div className="app-logo-icon">
            <Activity size={24} />
          </div>
          <div>
            <h1 className="app-title">ER Patient Flow & Performance</h1>
            <p className="app-subtitle">Real-time Operations & Emergency Department Analytics</p>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <span className="badge badge-primary">
            Data Scope: {startDate && endDate ? `${startDate} to ${endDate}` : 'All Time'}
          </span>
          <button className="btn-reset" onClick={resetFilters} title="Reset all current filters">
            <RefreshCw size={14} /> Reset Filters
          </button>
        </div>
      </header>

      {/* Interactive Filters Grid */}
      <section className="glass-card filters-bar">
        <div className="filter-group">
          <label>Start Date</label>
          <input 
            type="date" 
            className="filter-input" 
            value={startDate} 
            onChange={(e) => setStartDate(e.target.value)} 
          />
        </div>

        <div className="filter-group">
          <label>End Date</label>
          <input 
            type="date" 
            className="filter-input" 
            value={endDate} 
            onChange={(e) => setEndDate(e.target.value)} 
          />
        </div>

        <div className="filter-group">
          <label>Department</label>
          <select 
            className="filter-select" 
            value={deptFilter} 
            onChange={(e) => setDeptFilter(e.target.value)}
          >
            {filterOptions.departments.map(d => (
              <option key={d} value={d}>{d === 'None' ? 'No Department' : d}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Age Group</label>
          <select 
            className="filter-select" 
            value={ageFilter} 
            onChange={(e) => setAgeFilter(e.target.value)}
          >
            {filterOptions.ageGroups.map(g => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Gender</label>
          <select 
            className="filter-select" 
            value={genderFilter} 
            onChange={(e) => setGenderFilter(e.target.value)}
          >
            {filterOptions.genders.map(g => (
              <option key={g} value={g}>{g === 'All' ? 'All Genders' : g}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Admission Status</label>
          <select 
            className="filter-select" 
            value={admissionFilter} 
            onChange={(e) => setAdmissionFilter(e.target.value)}
          >
            {filterOptions.admissionStatuses.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>SLA Status (≤30m)</label>
          <select 
            className="filter-select" 
            value={slaFilter} 
            onChange={(e) => setSlaFilter(e.target.value)}
          >
            <option value="All">All Patients</option>
            <option value="Success">Success (≤30 min)</option>
            <option value="Failed">Failed (&gt;30 min)</option>
          </select>
        </div>
      </section>

      {/* KPI Value Cards */}
      <section className="kpis-grid">
        <div className="glass-card kpi-card" style={{ '--kpi-color': '#6366f1', '--kpi-glow': 'rgba(99, 102, 241, 0.15)' }}>
          <div className="kpi-header">
            <span>Total Inflow</span>
            <div className="kpi-icon-wrapper">
              <Users size={18} />
            </div>
          </div>
          <div className="kpi-value">{metrics.total.toLocaleString()}</div>
          <div className="kpi-subtext">Registered patients in selection</div>
        </div>

        <div className="glass-card kpi-card" style={{ '--kpi-color': '#06b6d4', '--kpi-glow': 'rgba(6, 182, 212, 0.15)' }}>
          <div className="kpi-header">
            <span>Avg Wait Time</span>
            <div className="kpi-icon-wrapper">
              <Clock size={18} />
            </div>
          </div>
          <div className="kpi-value">{metrics.avgWait} m</div>
          <div className="kpi-subtext">Avg minutes before treatment</div>
        </div>

        <div className="glass-card kpi-card" style={{ '--kpi-color': '#10b981', '--kpi-glow': 'rgba(16, 185, 129, 0.15)' }}>
          <div className="kpi-header">
            <span>SLA Compliance</span>
            <div className="kpi-icon-wrapper">
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="kpi-value">{metrics.slaRate}%</div>
          <div className="kpi-subtext">Seen within 30 min threshold</div>
        </div>

        <div className="glass-card kpi-card" style={{ '--kpi-color': '#a855f7', '--kpi-glow': 'rgba(168, 85, 247, 0.15)' }}>
          <div className="kpi-header">
            <span>Admission Rate</span>
            <div className="kpi-icon-wrapper">
              <UserCheck size={18} />
            </div>
          </div>
          <div className="kpi-value">{metrics.admissionRate}%</div>
          <div className="kpi-subtext">Visits resulting in hospital stay</div>
        </div>

        <div className="glass-card kpi-card" style={{ '--kpi-color': '#f59e0b', '--kpi-glow': 'rgba(245, 158, 11, 0.15)' }}>
          <div className="kpi-header">
            <span>Satisfaction</span>
            <div className="kpi-icon-wrapper">
              <Smile size={18} />
            </div>
          </div>
          <div className="kpi-value">{metrics.avgSatisfaction}</div>
          <div className="kpi-subtext">Average patient score (out of 10)</div>
        </div>
      </section>

      {/* Primary Analytics Charts */}
      <section className="charts-grid">
        {/* Weekly Inflow - 8 columns */}
        <div className="glass-card chart-container-large">
          <div className="chart-title-bar">
            <div>
              <h3 className="chart-title"><Calendar size={16} /> Patient Inflow by Day of Week</h3>
              <p className="chart-subtitle">Shows peaks across the week. Click on a bar to isolate that day.</p>
            </div>
          </div>
          <div className="chart-body">
            <Bar 
              data={weeklyFlowData} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                onClick: handleWeeklyChartClick,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    backgroundColor: '#121624',
                    titleFont: { family: 'Outfit', size: 13 },
                    bodyFont: { family: 'Outfit', size: 12 },
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1
                  }
                },
                scales: {
                  y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#9ca3af', font: { family: 'Outfit' } } },
                  x: { grid: { display: false }, ticks: { color: '#9ca3af', font: { family: 'Outfit' } } }
                }
              }} 
            />
          </div>
        </div>

        {/* Admission Distribution - 4 columns */}
        <div className="glass-card chart-container-small">
          <div className="chart-title-bar">
            <div>
              <h3 className="chart-title"><UserCheck size={16} /> Admission Rate</h3>
              <p className="chart-subtitle">Ratio of admitted vs discharged patients</p>
            </div>
          </div>
          <div className="chart-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ maxHeight: '240px', width: '100%' }}>
              <Doughnut 
                data={admissionChartData} 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: 'bottom', labels: { color: '#9ca3af', font: { family: 'Outfit', size: 11 } } },
                    tooltip: {
                      backgroundColor: '#121624',
                      bodyFont: { family: 'Outfit' }
                    }
                  },
                  cutout: '70%',
                }}
              />
            </div>
          </div>
        </div>

        {/* Hourly Trend - 6 columns */}
        <div className="glass-card chart-container-medium">
          <div className="chart-title-bar">
            <div>
              <h3 className="chart-title"><Clock size={16} /> Patient Inflow by Hour</h3>
              <p className="chart-subtitle">Locate operational bottlenecks and rush hours</p>
            </div>
          </div>
          <div className="chart-body">
            <Line 
              data={hourlyFlowData} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    backgroundColor: '#121624',
                    bodyFont: { family: 'Outfit' }
                  }
                },
                scales: {
                  y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#9ca3af', font: { family: 'Outfit' } } },
                  x: { grid: { display: false }, ticks: { color: '#9ca3af', font: { family: 'Outfit', size: 10 } } }
                }
              }} 
            />
          </div>
        </div>

        {/* Department Referral Wait Time - 6 columns */}
        <div className="glass-card chart-container-medium">
          <div className="chart-title-bar">
            <div>
              <h3 className="chart-title"><Activity size={16} /> Avg Wait Time by Department Referral</h3>
              <p className="chart-subtitle">Wait duration across referral clinics. Click to isolate department.</p>
            </div>
          </div>
          <div className="chart-body">
            <Bar 
              data={deptWaitData} 
              options={{
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                onClick: handleDeptChartClick,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    backgroundColor: '#121624',
                    bodyFont: { family: 'Outfit' }
                  }
                },
                scales: {
                  x: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#9ca3af', font: { family: 'Outfit' } } },
                  y: { grid: { display: false }, ticks: { color: '#9ca3af', font: { family: 'Outfit', size: 11 } } }
                }
              }} 
            />
          </div>
        </div>

        {/* Demographics - Age Groups (4 columns) */}
        <div className="glass-card chart-container-small">
          <div className="chart-title-bar">
            <div>
              <h3 className="chart-title"><Users size={16} /> Age Group Breakdown</h3>
              <p className="chart-subtitle">Patient demographic segmenting</p>
            </div>
          </div>
          <div className="chart-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ maxHeight: '240px', width: '100%' }}>
              <Doughnut 
                data={ageGroupData} 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: 'bottom', labels: { color: '#9ca3af', font: { family: 'Outfit', size: 10 } } },
                    tooltip: {
                      backgroundColor: '#121624',
                      bodyFont: { family: 'Outfit' }
                    }
                  },
                  cutout: '65%',
                }}
              />
            </div>
          </div>
        </div>

        {/* Demographics - Race (4 columns) */}
        <div className="glass-card chart-container-small">
          <div className="chart-title-bar">
            <div>
              <h3 className="chart-title"><Users size={16} /> Race & Ethnicity</h3>
              <p className="chart-subtitle">Top 5 patient demographic segments</p>
            </div>
          </div>
          <div className="chart-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ maxHeight: '240px', width: '100%' }}>
              <Doughnut 
                data={raceChartData} 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: 'bottom', labels: { color: '#9ca3af', font: { family: 'Outfit', size: 10 } } },
                    tooltip: {
                      backgroundColor: '#121624',
                      bodyFont: { family: 'Outfit' }
                    }
                  },
                  cutout: '65%',
                }}
              />
            </div>
          </div>
        </div>

        {/* SLA Compliance (4 columns) */}
        <div className="glass-card chart-container-small">
          <div className="chart-title-bar">
            <div>
              <h3 className="chart-title"><Smile size={16} /> Patient Treatment SLA</h3>
              <p className="chart-subtitle">Treated inside &gt;30 min limit vs success</p>
            </div>
          </div>
          <div className="chart-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ maxHeight: '240px', width: '100%' }}>
              <Doughnut 
                data={{
                  labels: ['SLA Passed (≤30m)', 'SLA Failed (>30m)'],
                  datasets: [
                    {
                      data: [
                        filteredData.filter(d => d.slaSuccess).length,
                        filteredData.filter(d => !d.slaSuccess).length
                      ],
                      backgroundColor: ['rgba(16, 185, 129, 0.85)', 'rgba(239, 68, 68, 0.85)'],
                      borderColor: ['#10b981', '#ef4444'],
                      borderWidth: 1
                    }
                  ]
                }} 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: 'bottom', labels: { color: '#9ca3af', font: { family: 'Outfit', size: 11 } } },
                    tooltip: {
                      backgroundColor: '#121624',
                      bodyFont: { family: 'Outfit' }
                    }
                  },
                  cutout: '70%',
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Patient Details Table Section */}
      <section className="glass-card table-card">
        <div className="table-header-bar">
          <div>
            <h3 className="chart-title" style={{ fontSize: '18px' }}><FileText size={18} /> Granular Patient Details</h3>
            <p className="chart-subtitle" style={{ fontSize: '13px' }}>Granular record browser matching the Excel/CSV dataset</p>
          </div>
          
          <div className="table-search-wrapper">
            <Search className="table-search-icon" />
            <input 
              type="text" 
              className="table-search-input" 
              placeholder="Search by Name or Patient ID..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('id')}>Patient ID {sortField === 'id' && (sortDirection === 'asc' ? '▲' : '▼')}</th>
                <th onClick={() => handleSort('name')}>Name {sortField === 'name' && (sortDirection === 'asc' ? '▲' : '▼')}</th>
                <th onClick={() => handleSort('age')}>Age {sortField === 'age' && (sortDirection === 'asc' ? '▲' : '▼')}</th>
                <th onClick={() => handleSort('gender')}>Gender {sortField === 'gender' && (sortDirection === 'asc' ? '▲' : '▼')}</th>
                <th onClick={() => handleSort('race')}>Race {sortField === 'race' && (sortDirection === 'asc' ? '▲' : '▼')}</th>
                <th onClick={() => handleSort('department')}>Referral Clinic {sortField === 'department' && (sortDirection === 'asc' ? '▲' : '▼')}</th>
                <th onClick={() => handleSort('waitTime')}>Wait Time {sortField === 'waitTime' && (sortDirection === 'asc' ? '▲' : '▼')}</th>
                <th onClick={() => handleSort('slaSuccess')}>SLA Status {sortField === 'slaSuccess' && (sortDirection === 'asc' ? '▲' : '▼')}</th>
                <th onClick={() => handleSort('admissionStatus')}>Admit Status {sortField === 'admissionStatus' && (sortDirection === 'asc' ? '▲' : '▼')}</th>
                <th onClick={() => handleSort('satisfaction')}>Satisfaction {sortField === 'satisfaction' && (sortDirection === 'asc' ? '▲' : '▼')}</th>
              </tr>
            </thead>
            <tbody>
              {paginatedTableData.length > 0 ? (
                paginatedTableData.map(item => (
                  <tr key={item.id}>
                    <td style={{ fontFamily: 'monospace', color: 'var(--accent-cyan)' }}>{item.id}</td>
                    <td style={{ fontWeight: '500' }}>{item.name}</td>
                    <td>{item.age}</td>
                    <td>
                      <span className={`badge ${item.gender === 'M' ? 'badge-primary' : 'badge-warning'}`} style={{ minWidth: '24px' }}>
                        {item.gender}
                      </span>
                    </td>
                    <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{item.race}</td>
                    <td>{item.department === 'None' ? '-' : item.department}</td>
                    <td style={{ fontWeight: '600' }}>{item.waitTime} min</td>
                    <td>
                      <span className={`badge ${item.slaSuccess ? 'badge-success' : 'badge-danger'}`}>
                        {item.slaSuccess ? 'Success' : 'Failed'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${item.admitted ? 'badge-primary' : 'badge-muted'}`} style={{ opacity: item.admitted ? 1 : 0.6 }}>
                        {item.admissionStatus}
                      </span>
                    </td>
                    <td>
                      {item.satisfaction !== null ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span style={{ color: 'var(--warning)', fontWeight: 'bold' }}>★</span>
                          <span>{item.satisfaction}/10</span>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Not Rated</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10" style={{ textAlign: 'center', padding: '32px', color: 'var(--text-secondary)' }}>
                    No matching patient records found. Try adjusting filters or search query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="pagination-panel">
          <div className="pagination-info">
            Showing <strong>{filteredData.length > 0 ? (currentPage - 1) * rowsPerPage + 1 : 0}</strong> to{' '}
            <strong>{Math.min(currentPage * rowsPerPage, filteredData.length)}</strong> of{' '}
            <strong>{filteredData.length.toLocaleString()}</strong> patients
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Rows per page:</span>
              <select 
                className="filter-select" 
                style={{ width: '70px', padding: '4px 8px', height: '30px' }}
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>

            <div className="pagination-controls">
              <button 
                className="pagination-btn"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => p - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              <span className="pagination-page-indicator">
                Page {currentPage} of {totalPages || 1}
              </span>
              <button 
                className="pagination-btn"
                disabled={currentPage === totalPages || totalPages === 0}
                onClick={() => setCurrentPage(p => p + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
