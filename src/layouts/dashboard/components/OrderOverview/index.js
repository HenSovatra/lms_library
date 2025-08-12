import React, { useState, useEffect } from "react";

// @mui material components
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import CircularProgress from "@mui/material/CircularProgress"; // For loading indicator

// Soft UI Dashboard React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";

// Soft UI Dashboard React examples
import TimelineItem from "examples/Timeline/TimelineItem";

// Base URLs for your Spring Boot APIs
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8080/api";
const API_LOANS_URL = `${API_BASE_URL}/loans`;
const API_USERS_URL = `${API_BASE_URL}/users`;
const API_BOOKS_URL = `${API_BASE_URL}/books`; // Needed to get book titles for activities

// Helper function to check if a date is overdue (reused from Dashboard/LoanManagement)
const isOverdue = (dueDateStr) => {
  if (!dueDateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Normalize to start of day
  const dueDate = new Date(dueDateStr);
  dueDate.setHours(0, 0, 0, 0); // Normalize to start of day
  return dueDate < today;
};

// Helper function to format date for display
const formatActivityDateTime = (dateString) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  const options = { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true };
  return date.toLocaleString('en-US', options).replace(',', ''); // Format like "22 JUL 10:30 AM"
};


function ActivityLog() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [loansRes, usersRes, booksRes] = await Promise.all([
        fetch(API_LOANS_URL),
        fetch(API_USERS_URL),
        fetch(API_BOOKS_URL),
      ]);

      const loansData = await loansRes.json();
      const usersData = await usersRes.json();
      const booksData = await booksRes.json(); // Fetch books to get titles

      const newActivities = [];

      // Process Loans for returned and overdue books
      loansData.forEach(loan => {
        const book = booksData.find(b => b.id === loan.book.id);
        const user = usersData.find(u => u.id === loan.user.id);

        const bookTitle = book ? book.title : "Unknown Book";
        const userName = user ? user.username : "Unknown User";

        if (loan.status === "Returned" && loan.returnDate) {
          newActivities.push({
            type: "returned",
            title: `Book '${bookTitle}' returned by ${userName}`,
            dateTime: loan.returnDate,
            color: "success",
            icon: "menu_book",
          });
        } else if (loan.status === "Active" && isOverdue(loan.dueDate)) {
          newActivities.push({
            type: "overdue",
            title: `Book '${bookTitle}' overdue for ${userName}`,
            dateTime: loan.dueDate, // Use due date for overdue notification
            color: "error",
            icon: "report_problem",
          });
        }
        // Optionally, add activity for new loans if desired
        // newActivities.push({
        //   type: "loaned",
        //   title: `Book '${bookTitle}' borrowed by ${userName}`,
        //   dateTime: loan.loanDate,
        //   color: "info",
        //   icon: "local_library",
        // });
      });

      // Process Users for new registrations
      usersData.forEach(user => {
        if (user.registeredDate) {
          newActivities.push({
            type: "new_user",
            title: `New borrower registered: ${user.username}`,
            dateTime: user.registeredDate,
            color: "info",
            icon: "person_add",
          });
        }
      });

      // Sort activities by date/time in descending order (most recent first)
      newActivities.sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime));

      setActivities(newActivities);

    } catch (err) {
      console.error("Failed to fetch activity log data:", err);
      setError("Failed to load activity log. Please check your backend server and network connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);


  return (
    <Card className="h-100">
      <SoftBox pt={3} px={3}>
        <SoftTypography variant="h6" fontWeight="medium">
          Activity Log
        </SoftTypography>
        <SoftBox mt={1} mb={2}>
          <SoftTypography variant="button" color="text" fontWeight="regular">
            <SoftTypography display="inline" variant="body2" verticalAlign="middle">
              <Icon sx={{ fontWeight: "bold", color: ({ palette: { success } }) => success.main }}>
                arrow_upward
              </Icon>
            </SoftTypography>
            &nbsp;
            <SoftTypography variant="button" color="text" fontWeight="medium">
              {activities.length > 0 ? `${activities.length} total` : "No"}
            </SoftTypography>{" "}
            activities found {/* Dynamically show total activities */}
          </SoftTypography>
        </SoftBox>
      </SoftBox>
      <SoftBox p={2}>
        {loading ? (
          <SoftBox display="flex" justifyContent="center" alignItems="center" py={3}>
            <CircularProgress color="info" />
            <SoftTypography variant="h6" ml={2}>Loading Activities...</SoftTypography>
          </SoftBox>
        ) : error ? (
          <SoftBox display="flex" justifyContent="center" alignItems="center" py={3} color="error">
            <SoftTypography variant="h6">{error}</SoftTypography>
          </SoftBox>
        ) : activities.length === 0 ? (
          <SoftBox py={3} textAlign="center">
            <SoftTypography variant="h6" color="text">No recent activities to display.</SoftTypography>
          </SoftBox>
        ) : (
          activities.map((activity, index) => (
            <TimelineItem
              key={index} // Using index as key, consider a unique ID if available from backend for activities
              color={activity.color}
              icon={activity.icon}
              title={activity.title}
              dateTime={formatActivityDateTime(activity.dateTime)}
              lastItem={index === activities.length - 1}
            />
          ))
        )}
      </SoftBox>
    </Card>
  );
}

export default ActivityLog;
