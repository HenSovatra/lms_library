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
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import CircularProgress from "@mui/material/CircularProgress"; // For loading indicator
import Select from "@mui/material/Select"; // Keep Select for other potential uses if needed, but not for genre
import MenuItem from "@mui/material/MenuItem"; // Keep MenuItem for other potential uses if needed
import FormControl from "@mui/material/FormControl"; // Keep FormControl for other potential uses if needed
import InputLabel from "@mui/material/InputLabel"; // Keep InputLabel for other potential uses if needed
import Autocomplete from "@mui/material/Autocomplete"; // Import Autocomplete

// Soft UI Dashboard React components
import SoftBox from "components/SoftBox";
import SoftAvatar from "components/SoftAvatar"; // Keeping this in case you use images for books later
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
const API_LOANS_URL = `${API_BASE_URL}/loans`; // Added for fetching loan data

// UPDATED Table component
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
    // Use row.id from the backend as the primary key for rows
    const rowKey = `row-${row.id || index}`;

    const tableRow = columns.map(({ name, align }) => {
      let template;
      const cellContent = row[name];

      // Handle special case for 'title' column if it needs an avatar/image
      if (name === "title" && Array.isArray(cellContent)) {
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
        // This handles cases where the content is already a React element (e.g., action buttons, Switches)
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


// Main BookManagement Component
function BookManagement() {
  // State to store books fetched from the backend
  const [books, setBooks] = useState([]);
  // State to store loans fetched from the backend (to calculate available copies)
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State for "Add/Edit Book" modal visibility
  const [openBookFormModal, setOpenBookFormModal] = useState(false);
  // State to determine if the form is for editing an existing book
  const [isEditing, setIsEditing] = useState(false);
  // State to hold the ID of the book being edited
  const [currentBookId, setCurrentBookId] = useState(null);

  // State for new/edited book form data
  const [bookFormData, setBookFormData] = useState({
    isbn: "",
    title: "",
    author: "",
    genre: "", // Ensure this is initialized to an empty string for the Select
    totalCopies: 0,
    description: "", // Added description for the form, although not in backend entity
  });

  // State for form validation errors
  const [formErrors, setFormErrors] = useState({});

  // State for custom message box (replaces alert/confirm)
  const [messageModal, setMessageModal] = useState({
    open: false,
    title: "",
    message: "",
    onConfirm: null, // Callback for confirmation dialogs
    isConfirm: false,
  });

  // Sample Categories for the form dropdown (can be fetched from backend if dynamic)
  const bookCategories = ["Education","Fantasy", "Science Fiction", "Mystery", "Thriller", "Fiction", "Non-Fiction", "Biography", "History", "Horror", "Romance"];

  // --- Utility Functions for Message Modal ---
  const showMessage = (title, message, isConfirm = false, onConfirm = null) => {
    setMessageModal({ open: true, title, message, isConfirm, onConfirm });
  };

  const closeMessage = () => {
    setMessageModal({ ...messageModal, open: false });
  };

  // --- API Calls ---

  // Function to fetch all books from the backend
  const fetchBooks = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(API_BOOKS_URL);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setBooks(data);
    } catch (err) {
      console.error("Failed to fetch books:", err);
      setError("Failed to load books. Please check your backend server and network connection.");
      showMessage("Error", "Failed to load books. Please ensure the backend is running and accessible.");
    } finally {
      setLoading(false);
    }
  };

  // Function to fetch all loans from the backend (to calculate available copies)
  const fetchLoans = async () => {
    try {
      const response = await fetch(API_LOANS_URL);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setLoans(data);
    } catch (err) {
      console.error("Failed to fetch loans for availability calculation:", err);
      // This error might not need a modal as it's secondary data
    }
  };

  // Effect to fetch books and loans on component mount
  useEffect(() => {
    fetchBooks();
    fetchLoans(); // Fetch loans to calculate available copies
  }, []);

  // Handlers for "Add/Edit Book Form" Modal
  const handleOpenAddBookModal = () => {
    setIsEditing(false);
    setCurrentBookId(null);
    setBookFormData({ // Reset form for adding new book
      isbn: "",
      title: "",
      author: "",
      genre: "", // Ensure this is explicitly an empty string
      totalCopies: 0,
      description: "",
    });
    setFormErrors({}); // Clear validation errors when opening for new book
    setOpenBookFormModal(true);
  };

  const handleOpenEditBookModal = (bookId) => {
    setIsEditing(true);
    setCurrentBookId(bookId);
    // Find the book in the current state to pre-fill the form
    const bookToEdit = books.find(book => book.id === bookId);
    if (bookToEdit) {
      setBookFormData({
        isbn: bookToEdit.isbn,
        title: bookToEdit.title,
        author: bookToEdit.author,
        genre: bookToEdit.genre || "", // Ensure genre is an empty string if null/undefined
        totalCopies: bookToEdit.totalCopies || 0,
        description: bookToEdit.description || "", // Populate description if it exists
      });
      setFormErrors({}); // Clear validation errors when opening for edit
      setOpenBookFormModal(true);
    } else {
      showMessage("Error", "Book not found for editing.");
    }
  };

  const handleCloseBookFormModal = () => {
    setOpenBookFormModal(false);
    setIsEditing(false);
    setCurrentBookId(null);
    setBookFormData({ // Clear form data on close
      isbn: "",
      title: "",
      author: "",
      genre: "", // Ensure this is explicitly an empty string
      totalCopies: 0,
      description: "",
    });
    setFormErrors({}); // Clear validation errors on close
  };

  const handleBookFormChange = (e, newValue) => { // Modified to handle Autocomplete's second argument
    const { name, value } = e.target;
    // Autocomplete passes the selected value directly as the second argument (newValue)
    if (name === "genre") {
      setBookFormData((prevData) => ({
        ...prevData,
        genre: newValue || "", // Use newValue for Autocomplete, default to empty string
      }));
    } else {
      setBookFormData((prevData) => ({
        ...prevData,
        [name]: name === "totalCopies" ? parseInt(value, 10) : value, // Ensure totalCopies is a number
      }));
    }
    // Clear error for the field being changed
    setFormErrors((prevErrors) => ({ ...prevErrors, [name]: '' }));
  };

  // --- Form Validation Logic ---
  const validateForm = () => {
    let errors = {};
    if (!bookFormData.title.trim()) {
      errors.title = "Book Title is required.";
    }
    if (!bookFormData.author.trim()) {
      errors.author = "Author is required.";
    }
    if (!bookFormData.genre.trim()) { // Check if genre is empty string
      errors.genre = "Genre is required.";
    }
    if (!bookFormData.isbn.trim()) {
      errors.isbn = "ISBN Number is required.";
    }
    if (bookFormData.totalCopies === null || isNaN(bookFormData.totalCopies) || bookFormData.totalCopies < 0) {
      errors.totalCopies = "Total Copies must be a non-negative number.";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0; // Return true if no errors
  };

  const handleSaveBookForm = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showMessage("Validation Error", "Please fill in all required fields and correct any errors.");
      return; // Stop form submission if validation fails
    }

    setLoading(true);
    setError(null);

    const method = isEditing ? 'PUT' : 'POST';
    const url = isEditing ? `${API_BOOKS_URL}/${currentBookId}` : API_BOOKS_URL;

    // Prepare data to send to backend (only properties defined in backend Book entity)
    const dataToSend = {
      isbn: bookFormData.isbn,
      title: bookFormData.title,
      author: bookFormData.author,
      genre: bookFormData.genre,
      totalCopies: bookFormData.totalCopies,
    };

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSend),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
      }

      showMessage("Success", `Book ${isEditing ? 'updated' : 'added'} successfully!`);
      handleCloseBookFormModal(); // Close modal after saving
      fetchBooks(); // Re-fetch books to update the table with latest data
      fetchLoans(); // Re-fetch loans as total copies might affect available calculation
    } catch (err) {
      console.error(`Failed to ${isEditing ? 'update' : 'add'} book:`, err);
      setError(`Failed to ${isEditing ? 'update' : 'add'} book. ${err.message}`);
      showMessage("Error", `Failed to ${isEditing ? 'update' : 'add'} book. ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Handler for deleting a book
  const handleDeleteBook = (bookId) => {
    showMessage(
      "Confirm Delete",
      "Are you sure you want to delete this book? This will also delete any associated loans and fines.",
      true, // isConfirm = true
      async () => { // onConfirm callback
        setLoading(true);
        setError(null);
        try {
          const response = await fetch(`${API_BOOKS_URL}/${bookId}`, {
            method: 'DELETE',
          });

          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
          }

          showMessage("Success", "Book deleted successfully!");
          fetchBooks(); // Re-fetch books to update the table
          fetchLoans(); // Re-fetch loans as they might be affected
        } catch (err) {
          console.error("Failed to delete book:", err);
          setError(`Failed to delete book: ${err.message}`);
          showMessage("Error", `Failed to delete book. ${err.message}`);
        } finally {
          setLoading(false);
        }
        closeMessage(); // Close the confirmation modal
      }
    );
  };

  // --- Table Data Configuration ---
  const bookColumns = [
    { name: "id", align: "left" }, // Internal ID from backend
    { name: "isbn", align: "left" },
    { name: "title", align: "left" },
    { name: "author", align: "left" },
    { name: "genre", align: "center" },
    { name: "totalCopies", align: "center" },
    { name: "availableCopies", align: "center" }, // New column for Available Copies
    { name: "actions", align: "center" },
  ];

  // Map the fetched books to the table rows format
  const bookRows = books.map((book) => {
    // Calculate available copies: total copies - number of active loans for this book
    const activeLoansForThisBook = loans.filter(
      (loan) => loan.book && loan.book.id === book.id && loan.status === "Active"
    ).length;
    const availableCopies = book.totalCopies - activeLoansForThisBook;

    return {
      id: book.id,
      isbn: book.isbn,
      title: book.title,
      author: book.author,
      genre: book.genre,
      totalCopies: book.totalCopies,
      availableCopies: availableCopies, // Display calculated available copies
      hasBorder: true, // For styling purposes
      actions: ( // JSX for actions
        <SoftBox display="flex" justifyContent="center" alignItems="center">
          <SoftTypography
            variant="caption"
            color="info"
            fontWeight="medium"
            onClick={() => handleOpenEditBookModal(book.id)}
            sx={{ cursor: "pointer", mr: 1 }}
          >
            Edit
          </SoftTypography>
          <SoftTypography
            variant="caption"
            color="error"
            fontWeight="medium"
            onClick={() => handleDeleteBook(book.id)}
            sx={{ cursor: "pointer" }}
          >
            Delete
          </SoftTypography>
        </SoftBox>
      ),
    };
  });


  return (
    <DashboardLayout>
      <DashboardNavbar />
      <SoftBox py={3}>
        <SoftBox mb={3} display="flex" justifyContent="space-between" alignItems="center">
          <SoftTypography variant="h4">Books Management</SoftTypography>
          <SoftButton variant="gradient" color="info" onClick={handleOpenAddBookModal}>
            Add New Book
          </SoftButton>
        </SoftBox>

        {/* View All Books Section */}
        <SoftBox mb={8}>
          <SoftTypography variant="h6" mb={2} fontWeight="bold">Book List</SoftTypography>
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
              {loading && books.length === 0 ? (
                <SoftBox display="flex" justifyContent="center" alignItems="center" py={5}>
                  <CircularProgress color="info" />
                  <SoftTypography variant="h6" ml={2}>Loading Books...</SoftTypography>
                </SoftBox>
              ) : books.length === 0 && !loading ? (
                <SoftBox py={3} textAlign="center">
                  <SoftTypography variant="h6" color="text">No books available. Add one!</SoftTypography>
                </SoftBox>
              ) : (
                <Table columns={bookColumns} rows={bookRows} />
              )}
            </SoftBox>
          </Card>
        </SoftBox>

        {/* Add/Edit Book Form Modal */}
        <Dialog open={openBookFormModal} onClose={handleCloseBookFormModal} maxWidth="md" fullWidth>
          <DialogTitle>{isEditing ? "Edit Book" : "Add New Book"}</DialogTitle>
          <DialogContent dividers>
            <SoftBox component="form" role="form" onSubmit={handleSaveBookForm}>
              {/* Row for Book Title and Author */}
              <SoftBox display="flex" gap={2} mb={2}>
                <TextField
                  label="Book Title"
                  name="title"
                  value={bookFormData.title}
                  onChange={handleBookFormChange}
                  fullWidth
                  variant="outlined"
                  required
                  error={!!formErrors.title} // Apply error state
                  helperText={formErrors.title} // Display error message
                />
                <TextField
                  label="Author"
                  name="author"
                  value={bookFormData.author}
                  onChange={handleBookFormChange}
                  fullWidth
                  variant="outlined"
                  required
                  error={!!formErrors.author}
                  helperText={formErrors.author}
                />
              </SoftBox>

              {/* Row for Category / Genre and ISBN Number */}
              <SoftBox display="flex" gap={2} mb={2}>
                <Autocomplete
                  options={bookCategories}
                  getOptionLabel={(option) => option}
                  value={bookFormData.genre || null} // Ensure value is null for empty state
                  onChange={(event, newValue) => handleBookFormChange({ target: { name: "genre" } }, newValue)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Category / Genre"
                      variant="outlined"
                      required
                      error={!!formErrors.genre}
                      helperText={formErrors.genre}
                    />
                  )}
                  fullWidth
                />
                <TextField
                  label="ISBN Number"
                  name="isbn"
                  value={bookFormData.isbn}
                  onChange={handleBookFormChange}
                  fullWidth
                  variant="outlined"
                  required
                  disabled={isEditing} // ISBN cannot be changed for existing books
                  helperText={isEditing ? "ISBN cannot be changed for existing books" : formErrors.isbn}
                  error={!!formErrors.isbn}
                />
              </SoftBox>

              {/* Row for Quantity */}
              <SoftBox mb={2}>
                <TextField
                  label="Total Copies"
                  name="totalCopies"
                  type="number"
                  value={bookFormData.totalCopies}
                  onChange={handleBookFormChange}
                  fullWidth
                  variant="outlined"
                  required
                  inputProps={{ min: 0 }}
                  error={!!formErrors.totalCopies}
                  helperText={formErrors.totalCopies}
                />
              </SoftBox>

              {/* Removed Cover Image Upload Section - not supported by backend entity */}
              {/* Removed Description Field - not supported by backend entity */}
            </SoftBox>
          </DialogContent>
          <DialogActions>
            <SoftButton variant="gradient" color="secondary" onClick={handleCloseBookFormModal}>
              Cancel
            </SoftButton>
            <SoftButton variant="gradient" color="info" onClick={handleSaveBookForm}>
              {isEditing ? "Save Changes" : "Add Book"}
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

export default BookManagement;
