import React, { useMemo, useState, useEffect } from "react";

// prop-types is a library for typechecking of props
import PropTypes from "prop-types";

// @mui material components
import { Table as MuiTable } from "@mui/material";
import TableBody from "@mui/material/TableBody";
import TableContainer from "@mui/material/TableContainer";
import TableRow from "@mui/material/TableRow";
import Card from "@mui/material/Card";
import TextField from "@mui/material/TextField"; // For form inputs
import Dialog from "@mui/material/Dialog"; // For the modal
import DialogTitle from "@mui/material/DialogTitle"; // For the modal
import DialogContent from "@mui/material/DialogContent"; // For the modal
import DialogActions from "@mui/material/DialogActions"; // For the modal
import FormControl from "@mui/material/FormControl"; // For form control styling
import InputLabel from "@mui/material/InputLabel"; // For form control labels
import CircularProgress from "@mui/material/CircularProgress"; // For loading indicator

// Soft UI Dashboard React components
import SoftBox from "components/SoftBox";
import SoftAvatar from "components/SoftAvatar"; // Corrected import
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
const API_USERS_BASE_URL = `${API_BASE_URL}/users`;
const API_LOANS_URL = `${API_BASE_URL}/loans`; // Added for fetching loan data

// Table component (reused from your existing structure)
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

      if (Array.isArray(cellContent)) {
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


// Main UserManagement Component
function UserManagement() {
  // State to store users fetched from the backend
  const [users, setUsers] = useState([]);
  // State to store loans fetched from the backend (to calculate borrowed/returned counts)
  const [loans, setLoans] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingLoans, setLoadingLoans] = useState(true); // New loading state for loans
  const [error, setError] = useState(null);

  // State for "Add/Edit User" modal visibility
  const [openUserModal, setOpenUserModal] = useState(false);
  // State to determine if the form is for editing an existing user
  const [isEditingUser, setIsEditingUser] = useState(false);
  // State to hold the ID of the user being edited
  const [currentUserId, setCurrentUserId] = useState(null);

  // State for new/edited user form data
  const [newUserData, setNewUserData] = useState({
    username: "",
    phoneNumber: "",
    totalBooksBorrowed: 0, // These will be calculated on display, sent as 0 to backend
    totalBooksReturned: 0, // These will be calculated on display, sent as 0 to backend
    registeredDate: new Date().toISOString().split('T')[0], // Default to today
  });

  // State for form validation errors
  const [formErrors, setFormErrors] = useState({}); // New state for form validation errors

  // State for custom message box (replaces alert/confirm)
  const [messageModal, setMessageModal] = useState({
    open: false,
    title: "",
    message: "",
    onConfirm: null, // Callback for confirmation dialogs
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

  // Function to fetch all users from the backend
  const fetchUsers = async () => {
    setLoadingUsers(true);
    setError(null);
    try {
      const response = await fetch(API_USERS_BASE_URL);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setUsers(data);
    } catch (err) {
      console.error("Failed to fetch users:", err);
      setError("Failed to load users. Please check your backend server and network connection.");
      showMessage("Error", "Failed to load users. Please ensure the backend is running and accessible.");
    } finally {
      setLoadingUsers(false);
    }
  };

  // Function to fetch all loans from the backend (to calculate borrowed/returned counts)
  const fetchLoans = async () => {
    setLoadingLoans(true);
    try {
      const response = await fetch(API_LOANS_URL);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setLoans(data);
    } catch (err) {
      console.error("Failed to fetch loans for user statistics:", err);
      // This error might not need a modal as it's secondary data for this view
    } finally {
      setLoadingLoans(false);
    }
  };

  // Effect to fetch users and loans on component mount
  useEffect(() => {
    fetchUsers();
    fetchLoans(); // Fetch loans to calculate statistics
  }, []);

  // Handlers for "Add/Edit User Form" Modal
  const handleOpenAddUserModal = () => {
    setIsEditingUser(false);
    setCurrentUserId(null);
    setNewUserData({ // Reset form for adding new user
      username: "",
      phoneNumber: "",
      totalBooksBorrowed: 0, // Always 0 for new input
      totalBooksReturned: 0, // Always 0 for new input
      registeredDate: new Date().toISOString().split('T')[0],
    });
    setFormErrors({}); // Clear validation errors when opening for new user
    setOpenUserModal(true);
  };

  const handleOpenEditUserModal = (userId) => {
    setIsEditingUser(true);
    setCurrentUserId(userId);
    // Find the user in the current state to pre-fill the form
    const userToEdit = users.find(user => user.id === userId);
    if (userToEdit) {
      setNewUserData({
        username: userToEdit.username,
        phoneNumber: userToEdit.phoneNumber,
        // totalBooksBorrowed and totalBooksReturned are calculated, not edited directly via form
        totalBooksBorrowed: 0, // Send 0, backend handles actual count
        totalBooksReturned: 0, // Send 0, backend handles actual count
        registeredDate: userToEdit.registeredDate,
      });
      setFormErrors({}); // Clear validation errors when opening for edit
      setOpenUserModal(true);
    } else {
      showMessage("Error", "User not found for editing.");
    }
  };

  const handleCloseUserModal = () => {
    setOpenUserModal(false);
    setIsEditingUser(false);
    setCurrentUserId(null);
    setNewUserData({ // Clear form data on close
      username: "",
      phoneNumber: "",
      totalBooksBorrowed: 0,
      totalBooksReturned: 0,
      registeredDate: new Date().toISOString().split('T')[0],
    });
    setFormErrors({}); // Clear validation errors on close
  };

  const handleNewUserFormChange = (e) => {
    const { name, value } = e.target;
    setNewUserData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
    // Clear error for the field being changed
    setFormErrors((prevErrors) => ({ ...prevErrors, [name]: '' }));
  };

  // --- Form Validation Logic for User Form ---
  const validateUserForm = () => {
    let errors = {};
    if (!newUserData.username.trim()) {
      errors.username = "Username is required.";
    }
    if (!newUserData.phoneNumber.trim()) {
      errors.phoneNumber = "Phone Number is required.";
    }
    if (!newUserData.registeredDate.trim()) {
      errors.registeredDate = "Registered Date is required.";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0; // Return true if no errors
  };

  const handleSaveUserForm = async (e) => {
    e.preventDefault();

    if (!validateUserForm()) { // Use validateUserForm
      showMessage("Validation Error", "Please fill in all required fields and correct any errors.");
      return; // Stop form submission if validation fails
    }

    setLoadingUsers(true);
    setError(null);

    const method = isEditingUser ? 'PUT' : 'POST';
    const url = isEditingUser ? `${API_USERS_BASE_URL}/${currentUserId}` : API_USERS_BASE_URL;

    // Prepare data to send to backend
    const dataToSend = {
      username: newUserData.username,
      phoneNumber: newUserData.phoneNumber,
      totalBooksBorrowed: 0, // Always send 0 from frontend form, backend manages actual count
      totalBooksReturned: 0, // Always send 0 from frontend form, backend manages actual count
      registeredDate: newUserData.registeredDate,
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

      showMessage("Success", `User ${isEditingUser ? 'updated' : 'added'} successfully!`);
      handleCloseUserModal(); // Close modal after saving
      fetchUsers(); // Re-fetch users to update the table with latest data
      fetchLoans(); // Re-fetch loans as user actions might indirectly affect loan counts
    } catch (err) {
      console.error(`Failed to ${isEditingUser ? 'update' : 'add'} user:`, err);
      setError(`Failed to ${isEditingUser ? 'update' : 'add'} user. ${err.message}`);
      showMessage("Error", `Failed to ${isEditingUser ? 'update' : 'add'} user. ${err.message}`);
    } finally {
      setLoadingUsers(false);
    }
  };

  // Handler for deleting a user
  const handleDeleteUser = (userId) => {
    showMessage(
      "Confirm Delete",
      "Are you sure you want to delete this user? This will also delete any associated loans and fines.",
      true, // isConfirm = true
      async () => { // onConfirm callback
        setLoadingUsers(true);
        setError(null);
        try {
          const response = await fetch(`${API_USERS_BASE_URL}/${userId}`, {
            method: 'DELETE',
          });

          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
          }

          showMessage("Success", "User deleted successfully!");
          fetchUsers(); // Re-fetch users to update the table
          fetchLoans(); // Re-fetch loans as they might be affected
        } catch (err) {
          console.error("Failed to delete user:", err);
          setError(`Failed to delete user: ${err.message}`);
          showMessage("Error", `Failed to delete user. ${err.message}`);
        } finally {
          setLoadingUsers(false);
        }
        closeMessage(); // Close the confirmation modal
      }
    );
  };

  // --- Table Data Configuration ---
  const userColumns = [
    { name: "id", align: "left" },
    { name: "username", align: "left" },
    { name: "phoneNumber", align: "center" },
    { name: "totalBooksBorrowed", align: "center" }, // New column
    { name: "totalBooksReturned", align: "center" }, // New column
    { name: "registeredDate", align: "center" },
    { name: "actions", align: "center" },
  ];

  // Map the fetched users to the table rows format
  const userRows = users.map((user) => {
    // Calculate total books borrowed for this user
    const borrowedCount = loans.filter(
      (loan) => loan.user && loan.user.id === user.id && loan.status === "Active"
    ).length;

    // Calculate total books returned for this user
    const returnedCount = loans.filter(
      (loan) => loan.user && loan.user.id === user.id && loan.status === "Returned"
    ).length;

    return {
      id: user.id,
      // Assuming 'username' might be an array [imageUrl, name] or just a string
      username: user.username, // If you have an avatar, change to [user.avatarUrl, user.username]
      phoneNumber: user.phoneNumber,
      totalBooksBorrowed: borrowedCount, // Display calculated value
      totalBooksReturned: returnedCount, // Display calculated value
      registeredDate: user.registeredDate,
      hasBorder: true,
      actions: ( // JSX for actions
        <SoftBox display="flex" justifyContent="center" alignItems="center">
          <SoftTypography
            variant="caption"
            color="info"
            fontWeight="medium"
            onClick={() => handleOpenEditUserModal(user.id)}
            sx={{ cursor: "pointer", mr: 1 }}
          >
            Edit
          </SoftTypography>
          <SoftTypography
            variant="caption"
            color="error"
            fontWeight="medium"
            onClick={() => handleDeleteUser(user.id)}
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
          <SoftTypography variant="h4">User Management</SoftTypography>
          <SoftButton variant="gradient" color="info" onClick={handleOpenAddUserModal}>
            Add New User
          </SoftButton>
        </SoftBox>
        <Card> {/* Wrapped the table in a Card for consistent styling */}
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
            {loadingUsers && users.length === 0 ? (
              <SoftBox display="flex" justifyContent="center" alignItems="center" py={5}>
                <CircularProgress color="info" />
                <SoftTypography variant="h6" ml={2}>Loading Users...</SoftTypography>
              </SoftBox>
            ) : users.length === 0 && !loadingUsers ? (
              <SoftBox py={3} textAlign="center">
                <SoftTypography variant="h6" color="text">No users available. Add one!</SoftTypography>
              </SoftBox>
            ) : (
              <Table columns={userColumns} rows={userRows} />
            )}
          </SoftBox>
        </Card>
      </SoftBox>
      <Footer />

      {/* Add/Edit User Modal */}
      <Dialog open={openUserModal} onClose={handleCloseUserModal} maxWidth="sm" fullWidth>
        <DialogTitle>{isEditingUser ? "Edit User" : "Add New User"}</DialogTitle>
        <DialogContent dividers>
          <SoftBox component="form" role="form" onSubmit={handleSaveUserForm}>
            {/* User ID field is typically auto-generated by backend for new users,
                and displayed but disabled for edits. Assuming backend handles ID. */}
            {isEditingUser && (
              <SoftBox mb={2}>
                <TextField
                  label="User ID"
                  name="id"
                  value={currentUserId || ''} // Display currentUserId
                  fullWidth
                  variant="outlined"
                  disabled // ID is from backend, not editable
                />
              </SoftBox>
            )}
            <SoftBox mb={2}>
              <TextField
                label="Username"
                name="username"
                value={newUserData.username}
                onChange={handleNewUserFormChange}
                fullWidth
                variant="outlined"
                required
                error={!!formErrors.username} // Apply error state
                helperText={formErrors.username} // Display error message
              />
            </SoftBox>
            <SoftBox mb={2}>
              <TextField
                label="Phone Number"
                name="phoneNumber"
                value={newUserData.phoneNumber}
                onChange={handleNewUserFormChange}
                fullWidth
                variant="outlined"
                required
                error={!!formErrors.phoneNumber}
                helperText={formErrors.phoneNumber}
              />
            </SoftBox>
            {/* These fields are now calculated and displayed, not directly editable in form */}
            <SoftBox mb={2}>
              <TextField
                label="Total Books Borrowed (Calculated)"
                name="totalBooksBorrowed"
                type="number"
                value={0} // Always send 0 from frontend, backend manages actual count
                fullWidth
                variant="outlined"
                disabled // Disable as it's calculated
                inputProps={{ min: 0 }}
              />
            </SoftBox>
            <SoftBox mb={2}>
              <TextField
                label="Total Books Returned (Calculated)"
                name="totalBooksReturned"
                type="number"
                value={0} // Always send 0 from frontend, backend manages actual count
                fullWidth
                variant="outlined"
                disabled // Disable as it's calculated
                inputProps={{ min: 0 }}
              />
            </SoftBox>
            <SoftBox mb={2}>
              <TextField
                label="Registered Date"
                name="registeredDate"
                type="date"
                value={newUserData.registeredDate}
                onChange={handleNewUserFormChange}
                fullWidth
                variant="outlined"
                required
                InputLabelProps={{ shrink: true }} // Ensures label is always above for date input
                error={!!formErrors.registeredDate}
                helperText={formErrors.registeredDate}
              />
            </SoftBox>
          </SoftBox>
        </DialogContent>
        <DialogActions>
          <SoftButton variant="gradient" color="secondary" onClick={handleCloseUserModal}>
            Cancel
          </SoftButton>
          <SoftButton variant="gradient" color="info" onClick={handleSaveUserForm}>
            {isEditingUser ? "Save Changes" : "Add User"}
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
    </DashboardLayout>
  );
}

export default UserManagement;
