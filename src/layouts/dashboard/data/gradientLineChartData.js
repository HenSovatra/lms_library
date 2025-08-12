
const gradientLineChartData = {
  labels: ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  datasets: [
    {
      label: "Monthly Visitors", // Library-specific label
      color: "info",
      data: [450, 600, 500, 700, 620, 780, 700, 850, 900], // Sample data for monthly visitors
    },
    {
      label: "Books Returned", // Library-specific label
      color: "dark",
      data: [300, 450, 400, 550, 500, 600, 550, 700, 750], // Sample data for books returned
    },
  ],
};

export default gradientLineChartData;