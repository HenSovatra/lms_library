// layouts/dashboard/data/libraryDashboardData.js

const libraryReportsBarChartData = {
  chart: {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    datasets: [
      {
        label: "Loans",
        color: "info",
        data: [50, 20, 10, 22, 50, 10, 40, 23, 50, 20, 10, 22], // Sample data for monthly loans
      },
    ],
  },
  items: [
    {
      icon: { color: "primary", component: "library_books" },
      label: "Books Loaned",
      progress: { content: "250", percentage: 60 },
    },
    {
      icon: { color: "info", component: "person_add" }, // Corrected icon for new registrations
      label: "New Registrations",
      progress: { content: "30", percentage: 20 },
    },
    {
      icon: { color: "warning", component: "warning" }, // Corrected icon for overdue
      label: "Overdue",
      progress: { content: "15", percentage: 10 },
    },
  ],
};

const libraryGradientLineChartData = {
  labels: ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  datasets: [
    {
      label: "Monthly Visitors",
      color: "info",
      data: [450, 600, 500, 700, 620, 780, 700, 850, 900], // Sample data for monthly visitors
    },
    {
      label: "Books Returned",
      color: "dark",
      data: [300, 450, 400, 550, 500, 600, 550, 700, 750], // Sample data for books returned
    },
  ],
};

export { libraryReportsBarChartData, libraryGradientLineChartData };