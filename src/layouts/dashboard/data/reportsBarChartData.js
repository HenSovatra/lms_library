

const reportsBarChartData = {
  chart: {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], // Expanded months for better library tracking
    datasets: { label: "Books Loaned", data: [50, 20, 10, 22, 50, 10, 40, 23, 50, 20, 10, 22] }, // Sample data for monthly loans
  },
  items: [
    {
      icon: { color: "primary", component: "library_books" },
      label: "Total Loans", // Library-specific label
      progress: { content: "1.2K", percentage: 60 }, // Sample total loans
    },
    {
      icon: { color: "info", component: "person_add" }, // Icon for new registrations
      label: "New Borrowers", // Library-specific label
      progress: { content: "150", percentage: 90 }, // Sample new borrowers
    },
    {
      icon: { color: "warning", component: "warning" }, // Icon for overdue books
      label: "Overdue Books", // Library-specific label
      progress: { content: "45", percentage: 30 }, // Sample overdue count
    },
    {
      icon: { color: "error", component: "book" }, // Icon for total books
      label: "Total Books", // Library-specific label
      progress: { content: "15.4K", percentage: 50 }, // Sample total books
    },
  ],
};

export default reportsBarChartData;