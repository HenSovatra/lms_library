import React, { useState, useEffect, useMemo } from "react"; // Added useMemo

// Import Chart.js and its necessary components
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

// Register Chart.js components globally
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

// @mui material components
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon"; // Keep Icon for component prop in chart items
import CircularProgress from "@mui/material/CircularProgress"; // For loading indicator

// Soft UI Dashboard React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";

// Soft UI Dashboard React examples
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import MiniStatisticsCard from "examples/Cards/StatisticsCards/MiniStatisticsCard";
import ReportsBarChart from "examples/Charts/BarCharts/ReportsBarChart";
import GradientLineChart from "examples/Charts/LineCharts/GradientLineChart";

// Soft UI Dashboard React base styles
import typography from "assets/theme/base/typography";

import Projects from "layouts/dashboard/components/Projects"; // Could be "Recent Loans" or "Fine Overview"
import OrderOverview from "layouts/dashboard/components/OrderOverview"; // Could be "Activity Log" or "Top Borrowers"

function Dashboard() {
  const { size } = typography;

  // State for fetched data
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State for chart data, initialized with default structures
  const [monthlyLoanActivity, setMonthlyLoanActivity] = useState({
    labels: [],
    datasets: [{ label: "Loans", color: "info", data: [] }],
  });
  const [dailyNewLoansTrend, setDailyNewLoansTrend] = useState({
    labels: [],
    datasets: [{ label: "New Loans", color: "dark", data: [] }],
  });

  // --- Utility Functions for Date Handling ---
  const getFormattedDate = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const isSameDay = (date1, date2) => {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
  };

  const getMonthName = (monthIndex) => {
    const date = new Date();
    date.setMonth(monthIndex);
    return date.toLocaleString('en-US', { month: 'short' });
  };

  // Helper function to check if a date is overdue (reused from LoanManagement)
  const isOverdue = (dueDateStr) => {
    if (!dueDateStr) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize to start of day
    const dueDate = new Date(dueDateStr);
    dueDate.setHours(0, 0, 0, 0); // Normalize to start of day
    return dueDate < today;
  };


  // Function to calculate and update chart data
  const updateChartData = (currentLoans) => {
    // Monthly Loan Activity
    const months = [];
    const loanCounts = [];
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    for (let i = 5; i >= 0; i--) { // Last 6 months including current
      let month = currentMonth - i;
      let year = currentYear;
      if (month < 0) {
        month += 12;
        year -= 1;
      }
      months.push(getMonthName(month));

      const count = currentLoans.filter(loan => {
        const loanDate = new Date(loan.loanDate);
        return loanDate.getMonth() === month && loanDate.getFullYear() === year;
      }).length;
      loanCounts.push(count);
    }
    console.log(loanCounts)
    setMonthlyLoanActivity({
      labels: months,
      datasets: [{ label: "Loans", color: "info", data: loanCounts }],
    });

    // Daily New Loans Trend
    const days = [];
    const newLoanCounts = [];
    const todayDate = new Date();

    for (let i = 6; i >= 0; i--) { // Last 7 days including today
      const d = new Date(todayDate);
      d.setDate(todayDate.getDate() - i);
      days.push(`${d.getMonth() + 1}/${d.getDate()}`);

      const count = currentLoans.filter(loan => isSameDay(loan.loanDate, d)).length;
      newLoanCounts.push(count);
    }
    setDailyNewLoansTrend({
      labels: days,
      datasets: [{ label: "New Loans", color: "dark", data: newLoanCounts }],
    });
  };


  // --- API Calls ---
  const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8080/api";
  const API_BOOKS_URL = `${API_BASE_URL}/books`;
  const API_USERS_URL = `${API_BASE_URL}/users`;
  const API_LOANS_URL = `${API_BASE_URL}/loans`;

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [booksRes, usersRes, loansRes] = await Promise.all([
        fetch(API_BOOKS_URL),
        fetch(API_USERS_URL),
        fetch(API_LOANS_URL),
      ]);

      const booksData = await booksRes.json();
      const usersData = await usersRes.json();
      const loansData = await loansRes.json();

      setBooks(booksData);
      setUsers(usersData);
      setLoans(loansData); // Set loans state
      updateChartData(loansData); // Update chart data after loans are fetched

    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
      setError("Failed to load dashboard data. Please check your backend server and network connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- Calculated Statistics for ReportsBarChart items and MiniStatisticsCards ---
  const todayDateString = getFormattedDate(new Date()); // Use a consistent date string for comparisons

  const totalBooksCount = books.length;
  const activeLoansCount = loans.filter(loan => loan.status === "Active").length;
  const newBorrowersTodayCount = users.filter(user => user.registeredDate && isSameDay(user.registeredDate, todayDateString)).length;
  const overdueBooksCount = loans.filter(loan =>
    loan.status === "Active" && isOverdue(loan.dueDate)
  ).length;

  const reportsBarChartItems = [
    { icon: { color: "info", component: "menu_book" }, label: "Total Books", progress: { content: totalBooksCount.toString(), percentage: "" } },
    { icon: { color: "info", component: "local_library" }, label: "Active Loans", progress: { content: activeLoansCount.toString(), percentage: "" } },
    { icon: { color: "info", component: "person_add" }, label: "New Borrowers Today", progress: { content: newBorrowersTodayCount.toString(), percentage: "" } },
    { icon: { color: "info", component: "warning" }, label: "Overdue Books", progress: { content: overdueBooksCount.toString(), percentage: "" } },
  ];


  if (loading) {
    return (
      <DashboardLayout>
        <DashboardNavbar />
        <SoftBox display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
          <CircularProgress color="info" />
          <SoftTypography variant="h5" ml={2}>Loading Dashboard Data...</SoftTypography>
        </SoftBox>
        <Footer />
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <DashboardNavbar />
        <SoftBox display="flex" justifyContent="center" alignItems="center" minHeight="60vh" color="error">
          <SoftTypography variant="h5">{error}</SoftTypography>
        </SoftBox>
        <Footer />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <SoftBox py={3}>
        <SoftBox mb={3}>
          <Grid container spacing={3}>
            {/* Library-specific Mini Statistics Cards */}
            <Grid item xs={12} sm={6} xl={3}>
              <MiniStatisticsCard
                title={{ text: "Total Books" }}
                count={totalBooksCount.toString()}
                percentage={{ color: "text", text: "" }}
                icon={{ color: "info", component: "menu_book" }}
              />
            </Grid>
            <Grid item xs={12} sm={6} xl={3}>
              <MiniStatisticsCard
                title={{ text: "Active Loans" }}
                count={activeLoansCount.toString()}
                percentage={{ color: "text", text: "" }}
                icon={{ color: "info", component: "local_library" }}
              />
            </Grid>
            <Grid item xs={12} sm={6} xl={3}>
              <MiniStatisticsCard
                title={{ text: "New Borrowers Today" }}
                count={newBorrowersTodayCount.toString()}
                percentage={{ color: "text", text: "" }}
                icon={{ color: "info", component: "person_add" }}
              />
            </Grid>
            <Grid item xs={12} sm={6} xl={3}>
              <MiniStatisticsCard
                title={{ text: "Overdue Books" }}
                count={overdueBooksCount.toString()}
                percentage={{ color: "text", text: "" }}
                icon={{ color: "info", component: "warning" }}
              />
            </Grid>
          </Grid>
        </SoftBox>

        {/* Charts Section */}
        
        <SoftBox mb={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} lg={5}>
              <ReportsBarChart
                title="Monthly Loan Activity"
                description={
                  <>
                    (<strong>Based on all loans</strong>)
                  </>
                }
                chart={monthlyLoanActivity}
                items={reportsBarChartItems}
              />
            </Grid>
            <Grid item xs={12} lg={7}>
              <GradientLineChart
                title="Daily New Loans Trend"
                description={
                  <SoftBox display="flex" alignItems="center">
                    <SoftTypography variant="button" color="text" fontWeight="medium">
                      Tracking new loans over the last 7 days.
                    </SoftTypography>
                  </SoftBox>
                }
                chart={dailyNewLoansTrend}
              />
            </Grid>
          </Grid>
        </SoftBox>

        {/* Projects and OrderOverview (Placeholder for now, require specific backend data) */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={6} lg={8}>
            {/* This could be "Recent Loans" or "Fine Overview" */}
            <Projects />
          </Grid>
          <Grid item xs={12} md={6} lg={4}>
            {/* This could be "Activity Log" or "Top Borrowers" */}
            <OrderOverview />
          </Grid>
        </Grid>
      </SoftBox>
      <Footer />
    </DashboardLayout>
  );
}

export default Dashboard;
