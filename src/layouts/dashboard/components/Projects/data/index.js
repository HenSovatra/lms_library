// @mui material components
import Tooltip from "@mui/material/Tooltip";
import Icon from "@mui/material/Icon"; // Import Icon for book icons

// Soft UI Dashboard React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftAvatar from "components/SoftAvatar";

// Helper function to check if a date is overdue (reused from Dashboard/LoanManagement)
const isOverdue = (dueDateStr) => {
  if (!dueDateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Normalize to start of day
  const dueDate = new Date(dueDateStr);
  dueDate.setHours(0, 0, 0, 0); // Normalize to start of day
  return dueDate < today;
};

/**
 * This function generates table columns and rows for the Projects table
 * based on real loan, book, and user data.
 *
 * @param {Array} loans - Array of loan objects.
 * @param {Array} books - Array of book objects.
 * @param {Array} users - Array of user objects.
 * @returns {Object} An object containing 'columns' and 'rows' for the table.
 */
export default function projectsTableData(loans, books, users) {
  // Function to render a single borrower's avatar and name
  const renderBorrowerAvatar = (user) => {
    // Generate a placeholder if no avatar URL is provided
    const avatarSrc = user.avatar || `https://placehold.co/40x40/CCCCCC/000000?text=${user.username.charAt(0)}`;
    return (
      <Tooltip key={user.username} title={user.username} placement="bottom">
        <SoftAvatar
          src={avatarSrc}
          alt={user.username}
          size="xs"
          sx={{
            border: ({ borders: { borderWidth }, palette: { white } }) =>
              `${borderWidth[2]} solid ${white.main}`,
            cursor: "pointer",
            position: "relative",
            "&:hover, &:focus": {
              zIndex: "10",
            },
          }}
        />
      </Tooltip>
    );
  };

  // Define the table columns
  const columns = [
    { name: "book", align: "left" },
    { name: "borrower", align: "left" },
    { name: "dueDate", align: "center" },
    { name: "status", align: "center" },
  ];

  // Dynamically generate rows based on the provided loans, books, and users
  // Add a defensive check to ensure 'loans' is an array before mapping
  const rows = Array.isArray(loans) ? loans.map((loan) => {
    // Find the corresponding book and user for the current loan
    // Add defensive checks for loan.book and loan.user as well
    const book = loan.book ? books.find((b) => b.id === loan.book.id) : null;
    const user = loan.user ? users.find((u) => u.id === loan.user.id) : null;

    // Determine status text and color based on loan status and due date
    const overdue = isOverdue(loan.dueDate);
    let statusText = loan.status;
    let statusColor = "info"; // Default color

    if (loan.status === "Returned") {
      statusText = "Returned";
      statusColor = "dark";
    } else if (overdue) {
      statusText = "Overdue";
      statusColor = "error";
    } else {
      statusText = "On Loan";
      statusColor = "success";
    }

    return {
      book: (
        <SoftBox display="flex" alignItems="center" px={1} py={0.5}>
          {/* Use a generic book icon. You can customize this based on book genre or other properties if available. */}
          <Icon fontSize="small" sx={{ mr: 1 }}>menu_book</Icon>
          <SoftTypography variant="button" fontWeight="medium">
            {book ? book.title : "N/A"}
          </SoftTypography>
        </SoftBox>
      ),
      borrower: (
        <SoftBox display="flex" py={1}>
          {user ? renderBorrowerAvatar(user) : <SoftTypography variant="caption" color="text">N/A</SoftTypography>}
          {user ? (
            <SoftTypography variant="caption" color="text" fontWeight="medium" ml={1}>
              {user.username}
            </SoftTypography>
          ) : null}
        </SoftBox>
      ),
      dueDate: (
        <SoftTypography variant="caption" color="text" fontWeight="medium">
          {loan.dueDate} {overdue && loan.status === "Active" ? "(Overdue)" : ""}
        </SoftTypography>
      ),
      status: (
        <SoftTypography variant="caption" color={statusColor} fontWeight="medium">
          {statusText}
        </SoftTypography>
      ),
    };
  }) : []; // If loans is not an array, return an empty array for rows

  return {
    columns,
    rows,
  };
}
