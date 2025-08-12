import React, { useMemo, useState, useEffect } from "react";

// prop-types is a library for typechecking of props
import PropTypes from "prop-types";

// @mui material components
import { Table as MuiTable } from "@mui/material";
import TableBody from "@mui/material/TableBody";
import TableContainer from "@mui/material/TableContainer";
import TableRow from "@mui/material/TableRow";
import Card from "@mui/material/Card";
import TextField from "@mui/material/TextField";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import CircularProgress from "@mui/material/CircularProgress"; // For loading indicator
import Autocomplete from "@mui/material/Autocomplete"; // For searchable dropdowns

// Soft UI Dashboard React components
import SoftBox from "components/SoftBox";
import SoftAvatar from "components/SoftAvatar";
import SoftTypography from "components/SoftTypography";
import SoftButton from "components/SoftButton";

// Soft UI Dashboard React base styles
import colors from "assets/theme/base/colors";
import typography from "assets/theme/base/typography";
import borders from "assets/theme/base/borders";

// Assume these are available from your project structure
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

// Base URLs for your Spring Boot APIs
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8080/api";
const API_BOOKS_URL = `${API_BASE_URL}/books`;
const API_USERS_URL = `${API_BASE_URL}/users`;
const API_LOANS_URL = `${API_BASE_URL}/loans`;
const API_FINES_URL = `${API_BASE_URL}/fines`;

// Re-creating the Table component from your provided template (adjusted slightly for clarity)
function Table({ columns, rows }) {
  const { light } = colors;
  const { size, fontWeightBold } = typography;
  const { borderWidth } = borders;

  const renderColumns = columns.map(({ name, align, width }, key) => {
    let pl;
    let pr;

    if (key === 0) {
      pl = 3;
      pr = 3;
    } else if (key === columns.length - 1) {
      pl = 3;
      pr = 3;
    } else {
      pl = 1;
      pr = 1;
    }

    return (
      <SoftBox
        key={name}
        component="th"
        width={width || "auto"}
        pt={1.5}
        pb={1.25}
        pl={align === "left" ? pl : 3}
        pr={align === "right" ? pr : 3}
        textAlign={align}
        fontSize={size.xxs}
        fontWeight={fontWeightBold}
        color="secondary"
        opacity={0.7}
        borderBottom={`${borderWidth[1]} solid ${light.main}`}
      >
        {name.toUpperCase()}
      </SoftBox>
    );
  });

  const renderRows = rows.map((row, index) => {
    const rowKey = `row-${row.id || row.fineId || index}`; // Use backend ID for key

    const tableRow = columns.map(({ name, align }) => {
      let template;
      const cellContent = row[name];

      if (Array.isArray(cellContent)) {
        // Handles cases like borrower: ["image_url", "Name"]
        template = (
          <SoftBox
            key={`${rowKey}-${name}`}
            component="td"
            p={1}
            borderBottom={row.hasBorder ? `${borderWidth[1]} solid ${light.main}` : null}
          >
            <SoftBox display="flex" alignItems="center" py={0.5} px={1}>
              {cellContent[0] && typeof cellContent[0] === 'string' && (
                <SoftBox mr={2}>
                  <SoftAvatar src={cellContent[0]} name={cellContent[1]} variant="rounded" size="sm" />
                </SoftBox>
              )}
              <SoftTypography variant="button" fontWeight="medium" sx={{ width: "max-content" }}>
                {cellContent[1]}
              </SoftTypography>
            </SoftBox>
          </SoftBox>
        );
      } else if (typeof cellContent === 'object' && cellContent !== null && typeof cellContent.type !== 'undefined') {
        // Handles cases where the cell content is a React component (e.g., SoftTypography, Button)
        template = (
          <SoftBox
            key={`${rowKey}-${name}`}
            component="td"
            p={1}
            textAlign={align}
            borderBottom={row.hasBorder ? `${borderWidth[1]} solid ${light.main}` : null}
          >
            {cellContent}
          </SoftBox>
        );
      } else {
        // Handles plain text content
        template = (
          <SoftBox
            key={`${rowKey}-${name}`}
            component="td"
            p={1}
            textAlign={align}
            borderBottom={row.hasBorder ? `${borderWidth[1]} solid ${light.main}` : null}
          >
            <SoftTypography
              variant="button"
              fontWeight="regular"
              color="secondary"
              sx={{ display: "inline-block", width: "max-content" }}
            >
              {cellContent}
            </SoftTypography>
          </SoftBox>
        );
      }

      return template;
    });

    return <TableRow key={rowKey}>{tableRow}</TableRow>;
  });

  return useMemo(
    () => (
      <TableContainer>
        <MuiTable>
          <SoftBox component="thead">
            <TableRow>{renderColumns}</TableRow>
          </SoftBox>
          <TableBody>{renderRows}</TableBody>
        </MuiTable>
      </TableContainer>
    ),
    [columns, rows]
  );
}

// Setting default values for the props of Table
Table.defaultProps = {
  columns: [],
  rows: [{}],
};

// Typechecking props for the Table
Table.propTypes = {
  columns: PropTypes.arrayOf(PropTypes.object),
  rows: PropTypes.arrayOf(PropTypes.object),
};

// Helper function to check if a date is overdue
const isOverdue = (dueDateStr) => {
  if (!dueDateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Normalize to start of day
  const dueDate = new Date(dueDateStr);
  dueDate.setHours(0, 0, 0, 0); // Normalize to start of day
  return dueDate < today;
};

// Helper function to calculate days overdue
const calculateDaysOverdue = (dueDateStr) => {
  if (!dueDateStr) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDate = new Date(dueDateStr);
  dueDate.setHours(0, 0, 0, 0);

  if (dueDate >= today) return 0; // Not overdue yet

  const diffTime = Math.abs(today.getTime() - dueDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};


// Main LoanManagement Component
function LoanManagement() {
  // State for data fetched from backend
  const [loans, setLoans] = useState([]);
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [fines, setFines] = useState([]); // State to store fines

  // Loading and Error states
  const [loadingLoans, setLoadingLoans] = useState(true);
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingFines, setLoadingFines] = useState(true); // Loading state for fines
  const [error, setError] = useState(null);

  // State for New Loan Modal
  const [openNewLoanModal, setOpenNewLoanModal] = useState(false);
  const [newLoanFormData, setNewLoanFormData] = useState({
    bookId: null, // Store book ID
    userId: null, // Store user ID
    loanDate: new Date().toISOString().split('T')[0],
    dueDate: "",
  });
  // States for Autocomplete search
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);

  // State for Return Book Modal
  const [openReturnModal, setOpenReturnModal] = useState(false);
  const [loanToReturn, setLoanToReturn] = useState(null);
  const [returnDate, setReturnDate] = useState(new Date().toISOString().split('T')[0]);

  // State for search and filters for loans table
  const [searchTermLoans, setSearchTermLoans] = useState("");
  const [filterStatusLoans, setFilterStatusLoans] = useState("All");
  const [filterLoanDateStart, setFilterLoanDateStart] = useState("");
  const [filterLoanDateEnd, setFilterLoanDateEnd] = useState("");

  // State for custom message box (replaces alert/confirm)
  const [messageModal, setMessageModal] = useState({
    open: false,
    title: "",
    message: "",
    onConfirm: null,
    isConfirm: false,
  });

  // --- Utility Functions for Message Modal ---
  const showMessage = (title, message, isConfirm = false, onConfirm = null) => {
    setMessageModal({ open: true, title, message, isConfirm, onConfirm });
  };

  const closeMessage = () => {
    setMessageModal({ ...messageModal, open: false });
  };

  // --- API Calls ---

  // Fetch all loans
  const fetchLoans = async () => {
    setLoadingLoans(true);
    setError(null);
    try {
      const response = await fetch(API_LOANS_URL);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setLoans(data);
    } catch (err) {
      console.error("Failed to fetch loans:", err);
      setError("Failed to load loans. Please check your backend server and network connection.");
      showMessage("Error", "Failed to load loans. Please ensure the backend is running and accessible.");
    } finally {
      setLoadingLoans(false);
    }
  };

  // Fetch all books
  const fetchBooks = async () => {
    setLoadingBooks(true);
    try {
      const response = await fetch(API_BOOKS_URL);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      // Filter out books with 0 or less totalCopies
      console.log(data)
      const availableBooks = data.filter(book => book.availableCopies > 0);
      setBooks(availableBooks);
    } catch (err) {
      console.error("Failed to fetch books:", err);
      // Don't show modal error here, as it's just for dropdown population
    } finally {
      setLoadingBooks(false);
    }
  };

  // Fetch all users
  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const response = await fetch(API_USERS_URL);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setUsers(data);
    } catch (err) {
      console.error("Failed to fetch users:", err);
      // Don't show modal error here, as it's just for dropdown population
    } finally {
      setLoadingUsers(false);
    }
  };

  // Fetch all fines
  const fetchFines = async () => {
    setLoadingFines(true);
    try {
      const response = await fetch(API_FINES_URL);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setFines(data);
    } catch (err) {
      console.error("Failed to fetch fines:", err);
      // Don't show modal error here
    } finally {
      setLoadingFines(false);
    }
  };


  // Effects to fetch data on component mount
  useEffect(() => {
    fetchLoans();
    fetchBooks();
    fetchUsers();
    fetchFines(); // Fetch fines when component mounts
  }, []);

  // --- Handlers for New Loan Modal ---
  const handleOpenNewLoanModal = () => {
    setNewLoanFormData({
      bookId: null,
      userId: null,
      loanDate: new Date().toISOString().split('T')[0],
      dueDate: "",
    });
    setSelectedBook(null);
    setSelectedUser(null);
    setOpenNewLoanModal(true);
  };

  const handleCloseNewLoanModal = () => {
    setOpenNewLoanModal(false);
    // Reset form and selections
    setNewLoanFormData({
      bookId: null,
      userId: null,
      loanDate: new Date().toISOString().split('T')[0],
      dueDate: "",
    });
    setSelectedBook(null);
    setSelectedUser(null);
  };

  const handleNewLoanFormChange = (e) => {
    const { name, value } = e.target;
    setNewLoanFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

 const handleIssueNewLoan = async (e) => {
    e.preventDefault();
    // Validate before making API call
    if (!newLoanFormData.bookId) {
      showMessage("Validation Error", "Please select a Book.");
      return;
    }
    if (!newLoanFormData.userId) {
      showMessage("Validation Error", "Please select a Borrower.");
      return;
    }
    if (!newLoanFormData.dueDate) {
      showMessage("Validation Error", "Please select a Due Date.");
      return;
    }

    setLoadingLoans(true);
    setError(null);

    try {
      const response = await fetch(API_LOANS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          book: { id: newLoanFormData.bookId }, // Send nested objects with only ID
          user: { id: newLoanFormData.userId },
          loanDate: newLoanFormData.loanDate,
          dueDate: newLoanFormData.dueDate,
          status: "Active" // Backend sets this, but good to send explicitly for clarity
        }),
      });

      if (!response.ok) {
        let detailedErrorMessage = `Failed to issue new loan. Status: ${response.status}.`;
        let errorBody = null;

        try {
          // Read the response body as text ONCE
          errorBody = await response.text();
          // Attempt to parse the text as JSON
          const errorJson = JSON.parse(errorBody);
          // Check if it's a Spring Boot default error structure or a custom message
          if (errorJson && errorJson.message) {
            detailedErrorMessage = errorJson.message;
          } else if (errorJson) {
            // If it's JSON but no 'message' field, stringify the whole JSON for full detail
            detailedErrorMessage = JSON.stringify(errorJson, null, 2);
          }
        } catch (parseError) {
          // If JSON parsing fails, the errorBody itself is the message (e.g., RuntimeException string)
          detailedErrorMessage = errorBody;
        }
        throw new Error(detailedErrorMessage); // Throw the most detailed message found
      }

      showMessage("Success", "New Loan Issued successfully!");
      handleCloseNewLoanModal();
      fetchLoans(); // Refresh loans table
      fetchBooks(); // Refresh books to reflect decremented copies
    } catch (err) {
      console.error("Failed to issue new loan:", err);
      console.log(err); // Log the full error object for debugging
      setError(`Failed to issue new loan: ${err.message}`);
      showMessage("Error", `Failed to issue new loan. ${err.message}`);
    } finally {
      setLoadingLoans(false);
    }
  };


  // --- Handlers for Return Book Modal ---
  const handleOpenReturnModal = (loan) => {
    setLoanToReturn(loan);
    setReturnDate(new Date().toISOString().split('T')[0]); // Default return date to today
    setOpenReturnModal(true);
  };

  const handleCloseReturnModal = () => {
    setOpenReturnModal(false);
    setLoanToReturn(null);
  };

  const handleConfirmReturn = async () => {
    if (!loanToReturn) return;

    setLoadingLoans(true);
    setError(null);

    try {
      const response = await fetch(`${API_LOANS_URL}/${loanToReturn.id}/return`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnDate: returnDate }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
      }

      showMessage("Success", `Book "${loanToReturn.book ? loanToReturn.book.title : 'N/A'}" returned by ${loanToReturn.user ? loanToReturn.user.username : 'N/A'}.`);
      handleCloseReturnModal();
      fetchLoans(); // Refresh loans table
      fetchBooks(); // Refresh books to reflect incremented copies
      fetchFines(); // Refresh fines table to see new fines
    } catch (err) {
      console.error("Failed to return book:", err);
      setError(`Failed to return book. ${err.message}`);
      showMessage("Error", `Failed to return book. ${err.message}`);
    } finally {
      setLoadingLoans(false);
    }
  };

  // --- Handlers for Delete Loan ---
  const handleDeleteLoan = (loanId) => {
    showMessage(
      "Confirm Delete",
      "Are you sure you want to delete this loan record? This will also delete any associated fines.",
      true, // isConfirm = true
      async () => { // onConfirm callback
        setLoadingLoans(true);
        setError(null);
        try {
          const response = await fetch(`${API_LOANS_URL}/${loanId}`, {
            method: 'DELETE',
          });

          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
          }

          showMessage("Success", "Loan record deleted successfully!");
          fetchLoans(); 
          fetchBooks(); 
          fetchFines(); // Refresh fines table
        } catch (err) {
          console.error("Failed to delete loan:", err);
          setError(`Failed to delete loan: ${err.message}`);
          showMessage("Error", `Failed to delete loan. ${err.message}`);
        } finally {
          setLoadingLoans(false);
        }
        closeMessage(); // Close the confirmation modal
      }
    );
  };

  // --- Handlers for Fine Management (Copied from FineManagement.js) ---
  const handleMarkFinePaid = (fineId) => {
    showMessage(
      "Confirm Payment",
      "Are you sure you want to mark this fine as paid?",
      true,
      async () => {
        setLoadingFines(true);
        try {
          const response = await fetch(`${API_FINES_URL}/${fineId}/paid`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
          });
          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
          }
          showMessage("Success", "Fine marked as paid!");
          fetchFines(); // Refresh fines table
        } catch (err) {
          console.error("Failed to mark fine as paid:", err);
          showMessage("Error", `Failed to mark fine as paid. ${err.message}`);
        } finally {
          setLoadingFines(false);
        }
        closeMessage();
      }
    );
  };

  const handleMarkFineUnpaid = (fineId) => {
    showMessage(
      "Confirm Unpaid",
      "Are you sure you want to mark this fine as unpaid?",
      true,
      async () => {
        setLoadingFines(true);
        try {
          const response = await fetch(`${API_FINES_URL}/${fineId}/unpaid`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
          });
          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
          }
          showMessage("Success", "Fine marked as unpaid!");
          fetchFines(); // Refresh fines table
        } catch (err) {
          console.error("Failed to mark fine as unpaid:", err);
          showMessage("Error", `Failed to mark fine as unpaid. ${err.message}`);
        } finally {
          setLoadingFines(false);
        }
        closeMessage();
      }
    );
  };

  // Handler for deleting a fine (Copied from FineManagement.js)
  const handleDeleteFine = (fineId) => {
    showMessage(
      "Confirm Delete",
      "Are you sure you want to delete this fine? This action cannot be undone.",
      true, // isConfirm = true
      async () => { // onConfirm callback
        setLoadingFines(true);
        setError(null);
        try {
          const response = await fetch(`${API_FINES_URL}/${fineId}`, {
            method: 'DELETE',
          });

          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
          }

          showMessage("Success", "Fine deleted successfully!");
          fetchFines(); // Re-fetch fines to update the table
        } catch (err) {
          console.error("Failed to delete fine:", err);
          setError(`Failed to delete fine: ${err.message}`);
          showMessage("Error", `Failed to delete fine. ${err.message}`);
        } finally {
          setLoadingFines(false);
        }
        closeMessage(); // Close the confirmation modal
      }
    );
  };


  // --- Filtering Logic for Loans ---
  const filteredLoans = useMemo(() => {
    let tempLoans = [...loans];

    // Status Filter
    if (filterStatusLoans === "Active") {
      tempLoans = tempLoans.filter(loan => loan.status === "Active" && !isOverdue(loan.dueDate));
    } else if (filterStatusLoans === "Returned") {
      tempLoans = tempLoans.filter(loan => loan.status === "Returned");
    } else if (filterStatusLoans === "Overdue") {
      tempLoans = tempLoans.filter(loan => loan.status === "Active" && isOverdue(loan.dueDate));
    }

    // Search Term Filter
    if (searchTermLoans) {
      const lowerCaseSearchTerm = searchTermLoans.toLowerCase();
      tempLoans = tempLoans.filter(
        (loan) =>
          (loan.book && loan.book.title && loan.book.title.toLowerCase().includes(lowerCaseSearchTerm)) ||
          (loan.user && loan.user.username && loan.user.username.toLowerCase().includes(lowerCaseSearchTerm)) ||
          (loan.id && loan.id.toString().includes(lowerCaseSearchTerm))
      );
    }

    // Date Range Filter (Loan Date)
    if (filterLoanDateStart && filterLoanDateEnd) {
      const start = new Date(filterLoanDateStart);
      const end = new Date(filterLoanDateEnd);
      tempLoans = tempLoans.filter(loan => {
        const loanDate = new Date(loan.loanDate);
        return loanDate >= start && loanDate <= end;
      });
    } else if (filterLoanDateStart) {
      const start = new Date(filterLoanDateStart);
      tempLoans = tempLoans.filter(loan => new Date(loan.loanDate) >= start);
    } else if (filterLoanDateEnd) {
      const end = new Date(filterLoanDateEnd);
      tempLoans = tempLoans.filter(loan => new Date(loan.loanDate) <= end);
    }

    return tempLoans;
  }, [loans, searchTermLoans, filterStatusLoans, filterLoanDateStart, filterLoanDateEnd]);


  // Define columns for the main loans table
  const loanColumns = [
    { name: "id", align: "left", width: "8%" }, // Backend ID
    { name: "bookTitle", align: "left", width: "20%" },
    { name: "borrower", align: "left", width: "18%" },
    { name: "loanDate", align: "center", width: "10%" },
    { name: "dueDate", align: "center", width: "10%" },
    { name: "returnDate", align: "center", width: "10%" },
    { name: "fineAmount", align: "center", width: "7%" }, // Fine amount from associated fine
    { name: "status", align: "center", width: "8%" },
    { name: "actions", align: "center", width: "15%" },
  ];

  // Map loan data to table rows, including actions and status styling
  const loanRows = filteredLoans.map((loan, index) => {
    const isLoanOverdue = loan.status === "Active" && isOverdue(loan.dueDate);
    const overdueDays = isLoanOverdue ? calculateDaysOverdue(loan.dueDate) : 0;
    const statusText = isLoanOverdue ? `Overdue (${overdueDays} days)` : loan.status;
    const statusColor = isLoanOverdue ? "error" : (loan.status === "Returned" ? "success" : "info");

    // Find associated fine for this loan
    const associatedFine = fines.find(fine => fine.loan && fine.loan.id === loan.id);
    const fineAmountDisplay = associatedFine ? `$${associatedFine.amount.toFixed(2)}` : "-";

    return {
      id: loan.id,
      bookTitle: loan.book ? loan.book.title : "N/A",
      borrower: loan.user ? [loan.user.avatar || `https://placehold.co/40x40/CCCCCC/000000?text=${loan.user.username.charAt(0)}`, loan.user.username] : "N/A",
      loanDate: loan.loanDate,
      dueDate: loan.dueDate,
      returnDate: loan.returnDate || "-",
      fineAmount: fineAmountDisplay,
      status: (
        <SoftTypography variant="caption" color={statusColor} fontWeight="medium">
          {statusText}
        </SoftTypography>
      ),
      hasBorder: index < filteredLoans.length - 1,
      actions: (
        <SoftBox display="flex" justifyContent="center" alignItems="center" gap={0.5}>
          {loan.status === "Active" && (
            <SoftButton
              variant="gradient"
              color="success"
              size="small"
              onClick={() => handleOpenReturnModal(loan)}
              sx={{ px: 1.5, py: 0.5, fontSize: '0.65rem' }}
            >
              Return
            </SoftButton>
          )}
          <SoftButton
            variant="gradient"
            color="error"
            size="small"
            onClick={() => handleDeleteLoan(loan.id)}
            sx={{ px: 1.5, py: 0.5, fontSize: '0.65rem' }}
          >
            Delete
          </SoftButton>
        </SoftBox>
      ),
    };
  });

  // --- Fine Management Section Data ---
  // Updated fineColumns based on your provided structure
  const fineColumns = [
    { name: "fineId", align: "left" },
    { name: "loanId", align: "left" },
    { name: "bookTitle", align: "left" },
    { name: "borrowerName", align: "left" },
    { name: "fineAmount", align: "center" },
    { name: "status", align: "center" },
    { name: "actions", align: "center" },
  ];

  // Updated fineRows based on your provided structure
  const fineRows = fines.map((fine, index) => {
    const fineStatusColor = fine.paid ? "success" : "error";
    const fineStatusText = fine.paid ? "Paid" : "Unpaid";
    return {
      fineId: fine.id,
      loanId: fine.loan ? fine.loan.id : "N/A",
      bookTitle: fine.loan && fine.loan.book ? fine.loan.book.title : "N/A",
      borrowerName: fine.loan && fine.loan.user ? fine.loan.user.username : "N/A",
      fineAmount: `$${fine.amount ? fine.amount.toFixed(2) : '0.00'}`,
      status: (
        <SoftTypography variant="caption" color={fineStatusColor} fontWeight="medium">
          {fineStatusText}
        </SoftTypography>
      ),
      hasBorder: index < fines.length - 1,
      actions: (
        <SoftBox display="flex" justifyContent="center" alignItems="center" gap={0.5}>
          {!fine.paid && (
            <SoftButton
              variant="gradient"
              color="success"
              size="small"
              onClick={() => handleMarkFinePaid(fine.id)}
              sx={{ px: 1.5, py: 0.5, fontSize: '0.65rem' }}
            >
              Mark Paid
            </SoftButton>
          )}
          {fine.paid && (
            <SoftButton
              variant="gradient"
              color="secondary"
              size="small"
              onClick={() => handleMarkFineUnpaid(fine.id)}
              sx={{ px: 1.5, py: 0.5, fontSize: '0.65rem' }}
            >
              Mark Unpaid
            </SoftButton>
          )}
          <SoftButton
            variant="gradient"
            color="error"
            size="small"
            onClick={() => handleDeleteFine(fine.id)}
            sx={{ px: 1.5, py: 0.5, fontSize: '0.65rem' }}
          >
            Delete
          </SoftButton>
        </SoftBox>
      ),
    };
  });


  return (
    <DashboardLayout>
      <DashboardNavbar />
      <SoftBox py={3}>
        <SoftBox mb={3} display="flex" justifyContent="space-between" alignItems="center">
          <SoftTypography variant="h4">Loan Management</SoftTypography>
          <SoftButton variant="gradient" color="info" onClick={handleOpenNewLoanModal}>
            Issue New Loan
          </SoftButton>
        </SoftBox>

        {/* Search and Filter Section */}
        <Card sx={{ mb: 4, p: 3 }}>
          <SoftTypography variant="h6" mb={2}>Filter Loans</SoftTypography>
          <SoftBox display="flex" flexDirection={{ xs: "column", md: "row" }} gap={2}>
            <TextField
              label="Search by Book, User, or Loan ID"
              variant="outlined"
              fullWidth
              value={searchTermLoans}
              onChange={(e) => setSearchTermLoans(e.target.value)}
              sx={{ flex: 2 }}
            />
            <FormControl variant="outlined" sx={{ minWidth: 180, flex: 1 }}>
              <InputLabel>Status</InputLabel>
              <Select
                value={filterStatusLoans}
                onChange={(e) => setFilterStatusLoans(e.target.value)}
                label="Status"
              >
                <MenuItem value="All">All</MenuItem>
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Overdue">Overdue</MenuItem>
                <MenuItem value="Returned">Returned</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="Loan Date From"
              type="date"
              variant="outlined"
              value={filterLoanDateStart}
              onChange={(e) => setFilterLoanDateStart(e.target.value)}
              InputLabelProps={{ shrink: true }}
              sx={{ flex: 1 }}
            />
            <TextField
              label="Loan Date To"
              type="date"
              variant="outlined"
              value={filterLoanDateEnd}
              onChange={(e) => setFilterLoanDateEnd(e.target.value)}
              InputLabelProps={{ shrink: true }}
              sx={{ flex: 1 }}
            />
          </SoftBox>
        </Card>


        {/* All Loans Table */}
        <SoftBox mb={6}>
          <SoftTypography variant="h5" mb={2}>All Loan Records</SoftTypography>
          <Card>
            <SoftBox
              sx={{
                "& .MuiTableRow-root:not(:last-child)": {
                  "& td": {
                    borderBottom: ({ borders: { borderWidth, borderColor } }) =>
                      `${borderWidth[1]} solid ${borderColor}`,
                  },
                },
              }}
            >
              {loadingLoans && loans.length === 0 ? (
                <SoftBox display="flex" justifyContent="center" alignItems="center" py={5}>
                  <CircularProgress color="info" />
                  <SoftTypography variant="h6" ml={2}>Loading Loans...</SoftTypography>
                </SoftBox>
              ) : loans.length === 0 ? (
                <SoftBox py={3} textAlign="center">
                  <SoftTypography variant="h6" color="text">No loan records available.</SoftTypography>
                </SoftBox>
              ) : (
                <Table columns={loanColumns} rows={loanRows} />
              )}
            </SoftBox>
          </Card>
        </SoftBox>

        {/* Fine Management Section */}
        <SoftBox mb={8}>
          <SoftTypography variant="h5" mb={2}>Fine Management</SoftTypography>
          <Card>
            <SoftBox
              sx={{
                "& .MuiTableRow-root:not(:last-child)": {
                  "& td": {
                    borderBottom: ({ borders: { borderWidth, borderColor } }) =>
                      `${borderWidth[1]} solid ${borderColor}`,
                  },
                },
              }}
            >
              {loadingFines && fines.length === 0 ? (
                <SoftBox display="flex" justifyContent="center" alignItems="center" py={5}>
                  <CircularProgress color="info" />
                  <SoftTypography variant="h6" ml={2}>Loading Fines...</SoftTypography>
                </SoftBox>
              ) : fines.length === 0 ? (
                <SoftBox py={3} textAlign="center">
                  <SoftTypography variant="h6" color="text">No outstanding fines.</SoftTypography>
                </SoftBox>
              ) : (
                <Table columns={fineColumns} rows={fineRows} />
              )}
            </SoftBox>
          </Card>
        </SoftBox>

        {/* New Loan Modal */}
        <Dialog open={openNewLoanModal} onClose={handleCloseNewLoanModal} maxWidth="sm" fullWidth>
          <DialogTitle>Issue New Loan</DialogTitle>
          <DialogContent dividers>
            <SoftBox component="form" role="form" onSubmit={handleIssueNewLoan}>
              <SoftBox mb={2}>
                <Autocomplete
                  options={books}
                  getOptionLabel={(option) => option.title || ""}
                  isOptionEqualToValue={(option, value) => option.id === value.id}
                  value={selectedBook}
                  onChange={(event, newValue) => {
                    setSelectedBook(newValue);
                    setNewLoanFormData((prev) => ({ ...prev, bookId: newValue ? newValue.id : null }));
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Select Book"
                      variant="outlined"
                      // Removed 'required' and 'error/helperText' for initial render
                    />
                  )}
                  loading={loadingBooks}
                  loadingText="Loading books..."
                  noOptionsText="No books found"
                />
              </SoftBox>
              <SoftBox mb={2}>
                <Autocomplete
                  options={users}
                  getOptionLabel={(option) => option.username || ""}
                  isOptionEqualToValue={(option, value) => option.id === value.id}
                  value={selectedUser}
                  onChange={(event, newValue) => {
                    setSelectedUser(newValue);
                    setNewLoanFormData((prev) => ({ ...prev, userId: newValue ? newValue.id : null }));
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Select Borrower"
                      variant="outlined"
                      // Removed 'required' and 'error/helperText' for initial render
                    />
                  )}
                  loading={loadingUsers}
                  loadingText="Loading users..."
                  noOptionsText="No users found"
                />
              </SoftBox>
              <SoftBox mb={2}>
                <TextField
                  label="Loan Date"
                  name="loanDate"
                  type="date"
                  value={newLoanFormData.loanDate}
                  onChange={handleNewLoanFormChange}
                  fullWidth
                  variant="outlined"
                  required
                  InputLabelProps={{ shrink: true }}
                />
              </SoftBox>
              <SoftBox mb={2}>
                <TextField
                  label="Due Date"
                  name="dueDate"
                  type="date"
                  value={newLoanFormData.dueDate}
                  onChange={handleNewLoanFormChange}
                  fullWidth
                  variant="outlined"
                  required
                  InputLabelProps={{ shrink: true }}
                />
              </SoftBox>
            </SoftBox>
          </DialogContent>
          <DialogActions>
            <SoftButton variant="gradient" color="secondary" onClick={handleCloseNewLoanModal}>
              Cancel
            </SoftButton>
            <SoftButton variant="gradient" color="info" onClick={handleIssueNewLoan} disabled={loadingLoans}>
              {loadingLoans ? <CircularProgress size={20} color="inherit" /> : "Issue Loan"}
            </SoftButton>
          </DialogActions>
        </Dialog>

        {/* Return Book Confirmation Modal */}
        <Dialog open={openReturnModal} onClose={handleCloseReturnModal} maxWidth="xs" fullWidth>
          <DialogTitle>Confirm Return</DialogTitle>
          <DialogContent dividers>
            {loanToReturn && (
              <SoftTypography variant="body2">
                Are you sure you want to mark &quot;<b>{loanToReturn.book ? loanToReturn.book.title : 'N/A'}</b>&quot; as returned by{" "}
                <b>{loanToReturn.user ? loanToReturn.user.username : 'N/A'}</b>?
              </SoftTypography>
            )}
            <SoftBox mt={2}>
              <TextField
                label="Return Date"
                type="date"
                fullWidth
                variant="outlined"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </SoftBox>
          </DialogContent>
          <DialogActions>
            <SoftButton variant="gradient" color="secondary" onClick={handleCloseReturnModal}>
              Cancel
            </SoftButton>
            <SoftButton variant="gradient" color="success" onClick={handleConfirmReturn} disabled={loadingLoans}>
              {loadingLoans ? <CircularProgress size={20} color="inherit" /> : "Confirm Return"}
            </SoftButton>
          </DialogActions>
        </Dialog>

        {/* Custom Message/Confirmation Modal */}
        <Dialog open={messageModal.open} onClose={messageModal.isConfirm ? closeMessage : messageModal.onConfirm} maxWidth="xs" fullWidth>
          <DialogTitle>{messageModal.title}</DialogTitle>
          <DialogContent dividers>
            <SoftTypography variant="body2">{messageModal.message}</SoftTypography>
          </DialogContent>
          <DialogActions>
            {!messageModal.isConfirm && (
              <SoftButton variant="gradient" color="info" onClick={closeMessage}>
                OK
              </SoftButton>
            )}
            {messageModal.isConfirm && (
              <>
                <SoftButton variant="gradient" color="secondary" onClick={closeMessage}>
                  Cancel
                </SoftButton>
                <SoftButton variant="gradient" color="info" onClick={messageModal.onConfirm}>
                  Confirm
                </SoftButton>
              </>
            )}
          </DialogActions>
        </Dialog>
      </SoftBox>
      <Footer />
    </DashboardLayout>
  );
}

export default LoanManagement;
